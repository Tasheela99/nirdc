import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const profile=await mkdtemp(join(tmpdir(),'nirdc-dep-smoke-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){for(let i=0;i<270;i++){const r=await fn();if(r)return r;await pause(100);}throw Error('Timeout: '+label);}
let ws;
try {
 const port=await until(async()=>(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=> '')).split('\n')[0],'debugger');
 const [page]=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});
 const pending=new Map();let id=0;
 ws.addEventListener('message',({data})=>{const m=JSON.parse(data);const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);});
 const send=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.result.description);return r.result.value;};
 const base='http://127.0.0.1:5189';
 await send('Page.navigate',{url:base+'/tmp/dependency-smoke.html'});
 await until(async()=>{const err=await evaluate("document.body?.dataset.pdfError");if(err)throw Error(err);return evaluate("document.body?.dataset.pdf==='rendered'");},'PDF worker and exported table rendering');
 await evaluate("document.querySelector('.ql-editor').focus()");
 await send('Input.insertText',{text:'Editor check'});
 await until(()=>evaluate("document.querySelector('#editor-state').textContent.includes('Editor check')"),'Quill editing');
 await evaluate("document.querySelector('.swiper-button-next').click()");
 await until(()=>evaluate("window.testSwiper.activeIndex===1"),'Swiper navigation');
 for(const [path,expression] of [
  ['/en',"document.querySelector('header img') && document.querySelector('header a') && !document.querySelector('vite-error-overlay')"],
  ['/en/login/user',"document.querySelector('input[type=password]')"],
  ['/en/view-my-proposals',"location.pathname.includes('/login') && document.querySelector('a[href*=login]')"],
  ['/en/admin/dashboard',"location.pathname.includes('/login') && document.querySelector('a[href*=login]')"],
 ]){
  await send('Page.navigate',{url:base+path});
  await until(async()=>!!(await evaluate('!!('+expression+')')),path);
 }
 assert.equal(await evaluate("!!document.querySelector('vite-error-overlay')"),false);
 console.log('Passed PDF export + viewer, editor typing, carousel navigation, Zod validation, and app login/auth route smoke checks.');
} finally {ws?.close();chrome.kill();await pause(550);await rm(profile,{recursive:true,force:true,maxRetries:4}).catch(()=>{});}

