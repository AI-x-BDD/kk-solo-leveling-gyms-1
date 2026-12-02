export type Prompt = {
  id: string;
  title: string;
  content: string;
  /** null 代表未分類 */
  folderId: string | null;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Folder = {
  id: string;
  name: string;
};

/** 匯入／匯出使用的通用格式（JSON） */
export type Library = {
  app: "prompt-hub";
  version: 1;
  exportedAt?: string;
  folders: Folder[];
  prompts: Prompt[];
};

/** all＝不限資料夾、none＝未分類，其餘為資料夾 id */
export type FolderFilter = "all" | "none" | (string & {});

export type Filter = {
  folder: FolderFilter;
  /** 所有選取的標籤都要符合（AND） */
  tags: string[];
  favoriteOnly: boolean;
  query: string;
};

export const EMPTY_FILTER: Filter = {
  folder: "all",
  tags: [],
  favoriteOnly: false,
  query: "",
};
