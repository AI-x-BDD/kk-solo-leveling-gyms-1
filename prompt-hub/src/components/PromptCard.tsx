"use client";

import type { DragEvent } from "react";
import type { Prompt } from "@/lib/types";

type PromptCardProps = {
  prompt: Prompt;
  folderName: string | null;
  activeTags: string[];
  /** 在目前可見卡片中的位置（從 0 起算）與總數，用來停用最前／最後的移動按鈕 */
  position: number;
  count: number;
  dragging: boolean;
  dropTarget: boolean;
  onOpen: (id: string) => void;
  onCopy: (prompt: Prompt) => void;
  onToggleFavorite: (id: string) => void;
  onToggleTag: (tag: string) => void;
  /** direction：-1 往前移一位、1 往後移一位 */
  onMove: (id: string, direction: -1 | 1) => void;
  onDragStart: (e: DragEvent<HTMLLIElement>, id: string) => void;
  onDragOver: (e: DragEvent<HTMLLIElement>, id: string) => void;
  onDrop: (e: DragEvent<HTMLLIElement>, id: string) => void;
  onDragEnd: () => void;
};

export function PromptCard({
  prompt,
  folderName,
  activeTags,
  position,
  count,
  dragging,
  dropTarget,
  onOpen,
  onCopy,
  onToggleFavorite,
  onToggleTag,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: PromptCardProps) {
  const activeKeys = new Set(activeTags.map((t) => t.toLowerCase()));
  const name = prompt.title || "未命名";
  const sortable = count > 1;

  return (
    <li
      className={`card ${sortable ? "sortable" : ""} ${dragging ? "dragging" : ""} ${dropTarget ? "drop-target" : ""}`}
      data-prompt-id={prompt.id}
      draggable={sortable}
      onDragStart={(e) => onDragStart(e, prompt.id)}
      onDragOver={(e) => onDragOver(e, prompt.id)}
      onDrop={(e) => onDrop(e, prompt.id)}
      onDragEnd={onDragEnd}
    >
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
        {sortable && (
          <span className="card-move" role="group" aria-label={`調整「${name}」的順序`}>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              data-move="prev"
              title="往前移一位（也可以直接拖曳卡片）"
              aria-label={`將「${name}」往前移一位`}
              disabled={position === 0}
              onClick={() => onMove(prompt.id, -1)}
            >
              ←
            </button>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              data-move="next"
              title="往後移一位（也可以直接拖曳卡片）"
              aria-label={`將「${name}」往後移一位`}
              disabled={position === count - 1}
              onClick={() => onMove(prompt.id, 1)}
            >
              →
            </button>
          </span>
        )}
      </div>
    </li>
  );
}
