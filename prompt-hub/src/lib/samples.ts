import type { Library } from "./types";

const at = "2026-01-01T00:00:00.000Z";

/** 第一次使用時可一鍵載入的範例，方便試用篩選與快搜。 */
export const SAMPLE_LIBRARY: Library = {
  app: "prompt-hub",
  version: 1,
  folders: [
    { id: "sample-writing", name: "寫作" },
    { id: "sample-dev", name: "程式開發" },
  ],
  prompts: [
    {
      id: "sample-1",
      title: "文章摘要",
      content:
        "請用繁體中文，將以下文章整理成三個重點，每個重點不超過 30 字，最後補一句結論：\n\n{{文章內容}}",
      folderId: "sample-writing",
      tags: ["摘要", "繁體中文"],
      favorite: true,
      createdAt: at,
      updatedAt: at,
    },
    {
      id: "sample-2",
      title: "潤飾語氣",
      content:
        "請保留原意，把下面這段文字改寫成{{語氣：專業／親切／簡潔}}的語氣，並列出你修改的地方：\n\n{{原文}}",
      folderId: "sample-writing",
      tags: ["改寫", "繁體中文"],
      favorite: false,
      createdAt: at,
      updatedAt: at,
    },
    {
      id: "sample-3",
      title: "程式碼審查",
      content:
        "你是資深工程師。請審查下列程式碼，依嚴重程度列出：1) 可能的錯誤 2) 可讀性問題 3) 效能疑慮。每項附上修改建議。\n\n```\n{{程式碼}}\n```",
      folderId: "sample-dev",
      tags: ["review", "程式"],
      favorite: true,
      createdAt: at,
      updatedAt: at,
    },
    {
      id: "sample-4",
      title: "Commit 訊息產生器",
      content:
        "依 Conventional Commits 格式，為以下 diff 撰寫繁體中文 commit 訊息（type(scope): 動詞開頭的描述）：\n\n{{diff}}",
      folderId: "sample-dev",
      tags: ["git", "程式"],
      favorite: false,
      createdAt: at,
      updatedAt: at,
    },
  ],
};
