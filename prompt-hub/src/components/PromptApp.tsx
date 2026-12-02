"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { copyText } from "@/lib/clipboard";
import {
  collectTags,
  filterPrompts,
  mergeLibraries,
  parseLibrary,
  serializeLibrary,
  type ConflictStrategy,
} from "@/lib/library";
import { SAMPLE_LIBRARY } from "@/lib/samples";
import {
  getLibrary,
  importLibrary,
  movePrompt,
  toggleFavorite,
  useHydrated,
  useLibrary,
} from "@/lib/store";
import { EMPTY_FILTER, type Filter, type FolderFilter, type Prompt } from "@/lib/types";
import { FolderSidebar } from "./FolderSidebar";
import { PromptCard } from "./PromptCard";
import { PromptEditor } from "./PromptEditor";
import { QuickSearch } from "./QuickSearch";

type EditorState = { id: string | null } | null;

export function PromptApp() {
  const library = useLibrary();
  const hydrated = useHydrated();

  const [filter, setFilter] = useState<Filter>(EMPTY_FILTER);
  const [editor, setEditor] = useState<EditorState>(null);
  const [searching, setSearching] = useState(false);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const focusAfterMove = useRef<{ id: string; direction: "prev" | "next" } | null>(null);

  function notify(message: string) {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  }

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  // Ctrl/⌘ + F 或 K 開啟快搜（攔截瀏覽器原生的頁內搜尋）
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const key = e.key.toLowerCase();
      if (key === "f" || key === "k") {
        e.preventDefault();
        setSearching(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allTags = collectTags(library.prompts);
  // 資料夾或標籤已不存在時（刪除、匯入覆蓋）自動退回「不篩選」
  const folder: FolderFilter =
    filter.folder === "all" ||
    filter.folder === "none" ||
    library.folders.some((f) => f.id === filter.folder)
      ? filter.folder
      : "all";
  const activeTags = filter.tags.filter((t) =>
    allTags.some((x) => x.tag.toLowerCase() === t.toLowerCase()),
  );
  const visible = filterPrompts(library.prompts, { ...filter, folder, tags: activeTags, query: "" });
  const folderName = (id: string | null) =>
    id ? (library.folders.find((f) => f.id === id)?.name ?? null) : null;

  function toggleTag(tag: string) {
    const key = tag.toLowerCase();
    setFilter((f) => ({
      ...f,
      tags: activeTags.some((t) => t.toLowerCase() === key)
        ? activeTags.filter((t) => t.toLowerCase() !== key)
        : [...activeTags, tag],
    }));
  }

  const visibleIds = visible.map((p) => p.id);

  // 搬動後 React 會重排 DOM，焦點可能掉到 body；鍵盤使用者要能接著再按。
  // 搬到頭／尾時該方向的按鈕會停用，改把焦點給另一顆。
  useEffect(() => {
    const target = focusAfterMove.current;
    if (!target) return;
    focusAfterMove.current = null;
    const card = document.querySelector(`[data-prompt-id="${CSS.escape(target.id)}"]`);
    const preferred = card?.querySelector<HTMLButtonElement>(`[data-move="${target.direction}"]`);
    const other = card?.querySelector<HTMLButtonElement>(
      `[data-move="${target.direction === "next" ? "prev" : "next"}"]`,
    );
    (preferred && !preferred.disabled ? preferred : other)?.focus();
  });

  function moveTo(id: string, toIndex: number) {
    const prompt = library.prompts.find((p) => p.id === id);
    if (!prompt || !movePrompt(visibleIds, id, toIndex)) return;
    notify(`已將「${prompt.title || "未命名"}」移到第 ${toIndex + 1} 位（共 ${visibleIds.length} 張）`);
  }

  function onMove(id: string, direction: -1 | 1) {
    const to = visibleIds.indexOf(id) + direction;
    if (to < 0 || to >= visibleIds.length) return;
    focusAfterMove.current = { id, direction: direction === 1 ? "next" : "prev" };
    moveTo(id, to);
  }

  function onDragStart(e: DragEvent<HTMLLIElement>, id: string) {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id); // Firefox 沒有 setData 就不會開始拖曳
    setDragId(id);
  }

  function onDragOver(e: DragEvent<HTMLLIElement>, id: string) {
    if (!dragId) return; // 不是我們的拖曳（例如拖入檔案）就不接收
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (overId !== id) setOverId(id);
  }

  function onDrop(e: DragEvent<HTMLLIElement>, id: string) {
    if (!dragId) return;
    e.preventDefault();
    const to = visibleIds.indexOf(id);
    if (dragId !== id && to !== -1) moveTo(dragId, to);
    endDrag();
  }

  function endDrag() {
    setDragId(null);
    setOverId(null);
  }

  async function onCopy(prompt: Prompt) {
    notify((await copyText(prompt.content)) ? `已複製「${prompt.title || "未命名"}」` : "複製失敗，請手動選取文字");
  }

  function onExport() {
    const blob = new Blob([serializeLibrary(getLibrary())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prompt-hub-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`已匯出 ${getLibrary().prompts.length} 張提示詞`);
  }

  async function onImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const result = parseLibrary(JSON.parse(await file.text()));
      if (!result.ok) {
        notify(`匯入失敗：${result.error}`);
        return;
      }
      // 先試算：同 id、更新時間相同但內容不同（常見於手動編輯 JSON），讓使用者決定覆蓋或保留
      const { conflicts } = mergeLibraries(getLibrary(), result.library).summary;
      let strategy: ConflictStrategy = "keep";
      if (conflicts.length > 0) {
        const shown = conflicts.slice(0, 5).map((t) => `・${t}`).join("\n");
        const more = conflicts.length > 5 ? `\n…還有 ${conflicts.length - 5} 筆` : "";
        const overwrite = window.confirm(
          `有 ${conflicts.length} 筆提示詞與現有資料的「更新時間相同，但內容不同」（可能是你手動編輯過匯出的 JSON）：\n\n${shown}${more}\n\n` +
            "按「確定」：這幾筆以匯入檔的內容覆蓋。\n" +
            "按「取消」：這幾筆保留現有內容（其餘仍照常匯入）。",
        );
        if (overwrite) strategy = "overwrite";
      }
      const { added, updated, skipped } = importLibrary(result.library, strategy);
      const kept = strategy === "keep" ? conflicts.length : 0;
      notify(
        `匯入完成：新增 ${added}、更新 ${updated}、略過 ${skipped}` +
          (kept > 0 ? `（其中 ${kept} 筆內容不同，已保留現有內容）` : ""),
      );
    } catch {
      notify("匯入失敗：檔案不是有效的 JSON");
    }
  }

  function onLoadSamples() {
    const { added } = importLibrary(SAMPLE_LIBRARY);
    notify(`已載入 ${added} 張範例提示詞`);
  }

  const isEmpty = hydrated && library.prompts.length === 0;
  const filtering = folder !== "all" || activeTags.length > 0 || filter.favoriteOnly;

  return (
    <div className="app">
      <aside className="sidebar">
        <FolderSidebar
          library={library}
          selected={folder}
          onSelect={(f) => setFilter((prev) => ({ ...prev, folder: f }))}
          notify={notify}
        />
      </aside>

      <section className="main" aria-label="提示詞卡片">
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={() => setEditor({ id: null })}>
            ＋ 新增提示詞
          </button>
          <button type="button" className="btn" onClick={() => setSearching(true)}>
            🔍 快速搜尋 <kbd>Ctrl</kbd> <kbd>F</kbd>
          </button>
          <button
            type="button"
            className={`btn ${filter.favoriteOnly ? "btn-on" : ""}`}
            aria-pressed={filter.favoriteOnly}
            onClick={() => setFilter((f) => ({ ...f, favoriteOnly: !f.favoriteOnly }))}
          >
            ★ 最愛
          </button>
          <span className="spacer" />
          <button type="button" className="btn btn-ghost" onClick={() => fileInput.current?.click()}>
            匯入
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onExport}
            disabled={library.prompts.length === 0}
          >
            匯出
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={onImportFile}
          />
        </div>

        {allTags.length > 0 && (
          <div className="tagbar" role="group" aria-label="以標籤篩選">
            {allTags.map(({ tag, count }) => {
              const on = activeTags.some((t) => t.toLowerCase() === tag.toLowerCase());
              return (
                <button
                  key={tag}
                  type="button"
                  className={`chip chip-tag ${on ? "on" : ""}`}
                  aria-pressed={on}
                  onClick={() => toggleTag(tag)}
                >
                  #{tag} <span className="count">{count}</span>
                </button>
              );
            })}
            {activeTags.length > 0 && (
              <button
                type="button"
                className="chip"
                onClick={() => setFilter((f) => ({ ...f, tags: [] }))}
              >
                清除標籤
              </button>
            )}
          </div>
        )}

        {!hydrated ? (
          <p className="muted" aria-busy="true">
            載入中…
          </p>
        ) : isEmpty ? (
          <div className="empty">
            <p className="empty-title">還沒有任何提示詞</p>
            <p className="muted">新增第一張卡片，或載入範例、匯入既有的備份檔。</p>
            <div className="empty-actions">
              <button type="button" className="btn btn-primary" onClick={() => setEditor({ id: null })}>
                ＋ 新增提示詞
              </button>
              <button type="button" className="btn" onClick={onLoadSamples}>
                載入範例
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="muted result-count">
              <span aria-live="polite">
                {filtering ? `符合條件 ${visible.length} 張` : `共 ${visible.length} 張`}
              </span>
              {visible.length > 1 && "　·　拖曳卡片，或用卡片上的 ← → 調整順序"}
            </p>
            {visible.length === 0 ? (
              <p className="muted">這個條件下沒有提示詞。</p>
            ) : (
              <ul
                className="grid"
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverId(null);
                }}
              >
                {visible.map((p, i) => (
                  <PromptCard
                    key={p.id}
                    prompt={p}
                    folderName={folderName(p.folderId)}
                    activeTags={activeTags}
                    position={i}
                    count={visible.length}
                    dragging={dragId === p.id}
                    dropTarget={dragId !== null && dragId !== p.id && overId === p.id}
                    onOpen={(id) => setEditor({ id })}
                    onCopy={onCopy}
                    onToggleFavorite={toggleFavorite}
                    onToggleTag={toggleTag}
                    onMove={onMove}
                    onDragStart={onDragStart}
                    onDragOver={onDragOver}
                    onDrop={onDrop}
                    onDragEnd={endDrag}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      {editor && (
        <PromptEditor
          library={library}
          promptId={editor.id}
          defaultFolderId={folder === "all" || folder === "none" ? null : folder}
          onClose={() => setEditor(null)}
          notify={notify}
        />
      )}

      {searching && (
        <QuickSearch
          library={library}
          onClose={() => setSearching(false)}
          onCopy={onCopy}
          onEdit={(id) => {
            setSearching(false);
            setEditor({ id });
          }}
        />
      )}

      <div className="toast" role="status" aria-live="polite">
        {notice}
      </div>
    </div>
  );
}
