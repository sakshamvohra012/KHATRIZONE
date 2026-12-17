// Web Push: lets the server (Supabase) send "task started" notifications even when the app is closed.
import {useEffect,useRef} from 'react';
import {Platform} from 'react-native';
import {useStore} from './store';
import {loadCfg,ready,api} from './cloud';

const VAPID_PUBLIC='BALVvX7rfkX5ij1x_h3xSf1dtfDFIZzz8-mbPCcJWnKFaDwQSUUZyHfD3oIFffapTH1uihfzUys9bH3YI_ammfo';
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=(s+p).replace(/-/g,'+').replace(/_/g,'/'),w=atob(r),o=new Uint8Array(w.length);for(let i=0;i<w.length;i++)o[i]=w.charCodeAt(i);return o};
const f12=m=>{const h=Math.floor(m/60);return ((h%12)||12)+':'+String(m%60).padStart(2,'0')+' '+(h<12?'AM':'PM')};
const J={'Content-Type':'application/json'};

export default function PushSync(){
  const {s}=useStore();const sR=useRef(s);sR.current=s;const subbed=useRef(false),last=useRef('');
  useEffect(()=>{
    if(Platform.OS!=='web'||typeof Notification==='undefined'||!('serviceWorker' in navigator)||!('PushManager' in window))return;
    let dead=false;
    const run=async()=>{try{
      if(dead||Notification.permission!=='granted')return;
      const cfg=await loadCfg();if(!ready(cfg))return;
      const ns=encodeURIComponent(cfg.ns);
      if(!subbed.current){
        const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
        let sub=await reg.pushManager.getSubscription();
        if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID_PUBLIC)});
        await api(cfg,'/rest/v1/kz_push_subs?on_conflict=ns,endpoint',{method:'POST',headers:{...J,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify([{ns:cfg.ns,endpoint:sub.endpoint,sub:sub.toJSON()}])});
        subbed.current=true}
      const now=Date.now(),jobs=[];
      (sR.current.tasks||[]).forEach(t=>{if(t.status!=='pending'||t.demo||t.start==null||!t.date)return;
        const at=new Date(t.date+'T00:00:00').getTime()+t.start*60000;if(at<=now||at>now+14*864e5)return;
        jobs.push({ns:cfg.ns,task_id:t.id+'|'+at,fire_at:new Date(at).toISOString(),title:'Task started: '+t.title,body:f12(t.start)+(t.end!=null?' – '+f12(t.end):''),sent:false})});
      const sig=JSON.stringify(jobs.map(j=>j.task_id));if(sig===last.current)return;
      await api(cfg,'/rest/v1/kz_push_jobs?ns=eq.'+ns+'&sent=eq.false',{method:'DELETE'});
      if(jobs.length)await api(cfg,'/rest/v1/kz_push_jobs?on_conflict=ns,task_id',{method:'POST',headers:{...J,Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(jobs)});
      last.current=sig}catch(e){}};
    const t0=setTimeout(run,4000);const i=setInterval(run,20000);
    return()=>{dead=true;clearTimeout(t0);clearInterval(i)}},[]);
  return null}
