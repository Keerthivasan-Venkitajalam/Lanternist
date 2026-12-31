import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createTypstCompiler, loadFonts } from '@myriaddreamin/typst.ts';
import { renderPdf } from '../../src/engine/pdf';
import { renderHtml } from '../../src/export/html';
import { renderMarkdown } from '../../src/export/markdown';
import { renderDocx } from '../../src/export/docx';
import { redactConversation } from '../../src/model/redact';
import { PROFILES } from '../../src/model/reading';
import { DEFAULT_OPTIONS } from '../../src/model/types';

export async function main(film: string, nm: string, raster: (svg: string, px: number) => Promise<Uint8Array>) {
  const conv = JSON.parse(readFileSync(`${film}/lib/conv.json`, 'utf8'));
  const svg = readFileSync(`${film}/assets/diagram.svg`);
  const source = /```mermaid\n([\s\S]*?)```/.exec(conv.messages[1].blocks[0].text)![1].trim();
  conv.assets.d1 = { id: 'd1', name: 'diagram.svg', mimeType: 'image/svg+xml', data: new Uint8Array(svg) };
  conv.diagrams = { [source]: 'd1' };
  const fonts = readdirSync(`${film}/fonts`).map((f) => new Uint8Array(readFileSync(`${film}/fonts/${f}`)));
  const wasm = readFileSync(`${nm}/@myriaddreamin/typst-ts-web-compiler/pkg/typst_ts_web_compiler_bg.wasm`);
  const c = createTypstCompiler();
  await c.init({ getModule: () => wasm, beforeBuild: [loadFonts(fonts, { assets: false })] });
  const base = { ...DEFAULT_OPTIONS, includeTimestamps: false };
  const pdf = async (name: string, o: object, cv = conv) => {
    const r = await renderPdf(cv, { ...base, ...o } as any, c as any);
    writeFileSync(`${film}/assets/${name}.pdf`, r.pdf);
    console.log(name, r.pdf.length, JSON.stringify(r.fallbacks), r.warnings.slice(0, 4).join(' | '));
  };
  await pdf('classic', {});
  for (const look of ['studio', 'academic', 'editorial', 'terminal']) await pdf(look, { look, theme: look === 'terminal' ? 'dark' : 'light' });
  await pdf('dyslexia', { reading: PROFILES.dyslexia.options });
  await pdf('phone', { paper: 'phone' });
  const secret = { id: 's', title: 'Deploy script help', source: 'claude', assets: {}, messages: [
    { id: 'u', role: 'user', blocks: [{ type: 'markdown', text: 'My deploy fails. Here is the config:\n\n```bash\nexport API_KEY="sk-proj-Qm3vT8aLpW2xR7nKd9YbHs4Jc6ZfUe1G"\nexport REGION="ap-south-1"\n./deploy.sh --prod\n```' }] },
    { id: 'r', role: 'assistant', blocks: [{ type: 'markdown', text: 'The region is fine. Check that the script has permission to run: `chmod +x deploy.sh`.' }] },
  ] };
  const red = redactConversation(secret as any);
  console.log('redacted', red.count);
  await pdf('secret', {}, red.conversation as any);
  await pdf('secretraw', { hideSecrets: false }, secret as any);
  writeFileSync(`${film}/assets/sunset.html`, renderHtml(conv, { ...base, format: 'html' }));
  const md = await renderMarkdown(conv, { ...base, format: 'markdown' });
  writeFileSync(`${film}/assets/markdown.txt`, (md as any).markdown ?? (md as any).bytes ?? JSON.stringify(Object.keys(md)));
  const file = (f: string) => new Uint8Array(readFileSync(`${film}/fonts/${f}`));
  const d = await renderDocx(conv, { ...base, format: 'docx' }, { convertImage: (data) => raster(new TextDecoder().decode(data), 1180), rasterise: raster, fontFiles: { regular: file('Inter-Regular.ttf'), bold: file('Inter-Bold.ttf'), italic: file('Inter-Italic.ttf') }, monoFiles: { regular: file('JetBrainsMono-Regular.ttf') } });
  writeFileSync(`${film}/assets/sunset.docx`, d.bytes);
  console.log('docx', d.bytes.length, JSON.stringify(d.fallbacks), Object.keys(md));
}
