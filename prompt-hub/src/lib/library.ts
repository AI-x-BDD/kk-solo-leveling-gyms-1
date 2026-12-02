import type { Filter, Folder, Library, Prompt } from "./types";

export const EMPTY_LIBRARY: Library = {
  app: "prompt-hub",
  version: 1,
  folders: [],
  prompts: [],
};

/** 標籤正規化：去空白、去開頭的 #。 */
export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, "").trim().replace(/\s+/g, " ");
}

/** 把輸入（逗號、頓號、換行分隔）轉成不重複的標籤陣列，大小寫視為相同。 */
export function parseTags(input: string): string[] {
  return dedupeTags(input.split(/[,，、\n]/));
}

export function dedupeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const tag = normalizeTag(raw);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
  }
  return result;
}

function hasTag(prompt: Prompt, tag: string): boolean {
  const key = tag.toLowerCase();
  return prompt.tags.some((t) => t.toLowerCase() === key);
}

/**
 * 依資料夾、標籤、最愛、關鍵字篩選。
 * 結果保留 prompts 陣列的順序——陣列順序就是使用者拖拉排好的手動順序（新增的卡片放在最前面）。
 */
export function filterPrompts(prompts: Prompt[], filter: Filter): Prompt[] {
  const terms = filter.query.toLowerCase().split(/\s+/).filter(Boolean);

  return prompts.filter((p) => {
    if (filter.folder === "none" && p.folderId !== null) return false;
    if (
      filter.folder !== "all" &&
      filter.folder !== "none" &&
      p.folderId !== filter.folder
    ) {
      return false;
    }
    if (filter.favoriteOnly && !p.favorite) return false;
    if (!filter.tags.every((tag) => hasTag(p, tag))) return false;
    if (terms.length > 0) {
      const haystack = `${p.title}\n${p.content}\n${p.tags.join(" ")}`.toLowerCase();
      if (!terms.every((term) => haystack.includes(term))) return false;
    }
    return true;
  });
}

/**
 * 調整卡片順序：把 movedId 移到「可見卡片」中的第 toIndex 位。
 *
 * visibleIds 是畫面上目前看得到（已套用篩選）的卡片 id，依顯示順序排列。
 * 只重排這些可見卡片彼此的相對順序：它們在整個提示詞庫裡原本佔的位置不變，
 * 被篩選隱藏的卡片原地不動。沒有任何變動時回傳原本的陣列（同一個參考）。
 */
export function reorderPrompts(
  prompts: Prompt[],
  visibleIds: string[],
  movedId: string,
  toIndex: number,
): Prompt[] {
  const byId = new Map(prompts.map((p) => [p.id, p]));
  const ids = visibleIds.filter((id) => byId.has(id));
  const from = ids.indexOf(movedId);
  if (from === -1 || toIndex < 0 || toIndex >= ids.length || from === toIndex) return prompts;

  const nextIds = [...ids];
  nextIds.splice(from, 1);
  nextIds.splice(toIndex, 0, movedId);

  const slots = new Set(ids);
  let cursor = 0;
  return prompts.map((p) => (slots.has(p.id) ? byId.get(nextIds[cursor++])! : p));
}

/** 統計標籤出現次數，次數多的在前。 */
export function collectTags(prompts: Prompt[]): { tag: string; count: number }[] {
  const map = new Map<string, { tag: string; count: number }>();
  for (const p of prompts) {
    for (const tag of p.tags) {
      const key = tag.toLowerCase();
      const entry = map.get(key);
      if (entry) entry.count += 1;
      else map.set(key, { tag, count: 1 });
    }
  }
  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-Hant"),
  );
}

export type ParseResult =
  | { ok: true; library: Library }
  | { ok: false; error: string };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function asIso(v: unknown, fallback: string): string {
  return typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : fallback;
}

/** 驗證並清理匯入的資料；格式不符時回傳錯誤訊息。 */
export function parseLibrary(raw: unknown): ParseResult {
  if (!isRecord(raw)) return { ok: false, error: "檔案內容不是有效的提示詞庫格式" };
  if (raw.version !== 1) {
    return { ok: false, error: "不支援的版本，目前只支援 version 1" };
  }
  if (!Array.isArray(raw.prompts)) {
    return { ok: false, error: "缺少 prompts 陣列" };
  }

  const now = new Date().toISOString();

  const folders: Folder[] = [];
  const folderIds = new Set<string>();
  for (const f of Array.isArray(raw.folders) ? raw.folders : []) {
    if (!isRecord(f) || typeof f.id !== "string" || typeof f.name !== "string") continue;
    if (!f.id || !f.name.trim() || folderIds.has(f.id)) continue;
    folderIds.add(f.id);
    folders.push({ id: f.id, name: f.name.trim() });
  }

  const prompts: Prompt[] = [];
  const promptIds = new Set<string>();
  for (const p of raw.prompts) {
    if (!isRecord(p) || typeof p.id !== "string" || !p.id) continue;
    if (typeof p.title !== "string" || typeof p.content !== "string") continue;
    if (promptIds.has(p.id)) continue;
    promptIds.add(p.id);
    const createdAt = asIso(p.createdAt, now);
    prompts.push({
      id: p.id,
      title: p.title,
      content: p.content,
      folderId:
        typeof p.folderId === "string" && folderIds.has(p.folderId) ? p.folderId : null,
      tags: Array.isArray(p.tags)
        ? dedupeTags(p.tags.filter((t): t is string => typeof t === "string"))
        : [],
      favorite: p.favorite === true,
      createdAt,
      updatedAt: asIso(p.updatedAt, createdAt),
    });
  }

  if (prompts.length === 0 && raw.prompts.length > 0) {
    return { ok: false, error: "prompts 內沒有任何有效的提示詞" };
  }

  return {
    ok: true,
    library: { app: "prompt-hub", version: 1, folders, prompts },
  };
}

export type MergeSummary = {
  added: number;
  updated: number;
  skipped: number;
  /**
   * 同 id、更新時間相同但內容不同的提示詞標題（例如手動編輯過匯出的 JSON，沒有同步更新 updatedAt）。
   * 這些會依 strategy 覆蓋（算入 updated）或保留現有內容（算入 skipped）。
   */
  conflicts: string[];
};

/** 遇到衝突時：keep＝保留現有內容、overwrite＝以匯入檔為準。 */
export type ConflictStrategy = "keep" | "overwrite";

function samePromptContent(a: Prompt, b: Prompt): boolean {
  return (
    a.title === b.title &&
    a.content === b.content &&
    a.folderId === b.folderId &&
    a.favorite === b.favorite &&
    a.tags.length === b.tags.length &&
    a.tags.every((t, i) => t === b.tags[i])
  );
}

/**
 * 合併匯入資料：同 id 取較新的版本，其餘新增；不會刪除現有資料。
 * 更新時間相同但內容不同時視為衝突，依 strategy 處理（預設保留現有內容）。
 */
export function mergeLibraries(
  current: Library,
  incoming: Library,
  strategy: ConflictStrategy = "keep",
): { library: Library; summary: MergeSummary } {
  const folders = [...current.folders];
  const knownFolders = new Set(folders.map((f) => f.id));
  for (const f of incoming.folders) {
    if (!knownFolders.has(f.id)) {
      folders.push(f);
      knownFolders.add(f.id);
    }
  }

  const byId = new Map(current.prompts.map((p) => [p.id, p]));
  const summary: MergeSummary = { added: 0, updated: 0, skipped: 0, conflicts: [] };
  for (const p of incoming.prompts) {
    const existing = byId.get(p.id);
    if (!existing) {
      byId.set(p.id, p);
      summary.added += 1;
      continue;
    }
    const incomingTime = Date.parse(p.updatedAt);
    const existingTime = Date.parse(existing.updatedAt);
    if (incomingTime > existingTime) {
      byId.set(p.id, p);
      summary.updated += 1;
    } else if (incomingTime === existingTime && !samePromptContent(p, existing)) {
      summary.conflicts.push(p.title || existing.title || "（未命名）");
      if (strategy === "overwrite") {
        byId.set(p.id, p);
        summary.updated += 1;
      } else {
        summary.skipped += 1;
      }
    } else {
      summary.skipped += 1;
    }
  }

  return {
    library: { ...current, folders, prompts: [...byId.values()] },
    summary,
  };
}

export function serializeLibrary(library: Library): string {
  return JSON.stringify(
    { ...library, exportedAt: new Date().toISOString() },
    null,
    2,
  );
}
