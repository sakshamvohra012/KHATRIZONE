import React,{createContext,useContext,useEffect,useRef,useState,useCallback} from 'react';
import {AppState} from 'react-native';
import {Platform} from 'react-native';
import * as W from './webfs';
import {fromLocal,merge} from './legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY='khatri-zone-rn-v1';
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
export const dayKey=todayStr;
export const uid=()=>Math.random().toString(36).slice(2,9);
const DEF={tasks:[],saved:[],workouts:[],plans:[],foods:[],foodLib:[],goal:2000,metrics:[{id:'m1',name:'Weight',unit:'kg',recs:[]},{id:'m2',name:'Body fat',unit:'%',recs:[]}],tx:[],songs:[],ideas:[],voice:[],
 tracks:[{id:'t1',title:'Rangla Dil',artist:'Arjan Dhillon',c:['#e98bb6','#5b2a4a'],plays:0,sec:0},{id:'t2',title:'Gulabi Raat',artist:'Arjan Dhillon',c:['#e07aa8','#3b2a5a'],plays:0,sec:0},{id:'t3',title:'Neeli Shaam',artist:'Arjan Dhillon',c:['#6fb8e0','#1d3d6b'],plays:0,sec:0},{id:'t4',title:'Area 51',artist:'Unknown',c:['#1fa37a','#04251d'],plays:0,sec:0}],
 pin:null,imported:{},queue:[],mstat:{days:{},hours:{}},plog:[],order:'Sequence',repeat:'Forever',
 look:{mode:'plain',accent:'#000000',pacc:'#ffffff',saved:[],glow:true,bg:'designed',fade:false,ui:'kz',lay:'inset',caps:'normal',pl:'pill'},
 usage:{since:Date.now(),opens:0,sessions:0,secs:0,taps:0,days:{},sections:{},hours:{},visits:{},best:0}};
const Ctx=createContext(null);
export function Provider({children}){
  const [s,setS]=useState(null);const ref=useRef(DEF);
  useEffect(()=>{AsyncStorage.multiGet([KEY,KEY+':bak']).then(r=>{let d=DEF;for(const [,v] of r){if(!v)continue;try{d={...DEF,...JSON.parse(v)};break}catch(e){}}
    if(Platform.OS==='web'){const add=fromLocal();if(add)d={...d,...merge(d,add)}}
    const NM={t1:['Rangla Dil','#e98bb6','#5b2a4a'],t2:['Gulabi Raat','#e07aa8','#3b2a5a'],t3:['Neeli Shaam','#6fb8e0','#1d3d6b']};d.tracks=(d.tracks||[]).map(x=>NM[x.id]&&!x.file&&!x.fid&&/^Demo Track \d$/.test(x.title)?{...x,title:NM[x.id][0],artist:'Arjan Dhillon',c:[NM[x.id][1],NM[x.id][2]]}:x);if(!d.seed4){if(!d.tracks.some(x=>x.id==='t4'))d.tracks=[...d.tracks,{id:'t4',title:'Area 51',artist:'Unknown',c:['#1fa37a','#04251d'],plays:0,sec:0}];d.seed4=1}d.usage={...d.usage,opens:d.usage.opens+1,sessions:d.usage.sessions+1};ref.current=d;setS(d);if(Platform.OS==='web')W.preload().then(()=>setS(x=>x?{...x}:x))}).catch(()=>setS(DEF))},[]);
  // usage counters live in a ref: no re-render, no write per tick. Flushed to state every 20s.
  const track=useCallback(fn=>{ref.current={...ref.current,usage:fn(ref.current.usage)}},[]);
  useEffect(()=>{if(!s)return;const t=setInterval(()=>{const u=ref.current.usage;const k=todayStr();
    ref.current={...ref.current,usage:{...u,secs:u.secs+1,days:{...u.days,[k]:(u.days[k]||0)+1}}}},1000);
    const f=setInterval(()=>setS(ref.current),20000);return()=>{clearInterval(t);clearInterval(f)}},[!!s]);
  const wt=useRef(null);
  const flush=useCallback(()=>{clearTimeout(wt.current);const j=JSON.stringify(ref.current);return AsyncStorage.multiSet([[KEY,j],[KEY+':bak',j]]).catch(()=>{})},[]);
  useEffect(()=>{const sub=AppState.addEventListener('change',st=>{if(st!=='active'){setS(ref.current);flush()}});return()=>sub.remove()},[flush]);
  useEffect(()=>{if(!s)return;clearTimeout(wt.current);wt.current=setTimeout(flush,900)},[s]);
  const set=useCallback(fn=>{const n={...ref.current,...(typeof fn==='function'?fn(ref.current):fn)};ref.current=n;setS(n)},[]);
  if(!s)return null;
  return <Ctx.Provider value={{s,set,track}}>{children}</Ctx.Provider>;
}
export const useStore=()=>useContext(Ctx);
