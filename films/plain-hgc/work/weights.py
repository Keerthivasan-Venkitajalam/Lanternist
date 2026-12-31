"""Reads the trained weights without importing torch: the .pt file is a zip of raw float32 blocks."""
import collections, json, pickle, sys, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
z = zipfile.ZipFile(ROOT / 'hgcjepa/weights/main.pt')
class U(pickle.Unpickler):
    def find_class(self, m, n):
        if n == 'OrderedDict': return collections.OrderedDict
        if n == '_rebuild_tensor_v2': return lambda st, off, size, stride, *a: (st, off, size, stride)
        if n.endswith('Storage'): return n
        raise pickle.UnpicklingError(m + '.' + n)
    def persistent_load(self, pid): return (pid[1], pid[2], pid[4])
state = U(z.open('model/data.pkl')).load()
if 'state' in state: state = state['state']
layout, blob = [], b''
for name, (st, off, size, stride) in state.items():
    n = 1
    for s in size: n *= s
    want, k = [], 1
    for s in reversed(size): want.insert(0, k); k *= s
    assert st[0] == 'FloatStorage' and tuple(stride) == tuple(want), (name, stride)
    raw = z.read('model/data/' + st[1])
    blob += raw[off * 4:(off + n) * 4]; layout.append([name, n])
out = Path(__file__).parent
(out / 'weights.bin').write_bytes(blob); (out / 'layout.json').write_text(json.dumps(layout))
print(len(layout), len(blob) // 4, 'weights')
