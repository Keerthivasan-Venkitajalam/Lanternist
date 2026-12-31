# Sharp close-up pieces of the real PDF page, and the positions of its words.
import fitz, json
d = fitz.open('assets/classic.pdf'); p = d[0]; k = 3000 / p.rect.height
R = {'eq': [760, 1250, 1360, 1362], 'code': [195, 1712, 1925, 2020], 'dia': [268, 2045, 1852, 2520], 'text': [195, 1055, 1925, 1250]}
for n, r in R.items():
    clip = fitz.Rect(*[v / k for v in r])
    z = min(2400 / clip.width, 14)
    p.get_pixmap(matrix=fitz.Matrix(z, z), clip=clip, alpha=False).save(f'assets/hi-{n}.png')
words = [[round(v * k, 1) for v in w[:4]] + [w[4], w[5], w[6]] for w in p.get_text('words')]
json.dump({'patches': R, 'words': words, 'toc': d.get_toc()}, open('assets/page.json', 'w'), ensure_ascii=True)
