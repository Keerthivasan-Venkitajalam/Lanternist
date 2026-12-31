import fitz
p = fitz.open('assets/word.pdf')[0]
z = 2200 / p.rect.height
p.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save('assets/word-1.png')
