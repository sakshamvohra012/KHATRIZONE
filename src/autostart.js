// Auto-start tasks when their scheduled time arrives + in-app banner (and a system notification where the browser allows it).
import {useEffect,useRef} from 'react';
import {useStore} from './store';

const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const f12=m=>{const h=Math.floor(m/60);return ((h%12)||12)+':'+String(m%60).padStart(2,'0')+' '+(h<12?'AM':'PM')};

// notifications are switched off for now
const banner=()=>{},sys=()=>{};

export default function AutoStart(){
  const {s,set}=useStore();const sR=useRef(s);sR.current=s;const done=useRef({});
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
