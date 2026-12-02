import { useSyncExternalStore } from "react";
import {
  EMPTY_LIBRARY,
  dedupeTags,
  mergeLibraries,
  parseLibrary,
  reorderPrompts,
  type ConflictStrategy,
  type MergeSummary,
} from "./library";
import type { Library, Prompt } from "./types";

const STORAGE_KEY = "prompt-hub:library:v1";

let current: Library | null = null;
const listeners = new Set<() => void>();

function read(): Library {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_LIBRARY;
    const result = parseLibrary(JSON.parse(raw));
    if (result.ok) return result.library;
  } catch {
    // 落到下方備份流程
  }
  // 資料損毀：先備份原文，避免下一次寫入把它覆蓋掉
  try {
    if (raw) localStorage.setItem(`${STORAGE_KEY}:corrupt`, raw);
  } catch {
    // 無法備份就放棄
  }
  return EMPTY_LIBRARY;
}

function getSnapshot(): Library {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): Library {
  return EMPTY_LIBRARY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      current = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** 寫入 localStorage 失敗（例如容量已滿）時回傳 false，記憶體中的資料仍會更新。 */
function commit(next: Library): boolean {
  current = next;
  let saved = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    saved = false;
  }
  listeners.forEach((l) => l());
  return saved;
}

export function useLibrary(): Library {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** 伺服器端為 false、瀏覽器端為 true，用來避免 hydration 前閃現空狀態。 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function newId(): string {
  return crypto.randomUUID();
}

export type PromptInput = {
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  favorite: boolean;
};

export function savePrompt(id: string | null, input: PromptInput): boolean {
  const lib = getSnapshot();
  const now = new Date().toISOString();
  const tags = dedupeTags(input.tags);
  if (id === null) {
    const prompt: Prompt = {
      id: newId(),
      ...input,
      tags,
      createdAt: now,
      updatedAt: now,
    };
    return commit({ ...lib, prompts: [prompt, ...lib.prompts] });
  }
  return commit({
    ...lib,
    prompts: lib.prompts.map((p) =>
      p.id === id ? { ...p, ...input, tags, updatedAt: now } : p,
    ),
  });
}

export function deletePrompt(id: string): boolean {
  const lib = getSnapshot();
  return commit({ ...lib, prompts: lib.prompts.filter((p) => p.id !== id) });
}

/**
 * 調整卡片順序（見 reorderPrompts）。不更新 updatedAt：順序不是內容變更，
 * 也不該讓匯入合併時把它當成「較新的版本」。
 */
export function movePrompt(visibleIds: string[], id: string, toIndex: number): boolean {
  const lib = getSnapshot();
  const prompts = reorderPrompts(lib.prompts, visibleIds, id, toIndex);
  if (prompts === lib.prompts) return true;
  return commit({ ...lib, prompts });
}

/** 切換最愛不更新 updatedAt（與調整順序同理：不是內容變更）。 */
export function toggleFavorite(id: string): boolean {
  const lib = getSnapshot();
  return commit({
    ...lib,
    prompts: lib.prompts.map((p) =>
      p.id === id ? { ...p, favorite: !p.favorite } : p,
    ),
  });
}

export function addFolder(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const lib = getSnapshot();
  const existing = lib.folders.find((f) => f.name === trimmed);
  if (existing) return existing.id;
  const id = newId();
  commit({ ...lib, folders: [...lib.folders, { id, name: trimmed }] });
  return id;
}

export function renameFolder(id: string, name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return false;
  const lib = getSnapshot();
  return commit({
    ...lib,
    folders: lib.folders.map((f) => (f.id === id ? { ...f, name: trimmed } : f)),
  });
}

/** 刪除資料夾時，其中的提示詞移到「未分類」，不會被刪除。 */
export function deleteFolder(id: string): boolean {
  const lib = getSnapshot();
  return commit({
    ...lib,
    folders: lib.folders.filter((f) => f.id !== id),
    prompts: lib.prompts.map((p) => (p.folderId === id ? { ...p, folderId: null } : p)),
  });
}

export function importLibrary(
  incoming: Library,
  strategy: ConflictStrategy = "keep",
): MergeSummary {
  const { library, summary } = mergeLibraries(getSnapshot(), incoming, strategy);
  commit(library);
  return summary;
}

export function getLibrary(): Library {
  return getSnapshot();
}
