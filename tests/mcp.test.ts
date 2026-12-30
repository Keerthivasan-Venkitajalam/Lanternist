// Talks to the built server as an agent does: another process, over standard input and output.
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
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
  expect(tools.map((t) => t.name)).toEqual(['start', 'next', 'submit', 'look', 'photograph', 'guide', 'render', 'status']);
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
it('needs nothing but the folder the agent works in, and takes an object that was sent as a text', async () => {
  const c = new Client({ name: 'test', version: '1' }),
    at = mkdtempSync(join(tmpdir(), 'lanternist-m-'));
  writeFileSync(join(at, 'a.js'), 'export const a = 1;\n');
  await c.connect(new StdioClientTransport({ command: process.execPath, args: [resolve('dist/cli.mjs'), 'mcp'], cwd: at }));
  const a = (await c.callTool({ name: 'start', arguments: { wish: 'one minute' } })) as R;
  expect(a.content[0]!.text).toContain('Step 1 of 10');
  expect(existsSync(join(at, 'film', 'state.json'))).toBe(true);
  const b = (await c.callTool({ name: 'submit', arguments: { data: '```json\n{ "product": "x" }\n```' } })) as R;
  expect(b.content[0]!.text).toContain('mechanism');
  const d = (await c.callTool({ name: 'submit', arguments: { data: 'product: x' } })) as R;
  expect(d.content[0]!.text).toContain('Send it as an object');
  const h = (await c.callTool({ name: 'start', arguments: { project: homedir() } })) as R;
  expect(h.content[0]!.text).toContain('everything on this computer');
  await c.close();
});
