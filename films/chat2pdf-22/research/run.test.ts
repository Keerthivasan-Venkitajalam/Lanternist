import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { parseConversation } from '../../src/adapters/chatgpt/parse';
import { renderText } from '../../src/export/data';
import { renderMarkdown } from '../../src/export/markdown';
import { DEFAULT_OPTIONS } from '../../src/model/types';
import { redactText } from '../../src/model/redact';
import { renderHtml } from '../../src/export/html';
import { fixture } from '../../tests/helpers';

test('a student keeps one chat', async () => {
  const raw = fixture('chatgpt-conversation.json');
  const conv = parseConversation(raw, 'https://chatgpt.com/c/68ee1d2a-1111-4c2b-9a77-0f0f0f0f0f0f');
  const opts: any = { ...DEFAULT_OPTIONS, includeTimestamps: false, locale: 'en', includeReasoning: true, includeTools: false };
  const md = new TextDecoder().decode((await renderMarkdown(conv, opts)).bytes.slice(0));
  const nodes = Object.keys(raw.mapping).length;
  const mine = redactText('My key is sk-proj-Ab12Cd34Ef56Gh78Ij90Kl12 and password = "hunter2pass"');
  writeFileSync('film/research/export.txt', [
    '$ npx vitest run film/research/run.test.ts',
    `title: ${conv.title}`,
    `nodes in the chat data: ${nodes}; messages in the exported branch: ${conv.messages.length}`,
    `redacted ${mine.count}: ${mine.text}`,
    '',
    new TextDecoder().decode(renderText(conv, opts)),
  ].join('\n'));
  writeFileSync('film/research/chat-export.html', renderHtml(conv, { ...opts, theme: 'light' }));
  writeFileSync('film/research/export-markdown.txt', `$ npx vitest run film/research/run.test.ts\n${md}`);
});
