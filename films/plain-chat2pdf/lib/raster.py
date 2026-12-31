import fitz, glob, os, json
out = {}
for f in glob.glob('assets/*.pdf'):
    n = os.path.basename(f)[:-4]
    d = fitz.open(f)
    for i, p in enumerate(d):
        z = 2200 / p.rect.height if n != 'phone' else 2000 / p.rect.height
        if n in ('classic',): z = 3000 / p.rect.height
        p.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save(f'assets/{n}-{i+1}.png')
    print(n, len(d), d[0].rect)
