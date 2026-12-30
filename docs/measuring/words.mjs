import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs';
const B='../../../', I=(p)=>import(pathToFileURL(B+p).href);
const wc=(s)=>(s.replace(/[“”"—]/g,'').match(/[\p{L}\p{N}’'.,$%-]*[\p{L}\p{N}][\p{L}\p{N}’'.,$%-]*/gu)||[]).length;
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(p*s.length))].toFixed(2)};
const srt=(f)=>readFileSync(B+f,'utf8').replace(/\r/g,'');
const rep=(n,cues,end)=>{ // cues: from,to,text
  const words=cues.reduce((a,c)=>a+wc(c[2]),0), talk=cues.reduce((a,c)=>a+c[1]-c[0],0), gaps=cues.slice(1).map((c,i)=>c[0]-cues[i][1]);
  const sent=cues.flatMap(c=>c[2].split(/(?<=[.?!])\s+/)).map(wc);
  console.log(n,'| cues',cues.length,'words',words,'film',end.toFixed(1),'talk',talk.toFixed(1),'talkshare',(talk/end).toFixed(2),'wps talking',(words/talk).toFixed(2),'wps film',(words/end).toFixed(2),'| gaps med',q(gaps,.5),'p10',q(gaps,.1),'p90',q(gaps,.9),'max',Math.max(...gaps).toFixed(1),'share>=.5',(gaps.filter(g=>g>=.5).length/gaps.length).toFixed(2),'| sent words med',q(sent,.5),'p90',q(sent,.9),'max',Math.max(...sent),'| first word at',cues[0][0],'tail',(end-cues.at(-1)[1]).toFixed(1));
};
{const {CUES}=await I('wicketgate/promo/linkedin/voice/cues.mjs'),{END,START}=await I('wicketgate/promo/linkedin/beats.mjs');rep('wicket',CUES.map(c=>[c.at,c.at+c.to-c.from,c.says]),END);console.log(START,END);}
{const {CUES}=await I('fhe-vault-audit/promo/film/cues.mjs'),{END,S,SAYS,film}=await I('fhe-vault-audit/promo/film/beats.mjs');rep('vault',CUES.map(c=>[c.at,c.at+c.to-c.from,c.says]),END);const d=SAYS.map(s=>film(s[1])-film(s[0])),w=SAYS.map(s=>wc(s[2].join(' ')+' '+(s[4]||'')));console.log('screen text dur med',q(d,.5),'min',q(d,0),'max',q(d,1),'words med',q(w,.5),'max',q(w,1),'s per word med',q(d.map((x,i)=>x/w[i]),.5),'min',q(d.map((x,i)=>x/w[i]),0));}
{const {LINES,T,END}=await I('hgc-jepa/promo/film/lines.mjs');rep('hgc',LINES.map(l=>[T[l.id].from,T[l.id].to,l.says]),END);}
{const {LINES,T,END}=await I('project-root/promo/film/first-cut/lines.mjs');rep('first(captions, no voice)',LINES.map(l=>[T[l.id].from,T[l.id].to,l.text]),END);const w=LINES.map(l=>wc(l.text));console.log('caption words med',q(w,.5),'max',q(w,1));}
{const v=srt('project-root/promo/film/critwall.vtt'),{LENGTH,SCENES}=await I('project-root/promo/film/lines.mjs');const src=readFileSync(B+'project-root/promo/film/voice.mjs','utf8');
 const heard=JSON.parse(readFileSync(B+'project-root/promo/film/voice/take-1.json','utf8'));const SAY=eval('({'+src.match(/const SAY = \{([\s\S]*?)\n\};/)[1]+'})');const S=Object.fromEntries(SCENES.map(s=>[s.id,s.start]));
 const pl=(s)=>s.toLowerCase().replace(/[^a-z]/g,'');let w=0;const cues=[];for(const[id,l]of Object.entries(SAY))for(const[t,x]of l){let g='',a=w;while(g.length<pl(x).length-1&&w<heard.length)g+=pl(heard[w++][0]);cues.push([S[id]+t,S[id]+t+heard[w-1][2]-heard[a][1],x]);}rep('vercel',cues,LENGTH);console.log(SCENES.map(s=>s.id+' '+s.start+'+'+s.seconds).join(', '));}
{const {LENGTH,SCENES}=await I('project-root/promo/film/doll-house/lines.mjs');const w=SCENES.reduce((a,s)=>a+wc(s.says),0);console.log('doll words',w,LENGTH,(w/LENGTH).toFixed(2),SCENES.map(s=>s.id+' '+s.start.toFixed(1)+'+'+s.seconds.toFixed(1)).join(', '));}
for(const [n,f] of [['wicket','wicketgate/promo/linkedin/post-short.md'],['wicketlong','wicketgate/promo/linkedin/post.md'],['vault','fhe-vault-audit/promo/film/post.md'],['hgc','hgc-jepa/promo/film/post.md'],['vercel','project-root/promo/film/post.md'],['doll','project-root/promo/film/doll-house/post.md'],['first','project-root/promo/film/first-cut/post.md']]){const t=readFileSync(B+f,'utf8');console.log(n,'post words',wc(t),'emdash',(t.match(/—/g)||[]).length,'I/my/we',(t.match(/\b(I|my|we|our)\b/g)||[]).length);}
