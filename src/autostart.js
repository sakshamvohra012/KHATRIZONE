// Auto-start tasks when their scheduled time arrives + in-app banner (and a system notification where the browser allows it).
import {useEffect,useRef} from 'react';
import {useStore} from './store';

const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const f12=m=>{const h=Math.floor(m/60);return ((h%12)||12)+':'+String(m%60).padStart(2,'0')+' '+(h<12?'AM':'PM')};

function banner(title,body,head){try{
  const old=document.getElementById('kz-nb');if(old)old.remove();
  const d=document.createElement('div');d.id='kz-nb';d.className='kz-pop';
  d.style.cssText='position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:200000;background:rgba(28,28,30,.96);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:12px 16px;font-family:-apple-system,Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);transform:translateY(-130%);transition:transform .55s cubic-bezier(.32,.72,0,1);text-transform:none';
  d.innerHTML='<div style="font-size:11.5px;font-weight:600;color:#8e8e93;margin-bottom:2px"></div><div style="font-size:16px;font-weight:700"></div><div style="font-size:13px;color:#aeaeb2;margin-top:1px"></div>';
  d.children[0].textContent=head||'Task started';d.children[1].textContent=title;d.children[2].textContent=body;document.body.appendChild(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.transform='none'}));
  setTimeout(()=>{d.style.transform='translateY(-130%)';setTimeout(()=>d.remove(),600)},5000);
  d.onclick=()=>{d.style.transform='translateY(-130%)'};
}catch(e){}}
function sys(title,body){try{
  if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
  if(navigator.serviceWorker&&navigator.serviceWorker.ready){navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:'icon-192.png',tag:'kz-task'})).catch(()=>{try{new Notification(title,{body})}catch(e){}})}
  else new Notification(title,{body})}catch(e){}}

export default function AutoStart(){
  const {s,set}=useStore();const sR=useRef(s);sR.current=s;const done=useRef({});
  // ask for notification permission on the first tap (browsers need a user gesture)
  useEffect(()=>{if(typeof Notification==='undefined'||Notification.permission!=='default')return;const f=()=>{try{Notification.requestPermission()}catch(e){}document.removeEventListener('pointerup',f)};document.addEventListener('pointerup',f);return()=>document.removeEventListener('pointerup',f)},[]);
  useEffect(()=>{
    const tick=()=>{const now=new Date(),today=ymd(now),nm=now.getHours()*60+now.getMinutes();
      const fin=(sR.current.tasks||[]).filter(t=>t.status==='running'&&!t.paused&&!t.demo&&t.end!=null&&t.date&&(t.date<today||(t.date===today&&nm>=t.end))&&!done.current['f'+t.id]);
      if(fin.length){fin.forEach(t=>{done.current['f'+t.id]=1});const fid=fin.map(t=>t.id);
        set(p=>({tasks:p.tasks.map(t=>fid.includes(t.id)&&t.status==='running'?{...t,status:'done',aEnd:new Date(t.date+'T00:00:00').getTime()+t.end*60000}:t)}));
        fin.forEach((t,i)=>setTimeout(()=>{const b=f12(t.start)+' – '+f12(t.end);banner(t.title,b,'Task completed');sys('Task completed: '+t.title,b);try{navigator.vibrate&&navigator.vibrate([12,40,12])}catch(e){}},i*600))}
      const hit=(sR.current.tasks||[]).filter(t=>t.status==='pending'&&!t.demo&&t.date===today&&t.start!=null&&nm>=t.start&&(t.end==null||nm<t.end)&&!done.current[t.id]);
      if(!hit.length)return;hit.forEach(t=>{done.current[t.id]=1});
      const ids=hit.map(t=>t.id);
      set(p=>({tasks:p.tasks.map(t=>ids.includes(t.id)&&t.status==='pending'?{...t,status:'running',aStart:new Date(today+'T00:00:00').getTime()+t.start*60000,aEnd:null}:t)}));
      hit.forEach((t,i)=>setTimeout(()=>{const b=f12(t.start)+(t.end!=null?' – '+f12(t.end):'');banner(t.title,b);sys('Task started: '+t.title,b);try{navigator.vibrate&&navigator.vibrate([12,40,12])}catch(e){}},i*600))};
    const t0=setTimeout(tick,3400);const i=setInterval(tick,5000);const v=()=>{if(!document.hidden)tick()};document.addEventListener('visibilitychange',v);
    return()=>{clearTimeout(t0);clearInterval(i);document.removeEventListener('visibilitychange',v)}},[]);
  return null}
