import fitz, json, re, shutil
# the pasted key, before and after, cut from the two real PDFs
for n, o in (('secretraw', 'sec-raw'), ('secret', 'sec-hid')):
    d = fitz.open(f'assets/{n}.pdf'); p = d[0]
    a = p.search_for('My deploy fails')[0]; b = p.search_for('./deploy.sh')[0]
    clip = fitz.Rect(a.x0 - 10, a.y0 - 9, a.x0 + 372, b.y1 + 16)
    p.get_pixmap(matrix=fitz.Matrix(7, 7), clip=clip, alpha=False).save(f'assets/{o}.png')
src = open('../src/brand/icons.ts', encoding='utf-8').read()
src = src[src.index('SITE_ICONS'):]
out = []
for key, name, col in [('chatgpt','ChatGPT','#000000'),('claude','Claude','#c15f3c'),('gemini','Gemini','#1a73e8'),('perplexity','Perplexity','#20808d'),('grok','Grok','#111111'),('deepseek','DeepSeek','#4d6bfe')]:
    m = re.search(r'"%s": ("(?:\\.|[^"\\])*")' % key, src)
    out.append([name, json.loads(m.group(1)).replace('currentColor', col), col])
json.dump(out, open('assets/logos.json', 'w'))
shutil.copy('../public/icon/128.png', 'icon.png')
# the Markdown export is a ZIP (note + images); the film shows the note itself
import zipfile
open('assets/conversation.md', 'wb').write(zipfile.ZipFile('assets/markdown.txt').read('conversation.md'))
