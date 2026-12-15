import React,{useState} from 'react';
import {createPortal} from 'react-dom';
import {swipeDown} from './swipedown';
import {View,Text,Pressable,TextInput} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {Pill} from './Pill';
import {T,glow,PH} from './theme';
import {Field,ArrowBtn} from './ui';

export const pad=n=>String(n).padStart(2,'0');
export const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const addDays=(k,n)=>{const d=new Date(k+'T00:00:00');d.setDate(d.getDate()+n);return ds(d)};
export const parseTime=t=>{const m=/^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$/i.exec(t||'');if(!m)return null;let h=+m[1],mi=+(m[2]||0);const ap=(m[3]||'').toLowerCase();if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;if(h>23||mi>59)return null;return h*60+mi};
export const fmtTime=m=>{if(m==null)return '';m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return pad((h%12)||12)+':'+pad(mm)+' '+(h<12?'AM':'PM')};
const MN=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export const ord=n=>n+"'"+((n%10==1&&n!=11)?'ST':(n%10==2&&n!=12)?'ND':(n%10==3&&n!=13)?'RD':'TH');
export const longDate=k=>{const d=new Date(k+'T00:00:00');const m=T.ios?MN[d.getMonth()].charAt(0)+MN[d.getMonth()].slice(1).toLowerCase():MN[d.getMonth()];const o=ord(d.getDate());return (T.ios?o.replace("'",'').toLowerCase():o)+' '+m+' '+d.getFullYear()};
const lab=()=>T.kz?{color:T.hi,fontWeight:'800',fontSize:11,letterSpacing:1.5,textTransform:'uppercase',textAlign:'left',marginTop:18,marginBottom:8}:T.ios?{color:T.mu,fontWeight:'600',fontSize:13,textAlign:'left',marginTop:14,marginBottom:6}:{color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1.3,textTransform:'uppercase',textAlign:'center',marginTop:12,marginBottom:6};
export const FL=({children})=><Text dataSet={{kzh:1}} style={lab()}>{children}</Text>;
export const BF=({style,...p})=><Field {...p} style={[{textAlign:T.ios?'left':'center',paddingVertical:13,fontWeight:'700',textTransform:'uppercase',fontSize:T.ios?16:13,marginBottom:0},style]}/>;
export const QChips=({items,on,onPress})=><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:5,marginTop:8}}>
  {items.map(([k,l])=><Pressable key={k} onPress={()=>onPress(k)} style={[{backgroundColor:T.chip,borderWidth:T.ios?0:1,borderColor:T.lineHi,borderRadius:T.ios?16:14,paddingVertical:T.ios?9:8,paddingHorizontal:T.ios?12:8,minWidth:44,alignItems:'center'},T.kz&&{backgroundColor:'transparent',borderWidth:1,borderColor:T.sep},on===k&&(T.kz?{borderColor:T.hi,backgroundColor:T.sep}:T.ios?{backgroundColor:'#636366'}:{borderColor:'#fff',borderWidth:2})]}>
    <Text style={[{color:T.kz?(on===k?T.hi:T.ct):T.tx,fontWeight:'800',fontSize:10.5,letterSpacing:.8,textTransform:'uppercase'},glow]}>{l}</Text></Pressable>)}</View>;
export const SaveRow=({onCancel,onSave,saveFirst,saveLabel='Save'})=>{const c=<Pressable key="c" onPress={onCancel} style={{flex:1,backgroundColor:T.kz?'transparent':T.chip,borderWidth:T.ios&&!T.kz?0:1,borderColor:T.kz?T.sep:T.lineHi,borderRadius:T.ios?12:14,paddingVertical:13,alignItems:'center'}}><Text style={[{color:T.kz?T.ct:T.tx,fontWeight:'800',letterSpacing:1,textTransform:'uppercase'},glow]}>Cancel</Text></Pressable>;
  const s=<Pressable key="s" onPress={onSave} style={{flex:1,backgroundColor:T.kz?T.hi:'#f5f5f7',borderRadius:T.ios?12:14,paddingVertical:13,alignItems:'center'}}><Text style={{color:'#000',fontWeight:'800',letterSpacing:1,textTransform:'uppercase'}}>{saveLabel}</Text></Pressable>;
  return <View style={{flexDirection:'row',gap:10,marginTop:16}}>{saveFirst?[s,c]:[c,s]}</View>};
export const Arrow=ArrowBtn;
export const DATE_CH=[['0','Today'],['1','Tomorrow'],['2','In 2 days'],['7','Next week']];
export function DateField({date,setDate,base}){
  const today=ds(new Date());const mid=Object.fromEntries(DATE_CH.map(([k])=>[k,addDays(today,+k)]));const on=DATE_CH.find(([k])=>mid[k]===date);
  return <View><FL>Date</FL><View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:T.input,borderWidth:T.ios&&!T.kz?0:1,borderColor:T.kz?T.sep:T.line,borderRadius:T.ios?T.rr:16,padding:8}}>
      <Arrow dir={-1} onPress={()=>setDate(addDays(date,-1))}/><View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={16} color={T.tx} style={{marginRight:8}}/><Text style={[{color:T.tx,fontWeight:'700',fontSize:13,letterSpacing:1.5},glow]}>{longDate(date)}</Text></View><Arrow dir={1} onPress={()=>setDate(addDays(date,1))}/></View>
    <QChips items={DATE_CH} on={on?on[0]:null} onPress={k=>setDate(addDays(today,+k))}/></View>}
export function TimeField({value,setValue,placeholder,chips}){
  return <View><View><TextInput value={value} onChangeText={setValue} placeholder={placeholder} placeholderTextColor="#77777c" style={{backgroundColor:T.input,borderWidth:T.ios&&!T.kz?0:1,borderColor:T.kz?T.sep:T.line,borderRadius:T.ios?10:14,color:T.tx,textAlign:T.ios?'left':'center',paddingHorizontal:T.ios?12:0,paddingVertical:0,height:PH,fontWeight:'800',fontSize:15,letterSpacing:1}}/></View>
    {chips?<QChips items={chips.map(([k,l])=>[k,l])} onPress={k=>setValue(k)}/>:null}</View>}
export function Calendar({date,onPick}){
  const d=new Date(date+'T00:00:00');const y=d.getFullYear(),m=d.getMonth();const first=(new Date(y,m,1).getDay()+6)%7;const n=new Date(y,m+1,0).getDate();const today=ds(new Date());
  const cells=[...Array(first).fill(null),...Array.from({length:n},(_,i)=>i+1)];while(cells.length%7)cells.push(null);
  return <View><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:8}}><Pressable onPress={()=>onPick(ds(new Date(y,m-1,1)),true)}><Feather name="chevron-left" size={18} color={T.tx}/></Pressable>
    <Text style={[{color:T.tx,fontWeight:'700',letterSpacing:1.5,fontSize:13},glow]}>{MN[m]} {y}</Text><Pressable onPress={()=>onPick(ds(new Date(y,m+1,1)),true)}><Feather name="chevron-right" size={18} color={T.tx}/></Pressable></View>
    <View style={{flexDirection:'row'}}>{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(x=><Text key={x} style={{flex:1,textAlign:'center',color:T.mu,fontWeight:'800',fontSize:8.5,letterSpacing:1}}>{x}</Text>)}</View>
    {Array.from({length:cells.length/7},(_,r)=><View key={r} style={{flexDirection:'row',marginTop:6}}>{cells.slice(r*7,r*7+7).map((c,i)=>{const k=c?y+'-'+pad(m+1)+'-'+pad(c):null;const sel=k===date,td=k===today;
      return <Pressable key={i} disabled={!c} onPress={()=>onPick(k)} style={{flex:1,alignItems:'center',paddingVertical:7}}>
        {c?<View style={[{width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center'},sel&&{backgroundColor:T.track}]}><Text style={[{color:td?'#30d158':T.tx,fontWeight:'800',fontSize:13,lineHeight:30,height:30,width:30,textAlign:'center',textAlignVertical:'center',includeFontPadding:false,paddingTop:0,paddingBottom:0,top:0.8},glow]}>{c}</Text></View>:null}</Pressable>})}</View>)}</View>}

const WCOL=({items,idx,onIdx})=>{const ref=React.useRef(),tm=React.useRef();
  React.useLayoutEffect(()=>{if(ref.current)ref.current.scrollTop=idx*40},[]);
  return <div ref={ref} className="kzwheel" onScroll={e=>{const el=e.currentTarget;clearTimeout(tm.current);tm.current=setTimeout(()=>onIdx(Math.max(0,Math.min(items.length-1,Math.round(el.scrollTop/40)))),70)}} style={{flex:1,height:160,overflowY:'auto',scrollSnapType:'y mandatory',textAlign:'center',position:'relative',zIndex:2,scrollbarWidth:'none',WebkitOverflowScrolling:'touch'}}>
    <div style={{height:60}}/>{items.map((x,i)=><div key={i} onClick={()=>{ref.current.scrollTo({top:i*40,behavior:'smooth'})}} style={{height:40,lineHeight:'40px',scrollSnapAlign:'center',fontSize:i===idx?18:15,fontWeight:i===idx?800:600,color:i===idx?T.hi:T.mu,opacity:i===idx?1:.75,transition:'font-size .12s'}}>{x}</div>)}<div style={{height:60}}/></div>};
function DateWheel({date,origin,label,onDone,onClose}){
  const d0=new Date(date+'T00:00:00');const y1=1900,y2=2100;const years=Array.from({length:y2-y1+1},(_,i)=>y1+i);
  const [di,setDi]=useState(d0.getDate()-1);const [mi,setMi]=useState(d0.getMonth());const [yi,setYi]=useState(Math.max(0,Math.min(years.length-1,d0.getFullYear()-y1)));
  const days=Array.from({length:31},(_,i)=>i+1);const ms=MN.map(x=>x.charAt(0)+x.slice(1).toLowerCase());
  const ttlRef=React.useRef(),wrap=React.useRef(),card=React.useRef(),ghost=React.useRef(),bd=React.useRef(),geo=React.useRef({});const [shown,setShown]=useState(false);const busy=React.useRef(true);
  const lt=T.light;const glass=lt?'rgb(250,250,252)':'rgb(28,28,32)';
  const SL='cubic-bezier(.32,.72,0,1)',SM='cubic-bezier(.32,.72,0,1)';
  const band=()=>geo.current.clip;
  const T1=(fn,ms)=>setTimeout(fn,ms);
  React.useLayoutEffect(()=>{const wr=wrap.current,el=card.current,gh=ghost.current,b=bd.current;if(!el||!gh)return;const vw=window.innerWidth,vh=window.innerHeight;const o=origin||{left:vw/2-150,top:vh/2-20,width:300,height:40};
    const w=Math.min(Math.max(o.width,300),360);wr.style.width=w+'px';wr.style.left=(vw-w)/2+'px';const h=el.offsetHeight;wr.style.top=Math.max(12,(vh-h)/2)+'px';
    const tr=ttlRef.current?ttlRef.current.getBoundingClientRect():{left:vw/2,top:vh/2-20,width:0,height:40};const dy=(tr.top+tr.height/2)-(o.top+o.height/2),dx=(tr.left+tr.width/2)-(o.left+o.width/2);
    const cL=(vw-w)/2,cT=Math.max(12,(vh-h)/2);const lx=tr.left+tr.width/2-cL,ly=tr.top+tr.height/2-cT;const hw=Math.max(60,tr.width/2+16),hh=Math.max(18,tr.height/2+6);
    const clip='inset('+Math.max(0,ly-hh)+'px '+Math.max(0,w-(lx+hw))+'px '+Math.max(0,h-(ly+hh))+'px '+Math.max(0,lx-hw)+'px round 14px)';geo.current={dy,dx,clip};
    gh.style.transition='none';gh.style.transform='none';gh.style.opacity='1';gh.getBoundingClientRect();
    el.style.clipPath=clip;wr.style.opacity='0';wr.style.transform='scale(1)';wr.getBoundingClientRect();
    requestAnimationFrame(()=>{b.style.background='rgba(0,0,0,.25)';gh.style.transition='transform .45s '+SL;gh.style.transform='translate('+dx+'px,'+dy+'px) scale(.9)';
      T1(()=>{wr.style.transition='opacity .15s ease';wr.style.opacity='1';el.style.transition='clip-path .5s '+SM;el.style.clipPath='inset(0px 0px 0px 0px round 22px)';gh.style.transition='opacity .25s ease .12s';gh.style.opacity='0';setShown(true);T1(()=>{busy.current=false},350)},440)})},[]);
  const lbl=React.useRef();const close=(cb,nl)=>{if(busy.current)return;busy.current=true;if(nl&&lbl.current)lbl.current.textContent=nl;const wr=wrap.current,el=card.current,gh=ghost.current,b=bd.current;const g=geo.current;setShown(false);
    T1(()=>{wr.style.transition='transform .4s '+SM;wr.style.transform='scale(.95)';el.style.transition='clip-path .4s cubic-bezier(.4,0,.2,1)';el.style.clipPath=band()},80);
    T1(()=>{wr.style.transition='opacity .3s ease, transform .4s '+SM;wr.style.opacity='0';gh.style.transition='none';gh.style.opacity='1';gh.style.transform='translate('+g.dx+'px,'+g.dy+'px) scale(.9)';gh.getBoundingClientRect();b.style.background='rgba(0,0,0,0)';
      requestAnimationFrame(()=>{gh.style.transition='transform .55s '+SL;gh.style.transform='translate('+g.dx+'px,'+g.dy+'px) scale(.9)';gh.getBoundingClientRect();gh.style.transform='none'})},200);
    T1(cb,820)};
  React.useEffect(()=>swipeDown(bd.current,{canStart:t=>!(t.closest&&t.closest('.kzwheel'))&&!busy.current,
    move:dy=>{const wr=wrap.current;if(!wr)return;wr.style.transition='none';wr.style.transform='translateY('+dy+'px)';if(bd.current)bd.current.style.background='rgba(0,0,0,'+Math.max(0,.25*(1-dy/500))+')'},
    release:d=>{const wr=wrap.current,b=bd.current;if(!wr)return;wr.style.transition='transform .3s cubic-bezier(.32,.72,0,1), opacity .3s ease';
      if(d){busy.current=true;wr.style.transform='translateY(100vh)';wr.style.opacity='0';if(b){b.style.transition='background .3s ease';b.style.background='rgba(0,0,0,0)'}T1(()=>onClose(),300)}else{wr.style.transform='';if(b)b.style.background='rgba(0,0,0,.25)'}}}),[]);
  const done=()=>{const y=y1+yi;const dim=new Date(y,mi+1,0).getDate();const dd2=new Date(y,mi,Math.min(di+1,dim));const k=ds(dd2);close(()=>onDone(k),ms[dd2.getMonth()]+' '+dd2.getDate()+' '+dd2.getFullYear())};
  const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];const dimx=new Date(y1+yi,mi+1,0).getDate();const wdd=new Date(y1+yi,mi,Math.min(di+1,dimx));const ttl=ms[mi]+' '+Math.min(di+1,dimx)+' '+(y1+yi);const goToday=()=>{const t=new Date();const cs=card.current&&card.current.querySelectorAll('.kzwheel');if(!cs||cs.length<3)return;cs[0].scrollTo({top:(t.getDate()-1)*40,behavior:'smooth'});cs[1].scrollTo({top:t.getMonth()*40,behavior:'smooth'});cs[2].scrollTo({top:(t.getFullYear()-y1)*40,behavior:'smooth'})};const o=origin;
  return createPortal(<div ref={bd} className="kz-pop" onClick={()=>close(onClose)} style={{position:'fixed',inset:0,zIndex:99999,background:'rgba(0,0,0,0)',transition:'background .5s ease'}}>
    <style>{'.kzwheel::-webkit-scrollbar{display:none}'}</style>
    <div ref={ghost} dir="auto" style={{position:'absolute',zIndex:5,left:o?o.left:0,top:o?o.top:0,width:o?o.width:300,height:o?o.height:40,boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',fontFamily:'Inter,-apple-system,system-ui,sans-serif',color:T.hi,fontSize:15,fontWeight:700,textTransform:'uppercase',filter:'drop-shadow(0 6px 10px rgba(0,0,0,.35))'}}>
      <Feather name="chevron-left" size={20} color={T.hi} style={{marginRight:12}}/><Feather name="calendar" size={17} color={T.hi} style={{marginRight:8}}/><span ref={lbl}>{label}</span><Feather name="chevron-right" size={20} color={T.hi} style={{marginLeft:12}}/></div>
    <div ref={wrap} onClick={e=>e.stopPropagation()} style={{position:'absolute',filter:'drop-shadow(0 26px 38px rgba(0,0,0,.5)) drop-shadow(0 5px 10px rgba(0,0,0,.3))'}}>
    <div ref={card} style={{boxSizing:'border-box',width:'100%',background:glass,backdropFilter:'blur(40px) saturate(1.9)',WebkitBackdropFilter:'blur(40px) saturate(1.9)',border:'1px solid '+(lt?'rgba(255,255,255,.7)':'rgba(255,255,255,.14)'),borderRadius:22,padding:'12px 10px 8px',fontFamily:'Inter,-apple-system,system-ui,sans-serif'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 8px 6px',opacity:shown?1:0,transition:'opacity .3s ease .18s'}}>
        <div onClick={()=>close(onClose)} style={{color:T.mu,fontWeight:600,fontSize:14,cursor:'pointer',padding:'4px 2px'}}>Cancel</div>
        <div ref={ttlRef} dir="auto" style={{color:T.tx,fontWeight:700,fontSize:14}}>{ttl}</div>
        <div onClick={done} style={{color:T.hi,fontWeight:800,fontSize:14,cursor:'pointer',padding:'4px 2px'}}>Done</div></div>
      <div style={{position:'relative',display:'flex',opacity:shown?1:0,transition:'opacity .35s ease .22s',WebkitMaskImage:'linear-gradient(transparent,#000 28%,#000 72%,transparent)',maskImage:'linear-gradient(transparent,#000 28%,#000 72%,transparent)'}}>
        <div style={{position:'absolute',left:4,right:4,top:60,height:40,borderRadius:11,background:lt?'rgba(0,0,0,.07)':'rgba(255,255,255,.12)',zIndex:1,pointerEvents:'none'}}/>
        <WCOL items={days} idx={di} onIdx={setDi}/><WCOL items={ms} idx={mi} onIdx={setMi}/><WCOL items={years} idx={yi} onIdx={setYi}/></div>
      <div style={{display:'flex',justifyContent:'center',paddingTop:6,opacity:shown?1:0,transition:'opacity .35s ease .25s'}}><div onClick={goToday} style={{color:T.hi,fontWeight:800,fontSize:13,cursor:'pointer',padding:'6px 18px',borderRadius:14,background:lt?'rgba(0,0,0,.06)':'rgba(255,255,255,.1)'}}>Today</div></div>
    </div></div></div>,document.body)}
export function KzCalendar({date,setDate,onOpen,bare,joined}){
  const [open,setOpen]=useState(false);const [pick,setPick]=useState(false);const [origin,setOrigin]=useState(null);const hdr=React.useRef();const hx=React.useRef(0),hy=React.useRef(0);const [view,setView]=useState(()=>{const d=new Date(date+'T00:00:00');return [d.getFullYear(),d.getMonth()]});
  const today=ds(new Date());const [y,m]=view;const sx=React.useRef(0),sy=React.useRef(0);
  const first=(new Date(y,m,1).getDay()+6)%7;const n=new Date(y,m+1,0).getDate();const rows=Math.ceil((first+n)/7);
  const cells=Array.from({length:rows*7},(_,i)=>{const d=new Date(y,m,1-first+i);return {k:ds(d),n:d.getDate(),out:d.getMonth()!==m}});
  const shift=d=>{const x=new Date(y,m+d,1);setView([x.getFullYear(),x.getMonth()])};
  const dd=new Date(date+'T00:00:00');const txt=MN[dd.getMonth()].charAt(0)+MN[dd.getMonth()].slice(1).toLowerCase()+' '+dd.getDate()+' '+dd.getFullYear();
  const act=k=>{if(open)shift(k);else setDate(ds(new Date(dd.getFullYear(),dd.getMonth(),dd.getDate()+k)))};
  const toggle=()=>{if(!open){const d=new Date(date+'T00:00:00');setView([d.getFullYear(),d.getMonth()])}setOpen(!open);onOpen&&onOpen(!open)};
  return <View style={{alignItems:'stretch',paddingTop:10,paddingBottom:joined?0:13.4,marginHorizontal:-8}}>{pick?<DateWheel date={date} origin={origin} label={open&&!(String(date).slice(0,4)===String(y)&&+String(date).slice(5,7)-1===m)?MN[m].charAt(0)+MN[m].slice(1).toLowerCase()+' '+y:txt} onDone={k=>{setDate(k);setPick(false);const d=new Date(k+'T00:00:00');setView([d.getFullYear(),d.getMonth()])}} onClose={()=>setPick(false)}/>:null}<div style={{borderRadius:joined?'10px 10px 0 0':10,overflow:'hidden',background:bare?'transparent':T.hi+'14'}}>
    <Pressable onPress={toggle} onLongPress={()=>{setOrigin(hdr.current?hdr.current.getBoundingClientRect():null);setPick(true)}} delayLongPress={450} onTouchStart={e=>{hx.current=e.nativeEvent.pageX;hy.current=e.nativeEvent.pageY}} onTouchEnd={e=>{const dx=e.nativeEvent.pageX-hx.current,dy=e.nativeEvent.pageY-hy.current;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)act(dx<0?1:-1)}} style={{alignSelf:'stretch'}}><div ref={hdr} data-noswipe="1" style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'9px 0',opacity:pick?0:1,background:open?T.hi:'transparent',transition:T.calQuick?'background .55s cubic-bezier(.32,.72,0,1)':'background .9s cubic-bezier(.4,0,.2,1)'}}><Pressable onPress={()=>act(-1)} hitSlop={8} style={{paddingHorizontal:6,marginRight:4}}><Feather name="chevron-left" size={20} color={open?T.onhi:T.hi}/></Pressable><Feather name="calendar" size={17} color={open?T.onhi:T.hi} style={{marginRight:8}}/><Text style={{color:open?T.onhi:T.hi,fontSize:15,fontWeight:"700"}}>{open&&!(String(date).slice(0,4)===String(y)&&+String(date).slice(5,7)-1===m)?MN[m].charAt(0)+MN[m].slice(1).toLowerCase()+' '+y:txt}</Text><Pressable onPress={()=>act(1)} hitSlop={8} style={{paddingHorizontal:6,marginLeft:4}}><Feather name="chevron-right" size={20} color={open?T.onhi:T.hi}/></Pressable></div></Pressable>
    <div style={{display:'grid',gridTemplateRows:open?'1fr':'0fr',transition:T.calQuick?'grid-template-rows .85s cubic-bezier(.32,.72,0,1)':'grid-template-rows 1.2s cubic-bezier(.4,0,.2,1)',alignSelf:'stretch',width:'100%'}}>
      <div style={{overflow:'hidden',minHeight:0}}>
        <div style={{opacity:open?1:0,transform:open?'none':'translateY(-8px)',transition:T.calQuick?(open?'opacity .7s ease .15s, transform .85s cubic-bezier(.32,.72,0,1)':'opacity .45s ease, transform .85s cubic-bezier(.32,.72,0,1)'):(open?'opacity 1.1s ease .25s, transform 1.2s cubic-bezier(.4,0,.2,1)':'opacity .7s ease, transform 1.2s cubic-bezier(.4,0,.2,1)'),pointerEvents:open?'auto':'none'}}>
    <View dataSet={{noswipe:1}} style={{alignSelf:'stretch',paddingTop:10,paddingBottom:12,paddingHorizontal:8}} onTouchStart={e=>{sx.current=e.nativeEvent.pageX;sy.current=e.nativeEvent.pageY}} onTouchEnd={e=>{const dx=e.nativeEvent.pageX-sx.current,dy=e.nativeEvent.pageY-sy.current;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)shift(dx<0?1:-1)}}>
      <View style={{flexDirection:'row',marginBottom:6}}>{['M','T','W','T','F','S','S'].map((w,i)=><Text key={i} style={{flex:1,textAlign:'center',color:T.mu,fontSize:10,fontWeight:'700'}}>{w}</Text>)}</View>
      <div key={y+'-'+m} style={{animation:'kzcal .28s cubic-bezier(.2,.8,.2,1) both'}}>{Array.from({length:rows},(_,r)=><View key={r} style={{flexDirection:'row',marginTop:4}}>{cells.slice(r*7,r*7+7).map(c=>{const sel=c.k===date,td=c.k===today;
        return <Pressable key={c.k} onPress={()=>{setDate(c.k);if(c.out)setView([+c.k.slice(0,4),+c.k.slice(5,7)-1])}} style={{flex:1,alignItems:'center'}}>
          <View style={{width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:sel?T.hi:td?(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.16)'):'transparent'}}>
            <Text style={{color:sel?T.onhi:c.out?(T.light?'rgba(0,0,0,.28)':'rgba(255,255,255,.26)'):T.tx,fontSize:13,fontWeight:sel?'800':'600'}}>{c.n}</Text></View></Pressable>})}</View>)}</div></View>
        </div></div></div>
    </div>
  </View>}
export function DatePill({date,setDate,style,onOpen,bare,joined}){
  if(T.kz)return <KzCalendar date={date} setDate={setDate} onOpen={onOpen} bare={bare} joined={joined}/>;
  const [cal,setCal]=useState(date);const ref=React.useRef();
  React.useEffect(()=>setCal(date),[date]);
  return <Pill ref={ref} style={style} headNode={({toggle})=><View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',padding:8}}>
      <Arrow dir={-1} onPress={()=>setDate(addDays(date,-1))}/>
      <Pressable onPress={toggle} style={{alignItems:'center',paddingVertical:4,paddingHorizontal:6}}><View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={16} color={T.tx} style={{marginRight:8}}/><Text style={[{color:T.tx,fontWeight:'700',fontSize:13,letterSpacing:1.5},glow]}>{longDate(date)}</Text></View></Pressable>
      <Arrow dir={1} onPress={()=>setDate(addDays(date,1))}/></View>}>
    {()=><Calendar date={cal} onPick={(k,nav)=>{if(nav){setCal(k)}else{setDate(k);ref.current&&ref.current.close()}}}/>}</Pill>}
