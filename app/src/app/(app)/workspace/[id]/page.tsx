import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { getEntitlement } from "@/lib/entitlements";
import { prisma } from "@/lib/db";
import { formatCap } from "@/lib/constants";
import { AddStreamForm } from "@/components/wall/AddStreamForm";
import { StreamTile } from "@/components/wall/StreamTile";
import { WorkspaceControls } from "./WorkspaceControls";

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const workspace = await prisma.workspace.findUnique({
    where: { id },
    include: { streams: { orderBy: { position: "asc" } } },
  });
  if (!workspace || workspace.userId !== user.id) notFound();

  const ent = await getEntitlement(user.id);
  const count = workspace.streams.length;

  const gridCols: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
    6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-6 border-b border-white/5 bg-[#090d16]/80 backdrop-blur flex flex-wrap items-center justify-between gap-3 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-300 text-sm">
            ←
          </Link>
          <h1 className="text-base font-bold text-white tracking-tight truncate">
            {workspace.name}
          </h1>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded">
            {count} / {formatCap(ent.streamCap)}
          </span>
        </div>
        <WorkspaceControls
          workspaceId={workspace.id}
          name={workspace.name}
          columns={workspace.columns}
        />
      </header>

      <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        <AddStreamForm workspaceId={workspace.id} cap={ent.streamCap} currentCount={count} />

        {count === 0 ? (
          <div className="border border-dashed border-white/5 rounded-2xl p-16 text-center text-slate-500">
            <span className="text-xs font-mono max-w-sm mx-auto block">
              No streams yet. Paste some video URLs above and deploy them to the grid.
            </span>
          </div>
        ) : (
          <div className={`grid ${gridCols[workspace.columns] ?? gridCols[4]} gap-4`}>
            {workspace.streams.map((s) => (
              <StreamTile
                key={s.id}
                stream={{
                  id: s.id,
                  kind: s.kind,
                  sourceUrl: s.sourceUrl,
                  embedUrl: s.embedUrl,
                  title: s.title,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
