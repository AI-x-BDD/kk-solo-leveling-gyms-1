"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { collectTags, filterPrompts } from "@/lib/library";
import type { Library, Prompt } from "@/lib/types";
import { Modal } from "./Modal";

type QuickSearchProps = {
  library: Library;
  onClose: () => void;
  onCopy: (prompt: Prompt) => void;
  onEdit: (id: string) => void;
};

export function QuickSearch({ library, onClose, onCopy, onEdit }: QuickSearchProps) {
  const [query, setQuery] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const activeRef = useRef<HTMLLIElement>(null);

  const allTags = collectTags(library.prompts);
  const results = filterPrompts(library.prompts, {
    folder: "all",
    tags,
    favoriteOnly,
    query,
  });
  const active = Math.min(index, Math.max(results.length - 1, 0));
  const folderName = (id: string | null) =>
    id ? (library.folders.find((f) => f.id === id)?.name ?? null) : null;

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [active, results.length]);

  function toggleTag(tag: string) {
    const key = tag.toLowerCase();
    setTags((prev) =>
      prev.some((t) => t.toLowerCase() === key)
        ? prev.filter((t) => t.toLowerCase() !== key)
        : [...prev, tag],
    );
    setIndex(0);
  }

  function pick(prompt: Prompt) {
    onCopy(prompt);
    onClose();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex(Math.min(active + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex(Math.max(active - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      pick(results[active]);
    }
  }

  return (
    <Modal label="快速搜尋提示詞" onClose={onClose} className="modal-search">
      <div onKeyDown={onKeyDown}>
        <input
          className="search-input"
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="quick-results"
          aria-activedescendant={results[active] ? `qs-${results[active].id}` : undefined}
          aria-label="搜尋標題、內容或標籤"
          placeholder="搜尋標題、內容或標籤…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          autoFocus
        />

        <div className="search-filters">
          <button
            type="button"
            className={`chip chip-fav ${favoriteOnly ? "on" : ""}`}
            aria-pressed={favoriteOnly}
            onClick={() => {
              setFavoriteOnly((v) => !v);
              setIndex(0);
            }}
          >
            ★ 只看最愛
          </button>
          {allTags.map(({ tag }) => {
            const on = tags.some((t) => t.toLowerCase() === tag.toLowerCase());
            return (
              <button
                key={tag}
                type="button"
                className={`chip chip-tag ${on ? "on" : ""}`}
                aria-pressed={on}
                onClick={() => toggleTag(tag)}
              >
                #{tag}
              </button>
            );
          })}
        </div>

        <ul id="quick-results" className="search-results" role="listbox" aria-label="搜尋結果">
          {results.length === 0 && <li className="search-empty">沒有符合的提示詞</li>}
          {results.map((p, i) => (
            <li
              key={p.id}
              id={`qs-${p.id}`}
              ref={i === active ? activeRef : undefined}
              role="option"
              aria-selected={i === active}
              className={`search-row ${i === active ? "on" : ""}`}
              onMouseEnter={() => setIndex(i)}
              onClick={() => pick(p)}
            >
              <div className="search-row-main">
                <span className="search-row-title">
                  {p.favorite && <span className="star on">★ </span>}
                  {p.title || "（未命名）"}
                </span>
                <span className="search-row-snippet">{p.content}</span>
              </div>
              <div className="search-row-side">
                {folderName(p.folderId) && <span className="chip">📁 {folderName(p.folderId)}</span>}
                <button
                  type="button"
                  className="btn btn-small btn-ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(p.id);
                  }}
                >
                  編輯
                </button>
              </div>
            </li>
          ))}
        </ul>

        <p className="search-hint">
          <kbd>↑</kbd> <kbd>↓</kbd> 選擇 · <kbd>Enter</kbd> 複製並關閉 · <kbd>Esc</kbd> 關閉
        </p>
      </div>
    </Modal>
  );
}
