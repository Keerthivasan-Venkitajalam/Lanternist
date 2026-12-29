// Talks to the built server as an agent does: another process, over standard input and output.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, expect, it } from 'vitest';

const client = new Client({ name: 'test', version: '1' });
const dir = mkdtempSync(join(tmpdir(), 'lanternist-m-'));
type R = { content: { type: string; text?: string }[]; isError?: boolean };
beforeAll(async () => {
  writeFileSync(join(dir, 'a.js'), 'export const a = 1;\n');
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['dist/cli.mjs', 'mcp'] }));
});
afterAll(() => client.close());
it('offers seven tools, each with a description', async () => {
  const { tools } = await client.listTools();
  expect(tools.map((t) => t.name)).toEqual(['start', 'next', 'submit', 'look', 'guide', 'render', 'status']);
  for (const t of tools) expect(t.description!.length).toBeGreaterThan(20);
  expect(client.getInstructions()!.length).toBeLessThan(1000);
});
it('walks: a card comes back, and a wrong answer is an error with the reason', async () => {
  const a = (await client.callTool({ name: 'start', arguments: { project: dir } })) as R;
  expect(a.content[0]!.text).toContain('Step 1 of 10');
  const b = (await client.callTool({ name: 'submit', arguments: { project: dir, data: { product: 'x' } } })) as R;
  expect(b.isError).toBe(true);
  expect(b.content[0]!.text).toContain('mechanism');
  const c = (await client.callTool({ name: 'start', arguments: { project: 'relative/path' } })) as R;
  expect(c.isError).toBe(true);
  const g = (await client.callTool({ name: 'guide', arguments: { topic: 'recipes' } })) as R;
  expect(g.content[0]!.text).toContain('balance');
});
