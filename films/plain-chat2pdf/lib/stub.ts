const store: Record<string, unknown> = {};
const noop = { addListener() {}, removeListener() {} };
export const browser: any = {
  storage: { local: { get: async (k: any) => Object.fromEntries((Array.isArray(k) ? k : [k]).filter((x) => x in store).map((x) => [x, store[x]])), set: async (o: any) => Object.assign(store, o) } },
  tabs: {
    query: async () => [{ id: 1, url: 'https://chatgpt.com/c/68ee1d2a-1111-4c2b-9a77-0f0f0f0f0f0f', title: 'Why sunsets turn red - ChatGPT' }],
    get: async () => ({ id: 1 }),
    sendMessage: async (_: number, m: any) => (m.type === 'c2p:ping' ? { conversation: true, list: true, busy: false } : m.type === 'c2p:outline' ? { ok: true, messages: [] } : {}),
  },
  runtime: { id: 'x', onMessage: noop, getURL: (p: string) => p },
  permissions: { contains: async () => true, request: async () => true },
  commands: { getAll: async () => [] },
  scripting: { executeScript: async () => {} },
  i18n: { getUILanguage: () => 'en' },
};
