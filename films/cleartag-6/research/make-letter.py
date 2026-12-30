# A hospital letter made up for the film. Lines are drawn in the order somebody might add them, not the order they are read.
H,B='F1','F2'
items=[(H,12,70,70,'Questions? Ring the ward on 555 0142.'),
 (H,13,70,190,'If these times are missed, your operation will be cancelled.'),
 (H,13,82,330,'\u2022 Stop blood thinners on Monday 11 January'),(H,13,82,310,'\u2022 Take blood pressure tablets as usual'),(H,13,82,290,'\u2022 Bring all your medicines with you'),
 (B,17,70,362,'Your medicines'),
 (B,13,70,520,'What'),(B,13,220,520,'Stop at'),(H,13,70,494,'Food'),(H,13,220,494,'Midnight on Wednesday'),(H,13,70,468,'Milk'),(H,13,220,468,'Midnight on Wednesday'),(H,13,70,442,'Water'),(H,13,220,442,'6 in the morning on Thursday'),
 (B,17,70,558,'Food and drink'),
 (H,13,70,640,'Your operation is on Thursday 14 January.'),(H,13,70,620,'Please read all of this letter.'),
 (H,11,70,780,'Riverside Day Surgery'),
 (B,28,70,710,'Before your operation')]
def esc(t): return t.replace('\\','\\\\').replace('(','\\(').replace(')','\\)')
stream=''.join(f'BT /{f} {s} Tf {x} {y} Td ({esc(t)}) Tj ET\n' for f,s,x,y,t in items)
stream+='0.6 G 62 432 m 440 432 l S 62 512 m 440 512 l S\n'
data=stream.encode('cp1252')
objs=[b'<</Type/Catalog/Pages 2 0 R>>',b'<</Type/Pages/Kids[3 0 R]/Count 1>>',
 b'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>>>',
 b'<</Length %d>>stream\n'%len(data)+data+b'endstream',
 b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>']
out=b'%PDF-1.7\n';off=[]
for i,o in enumerate(objs,1):
    off.append(len(out));out+=b'%d 0 obj\n'%i+o+b'\nendobj\n'
x=len(out);out+=b'xref\n0 %d\n0000000000 65535 f \n'%(len(objs)+1)+b''.join(b'%010d 00000 n \n'%n for n in off)
out+=b'trailer\n<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF'%(len(objs)+1,x)
open('research/surgery-letter.pdf','wb').write(out)
open('research/drawn-order.txt','w',encoding='utf8').write('$ python film/research/make-letter.py   (the order in which the letter draws its lines)\n'+''.join(f'{i}. {t[4]}\n' for i,t in enumerate(items,1)))
