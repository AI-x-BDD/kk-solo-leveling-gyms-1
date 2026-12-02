"use client";

import { useState, type FormEvent } from "react";
import { copyText } from "@/lib/clipboard";
import { collectTags, dedupeTags, parseTags } from "@/lib/library";
import { addFolder, deletePrompt, savePrompt } from "@/lib/store";
import type { Library } from "@/lib/types";
import { Modal } from "./Modal";

type PromptEditorProps = {
  library: Library;
  /** null 代表新增 */
  promptId: string | null;
  /** 新增時預設放進的資料夾 */
  defaultFolderId: string | null;
  onClose: () => void;
  notify: (message: string) => void;
};

export function PromptEditor({
  library,
  promptId,
  defaultFolderId,
  onClose,
  notify,
}: PromptEditorProps) {
  const existing = promptId ? library.prompts.find((p) => p.id === promptId) : undefined;

  const [title, setTitle] = useState(existing?.title ?? "");
  const [content, setContent] = useState(existing?.content ?? "");
  const [folderId, setFolderId] = useState<string>(
    existing ? (existing.folderId ?? "") : (defaultFolderId ?? ""),
  );
  const [newFolder, setNewFolder] = useState("");
  const [tagsText, setTagsText] = useState(existing?.tags.join(", ") ?? "");
  const [favorite, setFavorite] = useState(existing?.favorite ?? false);
  const [error, setError] = useState("");

  const currentTags = parseTags(tagsText);
  const currentKeys = new Set(currentTags.map((t) => t.toLowerCase()));
  const suggestions = collectTags(library.prompts)
    .map((t) => t.tag)
    .filter((t) => !currentKeys.has(t.toLowerCase()))
    .slice(0, 8);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      setError("標題與內容至少要填一項");
      return;
    }
    const createdFolderId = newFolder.trim() ? addFolder(newFolder) : null;
    const saved = savePrompt(promptId, {
      title: title.trim(),
      content,
      folderId: createdFolderId ?? (folderId || null),
      tags: currentTags,
      favorite,
    });
    notify(saved ? "已儲存" : "已更新畫面，但瀏覽器儲存空間寫入失敗，請先匯出備份");
    onClose();
  }

  async function onCopy() {
    notify((await copyText(content)) ? "已複製到剪貼簿" : "複製失敗，請手動選取文字");
  }

  function onDelete() {
    if (!promptId) return;
    if (!window.confirm(`確定要刪除「${title || "未命名"}」嗎？此動作無法復原。`)) return;
    deletePrompt(promptId);
    notify("已刪除");
    onClose();
  }

  return (
    <Modal label={promptId ? "編輯提示詞" : "新增提示詞"} onClose={onClose}>
      <form className="form" onSubmit={onSubmit}>
        <h2 className="modal-title">{promptId ? "編輯提示詞" : "新增提示詞"}</h2>

        <label className="field">
          <span>標題</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：文章摘要"
            autoFocus
          />
        </label>

        <label className="field">
          <span>內容</span>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={9}
            placeholder="貼上你的提示詞…"
          />
        </label>

        <div className="field-row">
          <label className="field">
            <span>資料夾</span>
            <select value={folderId} onChange={(e) => setFolderId(e.target.value)}>
              <option value="">未分類</option>
              {library.folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>或建立新資料夾</span>
            <input
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              placeholder="輸入名稱"
            />
          </label>
        </div>

        <label className="field">
          <span>標籤（以逗號分隔）</span>
          <input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="例如：摘要, 繁體中文"
          />
        </label>
        {suggestions.length > 0 && (
          <div className="suggest" aria-label="常用標籤">
            {suggestions.map((tag) => (
              <button
                key={tag}
                type="button"
                className="chip chip-tag"
                onClick={() => setTagsText(dedupeTags([...currentTags, tag]).join(", "))}
              >
                +#{tag}
              </button>
            ))}
          </div>
        )}

        <label className="check">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
          />
          <span>標記為最愛 ★</span>
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          {promptId && (
            <button type="button" className="btn btn-danger" onClick={onDelete}>
              刪除
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn btn-ghost" onClick={onCopy}>
            複製內容
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            取消
          </button>
          <button type="submit" className="btn btn-primary">
            儲存
          </button>
        </div>
      </form>
    </Modal>
  );
}
