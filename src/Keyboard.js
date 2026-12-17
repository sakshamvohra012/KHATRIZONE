// In-app iOS-style keyboard (web): replaces the phone keyboard with one in the app's colours, with haptic + click sound.
import React,{useEffect,useRef,useState,useCallback} from 'react';
import {T,pbg} from './theme';
import {useStore} from './store';

const L1=['qwertyuiop'.split(''),'asdfghjkl'.split(''),'zxcvbnm'.split('')];
const N1=['1234567890'.split(''),['-','/',':',';','(',')','₹','&','@','"'],['.',',','?','!',"'"]];
const S1=[['[',']','{','}','#','%','^','*','+','='],['_','\\','|','~','<','>','€','£','¥','•'],['.',',','?','!',"'"]];
const PAD=[['1','2','3'],['4','5','6'],['7','8','9'],['.','0','⌫']];

// ---- feedback: haptic (iOS 17.4+ Safari "switch" trick) + synthesized key click
let hap=null,ac=null;
function haptic(){try{if(!hap){const l=document.createElement('label');l.style.cssText='position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';const i=document.createElement('input');i.type='checkbox';i.tabIndex=-1;i.setAttribute('switch','');l.appendChild(i);document.body.appendChild(l);hap=l}const a=document.activeElement;hap.click();if(a&&a!==document.activeElement&&a.focus)a.focus({preventScroll:true})}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
const click=()=>{};

const isEd=el=>{if(!el||!el.tagName)return false;if(el.tagName==='TEXTAREA')return !el.readOnly;if(el.tagName!=='INPUT')return false;const ty=(el.type||'text').toLowerCase();return !['checkbox','radio','range','file','button','submit','color','date','time','datetime-local','month','week','image','reset','hidden'].includes(ty)&&!el.readOnly};
const numeric=el=>{const m=(el.getAttribute('inputmode')||el.dataset.kzim||'').toLowerCase(),ty=(el.type||'').toLowerCase();return ty==='number'||ty==='tel'||m==='numeric'||m==='decimal'||m==='tel'};

let pend=null,pendRaf=0;
function flush(){if(pendRaf){cancelAnimationFrame(pendRaf);pendRaf=0}if(pend){const e=pend;pend=null;e.dispatchEvent(new Event('input',{bubbles:true}))}}
function setVal(el,v,pos){const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const set=Object.getOwnPropertyDescriptor(proto,'value').set;set.call(el,v);try{el.setSelectionRange(pos,pos)}catch(e){}if(pend&&pend!==el)flush();pend=el;if(!pendRaf)pendRaf=requestAnimationFrame(()=>{pendRaf=0;flush()})}
function insert(el,txt){const v=el.value,a=el.selectionStart??v.length,b=el.selectionEnd??v.length;setVal(el,v.slice(0,a)+txt+v.slice(b),a+txt.length)}
function back(el){const v=el.value,a=el.selectionStart??v.length,b=el.selectionEnd??v.length;if(a!==b){setVal(el,v.slice(0,a)+v.slice(b),a);return}if(a<=0)return;let n=1;const c=v.charCodeAt(a-1);if(c>=0xDC00&&c<=0xDFFF&&a>=2)n=2;setVal(el,v.slice(0,a-n)+v.slice(a),a-n)}
function enter(el){if(el.tagName==='TEXTAREA'){insert(el,'\n');return}
  const o={key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true};flush();el.dispatchEvent(new KeyboardEvent('keydown',o));el.dispatchEvent(new KeyboardEvent('keyup',o));el.blur()}

export default function KzKeyboard(){
  const {s}=useStore();const on=(s.look&&s.look.kbd)!=='sys';
  const [vis,setVis]=useState(false);const [layer,setLayer]=useState('abc');const [shift,setShift]=useState(0);// 0 off,1 once,2 lock
  const [num,setNum]=useState(false);const [sug,setSug]=useState(['I','The','Hello']);const popR=useRef(null);
  const elR=useRef(null),hideT=useRef(0),rep=useRef(0),lastShiftTap=useRef(0),rootR=useRef(null);
  const lt=!!T.light;

  // keep the phone keyboard from opening: every text field gets inputmode="none"
  useEffect(()=>{if(!on||typeof document==='undefined')return;
    const fix=r=>{const a=r.querySelectorAll?r.querySelectorAll('input,textarea'):[];a.forEach(e=>{if(isEd(e)&&e.getAttribute('inputmode')!=='none'){if(e.getAttribute('inputmode'))e.dataset.kzim=e.getAttribute('inputmode');e.setAttribute('inputmode','none')}});if(r.tagName==='INPUT'||r.tagName==='TEXTAREA')fix1(r)};
    const fix1=e=>{if(isEd(e)&&e.getAttribute('inputmode')!=='none'){if(e.getAttribute('inputmode'))e.dataset.kzim=e.getAttribute('inputmode');e.setAttribute('inputmode','none')}};
    fix(document);const mo=new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)fix(n)}))});mo.observe(document.documentElement,{childList:true,subtree:true});
    return()=>{mo.disconnect();document.querySelectorAll('[inputmode="none"]').forEach(e=>{if(e.dataset.kzim)e.setAttribute('inputmode',e.dataset.kzim);else e.removeAttribute('inputmode')})}},[on]);

  const autoShift=useCallback(()=>{},[]);
  const WORDS='the be to of and a in that have I it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us hello hi how are you thanks please today tomorrow meeting call work gym study buy pay read plan lunch dinner breakfast morning evening night project team email reply workout walk water sleep clean cook'.split(' ');
  const updT=useRef(0);const upd=useCallback(el=>{clearTimeout(updT.current);updT.current=setTimeout(()=>updNow(el),140)},[]);
  const updNow=useCallback(el=>{if(!el)return;const v=el.value,a=el.selectionStart??v.length;const m=/([A-Za-z']+)$/.exec(v.slice(0,a));const pre=m?m[1].toLowerCase():'';
    if(pre){const r=[];for(const w of WORDS){if(w.toLowerCase().startsWith(pre)&&w.toLowerCase()!==pre&&!r.includes(w))r.push(w);if(r.length>=3)break}setSug(r.length?[m[1],...r].slice(0,3):[m[1]])}else setSug(['I','The','Hello'])},[]);
  const pick=w=>{const el=elR.current;if(!el)return;haptic();const v=el.value,a=el.selectionStart??v.length;const m=/([A-Za-z']+)$/.exec(v.slice(0,a));const pre=m?m[1]:'';const cap=pre&&pre[0]===pre[0].toUpperCase()&&pre[0]!==pre[0].toLowerCase();const word=cap?w[0].toUpperCase()+w.slice(1):w;const nv=v.slice(0,a-pre.length)+word+' '+v.slice(a);setVal(el,nv,a-pre.length+word.length+1);autoShift(el);upd(el)};
  useEffect(()=>{if(!on)return;
    const fin=e=>{const el=e.target;if(!isEd(el))return;clearTimeout(hideT.current);elR.current=el;const nm=numeric(el);setNum(nm);setLayer(nm?'pad':'abc');setVis(true);if(!nm)autoShift(el);upd(el);
      setTimeout(()=>{try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}},340)};
    const fout=e=>{hideT.current=setTimeout(()=>{const a=document.activeElement;if(!isEd(a))setVis(false)},80)};
    document.addEventListener('focusin',fin);document.addEventListener('focusout',fout);
    return()=>{document.removeEventListener('focusin',fin);document.removeEventListener('focusout',fout)}},[on,autoShift,upd]);

  // tell the rest of the app how tall the keyboard is (sheets lift above it)
  useEffect(()=>{const d=document.documentElement;const h=vis&&rootR.current?rootR.current.offsetHeight:0;d.style.setProperty('--kz-kbh',h+'px');d.classList.toggle('kz-kb',vis&&on);return()=>{d.classList.remove('kz-kb')}},[vis,on,num]);

  const press=(k,kind)=>{const el=elR.current;if(!el)return;setTimeout(haptic,0);
    if(k==='⌫'){back(el);autoShift(el);upd(el);return}
    if(k==='return'){enter(el);return}
    if(k==='space'){insert(el,' ');autoShift(el);upd(el);return}
    const ch=layer==='abc'&&shift?k.toUpperCase():k;insert(el,ch);if(layer==='abc'&&shift===1)setShift(0);else if(layer!=='abc'){/* stay */}
    setTimeout(()=>{autoShift(el);upd(el)},0)};
  const startRep=()=>{clearInterval(rep.current);const t0=setTimeout(()=>{rep.current=setInterval(()=>{const el=elR.current;if(el){back(el);haptic()}},70)},380);rep.current=t0};
  const stopRep=()=>{clearTimeout(rep.current);clearInterval(rep.current)};


  if(!on)return null;
  const bg=lt?'#f2f2f6':'#000000',key=lt?'#ffffff':pbg(1),keyP=lt?'rgba(0,0,0,.14)':pbg(2.6),tx=T.tx;
  const gap=9,KH=42,F='-apple-system,Inter,system-ui,sans-serif';
  const base={height:KH,borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',color:tx,fontFamily:F,textTransform:'none',userSelect:'none',WebkitUserSelect:'none',touchAction:'manipulation',cursor:'pointer',boxShadow:lt?'0 1px 0 rgba(0,0,0,.25)':'none'};
  const bgOf=id=>key;
  const showPop=(t,lab)=>{const b=popR.current;if(!b)return;const x=t.getBoundingClientRect();b.style.left=(x.left-6)+'px';b.style.top=(x.top-52)+'px';b.style.width=(x.width+12)+'px';b.textContent=lab;b.style.display='flex'};
  const hidePop=()=>{const b=popR.current;if(b)b.style.display='none'};
  const ev=(id,fn,rp)=>({onMouseDown:e=>e.preventDefault(),className:'kzk',onPointerDown:e=>{fn&&fn(e);if(rp)startRep()},onPointerUp:()=>{stopRep()},onPointerCancel:()=>{hidePop();stopRep()},onPointerLeave:()=>{hidePop();stopRep()}});
  const letters=(r)=>r.map(k=>{const lab=layer==='abc'&&shift?k.toUpperCase():k;
    return <div key={k} {...ev(k,e=>{if(layer==='abc')showPop(e.currentTarget,lab);press(k)})} onPointerUp={()=>{hidePop();stopRep()}} style={{...base,flex:1,fontSize:23,fontWeight:600,background:bgOf(k)}}>{lab}</div>});
  const ShiftIc=()=><svg width="22" height="22" viewBox="0 0 24 24" fill={shift?tx:'none'} stroke={tx} strokeWidth="2" strokeLinejoin="round"><path d="M12 3.5l8.5 9.5h-5.2v6.5H8.7V13H3.5z"/>{shift===2?<path d="M8.7 22h6.6" strokeLinecap="round"/>:null}</svg>;
  const BackIc=()=><svg width="28" height="22" viewBox="0 0 28 22" fill="none" stroke={tx} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round"><path d="M10 2h14a2.5 2.5 0 012.5 2.5v13A2.5 2.5 0 0124 20H10L2 11z"/><path d="M14.5 7.5l6 7M20.5 7.5l-6 7"/></svg>;
  const RetIc=()=><svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke={tx} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M22 3v6.5a2.5 2.5 0 01-2.5 2.5H4"/><path d="M9 7l-5 5 5 5"/></svg>;
  const DownIc=()=><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={tx} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>;
  const rows=layer==='abc'?L1:layer==='num'?N1:S1;
  const swap=()=>setLayer(l=>l==='num'?'sym':'num');
  const Row=({children,pad=0,last})=><div style={{display:'flex',gap,justifyContent:'center',padding:'0 '+(6+pad)+'px',marginBottom:last?0:15}}>{children}</div>;
  const popEl=<div ref={popR} style={{display:'none',position:'fixed',height:56,borderRadius:10,background:lt?'#fff':pbg(2.6),color:tx,alignItems:'center',justifyContent:'center',fontSize:32,fontFamily:F,boxShadow:'0 6px 18px rgba(0,0,0,.4)',zIndex:2,pointerEvents:'none',textTransform:'none'}}/>;
  const isTa=elR.current&&elR.current.tagName==='TEXTAREA';
  const hide=()=>{flush();const el=elR.current;el&&el.blur()};
  return <div ref={rootR} data-kzkb="1" className="kz-pop" onMouseDown={e=>e.preventDefault()} style={{position:'fixed',left:0,right:0,bottom:0,zIndex:100001,background:bg,borderRadius:'22px 22px 0 0',border:'1px solid '+(lt?'rgba(0,0,0,.18)':'rgba(255,255,255,.22)'),borderBottom:'none',padding:'0 0 calc(env(safe-area-inset-bottom,0px) + 6px)',transform:vis?'none':'translateY(105%)',transition:'transform .38s cubic-bezier(.32,.72,0,1)',pointerEvents:vis?'auto':'none'}}>
    <style>{'.kzk{position:relative}.kzk::before{content:"";position:absolute;top:-7px;bottom:-7px;left:-4.5px;right:-4.5px}.kzk:active{background:'+keyP+' !important}'}</style>
    {popEl}
    {layer==='pad'?<div style={{padding:'14px 28px 4px'}}>
      {PAD.map((r,i)=><div key={i} style={{display:'flex',gap:10,marginBottom:10}}>{r.map(k=>k==='⌫'?<div key={k} {...ev('⌫',()=>press('⌫','del'),true)} style={{...base,flex:1,height:50,background:bgOf('⌫')}}><BackIc/></div>:<div key={k} {...ev(k,()=>press(k))} style={{...base,flex:1,height:50,fontSize:26,fontWeight:600,background:bgOf(k)}}>{k}</div>)}</div>)}
      <div style={{display:'flex',gap:10}}><div {...ev('dn',()=>{haptic();hide()})} style={{...base,flex:1,height:46,background:bgOf('dn')}}><DownIc/></div><div {...ev('rt',()=>press('return','mod'))} style={{...base,flex:2,height:46,background:bgOf('rt')}}><RetIc/></div></div>
    </div>:<>
      <div style={{display:'flex',alignItems:'center',height:44,padding:'0 6px'}}>
        {sug.map((w,i)=><div key={i} onMouseDown={e=>e.preventDefault()} onPointerDown={()=>pick(w)} style={{flex:1,textAlign:'center',color:lt?'rgba(0,0,0,.55)':'rgba(255,255,255,.6)',fontSize:19,fontWeight:600,fontFamily:F,textTransform:'none',borderLeft:i?'1px solid '+(lt?'rgba(0,0,0,.12)':'rgba(255,255,255,.14)'):'none',lineHeight:'24px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',padding:'0 6px'}}>{w}</div>)}
      </div>
      <Row>{letters(rows[0])}</Row>
      <Row pad={layer==='abc'?14:0}>{letters(rows[1])}</Row>
      <Row>
        {layer==='abc'?<div key="sh" {...ev('sh',()=>{const n=Date.now();if(n-lastShiftTap.current<350)setShift(2);else setShift(s=>s?0:1);lastShiftTap.current=n;haptic()})} style={{...base,flex:1.45,background:bgOf('sh')}}><ShiftIc/></div>
        :<div key="sw" {...ev('sw',()=>{swap();haptic()})} style={{...base,flex:1.45,fontSize:15,fontWeight:600,background:bgOf('sw')}}>{layer==='num'?'#+=':'123'}</div>}
        {letters(rows[2])}
        <div key="bk" {...ev('⌫',()=>press('⌫','del'),true)} style={{...base,flex:1.45,background:bgOf('⌫')}}><BackIc/></div>
      </Row>
      <Row last>
        <div key="lt" {...ev('lt',()=>{haptic();setLayer(l=>l==='abc'?'num':'abc')})} style={{...base,flex:1.45,fontSize:16,fontWeight:700,background:bgOf('lt')}}>{layer==='abc'?'123':'ABC'}</div>
        <div key="dn" {...ev('dn',()=>{haptic();hide()})} style={{...base,flex:1.1,background:bgOf('dn')}}><DownIc/></div>
        <div key="sp" {...ev('space',()=>press('space','key'))} style={{...base,flex:4.2,background:bgOf('space')}}></div>
        <div key="rt" {...ev('return',()=>press('return','mod'))} style={{...base,flex:2.3,background:bgOf('return')}}><RetIc/></div>
      </Row></>}
  </div>}
