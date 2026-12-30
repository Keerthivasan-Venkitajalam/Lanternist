# Reads the untagged PDF's text in the order it is drawn (content stream), to check what the film claims.
import re, zlib, sys
d = open(sys.argv[1], 'rb').read()
objs = {int(m[1]): m[2] for m in re.finditer(rb'(\d+) 0 obj(.*?)endobj', d, re.S)}
def stream(o):
    m = re.search(rb'stream\r?\n(.*?)\r?\nendstream', objs[o], re.S)
    try: return zlib.decompress(m[1])
    except Exception: return m[1]
def cmap(o):
    t = stream(o).decode('latin1'); u = {}
    for blk in re.findall(r'beginbfchar(.*?)endbfchar', t, re.S):
        for a, b in re.findall(r'<(\w+)>\s*<(\w+)>', blk): u[int(a, 16)] = bytes.fromhex(b).decode('utf-16-be')
    for blk in re.findall(r'beginbfrange(.*?)endbfrange', t, re.S):
        for a, b, c in re.findall(r'<(\w+)>\s*<(\w+)>\s*<(\w+)>', blk):
            for i in range(int(a, 16), int(b, 16) + 1): u[i] = chr(int(c, 16) + i - int(a, 16))
    return u
fonts = {}
for o, body in objs.items():
    for name, ref in re.findall(rb'/(F\d+) (\d+) 0 R', body):
        tu = re.search(rb'/ToUnicode (\d+) 0 R', objs[int(ref)])
        if tu: fonts[name.decode()] = cmap(int(tu[1]))
page = next(b for b in objs.values() if re.search(rb'/Type /Page\b', b))
c = stream(int(re.search(rb'/Contents (\d+) 0 R', page)[1])).decode('latin1')
out, font = [], None
for bt in re.findall(r'BT(.*?)ET', c, re.S):
    s = ''
    for m in re.finditer(r'/(F\d+) [\d.]+ Tf|<(\w+)>', bt):
        if m[1]: font = m[1]
        else: s += ''.join(fonts[font].get(int(m[2][i:i+4], 16), '?') for i in range(0, len(m[2]), 4))
    out.append(s)
open(sys.argv[2], 'w', encoding='utf8').write('\n'.join(out))
sys.stdout.reconfigure(encoding='utf-8'); print('\n'.join(out))
