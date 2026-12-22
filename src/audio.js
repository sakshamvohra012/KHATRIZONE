import React,{createContext,useContext,useEffect,useRef,useState,useCallback,useMemo} from 'react';
import {Audio} from 'expo-av';
import {useStore,uid} from './store';
import {keepFile as _k,fileUri} from './cloud';
const Ctx=createContext(null);export const usePlayer=()=>useContext(Ctx);
// playback position lives in its OWN context: it ticks 2-4x a second and must not re-render the whole app
const FsCtx=createContext(false);export const useFs=()=>useContext(FsCtx);const PosCtx=createContext([0,0]);export const usePos=()=>useContext(PosCtx);
export const keepFile=_k;
// demo tracks have no audio file: they run on a clock like the 4-7s samples of the HTML app
const SIMD={t1:5000,t2:4000,t3:7000,t4:6000};
export function PlayerProvider({children}){
  const {s,set}=useStore();const snd=useRef(null);const sr=useRef(s);sr.current=s;
  const [cur,setCur]=useState(null);const [playing,setPlaying]=useState(false);const [pos,setPos]=useState([0,0]);const [hist,setHist]=useState([]);const [fs,setFs]=useState(false);const [sheet,setSheet]=useState(null);
  const once=useRef(false);const cr=useRef(null);cr.current=cur;const pr=useRef(pos);pr.current=pos;const nx=useRef(null);const pl=useRef(playing);pl.current=playing;
  const stop=useCallback(async()=>{const x=snd.current;snd.current=null;if(x){try{await x.unloadAsync()}catch(e){}}setPlaying(false)},[]);
  const next=useCallback(async(auto)=>{const S=sr.current;const c=cr.current;let n=null;
    if(S.queue.length){const id=S.queue[0];set({queue:S.queue.slice(1)});n=S.tracks.find(t=>t.id===id)}
    else if(auto&&S.repeat==='Once'&&!once.current){once.current=true;n=S.tracks.find(t=>t.id===c?.id)}
    else{once.current=false;const i=S.tracks.findIndex(t=>t.id===c?.id);
      if(S.order==='Shuffle')n=S.tracks[Math.floor(Math.random()*S.tracks.length)];
      else if(i+1<S.tracks.length)n=S.tracks[i+1];else if(!auto||S.repeat!=='Off')n=S.tracks[0]}
    if(n)play(n);else{await stop();setPos(p=>[p[1],p[1]])}},[]);
  nx.current=next;const doneRef=useRef(()=>{});doneRef.current=id=>{if(!id)return;set(p=>({tracks:p.tracks.map(x=>x.id===id?{...x,done:(x.done||0)+1}:x)}))};
  const play=useCallback(async(t,open)=>{const prev=cr.current;if(prev&&prev.id!==t.id)setHist(h=>[...h.filter(x=>x!==prev.id),prev.id].slice(-40));
    await stop();setCur(t);cr.current=t;/*fs off*/
    const src=fileUri(t);const sd=SIMD[t.id]||0;
    {const now=Date.now();set(p=>({tracks:p.tracks.map(x=>x.id===t.id?{...x,plays:x.plays+1,dur:x.dur||sd||x.dur,last:now,first:x.first||now,rep:(prev&&prev.id===t.id)?(x.rep||0)+1:x.rep}:x),plog:[...(p.plog||[]),{id:t.id,ts:now}].slice(-600)}))}
    if(!src){setPos([0,sd||180000]);setPlaying(true);return}
    setPos([0,(t.dur||0)]);
    try{await Audio.setAudioModeAsync({playsInSilentModeIOS:true,staysActiveInBackground:true});
      const {sound}=await Audio.Sound.createAsync({uri:src},{shouldPlay:true},st=>{if(!st.isLoaded)return;setPlaying(st.isPlaying);if(!(typeof window!=='undefined'&&window.__kzAnim))setPos([st.positionMillis,st.durationMillis||0]);
        if(st.durationMillis&&!cr.current?.dur)set(p=>({tracks:p.tracks.map(x=>x.id===t.id?{...x,dur:st.durationMillis}:x)}));
        if(st.didJustFinish){doneRef.current(t.id);nx.current(true)}});snd.current=sound;try{await sound.setVolumeAsync(window.__kzVol==null?1:window.__kzVol)}catch(e){}}catch(e){setPlaying(false)}},[stop]);
  // clock for tracks without a file
  const simOn=!!cur&&!fileUri(cur);
  useEffect(()=>{if(!simOn||!playing)return;const i=setInterval(()=>{const [p,d]=pr.current;const np=p+250;if(np>=d){setPos([d,d]);setPlaying(false);doneRef.current(cr.current&&cr.current.id);nx.current(true)}else if(!(typeof window!=='undefined'&&window.__kzAnim))setPos([np,d])},250);return()=>clearInterval(i)},[simOn,playing,cur?.id]);
  const toggle=useCallback(async()=>{if(!cr.current)return;
    if(!snd.current){const [p,d]=pr.current;if(!pl.current&&p>=d&&d>0)setPos([0,d]);setPlaying(x=>!x);return}
    try{pl.current?await snd.current.pauseAsync():await snd.current.playAsync()}catch(e){}},[]);
  const seek=useCallback(async f=>{const [,d]=pr.current;if(!d)return;const ms=Math.max(0,Math.min(d-1,f*d));setPos([ms,d]);if(snd.current){try{await snd.current.setPositionAsync(ms)}catch(e){}}},[]);
  const prev=useCallback(()=>{if(pr.current[0]>3000){seek(0);return}
    setHist(h=>{const id=h[h.length-1];const t=id&&sr.current.tracks.find(x=>x.id===id);if(t){setTimeout(()=>play(t),0);return h.slice(0,-1)}setTimeout(()=>seek(0),0);return h})},[play,seek]);
  const close=useCallback(async()=>{await stop();setCur(null);cr.current=null;setFs(false);setPos([0,0])},[stop]);
  // listening seconds are counted in a ref and written to the store rarely (a write re-renders everything)
  const secs=useRef({id:null,n:0});
  const flushSecs=useCallback(()=>{const {id,n}=secs.current;if(!id||!n)return;secs.current={id,n:0};const dn=new Date();const dk=dn.getFullYear()+'-'+String(dn.getMonth()+1).padStart(2,'0')+'-'+String(dn.getDate()).padStart(2,'0'),hr=dn.getHours();set(p=>{const m=p.mstat||{days:{},hours:{}};return {tracks:p.tracks.map(x=>x.id===id?{...x,sec:(x.sec||0)+n}:x),mstat:{days:{...m.days,[dk]:(m.days[dk]||0)+n},hours:{...m.hours,[hr]:(m.hours[hr]||0)+n}}}})},[]);
  useEffect(()=>{if(!playing||!cur)return;secs.current.id!==cur.id&&(flushSecs(),secs.current={id:cur.id,n:0});
    const i=setInterval(()=>{secs.current.n++},1000);const f=setInterval(flushSecs,30000);return()=>{clearInterval(i);clearInterval(f);flushSecs()}},[playing,cur?.id]);
  // keep the current track object fresh (title/lyrics/theme edits)
  const live=cur&&s.tracks.find(t=>t.id===cur.id);
  const nextFn=useCallback(()=>{const c=cr.current,[p,d]=pr.current;if(c&&d&&p/d<0.8)set(q=>({tracks:q.tracks.map(x=>x.id===c.id?{...x,skips:(x.skips||0)+1}:x)}));next(false)},[next]);
  const setVol=v=>{try{window.__kzVol=v;localStorage.setItem('kzvol',String(v))}catch(e){}try{snd.current&&snd.current.setVolumeAsync(v)}catch(e){}};const airplay=()=>{try{const el=(snd.current&&(snd.current._element||snd.current._audio))||document.querySelector('audio');if(el&&el.webkitShowPlaybackTargetPicker)el.webkitShowPlaybackTargetPicker();else if(el&&el.remote&&el.remote.prompt)el.remote.prompt()}catch(e){}};const api=useMemo(()=>({cur:live||null,playing,play,toggle,seek,prev,next:nextFn,stop,close,hist,setFs,sheet,setSheet,setVol,airplay}),[live,playing,play,toggle,seek,prev,nextFn,stop,close,hist,sheet]);
  return <Ctx.Provider value={api}><FsCtx.Provider value={fs}><PosCtx.Provider value={pos}>{children}</PosCtx.Provider></FsCtx.Provider></Ctx.Provider>}
