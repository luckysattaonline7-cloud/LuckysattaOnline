"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { assertUser } from "@/lib/authz";
import { assertStreamCap, CapExceededError } from "@/lib/enforce";
import { resolveEmbed, parseUrlList } from "@/lib/embed/resolver";
import { recordUsage } from "@/lib/usage";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

/** Verify the workspace exists and belongs to the current user. */
async function ownWorkspace(userId: string, workspaceId: string) {
  const ws = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!ws || ws.userId !== userId) return null;
  return ws;
}

export async function createWorkspace(name?: string): Promise<ActionResult<{ id: string }>> {
  const user = await assertUser();
  const ws = await prisma.workspace.create({
    data: { userId: user.id, name: name?.trim() || "Untitled wall" },
  });
  revalidatePath("/dashboard");
  return { ok: true, data: { id: ws.id } };
}

export async function renameWorkspace(
  workspaceId: string,
  name: string
): Promise<ActionResult> {
  const user = await assertUser();
  if (!(await ownWorkspace(user.id, workspaceId)))
    return { ok: false, error: "Workspace not found." };
  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { name: name.trim() || "Untitled wall" },
  });
  revalidatePath(`/workspace/${workspaceId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function setWorkspaceColumns(
  workspaceId: string,
  columns: number
): Promise<ActionResult> {
  const user = await assertUser();
  if (!(await ownWorkspace(user.id, workspaceId)))
    return { ok: false, error: "Workspace not found." };
  const cols = Math.min(6, Math.max(1, Math.floor(columns)));
  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { columns: cols },
  });
  revalidatePath(`/workspace/${workspaceId}`);
  return { ok: true };
}

export async function deleteWorkspace(workspaceId: string): Promise<ActionResult> {
  const user = await assertUser();
  if (!(await ownWorkspace(user.id, workspaceId)))
    return { ok: false, error: "Workspace not found." };
  await prisma.workspace.delete({ where: { id: workspaceId } });
  revalidatePath("/dashboard");
  return { ok: true };
}

const addStreamsSchema = z.object({
  workspaceId: z.string().min(1),
  raw: z.string().min(1),
});

/**
 * Add one or more streams (from a pasted URL blob) to a workspace.
 *
 * ENFORCEMENT POINT: computes the resulting total stream count and calls
 * assertStreamCap BEFORE writing. The client's own limit check is advisory;
 * this is the authoritative gate.
 */
export async function addStreams(
  workspaceId: string,
  raw: string
): Promise<ActionResult<{ added: number }>> {
  const user = await assertUser();
  const parsed = addStreamsSchema.safeParse({ workspaceId, raw });
  if (!parsed.success) return { ok: false, error: "Invalid input." };

  if (!(await ownWorkspace(user.id, workspaceId)))
    return { ok: false, error: "Workspace not found." };

  const urls = parseUrlList(raw);
  if (urls.length === 0) return { ok: false, error: "No URLs provided." };

  // Resolve each URL; collect errors but proceed with the valid ones.
  const resolved = urls.map((u) => ({ url: u, res: resolveEmbed(u) }));
  const valid = resolved.filter((r) => r.res.ok);
  const invalid = resolved.filter((r) => !r.res.ok);

  if (valid.length === 0) {
    return {
      ok: false,
      error: `No valid streams. ${invalid[0]?.res.ok ? "" : (invalid[0]?.res as { error: string })?.error ?? ""}`,
    };
  }

  const existingCount = await prisma.stream.count({ where: { workspaceId } });
  const proposedTotal = existingCount + valid.length;

  try {
    await assertStreamCap(user.id, proposedTotal);
  } catch (e) {
    if (e instanceof CapExceededError) {
      return {
        ok: false,
        error: e.message,
        data: { added: 0 },
      };
    }
    throw e;
  }

  await prisma.$transaction(
    valid.map((v, i) => {
      const res = v.res as Extract<typeof v.res, { ok: true }>;
      return prisma.stream.create({
        data: {
          workspaceId,
          kind: res.kind,
          sourceUrl: v.url,
          embedUrl: res.embedUrl,
          position: existingCount + i,
        },
      });
    })
  );

  await recordUsage(user.id, "STREAM_ADD", {
    workspaceId,
    count: valid.length,
  });
  await recordUsage(user.id, "WORKSPACE_SAVE", { workspaceId });

  revalidatePath(`/workspace/${workspaceId}`);
  revalidatePath("/dashboard");

  const skipped = invalid.length;
  return {
    ok: true,
    data: { added: valid.length },
    error: skipped > 0 ? `${skipped} URL(s) were skipped as unrecognized.` : undefined,
  };
}

export async function removeStream(
  streamId: string
): Promise<ActionResult> {
  const user = await assertUser();
  const stream = await prisma.stream.findUnique({
    where: { id: streamId },
    include: { workspace: true },
  });
  if (!stream || stream.workspace.userId !== user.id)
    return { ok: false, error: "Stream not found." };

  await prisma.stream.delete({ where: { id: streamId } });
  revalidatePath(`/workspace/${stream.workspaceId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
