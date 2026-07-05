"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  renameWorkspace,
  setWorkspaceColumns,
  deleteWorkspace,
} from "@/server/actions/workspace";

export function WorkspaceControls({
  workspaceId,
  name,
  columns,
}: {
  workspaceId: string;
  name: string;
  columns: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(name);

  function saveName() {
    setEditing(false);
    if (draftName.trim() === name) return;
    startTransition(async () => {
      await renameWorkspace(workspaceId, draftName);
      router.refresh();
    });
  }

  function changeCols(cols: number) {
    startTransition(async () => {
      await setWorkspaceColumns(workspaceId, cols);
      router.refresh();
    });
  }

  function onDelete() {
    if (!confirm("Delete this wall and all its streams?")) return;
    startTransition(async () => {
      const res = await deleteWorkspace(workspaceId);
      if (res.ok) router.push("/dashboard");
    });
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {editing ? (
        <input
          autoFocus
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onBlur={saveName}
          onKeyDown={(e) => e.key === "Enter" && saveName()}
          className="input-dark text-xs py-1.5 w-40"
        />
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="text-[10px] uppercase tracking-wider font-bold text-slate-400 hover:text-indigo-400 bg-slate-900 border border-white/5 rounded-lg px-3 py-1.5"
        >
          Rename
        </button>
      )}

      <div className="flex items-center gap-1 bg-slate-900 border border-white/5 rounded-lg px-2 py-1">
        <span className="text-[9px] uppercase text-slate-500 mr-1">Cols</span>
        {[1, 2, 3, 4].map((c) => (
          <button
            key={c}
            onClick={() => changeCols(c)}
            disabled={pending}
            className={`w-6 h-6 rounded text-[10px] font-mono ${
              columns === c
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <button
        onClick={onDelete}
        disabled={pending}
        className="text-[10px] uppercase tracking-wider font-bold text-red-400 hover:text-white hover:bg-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5 transition-all"
      >
        Delete
      </button>
    </div>
  );
}
