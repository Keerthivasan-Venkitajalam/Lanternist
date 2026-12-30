import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import {spawn} from 'node:child_process';
const root=path.resolve('..','.output','chrome-mv3');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.wasm':'application/wasm','.png':'image/png','.json':'application/json','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})});
await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const prof=path.resolve('research/profile2');
const br=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--remote-debugging-port=9334','--user-data-dir='+prof,'--window-size=1500,900','--no-first-run','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(o=>setTimeout(o,ms));
let tabs; for(let i=0;i<50;i++){try{tabs=await (await fetch('http://127.0.0.1:9334/json')).json();if(tabs.find(t=>t.type==='page'))break}catch{}await sleep(200)}
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(o=>ws.onopen=o);
let id=0;const wait=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Page.javascriptDialogOpening')send('Page.handleJavaScriptDialog',{accept:true});if(wait.has(d.id)){wait.get(d.id)(d);wait.delete(d.id)}};
const send=(method,params={})=>new Promise(o=>{const i=++id;wait.set(i,o);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result?.result?.value;
await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1476,height:860,deviceScaleFactor:1.5,mobile:false});
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]});
const shot=async n=>{await sleep(900);const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('assets/'+n+'.png',Buffer.from(r.result.data,'base64'))};
const log=[];const save=()=>fs.writeFileSync('research/scan-run.txt','$ node film/research/capture.mjs   (the built extension in .output/chrome-mv3, run in headless Edge)\n\n'+log.join('\n\n'));const note=async(n,e)=>{const t=await ev(e);log.push('## '+n+'\n'+t);save();console.log('saved',n)};
const open=async file=>{await send('Page.navigate',{url:'about:blank'});await sleep(500);await send('Page.navigate',{url:`http://127.0.0.1:${srv.address().port}/studio.html`});await sleep(1500);const {result:{root:d}}=await send('DOM.getDocument');const {result:{nodeId}}=await send('DOM.querySelector',{nodeId:d.nodeId,selector:'#file'});await send('DOM.setFileInputFiles',{nodeId,files:[path.resolve('..',file)]});await sleep(5000)};
const click=async text=>{const ok=await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(${JSON.stringify(text)})&&b.offsetParent);if(!b)return false;b.click();return true})()`);console.log('click',text,ok);await sleep(2500);return ok};
const summary=`document.querySelector('#summary').innerText`, pane=id=>`document.querySelector('#pane-${id}').innerText`;
await open('tests/fixtures/scanned.pdf');await shot('scan-before');await note('scanned.pdf opened: summary',summary);await note('checks',pane('checks'));
if(await click('Read the text')){for(let i=0;i<60;i++){await sleep(2000);if(await ev(`document.querySelector('#busy').hidden`))break}await sleep(3000);await click('Screen reader');await shot('scan-after');await note('scan after OCR: summary',summary);await note('screen reader',pane('reader'))}
save();
await send('Browser.close');srv.close();ws.close();setTimeout(()=>process.exit(0),1000);
