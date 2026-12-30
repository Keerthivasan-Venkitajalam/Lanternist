# The same made-up letter as a grey, slightly tilted scan: a page picture with no text in it.
import re
src=open('research/make-letter.py',encoding='utf8').read()
ns={};exec(src.split('def esc')[0],ns)
rows=''.join(f'<text x="{x}" y="{842-y}" font-size="{s}" font-weight="{700 if f=="F2" else 400}">{t}</text>' for f,s,x,y,t in ns['items'])
open('research/scan.html','w',encoding='utf8').write(f'<meta charset="utf-8"><body style="margin:0;background:#d6d4cf"><svg width="1190" height="1684" viewBox="0 0 595 842" style="display:block;font-family:Arial;fill:#333"><filter id="n"><feTurbulence baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .3  0 0 0 0 .3  0 0 0 .35 0"/></filter><g transform="rotate(.8 297 421)">{rows}<path d="M62 410H440M62 330H440" stroke="#777" stroke-width=".8"/></g><rect width="595" height="842" filter="url(#n)"/></svg>')
