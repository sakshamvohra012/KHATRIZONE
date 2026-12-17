// iOS-style scroll wheel for picking a time (hour / minute / AM-PM)
import React,{useEffect,useRef} from 'react';
import {T,pbg} from './theme';

const IH=36,VIS=5;
const H=Array.from({length:12},(_,i)=>String(i+1)),M=Array.from({length:60},(_,i)=>String(i).padStart(2,'0')),P=['AM','PM'];
function Col({items,index,onIdx,w}){
  const r=useRef(null),cur=useRef(index),raf=useRef(0);
  useEffect(()=>{if(r.current)r.current.scrollTop=index*IH},[]);// eslint-disable-line
  const sc=()=>{cancelAnimationFrame(raf.current);raf.current=requestAnimationFrame(()=>{const i=Math.max(0,Math.min(items.length-1,Math.round(r.current.scrollTop/IH)));if(i!==cur.current){cur.current=i;onIdx(i)}})};
  return <div ref={r} onScroll={sc} data-noswipe="1" className="kz-wheel" style={{width:w,height:IH*VIS,overflowY:'scroll',scrollSnapType:'y mandatory',WebkitOverflowScrolling:'touch',overscrollBehavior:'contain',touchAction:'pan-y',scrollbarWidth:'none',msOverflowStyle:'none',position:'relative',zIndex:1,
    WebkitMaskImage:'linear-gradient(transparent,#000 30%,#000 70%,transparent)',maskImage:'linear-gradient(transparent,#000 30%,#000 70%,transparent)'}}>
    <div style={{height:IH*2}}/>
    {items.map((t,i)=><div key={t} style={{height:IH,scrollSnapAlign:'center',display:'flex',alignItems:'center',justifyContent:'center',fontSize:21,fontWeight:600,color:T.tx,textTransform:'none',fontFamily:'-apple-system,Inter,system-ui,sans-serif'}}>{t}</div>)}
    <div style={{height:IH*2}}/></div>}
export default function TimeWheel({value,onChange}){
  const v=((value%1440)+1440)%1440,h24=Math.floor(v/60),mi=v%60;
  const st=useRef({h:(h24%12)||12,m:mi,p:h24<12?0:1});
  const emit=()=>{const s=st.current;onChange(((s.h%12)+(s.p?12:0))*60+s.m)};
  return <div className="kz-rise" style={{position:'relative',display:'flex',justifyContent:'center',alignItems:'center',gap:6,padding:'4px 0 10px'}}>
    <div style={{position:'absolute',left:14,right:14,top:4+IH*2,height:IH,borderRadius:10,background:pbg(2.2),pointerEvents:'none'}}/>
    <Col items={H} index={st.current.h-1} w={70} onIdx={i=>{st.current.h=i+1;emit()}}/>
    <Col items={M} index={st.current.m} w={70} onIdx={i=>{st.current.m=i;emit()}}/>
    <Col items={P} index={st.current.p} w={70} onIdx={i=>{st.current.p=i;emit()}}/>
  </div>}

const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],D31=Array.from({length:31},(_,i)=>String(i+1));
export function DateWheel({value,onChange}){
  const d=new Date(value+'T00:00:00');const y0=new Date().getFullYear()-1;const YS=Array.from({length:8},(_,i)=>String(y0+i));
  const st=useRef({d:d.getDate(),m:d.getMonth(),y:Math.max(0,Math.min(7,d.getFullYear()-y0))});
  const emit=()=>{const x=st.current,y=y0+x.y,dim=new Date(y,x.m+1,0).getDate(),dd=Math.min(x.d,dim);onChange(y+'-'+String(x.m+1).padStart(2,'0')+'-'+String(dd).padStart(2,'0'))};
  return <div className="kz-rise" style={{position:'relative',display:'flex',justifyContent:'center',alignItems:'center',gap:6,padding:'4px 0 10px'}}>
    <div style={{position:'absolute',left:14,right:14,top:4+IH*2,height:IH,borderRadius:10,background:pbg(2.2),pointerEvents:'none'}}/>
    <Col items={D31} index={st.current.d-1} w={64} onIdx={i=>{st.current.d=i+1;emit()}}/>
    <Col items={MO} index={st.current.m} w={84} onIdx={i=>{st.current.m=i;emit()}}/>
    <Col items={YS} index={st.current.y} w={84} onIdx={i=>{st.current.y=i;emit()}}/>
  </div>}

export function Ruler({value,onChange,steps=36,unit=5}){
  const r=useRef(null),raf=useRef(0),cur=useRef(Math.round(value/unit));
  useEffect(()=>{if(r.current)r.current.scrollLeft=cur.current*12},[]);// eslint-disable-line
  const sc=()=>{cancelAnimationFrame(raf.current);raf.current=requestAnimationFrame(()=>{const i=Math.max(0,Math.min(steps,Math.round(r.current.scrollLeft/12)));if(i!==cur.current){cur.current=i;onChange(i*unit)}})};
  return <div style={{position:'relative',height:84}}>
    <div ref={r} onScroll={sc} data-noswipe="1" className="kz-wheel" style={{height:84,overflowX:'scroll',scrollSnapType:'x mandatory',scrollbarWidth:'none',display:'flex',padding:'0 calc(50% - 6px)',touchAction:'pan-x',overscrollBehavior:'contain',WebkitMaskImage:'linear-gradient(90deg,transparent,#000 25%,#000 75%,transparent)',maskImage:'linear-gradient(90deg,transparent,#000 25%,#000 75%,transparent)'}}>
      {Array.from({length:steps+1},(_,i)=><div key={i} style={{flex:'0 0 12px',scrollSnapAlign:'center',display:'flex',alignItems:'flex-end',justifyContent:'center'}}><div style={{width:2,height:i%6===0?40:22,borderRadius:1,background:i%6===0?T.mu:'rgba(128,128,128,.45)'}}/></div>)}
    </div>
    <div style={{position:'absolute',left:'50%',top:0,bottom:0,width:3,marginLeft:-1.5,borderRadius:2,background:T.tx,pointerEvents:'none'}}/></div>}
