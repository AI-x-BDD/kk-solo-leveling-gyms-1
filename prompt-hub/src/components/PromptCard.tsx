"use client";

import type { Prompt } from "@/lib/types";

type PromptCardProps = {
  prompt: Prompt;
  folderName: string | null;
  activeTags: string[];
  onOpen: (id: string) => void;
  onCopy: (prompt: Prompt) => void;
  onToggleFavorite: (id: string) => void;
  onToggleTag: (tag: string) => void;
};

export function PromptCard({
  prompt,
  folderName,
  activeTags,
  onOpen,
  onCopy,
  onToggleFavorite,
  onToggleTag,
}: PromptCardProps) {
  const activeKeys = new Set(activeTags.map((t) => t.toLowerCase()));

  return (
    <li className="card">
      <div className="card-head">
        <h3 className="card-title">
          <button type="button" className="card-open" onClick={() => onOpen(prompt.id)}>
            {prompt.title || "（未命名）"}
          </button>
        </h3>
        <button
          type="button"
          className={`icon-btn star ${prompt.favorite ? "on" : ""}`}
          aria-pressed={prompt.favorite}
          aria-label={prompt.favorite ? "取消最愛" : "加入最愛"}
          onClick={() => onToggleFavorite(prompt.id)}
        >
          {prompt.favorite ? "★" : "☆"}
        </button>
      </div>

      <p className="card-content">{prompt.content}</p>

      <div className="card-meta">
        {folderName && <span className="chip chip-folder">📁 {folderName}</span>}
        {prompt.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`chip chip-tag ${activeKeys.has(tag.toLowerCase()) ? "on" : ""}`}
            aria-pressed={activeKeys.has(tag.toLowerCase())}
            onClick={() => onToggleTag(tag)}
          >
            #{tag}
          </button>
        ))}
      </div>

      <div className="card-actions">
        <button type="button" className="btn btn-small" onClick={() => onCopy(prompt)}>
          複製
        </button>
        <button type="button" className="btn btn-small btn-ghost" onClick={() => onOpen(prompt.id)}>
          編輯
        </button>
      </div>
    </li>
  );
}
