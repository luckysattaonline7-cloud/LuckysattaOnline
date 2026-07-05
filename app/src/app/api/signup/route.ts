import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { recordUsage } from "@/lib/usage";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 }
    );
  }
  const { name, email, password } = parsed.data;
  const normEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normEmail } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with that email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const starter = await prisma.plan.findUnique({ where: { tier: "STARTER" } });

  const user = await prisma.user.create({
    data: {
      email: normEmail,
      name: name ?? null,
      passwordHash,
      role: "CUSTOMER",
      ...(starter
        ? {
            subscription: {
              create: { planId: starter.id, status: "ACTIVE" },
            },
          }
        : {}),
    },
  });

  await recordUsage(user.id, "SIGNUP");

  return NextResponse.json({ ok: true }, { status: 201 });
}
