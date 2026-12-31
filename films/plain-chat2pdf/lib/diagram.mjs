import { chromium } from '../../../kit3/node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const conv = JSON.parse(readFileSync('lib/conv.json', 'utf8'));
const src = /```mermaid\n([\s\S]*?)```/.exec(conv.messages[1].blocks[0].text)[1].trim();
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome Beta/Application/chrome.exe' });
const p = await b.newPage();
const inter = readFileSync('fonts/Inter-Regular.ttf').toString('base64');
await p.setContent(`<style>@font-face{font-family:Inter;src:url(data:font/ttf;base64,${inter})}body{font-family:Inter}</style><body>Inter</body>`);
await p.addScriptTag({ path: '<home>/Downloads/Chat2pdf/node_modules/mermaid/dist/mermaid.min.js' });
const svg = await p.evaluate(async (src) => {
  await document.fonts.ready;
  mermaid.initialize({ startOnLoad: false, htmlLabels: false, flowchart: { htmlLabels: false }, theme: 'base', themeVariables: { fontFamily: 'Inter', primaryColor: '#e8f4ee', primaryBorderColor: '#0b7a55', primaryTextColor: '#14201b', lineColor: '#5a6761', fontSize: '15px' } });
  return (await mermaid.render('g', src)).svg;
}, src);
const vb = /viewBox="([\d.\- ]+)"/.exec(svg)[1].split(' ').map(Number);
writeFileSync('assets/diagram.svg', svg.replace(/<svg([^>]*?) width="100%"/, `<svg$1 width="${vb[2]}" height="${vb[3]}"`));
console.log(vb);
await b.close();
