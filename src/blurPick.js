import React,{useState,useEffect,useRef} from 'react';
import {T} from './theme';
const h2r=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const r2h=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const hsv2hex=(h,s,v)=>{const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return r2h(f(5)*255,f(3)*255,f(1)*255)};
const hex2hsv=hx=>{const [r,g,b]=h2r(hx).map(x=>x/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d+6)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60}return [h,mx?d/mx:0,mx]};
const ok=c=>/^#[0-9a-f]{6}$/i.test(c||'');
// dominant colors of a photo: vivid ones first, then a dark and a light tone
function palette(img,cb){const im=new window.Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(im,0,0,32,32);const d=x.getImageData(0,0,32,32).data;const B={};for(let i=0;i<d.length;i+=4){const [h,s,v]=hex2hsv(r2h(d[i],d[i+1],d[i+2]));const k=Math.floor(h/30)+'-'+(s<.25?0:1)+'-'+(v<.3?0:v<.65?1:2);const o=B[k]||(B[k]={n:0,r:0,g:0,b:0,s:0});o.n++;o.r+=d[i];o.g+=d[i+1];o.b+=d[i+2];o.s+=s}
const L=Object.values(B).map(o=>({c:r2h(o.r/o.n,o.g/o.n,o.b/o.n),w:o.n*(.4+o.s/o.n)})).sort((a,b)=>b.w-a.w);const out=[];for(const o of L){const hv=hex2hsv(o.c);if(out.every(p=>{const q=hex2hsv(p);return Math.abs(q[0]-hv[0])>18||Math.abs(q[2]-hv[2])>.25||Math.abs(q[1]-hv[1])>.3}))out.push(o.c);if(out.length>=8)break}cb(out)}catch(e){cb([])}};im.onerror=()=>cb([]);im.src=img}
const DEF=['#000000','#ffffff','#ef4444','#f97316','#fbbf24','#22c55e','#14b8a6','#3b82f6','#8b5cf6','#ec4899'];
function Drag({on,style,children}){const r=useRef(null);const go=e=>{const b=r.current.getBoundingClientRect();on(Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height)))};
  return <div ref={r} data-noswipe="1" onPointerDown={e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch(x){}r.current.__d=1;go(e)}} onPointerMove={e=>{if(r.current.__d)go(e)}} onPointerUp={()=>{r.current.__d=0}} onPointerCancel={()=>{r.current.__d=0}} style={{touchAction:'none',position:'relative',cursor:'crosshair',...style}}>{children}</div>}
function PhotoPick({img,onPick}){const cv=useRef(null),ld=useRef(null);const [pt,setPt]=useState(null);
  useEffect(()=>{const im=new window.Image();im.onload=()=>{ld.current=im;const c=cv.current;if(!c)return;const w=c.width,h=c.height,x=c.getContext('2d');const k=Math.max(w/im.width,h/im.height);x.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2,im.width*k,im.height*k)};im.src=img},[img]);
  const at=(fx,fy)=>{const c=cv.current;if(!c||!ld.current)return;try{const d=c.getContext('2d').getImageData(Math.round(fx*(c.width-1)),Math.round(fy*(c.height-1)),1,1).data;setPt([fx,fy]);onPick(r2h(d[0],d[1],d[2]))}catch(e){}};
  return <Drag on={at} style={{height:150,borderRadius:12,overflow:'hidden'}}><canvas ref={cv} width={360} height={150} style={{width:'100%',height:'100%',display:'block'}}/>
    {pt?<div style={{position:'absolute',left:(pt[0]*100)+'%',top:(pt[1]*100)+'%',width:22,height:22,marginLeft:-11,marginTop:-11,borderRadius:11,border:'3px solid #fff',boxShadow:'0 0 0 1px rgba(0,0,0,.4)',pointerEvents:'none'}}/>:<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><span style={{background:'rgba(0,0,0,.5)',color:'#fff',fontSize:12,fontWeight:'600',padding:'5px 10px',borderRadius:10,textTransform:'none'}}>Touch the photo to pick a color</span></div>}</Drag>}
export default function BlurPicker({img,value,onChange}){
  const open=true;const [edge,setEdge]=useState(null);const [pal,setPal]=useState([]);
  const [saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('kz-blur-saved')||'[]')}catch(e){return[]}});
  useEffect(()=>{setEdge(null);setPal([]);if(!img)return;let dead=false;palette(img,a=>{if(!dead)setPal(a)});const im=new window.Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');x.drawImage(im,0,0,16,16);const d=x.getImageData(0,13,16,3).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];n++}if(!dead)setEdge('#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join(''))}catch(e){}};im.src=img;return()=>{dead=true}},[img]);
  const cur=ok(value)?value:null;const shown=cur||edge||'#808080';const bd='1px solid rgba(255,255,255,.28)';
  const [hsv,setHsv]=useState(()=>hex2hsv(shown));const [hx,setHx]=useState(shown);
  useEffect(()=>{if(shown.toLowerCase()!==hx.toLowerCase()&&ok(shown)){setHsv(hex2hsv(shown));setHx(shown)}},[shown]);
  const set=c=>{onChange(c);setHsv(hex2hsv(c));setHx(c)};
  const fromHsv=(h,sa,v)=>{const c=hsv2hex(h,sa,v);setHsv([h,sa,v]);setHx(c);onChange(c)};
  const keep=l=>{setSaved(l);try{localStorage.setItem('kz-blur-saved',JSON.stringify(l))}catch(e){}};
  const sw=(c,k,extra)=><div key={k} onClick={()=>set(c)} style={{position:'relative',width:34,height:34,borderRadius:17,background:c,border:c.toLowerCase()===shown.toLowerCase()?'3px solid #fff':bd,boxSizing:'border-box',cursor:'pointer',flexShrink:0}}>{extra}</div>;
  const lab=t=><div style={{color:T.tx,opacity:.6,fontSize:11,fontWeight:'700',letterSpacing:.6,margin:'14px 0 8px',textTransform:'none'}}>{t}</div>;
  return <div className="kz-pop" style={{marginTop:0,fontFamily:'Inter,-apple-system,system-ui,sans-serif'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',height:54,padding:'0 14px'}}>
      <div style={{display:'flex',alignItems:'center'}}><div style={{width:34,height:34,borderRadius:17,marginRight:12,border:bd,background:shown}}/><span style={{color:T.tx,fontSize:15,fontWeight:'600',textTransform:'none'}}>{cur?'Blur color':'Blur color: Photo edge (Auto)'}</span></div>
      </div>
    {open?<div style={{padding:'0 14px 16px'}}>
      {img?<PhotoPick img={img} onPick={set}/>:null}
      {pal.length?<><div style={{height:10}}/><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{pal.map((c,i)=>sw(c,'p'+i))}</div></>:null}
      <div style={{height:14}}/>
      <Drag on={(x,y)=>fromHsv(hsv[0],x,1-y)} style={{height:140,borderRadius:12,background:'linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,'+hsv2hex(hsv[0],1,1)+')'}}>
        <div style={{position:'absolute',left:(hsv[1]*100)+'%',top:((1-hsv[2])*100)+'%',width:22,height:22,marginLeft:-11,marginTop:-11,borderRadius:11,border:'3px solid #fff',boxShadow:'0 0 0 1px rgba(0,0,0,.4)',background:shown,pointerEvents:'none'}}/></Drag>
      <div style={{height:12}}/>
      <Drag on={x=>fromHsv(x*359.9,hsv[1],hsv[2])} style={{height:22,borderRadius:11,background:'linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)'}}>
        <div style={{position:'absolute',left:(hsv[0]/359.9*100)+'%',top:'50%',width:26,height:26,marginLeft:-13,marginTop:-13,borderRadius:13,border:'3px solid #fff',boxShadow:'0 0 0 1px rgba(0,0,0,.4)',background:hsv2hex(hsv[0],1,1),pointerEvents:'none'}}/></Drag>
      <div style={{display:'flex',alignItems:'center',gap:10,marginTop:14}}>
        <input value={hx} onChange={e=>{const v=e.target.value;setHx(v);if(ok(v))set(v.toLowerCase())}} spellCheck={false} style={{flex:1,minWidth:0,height:40,borderRadius:10,border:bd,background:'rgba(255,255,255,.08)',color:T.tx,fontSize:15,fontWeight:'600',padding:'0 12px',textTransform:'none',outline:'none'}}/>
        <div onClick={()=>{onChange(null);setHx(edge||'#808080');if(edge)setHsv(hex2hsv(edge))}} style={{height:40,padding:'0 14px',borderRadius:10,border:cur?bd:'2px solid #fff',display:'flex',alignItems:'center',color:T.tx,fontSize:13,fontWeight:'700',cursor:'pointer',textTransform:'none',whiteSpace:'nowrap'}}>Auto</div></div>
      {lab('MY PRESETS')}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
        {saved.map((c,i)=>sw(c,'s'+i,<div onClick={e=>{e.stopPropagation();keep(saved.filter((_,j)=>j!==i))}} style={{position:'absolute',right:-5,top:-5,width:16,height:16,borderRadius:8,background:'#000',color:'#fff',fontSize:11,lineHeight:'16px',textAlign:'center',border:'1px solid rgba(255,255,255,.5)'}}>×</div>))}
        <div onClick={()=>{if(!saved.includes(shown))keep([...saved,shown])}} style={{height:34,padding:'0 14px',borderRadius:17,border:bd,display:'flex',alignItems:'center',color:T.tx,fontSize:13,fontWeight:'700',cursor:'pointer',textTransform:'none'}}>+ Save this</div></div>
      {lab('QUICK COLORS')}
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{DEF.map((c,i)=>sw(c,'d'+i))}</div>
    </div>:null}
  </div>}
