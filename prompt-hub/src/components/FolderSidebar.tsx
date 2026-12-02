"use client";

import { useState, type FormEvent } from "react";
import { addFolder, deleteFolder, renameFolder } from "@/lib/store";
import type { FolderFilter, Library } from "@/lib/types";

type FolderSidebarProps = {
  library: Library;
  selected: FolderFilter;
  onSelect: (folder: FolderFilter) => void;
  notify: (message: string) => void;
};

export function FolderSidebar({ library, selected, onSelect, notify }: FolderSidebarProps) {
  const [name, setName] = useState("");

  const counts = new Map<string | null, number>();
  for (const p of library.prompts) {
    counts.set(p.folderId, (counts.get(p.folderId) ?? 0) + 1);
  }
  const unfiled = counts.get(null) ?? 0;

  function onAdd(e: FormEvent) {
    e.preventDefault();
    const id = addFolder(name);
    if (id) {
      setName("");
      onSelect(id);
    }
  }

  function onRename(id: string, current: string) {
    const next = window.prompt("資料夾新名稱", current);
    if (next === null) return;
    if (!renameFolder(id, next)) notify("名稱不可為空");
  }

  function onDelete(id: string, folderName: string) {
    const n = counts.get(id) ?? 0;
    const hint = n > 0 ? `其中 ${n} 張提示詞會移到「未分類」，不會被刪除。` : "";
    if (!window.confirm(`確定要刪除資料夾「${folderName}」嗎？${hint}`)) return;
    deleteFolder(id);
    if (selected === id) onSelect("all");
    notify("已刪除資料夾");
  }

  return (
    <nav className="folders" aria-label="資料夾">
      <h2 className="side-title">資料夾</h2>
      <ul className="folder-list">
        <li>
          <button
            type="button"
            className={`folder-item ${selected === "all" ? "on" : ""}`}
            aria-current={selected === "all"}
            onClick={() => onSelect("all")}
          >
            <span>全部</span>
            <span className="count">{library.prompts.length}</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className={`folder-item ${selected === "none" ? "on" : ""}`}
            aria-current={selected === "none"}
            onClick={() => onSelect("none")}
          >
            <span>未分類</span>
            <span className="count">{unfiled}</span>
          </button>
        </li>
        {library.folders.map((f) => (
          <li key={f.id} className="folder-row">
            <button
              type="button"
              className={`folder-item ${selected === f.id ? "on" : ""}`}
              aria-current={selected === f.id}
              onClick={() => onSelect(f.id)}
            >
              <span className="folder-name">📁 {f.name}</span>
              <span className="count">{counts.get(f.id) ?? 0}</span>
            </button>
            <button
              type="button"
              className="icon-btn tiny"
              aria-label={`重新命名資料夾 ${f.name}`}
              onClick={() => onRename(f.id, f.name)}
            >
              ✎
            </button>
            <button
              type="button"
              className="icon-btn tiny"
              aria-label={`刪除資料夾 ${f.name}`}
              onClick={() => onDelete(f.id, f.name)}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form className="folder-add" onSubmit={onAdd}>
        <label className="sr-only" htmlFor="new-folder">
          新資料夾名稱
        </label>
        <input
          id="new-folder"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="新增資料夾"
        />
        <button type="submit" className="btn btn-small" disabled={!name.trim()}>
          新增
        </button>
      </form>
    </nav>
  );
}
