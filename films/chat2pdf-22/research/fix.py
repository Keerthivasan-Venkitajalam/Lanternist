p='film/research/shots.py'
t=open(p,encoding='utf-8').read()
def rep(a,b):
    global t
    assert a in t,a; t=t.replace(a,b)
rep("[7.6, kit.see([0.95, 0, 0.75], { wide: 3.4, yaw: -10, pitch: 64, lift: -0.08 })], [10.5, kit.see([1.1, 0, 0.75], { wide: 3.2, yaw: -16, pitch: 58, lift: -0.08 })]",
    "[7.4, kit.see([0.95, 0, 0.75], { wide: 3.9, yaw: -14, pitch: 46, lift: -0.11 })], [10.5, kit.see([1.0, 0, 0.75], { wide: 3.7, yaw: -20, pitch: 42, lift: -0.11 })]")
a=t.index("shot('end'"); seg=t[a:]
old=r'<p class=\"voice fixed\" data-voice></p>'
assert old in seg
t=t[:a]+seg.replace(old,r'<p class=\"voice fixed\" style=\"left:100px;width:640px;bottom:auto;top:800px;text-align:left\" data-voice></p>')
open(p,'w',encoding='utf-8').write(t)
p='film/research/script.mjs'
s=open(p,encoding='utf-8').read()
a="w('One button, and keys stay hidden',5.2"; assert a in s
open(p,'w',encoding='utf-8').write(s.replace(a,"w('One button, and keys stay hidden',7"))
