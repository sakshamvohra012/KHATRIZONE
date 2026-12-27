import React,{useState,useRef,useEffect,useCallback} from 'react';
import {View,Text,Pressable,ScrollView,Image,Platform,useWindowDimensions,StyleSheet} from 'react-native';
import {LOGO,LOGO_MASK} from './src/logos';
import Fader from './src/Fader';
import {SafeAreaProvider,useSafeAreaInsets} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {Feather,MaterialCommunityIcons,Ionicons} from '@expo/vector-icons';
import Bg from './src/Bg';
import SongBg,{uriOf as songBgUri} from './src/SongBg';
import {PillSheetHost} from './src/PillSheet';
import KzKeyboard from './src/Keyboard'
import AutoStart from './src/autostart';
import {themeVersion} from './src/theme';
import Boundary from './src/Boundary';
import {tick} from './src/haptic';
import {useArtColor} from './src/artColor';
import {photoUri} from './src/cloud';
import {Provider,useStore,dayKey} from './src/store';
import {scrollLock} from './src/scrollLock';
import {T,glow,applyTheme,dyn,hex2rgb,rgb2hsl,hsl2hex,hex2,UI,iosMerge,bumpTheme,pbg} from './src/theme';
import {PlayerProvider,usePlayer} from './src/audio';
import FullPlayer,{SheetHost,songHex,onAcc} from './src/FullPlayer';
import {useAutoSync} from './src/backup';
import {Daily,Fitness,Money,TaskFull,TaskMini} from './src/screens1';
import {Disco,MusicView,SettingsView,MiniPlayer} from './src/screens2';
import {SubStats,HAS} from './src/substats';
import {Seg2} from './src/statsui';

const lumOf=h=>{try{const [r,g,b]=hex2rgb(h);return (0.299*r+0.587*g+0.114*b)/255}catch(e){return 0}};
const effLook=l=>{if(l.mode!=='plain')return l;const bgv=l.bfade&&typeof window!=='undefined'&&window.__kzBg?window.__kzBg:l.accent;return {...l,mode:lumOf(bgv)>0.55?'light':'dark',bgc:bgv,accent:(l.pacc&&l.pacc!=='auto')?l.pacc:'#dadada',fade:!!l.pfade}};
const Dumbbell=({size,color})=>{const w=size+3,u=size/21;const gl=T.tglow?{boxShadow:'0 0 5px '+color+',0 0 11px '+color}:null;return <View style={[{width:w,height:size,alignItems:'center',justifyContent:'center',flexDirection:'row'},gl&&{filter:'drop-shadow(0 0 1px '+color+') drop-shadow(0 0 2.5px '+color+'61)'}]}>
  <View style={{width:2*u,height:7*u,backgroundColor:color,borderRadius:1}}/><View style={{width:2.4*u,height:12*u,backgroundColor:color,borderRadius:1.5,marginLeft:1.4*u}}/><View style={{width:6.4*u,height:2*u,backgroundColor:color}}/><View style={{width:2.4*u,height:12*u,backgroundColor:color,borderRadius:1.5}}/><View style={{width:2*u,height:7*u,backgroundColor:color,borderRadius:1,marginLeft:1.4*u}}/></View>};
const Ic=({name,size,color})=>name==='rupee'?<MaterialCommunityIcons name="currency-inr" size={size+2} color={color}/>:name==='dumbbell'?<Dumbbell size={size} color={color}/>:<Feather name={name} size={size} color={color}/>;
const TABS=[
 {k:'daily',l:'Daily\nPlan',n:'Daily plan',i:'calendar',subs:[['Tasks','calendar'],['Saved tasks','list'],['Stats','bar-chart-2']]},
 {k:'fit',l:'Fitness\nTracker',i:'dumbbell',subs:[['Workout','dumbbell'],['Calories','droplet'],['Body metrics','user'],['Stats','bar-chart-2']]},
 {k:'money',l:'Money\nTracker',i:'rupee',subs:[['Money','rupee'],['Stats','bar-chart-2']]},
 {k:'disco',l:'Disco\nGraphy',i:'disc',subs:[['Songs','music'],['Song ideas','sun'],['Voice notes','mic']]},
 {k:'music',l:'Music',i:'music',subs:[['Tracks','music'],['Queue','list'],['Stats','bar-chart-2'],['Artists','mic'],['Settings','settings']]},
 {k:'set',l:'Settings',i:'settings',subs:[['Look','sun'],['App stats','bar-chart-2'],['Backup','cloud']]},
];
const hslh=h=>hsl2hex(h,80,58);
const toHex=(r,g,b)=>'#'+hex2(r)+hex2(g)+hex2(b);
let booted=false;
function Shell(){
  const {s,set,track}=useStore();const lk=effLook(s.look);const [scrollOn,setScrollOn]=useState(true);scrollLock.fn=setScrollOn;const ins=useSafeAreaInsets();const {width:W,height:Hh}=useWindowDimensions();
  const [prefsOk,setPrefsOk]=useState(false);const prefDoc=useRef(null);const lookRef=useRef(s.look);lookRef.current=s.look;const lookTouched=useRef(0);
  // Keeps the Look settings in the artifact database (per person) so a republished preview never resets them. No-op outside the artifact viewer.
  useEffect(()=>{if(typeof window==='undefined'||!window.claude||!window.claude.use)return;let dead=false;
    (async()=>{try{const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user||dead)return;const id=await user.id();if(!id||dead)return;
      const doc=db.doc('data/users/'+id+'/look');const snap=await doc.get();if(dead)return;prefDoc.current=doc;
      if(snap.exists){try{const d=JSON.parse(snap.data().look);if(d&&typeof d==='object')set(p=>({look:{...p.look,...d}}))}catch(e){}}
      setPrefsOk(true)}catch(e){}})();return()=>{dead=true}},[]);
  useEffect(()=>{if(!prefsOk||!prefDoc.current)return;const id=setTimeout(()=>{try{prefDoc.current.set({look:JSON.stringify(s.look),ts:Date.now()})}catch(e){}},700);return()=>clearTimeout(id)},[prefsOk,s.look]);
  const [t,setT]=useState(0);const [sub,setSub]=useState([0,0,0,0,0,0]);const [date,setDate]=useState(dayKey());const [,rerender]=useState(0);
  const svr=useRef(null);
  useAutoSync();
  useEffect(()=>{try{if(typeof window!=='undefined')window.__kzOk=true}catch(e){}},[]);
  // one-time: 5 tasks a day for the next 5 days
  useEffect(()=>{if(s.seedImg||!s.seedV2)return;set(p=>({seedImg:true,tasks:p.tasks.map(x=>/^tz\d{4}-\d\d-\d\d-\d+$/.test(String(x.id))&&!x.img?{...x,img:'demo-car.jpg'}:x)}))},[s.seedImg,s.seedV2]);
  useEffect(()=>{if(s.seedV2)return;const d=new Date();const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const T0=[['Plan the day',480,510],['Workout',540,600],['Deep work',660,780],['Lunch walk',840,870],['Read a book',1140,1170]];const add=T0.map(([title,start,end],j)=>({id:'tz'+ds+'-'+j,title,date:ds,start,end,status:'pending',img:'demo-car.jpg'}));set(p=>({seedV2:true,tasks:[...p.tasks.filter(x=>!/^(sdt|sd\d|seed|demo)/.test(String(x.id))),...add]}))},[s.seedV2]);
  useEffect(()=>{const m=s.look.mode;if(m==='dark'||m==='light')set(p=>({look:{...p.look,mode:'plain',accent:m==='dark'?'#000000':'#ffffff',pacc:p.look.accent&&p.look.accent!=='#dadada'?p.look.accent:'auto'}}))},[s.look.mode]);
  if(UI.mode!==(lk.mode||'glow')){UI.mode=lk.mode||'glow';applyTheme(lk.accent,lk.glow)}
  T.tglow=!!lk.tglow;T.outl=lk.pl==='outline';T.plainPl=lk.pl==='plain';T.calQuick=lk.calanim==='quick';const kz=true;const ios=true;const lt=lk.mode==='light';T.hi=(()=>{const hv=lk.hi;if(hv&&hv!=='auto')return hv;try{const [r0,g0,b0]=hex2rgb((typeof window!=='undefined'&&window.__kzAcc)||lk.accent);const [h0,s0]=rgb2hsl(r0,g0,b0);return lt?(s0<12?'#000000':hsl2hex(h0,Math.max(65,Math.min(100,s0)),28)):(s0<12?'#ffffff':hsl2hex(h0,Math.max(62,Math.min(100,s0)),74))}catch(e){return lt?'#000000':'#ffffff'}})();{try{const a=hex2rgb(T.hi),b=hex2rgb(T.tx);T.ct='#'+a.map((v,k)=>Math.round((v+b[k])/2).toString(16).padStart(2,'0')).join('')}catch(e){T.ct=T.tx}}
  if(lk.tglow&&!lt&&(!lk.hi||lk.hi==='auto')){try{const [r1,g1,b1]=hex2rgb((typeof window!=='undefined'&&window.__kzAcc)||lk.accent);const [h1,s1]=rgb2hsl(r1,g1,b1);if(s1>=12){T.hi=hsl2hex(h1,Math.max(82,Math.min(100,s1)),55);T.ct=hsl2hex(h1,Math.max(60,Math.min(85,s1*.75)),58)}}catch(e){}}
  const lay=kz?'inset':(lk.lay||'box');
  {const cz=!!lk.cz;if(UI.cz!==cz){UI.cz=cz;applyTheme(lk.accent,lk.glow)}T.cz=cz;if(cz){T.card=['#232328','#232328'];T.box=T.pill=T.row=T.stat='#232328';T.input='#2d2d33';T.chip='rgba(255,255,255,0.1)';T.line='rgba(255,255,255,0.07)';T.lineHi='rgba(255,255,255,0.12)';T.nav='rgba(23,23,26,0.92)';T.sheet='#1f1f24'}}
  if(!booted||UI.ios!==ios||UI.lay!==lay||UI.kz!==kz){UI.ios=ios;UI.lay=lay;UI.kz=kz;applyTheme(lk.accent,lk.glow);booted=true}
  try{const [ur,ug,ub]=hex2rgb(T.hi);const bgh=lk.bgc||(lt?'#ffffff':lk.mode==='plain'&&lk.accent==='#000000'?'#000000':'#0a0a0a');const [br,bg2,bb]=hex2rgb(bgh);const al=.45;T.un='#'+[[ur,br],[ug,bg2],[ub,bb]].map(([f,g])=>Math.round(f*al+g*(1-al)).toString(16).padStart(2,'0')).join('')}catch(e){if(lk.bgc&&lt)T.un='rgba(0,0,0,0.4)'}
  try{const bgh2=lk.bgc||(lt?'#ffffff':lk.mode==='plain'&&lk.accent==='#000000'?'#000000':'#0a0a0a');const [r6,g6,b6]=hex2rgb(T.hi),[q6,w6,e6]=hex2rgb(bgh2);T.cl2='#'+[[r6,q6],[g6,w6],[b6,e6]].map(([f,g])=>Math.round(f*.6+g*.4).toString(16).padStart(2,'0')).join('');T.tx=T.hi;T.mu=lt?'#3a3a3e':'#d9d9d9';T.ct=T.mu;T.chip=pbg(1.2);T.sheet=T.light?'#f2f2f6':'#000000';T.input=pbg(1.2);const sg=T.hi+'|'+lt+'|'+T.cl2;if(UI.sg!==sg){UI.sg=sg;bumpTheme()}}catch(e){}
  useEffect(()=>{try{if(typeof document!=='undefined')document.documentElement.classList.toggle('kz-ios',ios);document.documentElement.classList.toggle('kz-new',kz)}catch(e){}},[ios,kz]);
  useEffect(()=>{try{const m=lk.mode||'glow',d=document.documentElement;d.classList.toggle('kz-dark',m==='dark');d.classList.toggle('kz-light',m==='light');d.classList.toggle('kz-tglow',!!lk.tglow);d.style.setProperty('--kzg',(T&&T.hi)||'#ffffff');d.setAttribute('data-kzfont',lk.font||'inter');d.classList.toggle('kz-nc',(lk.caps||'normal')==='normal');d.classList.toggle('kz-cz',!!lk.cz);const c=lk.cz?'#17171a':lk.bgc||(m==='light'?'#ffffff':m==='dark'?'#000000':'#0a0a0a');d.style.background=c;if(lk.bgc||lk.cz)d.style.setProperty('--kz-bg',c);else d.style.removeProperty('--kz-bg');const mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.setAttribute('content',c)}catch(e){}},[lk.mode,lk.tglow,lk.bgc,lk.caps,lk.font,lk.cz,lk.accent,lk.pacc]);
  useEffect(()=>{try{document.documentElement.style.setProperty('--kz-hi',T.hi)}catch(e){}});
  // home-screen icon: same logo on the background colour that is selected now (iOS reads it when "Add to Home Screen" is used)
  useEffect(()=>{try{if(typeof document==='undefined')return;const [r0,g0,b0]=hex2rgb(lk.accent);const [h0,s0]=rgb2hsl(r0,g0,b0);
    const glow='hsl('+Math.round(h0)+' '+Math.round(Math.min(100,s0*.56))+'% 16.5%)';
    const mk=(getComputedStyle(document.documentElement).getPropertyValue('--kz-mask')||'').match(/url\(["']?([^"')]+)["']?\)/);if(!mk)return;
    const m=new window.Image(),lg=new window.Image();let n=0;const go=()=>{if(++n<2)return;const S=180,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
      x.fillStyle=lk.bgc||'#0a0a0a';x.fillRect(0,0,S,S);if(!lk.bgc){const t=document.createElement('canvas');t.width=t.height=S;const y=t.getContext('2d');y.fillStyle=glow;y.fillRect(0,0,S,S);y.globalCompositeOperation='destination-in';y.drawImage(m,0,0,S,S);x.drawImage(t,0,0)}
      const w=S*.84,hh=w*lg.naturalHeight/lg.naturalWidth;if(lk.bgc){const t2=document.createElement('canvas');t2.width=t2.height=S;const z=t2.getContext('2d');z.filter='grayscale(1) brightness(1.5) contrast(1.1)';z.drawImage(lg,(S-w)/2,(S-hh)/2,w,hh);z.filter='none';z.globalCompositeOperation='multiply';z.fillStyle=lk.accent||'#ffffff';z.fillRect(0,0,S,S);z.globalCompositeOperation='destination-in';z.drawImage(lg,(S-w)/2,(S-hh)/2,w,hh);x.drawImage(t2,0,0)}else x.drawImage(lg,(S-w)/2,(S-hh)/2,w,hh);
      const u=c.toDataURL('image/png');let l=document.querySelector('link[rel="apple-touch-icon"]');if(!l){l=document.createElement('link');l.rel='apple-touch-icon';document.head.appendChild(l)}l.href=u}
    m.onload=go;lg.onload=go;m.src=mk[1];lg.src='logo.png'}catch(e){}},[lk.accent,lk.bgc]);
  // ----- colour change: tween the accent (≈450ms) and recolour the whole app
  const cur=useRef(hex2rgb(lk.accent));
  const P=usePlayer();useArtColor(P&&P.cur,P&&P.cur?photoUri(P.cur):null);const rtk=(s.tasks||[]).find(x=>x.status==='running'&&x.img)||null;const useTk=!!rtk&&(t===0||!(P&&P.cur));const tkC=useArtColor(rtk?{id:'task-'+rtk.id+':'+rtk.img.length}:null,rtk?rtk.img:null);const song=useTk?((/^#[0-9a-f]{6}$/i.test(rtk.blurC||'')?rtk.blurC:tkC)||null):P&&P.cur?songHex(P.cur):null;const bgImg=useTk?rtk.img:P&&P.cur?songBgUri(P.cur):null;
  // one smooth loop: current colour eases toward the target (selected / song / rainbow) with no restarts => no glitch
  const tg=useRef({fade:false,hex:lk.accent,glow:lk.glow});tg.current={fade:!!lk.fade&&!song,bf:!!s.look.bfade&&s.look.mode==='plain',hex:song||lk.accent,glow:lk.glow};
  const raf=useRef(0);
  const kick=useCallback(()=>{if(raf.current)return;let last=Date.now(),lastDraw=0,lastKey='',hue0=Date.now();
    const loop=()=>{const now=Date.now(),dt=Math.min(100,now-last);last=now;const g=tg.current;
      let to;if(g.fade){const h=((now-hue0)/1000*18)%360;to=hex2rgb(hslh(h))}else to=hex2rgb(g.hex);
      const tau=g.fade?260:140;const al=1-Math.exp(-dt/tau);
      const c=cur.current.map((a,j)=>a+(to[j]-a)*al);cur.current=c;
      const done=!g.fade&&!g.bf&&c.every((v,j)=>Math.abs(v-to[j])<0.6);
      if(done)cur.current=[...to];
      let hx=toHex(...cur.current);if(g.bf){const hb=((now-hue0)/1000*9+200)%360;const bg=hsl2hex(hb,50,12);try{window.__kzBg=bg}catch(e){}hx+=bg}
      if((hx!==lastKey&&now-lastDraw>=(g.fade||g.bf?60:33))||done){lastKey=hx;lastDraw=now;const ah=hx.slice(0,7);applyTheme(ah,g.glow);try{window.__kzAcc=ah;}catch(e){}rerender(x=>(x+1)%1e9)}
      if(done){raf.current=0;return}
      raf.current=requestAnimationFrame(loop)};
    raf.current=requestAnimationFrame(loop)},[]);
  useEffect(()=>{kick()},[lk.fade,s.look.bfade,s.look.mode,lk.accent,lk.glow,song,ios,lay,kz]);
  useEffect(()=>()=>{if(raf.current)cancelAnimationFrame(raf.current);raf.current=0},[]);
  // swipe left/right to change section: sub-tabs first, then the next/previous main section
  const nav=useRef({});nav.current={t,sub};
  useEffect(()=>{if(typeof document==='undefined')return;let sx=0,sy=0,ok=false,fn=false;
    const hasText=el=>{for(const n of el.childNodes){if(n.nodeType===3&&n.textContent.trim())return true}return false};
    const blocked=el=>{{const nv=document.getElementById('kz-nul');if(nv&&el&&nv.parentNode.contains(el))return false}if(el&&el.nodeType===1){const tg=(el.tagName||'').toLowerCase();if(['canvas','video','select'].includes(tg))return true}
      while(el&&el!==document.body&&el!==document){if(el.nodeType===1){const tg=el.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||el.hasAttribute('data-noswipe')||el.hasAttribute('data-kzpop'))return true;const cs=getComputedStyle(el);if(cs.position==='fixed')return true;if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+2)return true}el=el.parentNode}return false};
    const go=dir=>{const {t:ct,sub:cs}=nav.current,n=TABS[ct].subs.length,s0=cs[ct]||0;
      if(fn){const nt=base+dir*K;if(nt>=0&&nt<TABS.length){setT(nt);setSub(a=>a.map((x,j)=>j===nt?0:x))}return}
      if(dir>0){if(s0<n-1)setSub(a=>a.map((x,j)=>j===ct?s0+1:x));else if(ct<TABS.length-1){setT(ct+1);setSub(a=>a.map((x,j)=>j===ct+1?0:x))}}
      else{if(s0>0)setSub(a=>a.map((x,j)=>j===ct?s0-1:x));else if(ct>0){setT(ct-1);setSub(a=>a.map((x,j)=>j===ct-1?TABS[ct-1].subs.length-1:x))}}};
    const body=()=>document.getElementById('kz-body');
    const can=dir=>{const {t:ct,sub:cs}=nav.current,n=TABS[ct].subs.length,s0=cs[ct]||0;if(fn)return dir>0?base<TABS.length-1:base>0;return dir>0?(s0<n-1||ct<TABS.length-1):(s0>0||ct>0)};
    let K=1,base=0;let drag=false,lastDx=0,vx=0,lx=0,lt0=0,safe=0;
    const TRU='left .4s cubic-bezier(.2,.9,.25,1),transform .4s cubic-bezier(.2,.9,.25,1)';
    let touched=[];
    const rgb=c=>(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number);
    const mixc=(a,b,p)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join(',')+')';
    const tint=(row,ia,ib,p)=>{if(!row)return;const kids=[...row.children].filter(x=>x.getAttribute&&x.getAttribute('tabindex')==='0');const A=kids[ia],B=kids[ib];if(!A||!B)return;
      const cols=el=>[...el.querySelectorAll('div')].filter(d=>d.style.color);
      const ca=cols(A),cb=cols(B);if(!ca.length||!cb.length)return;
      ca.concat(cb).forEach(d=>{if(d.dataset.c0===undefined){d.dataset.c0=d.style.color;touched.push(d)}});
      const HI=rgb(ca[0].dataset.c0),UN=rgb(cb[0].dataset.c0);
      ca.forEach(d=>{d.style.transition='none';d.style.color=mixc(HI,UN,p)});cb.forEach(d=>{d.style.transition='none';d.style.color=mixc(UN,HI,p)})};
    const tintN=(row,ct,dir,f)=>{if(!row)return;const kids=[...row.children].filter(x=>x.getAttribute&&x.getAttribute('tabindex')==='0');const cols=el=>[...el.querySelectorAll('div')].filter(d=>d.style.color);
      const cc=kids.map(cols);const o=cc.findIndex((c,i)=>i!==ct&&c.length);if(!cc[ct]||!cc[ct].length||o<0)return;
      cc.forEach(a=>a.forEach(d=>{if(d.dataset.c0===undefined){d.dataset.c0=d.style.color;touched.push(d)}}));
      const HI=rgb(cc[ct][0].dataset.c0),UN=rgb(cc[o][0].dataset.c0);
      cc.forEach((a,i)=>{const w=Math.max(0,1-Math.abs(i-(ct+dir*f)));a.forEach(d=>{d.style.transition='none';d.style.color=mixc(UN,HI,w)})})};
    const untint=(restore)=>{touched.forEach(d=>{d.style.transition='';if(restore&&d.dataset.c0!==undefined)d.style.color=d.dataset.c0;delete d.dataset.c0});touched=[]};
    const hl=(dx,commit)=>{const W=window.innerWidth,{t:ct0,sub:cs}=nav.current,ct=fn?base:ct0,n=TABS[ct].subs.length,s0=cs[ct]||0,dir=(dx<0?1:-1)*(fn?-1:1);
      const ul=document.getElementById('kz-ul'),nu=document.getElementById('kz-nul');const ntw=nu?(nu.parentNode.clientWidth-20)/TABS.length:65;const p=fn?Math.min(1,Math.abs(dx)/ntw):Math.min(1,Math.abs(dx)*.9/W*1.4);
      const subOk=!fn&&(dir>0?s0<n-1:s0>0);if(commit===undefined){if(fn){if(nu)tintN(nu.parentNode,ct,dir,Math.min(dir>0?TABS.length-1-ct:ct,Math.abs(dx)/ntw))}else if(subOk)tint(ul&&ul.parentNode,s0,s0+dir,p);else if(!subOk&&(dir>0?ct<TABS.length-1:ct>0))tint(nu&&nu.parentNode,ct,ct+dir,p)}else if(commit===0)untint(true);else untint(false);
      if(ul){ul.style.transition=commit===undefined?'none':TRU;ul.style.transform=commit===undefined&&subOk?'translateX('+(dir*p*100)+'%)':commit===1?ul.style.transform:'translateX(0)'}
      if(nu){const secOk=!subOk&&(dir>0?ct<TABS.length-1:ct>0);const tw=(nu.parentNode.clientWidth-20)/TABS.length;nu.style.transition=commit===undefined?'none':TRU;nu.style.transform=commit===undefined&&secOk?'translateX('+(fn?dir*Math.min(Math.abs(dx),(dir>0?TABS.length-1-ct:ct)*tw)-(ct0-base)*tw:dir*p*tw)+'px)':commit===1?nu.style.transform:'translateX(0)'}};
    const ts=e=>{drag=false;vx=0;lt0=0;clearTimeout(safe);if(e.touches.length!==1){ok=false;return}sx=e.touches[0].clientX;sy=e.touches[0].clientY;ok=!blocked(e.target);{const nv=document.getElementById('kz-nul');fn=!!(nv&&e.target&&nv.parentNode.contains(e.target))}base=nav.current.t};
    const tm=e=>{if(!ok||e.touches.length!==1)return;const c=e.touches[0],dx=c.clientX-sx,dy=c.clientY-sy;
      if(!drag){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5)drag=true;else{if(Math.abs(dy)>14)ok=false;return}}
      const nw=Date.now();if(lt0&&nw>lt0){const iv=(c.clientX-lx)/(nw-lt0);vx=vx*.6+iv*.4}lx=c.clientX;lt0=nw;const el=body();if(!el)return;lastDx=dx;const W=window.innerWidth;const r=can((dx<0?1:-1)*(fn?-1:1))?1:.22;
      el.style.transition='none';el.style.willChange='transform,opacity';el.style.transform='translate3d('+(dx*.9*r)+'px,0,0)';el.style.opacity=String(Math.max(.25,1-Math.abs(dx)*r/W*.9));hl(dx);
      if(fn){const nq=document.getElementById('kz-nul'),tq=nq?(nq.parentNode.clientWidth-20)/TABS.length:65;const dr=(dx<0?1:-1)*-1;const av=dr>0?TABS.length-1-base:base;const tg=base+dr*Math.min(av,Math.floor(Math.abs(dx)/tq+.001));if(tg!==nav.current.t){window.__kzSwipe=1;setT(tg);setSub(a=>a.map((x,j)=>j===tg?0:x))}}};
    const te=e=>{const was=drag;drag=false;if(!ok)return;ok=false;const el=body();const c=e.changedTouches[0],dx=c.clientX-sx,dy=c.clientY-sy;
      const W=window.innerWidth;const vd=dx<0?1:-1;const dir=vd*(fn?-1:1);{const nq=document.getElementById('kz-nul');const tq=nq?(nq.parentNode.clientWidth-20)/TABS.length:65;const av=dir>0?TABS.length-1-(fn?base:nav.current.t):(fn?base:nav.current.t);K=fn?Math.max(1,Math.min(av,Math.floor(Math.abs(dx)/tq+.001))):1}
      const back=()=>{if(fn&&nav.current.t!==base){setT(base);setSub(a=>a.map((x,j)=>j===base?0:x))}window.__kzSwipe=0;if(!el)return;el.style.transition='transform .4s cubic-bezier(.22,1,.36,1),opacity .3s ease';el.style.transform='translate3d(0,0,0)';el.style.opacity='1';hl(0,0)};
      const flick=Math.abs(vx)>.35&&(vx<0)===(dx<0);const nvx=document.getElementById('kz-nul');const thr=fn&&nvx?(nvx.parentNode.clientWidth-20)/TABS.length:Math.min(70,W*.18);if(!was||(Math.abs(dx)<thr&&!flick)||Math.abs(dx)<Math.abs(dy)*1.2||!can(dir)){back();safe=setTimeout(()=>{if(el){el.style.transition='none';el.style.transform='translate3d(0,0,0)';el.style.opacity='1'}hl(0,0)},700);return}
      if(!el){go(dir);return}
      window.__kzSwipe=1;hl(dx,1);
      el.style.transition='transform .13s cubic-bezier(.25,.6,.5,1),opacity .13s linear';el.style.transform='translate3d('+(vd>0?-W*.4:W*.4)+'px,0,0)';el.style.opacity='0';
      const V={};['kz-ul','kz-nul'].forEach(i=>{const x=document.getElementById(i);if(x)V[i]=x.getBoundingClientRect().left});
      {const {t:ct,sub:cs}=nav.current,n=TABS[ct].subs.length,s0=cs[ct]||0;const subOk=!fn&&(dir>0?s0<n-1:s0>0);const ul=document.getElementById('kz-ul'),nu=document.getElementById('kz-nul');
        if(ul&&subOk){ul.style.transition=TRU;ul.style.transform='translateX('+(dir*100)+'%)'}
        if(nu&&!subOk){const tw=(nu.parentNode.clientWidth-20)/TABS.length;nu.style.transition=TRU;nu.style.transform='translateX('+((dir*K-(nav.current.t-base))*tw)+'px)'}}
      const pend={};['kz-ul','kz-nul'].forEach(i=>{const x=document.getElementById(i);if(!x)return;const ol=x.style.left;const ob=new MutationObserver(()=>{if(x.style.left===ol)return;ob.disconnect();pend[i]=0;const cur=x.getBoundingClientRect().left;x.style.transition='none';x.style.transform='none';const N=x.getBoundingClientRect().left;x.style.transform='translateX('+(cur-N)+'px)';void x.offsetWidth;requestAnimationFrame(()=>{x.style.transition=TRU;x.style.transform='translateX(0)'})});ob.observe(x,{attributes:true,attributeFilter:['style']});pend[i]=ob});
      setTimeout(()=>{el.style.transition='none';el.style.transform='translate3d('+(vd>0?W*.3:-W*.3)+'px,0,0)';el.style.opacity='0';go(dir);
        setTimeout(()=>{['kz-ul','kz-nul'].forEach(i=>{const x=document.getElementById(i);if(x&&pend[i]){pend[i].disconnect();x.style.transition=TRU;x.style.transform='translateX(0)'}});void el.offsetWidth;
          el.style.transition='transform .4s cubic-bezier(.16,1,.3,1),opacity .22s ease-out';el.style.transform='translate3d(0,0,0)';el.style.opacity='1';setTimeout(()=>{window.__kzSwipe=0;el.style.willChange='auto'},450)},24)},130)};
    const tc=()=>{if(drag){drag=false;ok=false;const el=body();if(el){el.style.transition='transform .4s ease,opacity .3s ease';el.style.transform='translate3d(0,0,0)';el.style.opacity='1'}hl(0,0)}};
    document.addEventListener('touchstart',ts,{passive:true});document.addEventListener('touchmove',tm,{passive:true});document.addEventListener('touchend',te,{passive:true});document.addEventListener('touchcancel',tc,{passive:true});
    return()=>{document.removeEventListener('touchstart',ts);document.removeEventListener('touchmove',tm);document.removeEventListener('touchend',te);document.removeEventListener('touchcancel',tc)}},[]);
  useEffect(()=>{if(typeof document==='undefined')return;let lt=0,lx=0,ly=0;const SK='input,textarea,select,button,a,[role="button"],[tabindex="0"],[data-noswipe],[data-kzfp],[data-kzmini],[data-kznav],[data-strip]';const h=e=>{const n=Date.now();if(e.target&&e.target.closest&&e.target.closest(SK)){lt=0;return}if(window.__kzAnim||document.querySelector('[data-kzfp][style*="translate3d(0px, 0px"]')){lt=0;return}if(n-lt<340&&Math.abs(e.clientX-lx)<40&&Math.abs(e.clientY-ly)<40){lt=0;document.documentElement.classList.toggle('kz-focus')}else{lt=n;lx=e.clientX;ly=e.clientY}};document.addEventListener('click',h);return()=>document.removeEventListener('click',h)},[]);
  useEffect(()=>{if(typeof document==='undefined')return;let row=null,tm=null,x0=0,y0=0;const off=()=>{clearTimeout(tm);tm=null;if(row){row.removeAttribute('data-kzpress');row=null}};
    const ts=e=>{off();if(e.touches.length!==1)return;const tg=e.target;if(!tg||!tg.closest||tg.closest('[data-kzdots]'))return;const r=tg.closest('[data-kztp]');if(!r)return;window.__kzLastRow=r;window.__kzLastRowT=Date.now();x0=e.touches[0].clientX;y0=e.touches[0].clientY;row=r;try{const tx=r.querySelector('[dir=auto]');if(tx)r.style.setProperty('--kzpc',getComputedStyle(tx).color);const am=/,\s*([\d.]+)\)\s*$/.exec(pbg());if(am)r.style.setProperty('--kzpa',(parseFloat(am[1])*100)+'%')}catch(e){}tm=setTimeout(()=>{tm=null;if(row)row.setAttribute('data-kzpress','1')},110)};
    const mv=e=>{if(!row||e.touches.length!==1)return;if(Math.abs(e.touches[0].clientX-x0)>5||Math.abs(e.touches[0].clientY-y0)>5)off()};
    const te=()=>{if(!row)return;clearTimeout(tm);tm=null;const r=row;row=null;const t0=r.style.transition;r.style.transition='none';r.removeAttribute('data-kzpress');void r.offsetHeight;setTimeout(()=>{r.style.transition=t0},80)};
    document.addEventListener('touchstart',ts,{passive:true,capture:true});document.addEventListener('touchmove',mv,{passive:true,capture:true});document.addEventListener('touchend',te,{passive:true,capture:true});document.addEventListener('touchcancel',off,{passive:true,capture:true});
    return()=>{off();document.removeEventListener('touchstart',ts,true);document.removeEventListener('touchmove',mv,true);document.removeEventListener('touchend',te,true);document.removeEventListener('touchcancel',off,true)}},[]);
  useEffect(()=>{if(typeof document==='undefined')return;let sx=0,sy=0,mv=false,until=0;const R=document.documentElement;let scr=null,st0=0;const scrOf=el=>{while(el&&el!==document.body&&el.nodeType===1){if(el.scrollHeight>el.clientHeight+1){const o=getComputedStyle(el).overflowY;if(o==='auto'||o==='scroll')return el}el=el.parentNode}return null};const ts=e=>{if(e.touches.length!==1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;mv=false;try{scr=scrOf(e.target);st0=scr?scr.scrollTop:0}catch(x){scr=null}};const tm=e=>{if(mv||e.touches.length!==1)return;const q=e.touches[0];if(Math.abs(q.clientX-sx)>10||Math.abs(q.clientY-sy)>10){mv=true;R.classList.add('kz-swiping')}};const te=()=>{if(mv){until=Date.now()+450;setTimeout(()=>R.classList.remove('kz-swiping'),60)}mv=false};const ck=e=>{if(scr&&Math.abs(scr.scrollTop-st0)>2){until=Date.now()+1}scr=null;if(Date.now()<until){e.stopImmediatePropagation();e.preventDefault();until=0}};
    document.addEventListener('touchstart',ts,{passive:true,capture:true});document.addEventListener('touchmove',tm,{passive:true,capture:true});document.addEventListener('touchend',te,{passive:true,capture:true});document.addEventListener('touchcancel',te,{passive:true,capture:true});document.addEventListener('click',ck,true);
    return()=>{document.removeEventListener('touchstart',ts,true);document.removeEventListener('touchmove',tm,true);document.removeEventListener('touchend',te,true);document.removeEventListener('touchcancel',te,true);document.removeEventListener('click',ck,true)}},[]);
  useEffect(()=>{if(typeof document==='undefined')return;let el=null,ct=null,y0=0,x0=0,base=null,on=false,dir=0,off=0;const D=320;const damp=d=>(1-1/(d*.55/D+1))*D;
    const get=()=>{el=document.querySelector('[data-kzmain]');ct=el&&el.firstElementChild;return !!ct};
    const ts=e=>{on=false;base=null;dir=0;if(e.touches.length!==1||!get()||!el.contains(e.target)||(e.target.closest&&e.target.closest('[data-noswipe]')))return;y0=e.touches[0].clientY;x0=e.touches[0].clientX;on=true;ct.style.transition='none'};
    const tm=e=>{if(window.__kzDrg){if(off){off=0;ct.style.transform=''}return}if(!on||e.touches.length!==1)return;const q=e.touches[0],dy=q.clientY-y0,dx=q.clientX-x0;if(base===null){if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>8){on=false;return}const top=el.scrollTop<=0,bot=el.scrollTop+el.clientHeight>=el.scrollHeight-1;const ddy=q.clientY-ly;if(top&&ddy>0){base=q.clientY;dir=1}else if(bot&&ddy<0){base=q.clientY;dir=-1}else{ly=q.clientY;return}}
      const d=(q.clientY-base)*dir;if(d<=0){off=0;ct.style.transform='';if(d<-2){base=null;ly=q.clientY}return}off=damp(d)*dir;if(e.cancelable)e.preventDefault();ct.style.transform='translate3d(0,'+off+'px,0)'};
    let ly=0;const ts2=e=>{if(e.touches.length===1)ly=e.touches[0].clientY};
    const te=()=>{if(!on&&!off)return;on=false;base=null;if(ct&&off){ct.style.transition='transform .5s cubic-bezier(.2,.9,.3,1)';ct.style.transform='';const c=ct;setTimeout(()=>{if(c.style.transform==='')c.style.transition=''},520)}off=0};
    document.addEventListener('touchstart',ts2,{passive:true,capture:true});document.addEventListener('touchstart',ts,{passive:true});document.addEventListener('touchmove',tm,{passive:false});document.addEventListener('touchend',te,{passive:true});document.addEventListener('touchcancel',te,{passive:true});
    return()=>{document.removeEventListener('touchstart',ts2,true);document.removeEventListener('touchstart',ts);document.removeEventListener('touchmove',tm);document.removeEventListener('touchend',te);document.removeEventListener('touchcancel',te)}},[]);
  useEffect(()=>{const i=setInterval(()=>{const h=new Date().getHours();const n=TABS[t].l.replace('\n',' ');track(u=>({...u,hours:{...u.hours,[h]:(u.hours?.[h]||0)+1},sections:{...u.sections,[n]:((u.sections||{})[n]||0)+1}}))},1000);return()=>clearInterval(i)},[t]);
  useEffect(()=>{const n=TABS[t].l.replace('\n',' ');track(u=>({...u,visits:{...u.visits,[n]:((u.visits||{})[n]||0)+1}}))},[t]);
  const tab=TABS[t];const sb=sub[t];const acc=kz?T.hi:T.accent;
  const [segm,setSegm]=useState({});const sk=t+'-'+sb;const hasSub=!!HAS[sk];const sgv=segm[sk]||'Log';
  const body0=[<Daily sub={sb} date={date} setDate={setDate}/>,<Fitness sub={sb} date={date} setDate={setDate} seg={segm[t+'-'+sb]}/>,<Money sub={sb} date={date} setDate={setDate}/>,<Disco sub={sb}/>,<MusicView sub={sb}/>,<SettingsView sub={sb}/>][t];
  const body=hasSub?<View><Seg2 items={sk==='1-1'?['Log','Foods','Stats']:['Log','Stats']} v={sgv} set={x=>setSegm(m=>({...m,[sk]:x}))}/>{sgv==='Stats'?<SubStats t={t} sb={sb} date={date}/>:body0}</View>:body0;
  if(kz){try{const [r0,g0,b0]=hex2rgb(window.__kzAcc||lk.accent);const [h0,s0]=rgb2hsl(r0,g0,b0);const sa=Math.round(Math.min(100,s0*1.1)),hh=Math.round(h0);
    document.documentElement.style.setProperty('--kz-glow',`hsl(${hh} ${Math.round(Math.min(100,s0*.56))}% 16.5%)`);window.__kzTint&&window.__kzTint(h0,s0,lt,lk.mode==='dark')}catch(e){}}
  return <View style={{flex:1,backgroundColor:kz?'transparent':'#000',paddingTop:kz?0:ins.top}} onTouchStart={()=>track(u=>({...u,taps:u.taps+1}))}>
    {lk.bg==='designed'&&!ios?<Bg w={W} h={Hh} v={themeVersion()}/>:null}
    {bgImg?<div aria-hidden="true" style={{position:'absolute',left:0,top:0,width:W,height:Hh,pointerEvents:'none',overflow:'hidden'}}><div key={bgImg.length+bgImg.slice(-30)} style={{position:'absolute',inset:0,backgroundImage:'url("'+bgImg+'")',backgroundSize:'cover',backgroundPosition:'50% 50%',filter:'brightness(.5)',animation:'kzbgin .6s ease both'}}/></div>:null}<SongBg t={P&&P.cur} w={W} h={Hh} bare/>
    <StatusBar style={lt?"dark":"light"}/>
    <View pointerEvents="none" style={{position:'absolute',left:0,top:0,width:1,height:1,overflow:'hidden',opacity:.01}}>{['play','pause','checkmark','refresh','arrow-undo','create-outline','document-text-outline','trash-outline'].map(n=><Ionicons key={n} name={n} size={16} color="#fff"/>)}</View>
    <ScrollView dataSet={{kzmain:1}} ref={svr} automaticallyAdjustKeyboardInsets scrollEnabled={scrollOn} style={{flex:1}} contentContainerStyle={{paddingBottom:36,paddingTop:kz?ins.top+14:0}} keyboardShouldPersistTaps="handled">
    {kz?<View>
      <View dataSet={{kzhdr:'l'}} style={{alignItems:'center',height:80,paddingTop:3,justifyContent:'flex-start'}}><Image nativeID="kz-logo" source={{uri:'logo-h.png'}} style={{width:150,height:66}} resizeMode="contain"/></View>
      <View dataSet={{kzhdr:'t'}}><Fader k={'s'+t}><View style={{flexDirection:'row',marginHorizontal:20,marginTop:7.56}}>{tab.subs.map(([n,ic],i)=><Pressable key={n} onPress={()=>setSub(a=>a.map((x,j)=>j===t?i:x))} style={{flex:1,alignItems:'center',paddingBottom:9,borderBottomWidth:2,borderColor:'transparent',marginBottom:-1}}><Ic name={ic} size={17} color={i===sb?T.hi:T.un}/><Text dataSet={{kzh:1}} style={{color:i===sb?T.hi:T.un,fontSize:11,fontWeight:'700',marginTop:5,textAlign:'center'}} numberOfLines={1}>{n}</Text></Pressable>)}<div id="kz-ul" style={{position:'absolute',bottom:-1,height:2,width:(100/tab.subs.length)+'%',left:(sb*100/tab.subs.length)+'%',background:T.hi,transition:'left .4s cubic-bezier(.2,.9,.25,1),transform .4s cubic-bezier(.2,.9,.25,1)',pointerEvents:'none'}}/></View></Fader></View></View>:
    ios?<View>
      <View style={{flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between',paddingHorizontal:20,paddingTop:6,paddingBottom:12}}>
        <Text style={{color:T.tx,fontSize:30,fontWeight:'700',flexShrink:1}} numberOfLines={1}>{tab.l.replace('\n',' ')}</Text>
        <View style={{flexDirection:'row',alignItems:'center',paddingBottom:4}}>
          <View nativeID="kz-logo" style={{width:60,height:24}}><Image source={LOGO} style={{width:60,height:24}} resizeMode="contain"/>
            {T.ks>0.03?<Image source={LOGO_MASK} style={{position:'absolute',left:0,top:0,width:60,height:24,tintColor:acc,opacity:Math.min(.62,T.ks*.7)}} resizeMode="contain"/>:null}</View>
          </View></View>
      {T.apple?<ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={{paddingHorizontal:16,gap:4,paddingBottom:4}}>{tab.subs.map(([n,ic],i)=><Pressable key={n} onPress={()=>setSub(a=>a.map((x,j)=>j===t?i:x))} style={{flexDirection:'row',alignItems:'center',height:36,paddingHorizontal:14,borderRadius:18,backgroundColor:i===sb?acc:'transparent'}}>
        {i===sb?<Ic name={ic} size={15} color={onAcc()}/>:null}<Text style={{color:i===sb?onAcc():T.tx,fontSize:16,fontWeight:'600',marginLeft:i===sb?7:0}} numberOfLines={1}>{n}</Text></Pressable>)}</ScrollView>:
      <View style={{flexDirection:'row',marginHorizontal:16,padding:2,borderRadius:10,backgroundColor:'rgba(118,118,128,0.24)',marginBottom:6}}>{tab.subs.map(([n,ic],i)=><Pressable key={n} onPress={()=>setSub(a=>a.map((x,j)=>j===t?i:x))} style={[{flex:1,height:48,borderRadius:8,alignItems:'center',justifyContent:'center'},i===sb&&{backgroundColor:'#636366'}]}>
        <Ic name={ic} size={16} color={i===sb?T.tx:T.mu}/><Text dataSet={{kzh:1}} style={{color:i===sb?T.tx:T.mu,fontSize:10.5,marginTop:3}} numberOfLines={1}>{n}</Text></Pressable>)}</View>}</View>:<View>
    <View style={{alignItems:'center',height:100}}>
      
      <View nativeID="kz-logo" style={{width:228,height:90,marginTop:6}}>
        <Image source={LOGO} style={{width:228,height:90}} resizeMode="contain"/>
        {T.ks>0.03?<Image source={LOGO_MASK} style={{position:'absolute',left:0,top:0,width:228,height:90,tintColor:acc,opacity:Math.min(.62,T.ks*.7)}} resizeMode="contain"/>:null}</View></View>
    <View style={st.subrow}>{tab.subs.map(([n,ic],i)=><Pressable key={n} onPress={()=>setSub(a=>a.map((x,j)=>j===t?i:x))} style={st.sub}>
      <View style={[st.ul,{backgroundColor:i===sb?acc:'transparent'},i===sb&&T.glowOn&&{shadowColor:acc,shadowOpacity:.9,shadowRadius:8,shadowOffset:{width:0,height:0}}]}/><Ic name={ic} size={19} color={i===sb?T.tx:T.mu}/><Text dataSet={{kzh:1}} style={[st.subt,{color:i===sb?T.tx:T.mu},i===sb&&glow]} numberOfLines={1}>{n}</Text></Pressable>)}</View>
</View>}
      <View style={{padding:kz?20:ios?(lk.lay==='full'?0:16):14,marginTop:kz?-15.12:0}}><View nativeID="kz-body"><Fader k={t+'-'+sb} onSwap={()=>svr.current&&svr.current.scrollTo({y:0,animated:false})}>{body}</Fader></View>{t===5?<Text style={{color:T.mu,fontSize:10,textAlign:'center',marginTop:18,textTransform:'none'}}>{'Version '+((typeof document!=='undefined'&&document.querySelector('meta[name="kz-build"]')&&document.querySelector('meta[name="kz-build"]').content)||'dev')+(typeof window!=='undefined'?' · '+window.innerWidth+'x'+window.innerHeight+' / '+screen.width+'x'+screen.height+((window.visualViewport)?' / '+Math.round(window.visualViewport.height):''):'')}</Text>:null}</View></ScrollView>
    {(s.tasks||[]).some(x=>x.status==='running')&&(t===0||!(P&&P.cur))?<TaskMini/>:<MiniPlayer/>}
    {kz?<View style={{height:10}}/>:null}
    <View dataSet={{kznav:1,kzhdr:'n'}} style={[st.nav,kz&&{backgroundColor:'transparent',borderTopWidth:0,shadowOpacity:0,elevation:0},T.apple?{marginHorizontal:12,marginBottom:Math.max(ins.bottom,8),paddingBottom:6,paddingHorizontal:6}:{paddingBottom:kz?26:Math.max(ins.bottom,6),...(kz?{paddingHorizontal:10}:{})}]}>{kz?<div id="kz-nul" style={{position:'absolute',top:2,height:2,background:T.hi,pointerEvents:'none',left:'calc(10px + (100% - 20px) * '+t+' / '+TABS.length+' + 2px)',width:'calc((100% - 20px) / '+TABS.length+' - 4px)',transition:'left .4s cubic-bezier(.2,.9,.25,1),transform .4s cubic-bezier(.2,.9,.25,1)'}}/>:null}{TABS.map((x,i)=><Pressable key={x.k} onPress={()=>{if(i!==t)tick();setT(i)}} style={[st.nt,T.apple&&{paddingVertical:7,borderRadius:28},T.apple&&i===t&&{backgroundColor:'rgba(0,0,0,.55)'}]}>
      {kz?<View style={{height:28,alignItems:'center',justifyContent:'center'}}><Ic name={x.i} size={ios?23:21} color={i===t?T.hi:T.un}/></View>:<Ic name={x.i} size={ios?23:21} color={i===t?(kz?T.hi:ios?acc:T.tx):T.un}/>}<Text dataSet={{kzh:1}} numberOfLines={kz&&x.k==='daily'?2:1} style={[st.nl,kz&&{fontSize:9,fontWeight:'600',letterSpacing:0,textAlign:'center',lineHeight:11,height:24,marginTop:2},{color:i===t?(kz?T.hi:ios?acc:T.tx):T.un},i===t&&glow]}>{kz&&x.k==='daily'?x.l:ios?(x.n||x.l.split('\n')[0]):x.l}</Text><View style={[st.nul,{backgroundColor:i===t?acc:'transparent'},i===t&&T.glowOn&&{shadowColor:acc,shadowOpacity:.9,shadowRadius:7,shadowOffset:{width:0,height:0}}]}/></Pressable>)}</View>
    <PillSheetHost/><TaskFull/><FullPlayer/><SheetHost/><KzKeyboard/><AutoStart/>
  </View>}
const st=dyn(()=>iosMerge({
  subrow:{flexDirection:'row',borderBottomWidth:StyleSheet.hairlineWidth,borderColor:T.lineHi,marginHorizontal:14},
  sub:{flex:1,alignItems:'center',paddingTop:12,paddingBottom:10},ul:{position:'absolute',bottom:-1,height:3,width:34,borderRadius:2},
  subt:{fontSize:9.5,fontWeight:'700',letterSpacing:1.1,textTransform:'uppercase',marginTop:6},
  nav:{flexDirection:'row',backgroundColor:T.nav,borderTopWidth:StyleSheet.hairlineWidth,borderColor:T.lineHi,paddingTop:10,shadowColor:'#000',shadowOpacity:.5,shadowRadius:14,shadowOffset:{width:0,height:-6}},
  nt:{flex:1,alignItems:'center'},nl:{fontSize:8.5,fontWeight:'700',letterSpacing:.5,textTransform:'uppercase',textAlign:'center',marginTop:3,height:22},nul:{height:3,width:20,borderRadius:2,marginTop:3},
},{
  nav:{shadowOpacity:0,paddingTop:8,backgroundColor:T.nav,...(T.apple?{borderTopWidth:0,borderRadius:34,paddingTop:6,shadowColor:'#000',shadowOpacity:.5,shadowRadius:18,shadowOffset:{width:0,height:6}}:{})},
  nl:{fontSize:10,letterSpacing:0,fontWeight:'500',marginTop:2},nul:{height:0,marginTop:0},
}));
export default function App(){return <SafeAreaProvider><Boundary><Provider><PlayerProvider><Boundary><Shell/></Boundary></PlayerProvider></Provider></Boundary></SafeAreaProvider>}
