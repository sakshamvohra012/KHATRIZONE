// One shared "open from the bar" driver, used by the task sheet AND the music player so they animate identically:
// translate + clip in the same frame, one rAF loop, 850ms, curve (.4,.3,.1,1), dt clamped to 24ms.
const bx=(m,x1,x2)=>3*(1-m)*(1-m)*m*x1+3*(1-m)*m*m*x2+m*m*m,by=(m,y1,y2)=>3*(1-m)*(1-m)*m*y1+3*(1-m)*m*m*y2+m*m*m;
/* the closing clone lives on <body>, outside #root: copy the #root-scoped text rules (normal caps, fonts, glow) for it once */
let _cc=0;const cloneCss=()=>{if(_cc)return;_cc=1;try{const st=document.createElement('style');let o='';[].forEach.call(document.styleSheets,sh=>{let rs;try{rs=sh.cssRules}catch(e){return}[].forEach.call(rs,r=>{const t=r.selectorText;if(r.type===1&&t&&t.indexOf('#root')>-1&&/kz-nc|kzfont|tglow/.test(t)&&/text-transform|font|text-shadow/.test(r.style.cssText)){o+=t.split('#root').join('[data-kzclone]')+'{'+r.style.cssText+'}'}})});st.textContent=o;document.head.appendChild(st)}catch(e){}};
/* fade of text + bg: d = delay (share of the way), s = steepness. window.__kzFade overrides it for tests. */
const fo=(p,cl)=>{const f=window.__kzFade||{d:0,s:1.9};const v=cl?1-(p-f.d)*f.s:(1-p)*1.35;return Math.min(1,Math.max(0,v))};
export const ezTap=t=>{if(t<=0)return 0;if(t>=1)return 1;let lo=0,hi=1;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(bx(m,.4,.1)<t)lo=m;else hi=m}return by((lo+hi)/2,.3,1)};
export const TAP_MS=850;
// pre = number of animation frames to wait before the first step (task sheet has already waited 2 itself)
export const tapOpen=(r,y0,onEnd,pre=3,onStart)=>{const H=window.innerHeight||844;let acc=0,last=0,dead=false,raf=0;window.__kzTapA=true;r.style.willChange='transform';
  const put=ty=>{r.style.transform='translate3d(0,'+ty.toFixed(2)+'px,0)';r.style.clipPath=ty<=.5?'':'inset(-90px 0 '+Math.round(Math.min(H,ty*H/Math.max(1,y0)))+'px 0)'};
  const clear=()=>{window.__kzTapA=false;r.style.willChange=''};
  const fin=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);clear();onEnd&&onEnd()};
  const step=ts=>{if(dead)return;if(!last)last=ts;acc+=Math.min(Math.max(ts-last,0),24);last=ts;const p=Math.min(1,acc/TAP_MS);if(p>=1){fin();return}put(y0*(1-ezTap(p)));raf=requestAnimationFrame(step)};
  put(y0);let n=pre;const wait=ts=>{if(--n>0){raf=requestAnimationFrame(wait);return}last=0;onStart&&onStart();step(ts)};raf=requestAnimationFrame(wait);
  return {cancel(){dead=true;cancelAnimationFrame(raf);clear()},finish:fin}};

// Open FROM a list row: the sheet is full-screen all along, a clip window grows from the row's rectangle to the whole screen.
export const rowOpen=(r,rc,onEnd,pre=1)=>{const H=window.innerHeight||844,W=window.innerWidth||390;let acc=0,last=0,dead=false,raf=0;window.__kzTapA=true;
  const put=e=>{const t=rc.top*(1-e),b=(H-rc.bottom)*(1-e),l=rc.left*(1-e),rr=(W-rc.right)*(1-e),rad=16*(1-e);r.style.clipPath=e>=.999?'':'inset('+t.toFixed(1)+'px '+rr.toFixed(1)+'px '+b.toFixed(1)+'px '+l.toFixed(1)+'px round '+rad.toFixed(1)+'px)'};
  const fin=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);window.__kzTapA=false;onEnd&&onEnd()};
  const step=ts=>{if(dead)return;if(!last)last=ts;acc+=Math.min(Math.max(ts-last,0),24);last=ts;const p=Math.min(1,acc/TAP_MS);if(p>=1){fin();return}put(ezTap(p));raf=requestAnimationFrame(step)};
  put(0);let n=pre;const wait=ts=>{if(--n>0){raf=requestAnimationFrame(wait);return}last=0;step(ts)};raf=requestAnimationFrame(wait);
  return {cancel(){dead=true;cancelAnimationFrame(raf);window.__kzTapA=false},finish:fin}};

// The tapped row itself grows into the full screen: a clip window starts exactly on the row's rectangle and expands in every direction
// (exponential ease-out like the Apple Music recording). The page behind does not scale, it only dims.
export const appleOpen=(r,rc,thumb,onEnd,pre=1)=>{const H=window.innerHeight||844,W=window.innerWidth||390;let acc=0,last=0,dead=false,raf=0;window.__kzTapA=true;
  const app=r.parentElement&&r.parentElement.firstElementChild!==r?r.parentElement.firstElementChild:null;const TAU=210,DUR=900,K=1-Math.exp(-DUR/TAU);
  const put=e0=>{const e=Math.min(1,e0*1.04),o=6*e*e;const t=rc.top*(1-e)-o,b=(H-rc.bottom)*(1-e)-o,l=rc.left*(1-e)-o,rr=(W-rc.right)*(1-e)-o,rad=18*(1-e)+40*e*(1-e)*2;
    r.style.clipPath=e>=.995?'':'inset('+t.toFixed(1)+'px '+rr.toFixed(1)+'px '+b.toFixed(1)+'px '+l.toFixed(1)+'px round '+rad.toFixed(1)+'px)';
    r.style.filter=e>=.995?'':'blur('+(14*(1-e)).toFixed(1)+'px)';r.style.opacity=e>=.995?'':(.4+.6*e).toFixed(3);
    if(app){app.style.filter='blur('+(10*e).toFixed(1)+'px) brightness('+(1-.5*e).toFixed(3)+')'}};
  const clear=()=>{if(app){app.style.filter=''}r.style.clipPath='';r.style.filter='';r.style.opacity='';window.__kzTapA=false};
  const fin=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);clear();onEnd&&onEnd()};
  const step=ts=>{if(dead)return;if(!last)last=ts;acc+=Math.min(Math.max(ts-last,0),24);last=ts;if(acc>=DUR){fin();return}put((1-Math.exp(-acc/TAU))/K);raf=requestAnimationFrame(step)};
  put(0);let n=pre;const wait=ts=>{if(--n>0){raf=requestAnimationFrame(wait);return}last=0;step(ts)};raf=requestAnimationFrame(wait);
  return {cancel(){dead=true;cancelAnimationFrame(raf);clear()},finish:fin}};

// Photo task opened from its list row: the row's thumbnail flies into the hero (card / full-bleed), the page fades in, the rest rises from below.
export const flyOpen=(r,rc,onEnd,pre=1)=>{const th=rc&&rc.th;const hero=r.querySelector('[data-kzhero]');if(!th||!hero||!hero.firstElementChild)return null;
  let dead=false,raf=0,fd=null;window.__kzTapA=true;
  const fin=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);try{fd&&fd.reset()}catch(e){}r.style.opacity='';window.__kzTapA=false;onEnd&&onEnd()};
  const go=()=>{if(dead)return;fd=flyDrag(r,null,{q:{left:th.left,top:th.top,width:th.w,height:th.h},ar:th.ar});if(!fd){fin();return}fd.apply(1);r.style.opacity='';fd.run(1,0,800,()=>fin())};
  let n=pre;const wait=()=>{if(--n>0){raf=requestAnimationFrame(wait);return}go()};raf=requestAnimationFrame(wait);
  return {cancel(){dead=true;cancelAnimationFrame(raf);try{fd&&fd.stop();fd&&fd.reset()}catch(e){}window.__kzTapA=false},finish:fin}};

// Reverse of flyOpen: hero shrinks back into the task's list row thumbnail, content sinks, page fades.
let _fcBusy=false;
export const flyClose=(r,tid,onEnd,pre)=>{try{if(_fcBusy)return null;
  const row=document.querySelector('[data-kztp][data-tid="'+tid+'"]');const im=row&&row.querySelector('img');const hero=r.querySelector('[data-kzhero]');
  if(!im||!hero||!hero.animate||!hero.firstElementChild)return null;
  const q=im.getBoundingClientRect(),H=window.innerHeight||844;if(q.width<8||q.bottom<8||q.top>H-8)return null;
  const inner=hero.firstElementChild,h0=hero.getBoundingClientRect(),ics=getComputedStyle(inner),hcs=getComputedStyle(hero),rcs=getComputedStyle(r);
  const ar=im.naturalWidth>0?im.naturalWidth/im.naturalHeight:(()=>{const b=(ics.backgroundSize||'').split(' ').map(parseFloat);return b[0]>0&&b[1]>0?b[0]/b[1]:.5625})();
  const cW=ar>=q.width/q.height?q.height*ar:q.width,cH=ar>=q.width/q.height?q.height:q.width/ar;
  const bs0=ics.backgroundSize,bp0=ics.backgroundPosition,br0=hcs.borderTopLeftRadius;
  if(pre)pre();_fcBusy=true;const EASE='cubic-bezier(.32,.72,0,1)',D=700;let done=false;const anims=[];
  r.style.transition='none';r.style.transform='';r.style.clipPath='';r.style.borderRadius='';r.style.animation='none';r.style.pointerEvents='none';
  hero.style.transition='none';inner.style.transition='none';
  const A=(el,kf,o)=>{try{const a=el.animate(kf,Object.assign({duration:D,easing:EASE,fill:'forwards'},o||{}));anims.push(a);return a}catch(e){}};
  const main=A(hero,[{left:h0.left+'px',top:h0.top+'px',width:h0.width+'px',height:h0.height+'px',borderRadius:br0,boxShadow:hcs.boxShadow,'--kzf':hcs.getPropertyValue('--kzf')||'0px'},{left:q.left+'px',top:q.top+'px',width:q.width+'px',height:q.height+'px',borderRadius:'6px',boxShadow:'0 0 0 rgba(0,0,0,0)','--kzf':'0px'}]);
  A(inner,[{backgroundSize:bs0,backgroundPosition:bp0},{backgroundSize:cW+'px '+cH+'px',backgroundPosition:((q.width-cW)/2)+'px '+((q.height-cH)*.5)+'px'}]);
  {const W=window.innerWidth||390;const cur=getComputedStyle(r).clipPath;A(r,[{clipPath:(cur&&cur!=='none')?cur:'inset(0px 0px 0px 0px round 0px)'},{clipPath:'inset('+q.top+'px '+(W-q.left-q.width)+'px '+(H-q.top-q.height)+'px '+q.left+'px round 6px)'}])}
  const end=()=>{if(done)return;done=true;try{r.setAttribute('data-kzdead','1')}catch(e){}onEnd&&onEnd();setTimeout(()=>{_fcBusy=false},800)};
  if(main)main.onfinish=end;setTimeout(end,D+300);return {end}}catch(e){_fcBusy=false;return null}};

// Finger-follow version of flyClose: while dragging down, the hero shrinks toward the row thumbnail and the content sinks.
// One driver for open, finger-drag and close: a single clock (rAF) sets the photo rectangle AND the card window (clip-path) in the same frame, so they can never drift apart.
// p=0: full task screen, p=1: shrunk onto the list thumbnail.
const _EZ=[[.32,.72,0,1],[.4,.45,.2,1],[.4,.45,.2,1],[.45,.3,.25,1]];
const _ez=t=>{if(t<=0)return 0;if(t>=1)return 1;const [x1,y1,x2,y2]=_EZ[window.__kzFeel||0]||_EZ[0];const B=(m,a,b)=>3*(1-m)*(1-m)*m*a+3*(1-m)*m*m*b+m*m*m;let lo=0,hi=1;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(B(m,x1,x2)<t)lo=m;else hi=m}return B((lo+hi)/2,y1,y2)};
const _tp=[1,1,1.6,2];
export const flyDrag=(r,tid,ov)=>{try{
  let q,ar;if(ov){q=ov.q;ar=ov.ar>0?ov.ar:.5625}else{const row=document.querySelector('[data-kztp][data-tid="'+tid+'"]');const im=row&&row.querySelector('img');if(!im)return null;q=im.getBoundingClientRect();ar=im.naturalWidth>0?im.naturalWidth/im.naturalHeight:.5625}
  let hero=r.querySelector('[data-kzhero]');if(!hero||!hero.firstElementChild)return null;
  const H=window.innerHeight||844,Wd=window.innerWidth||390;if(!ov&&(q.width<8||q.bottom<8||q.top>H-8))return null;
  let inner=hero.firstElementChild;const gop=[].slice.call(hero.children).filter(c=>c!==inner).map(c=>parseFloat(getComputedStyle(c).opacity)||0);const shd=()=>[].slice.call(hero.children).filter(c=>c!==inner);const sht=shd().map(c=>c.style.transition);
  const h0r=hero.getBoundingClientRect(),h0={left:h0r.left,top:h0r.top,width:h0r.width,height:h0r.height},ics=getComputedStyle(inner),hcs=getComputedStyle(hero);
  const cW=ar>=q.width/q.height?q.height*ar:q.width,cH=ar>=q.width/q.height?q.height:q.width/ar;
  const n=s=>(s||'').split(' ').map(parseFloat);const bs=n(ics.backgroundSize),bp=n(ics.backgroundPosition);const wr={};
  /* React keeps re-measuring the layout while we animate (title position, fonts). Whatever it writes to the hero is the new natural/final rect: follow it, so the animation ends exactly where the layout settles and nothing jumps afterwards. */
  const sync=()=>{['left','top','width','height'].forEach(k=>{const v=hero.style[k];if(wr[k]!==undefined&&v&&v!==wr[k]&&/px$/.test(v)){h0[k]=parseFloat(v)}});const a=inner.style.backgroundSize,b=inner.style.backgroundPosition;if(wr.bs!==undefined&&a&&a!==wr.bs){const t=n(a);if(t[0]>0&&t[1]>0){bs[0]=t[0];bs[1]=t[1]}}if(wr.bp!==undefined&&b&&b!==wr.bp){const t=n(b);if(!isNaN(t[0])&&!isNaN(t[1])){bp[0]=t[0];bp[1]=t[1]}}};
  if(!(bs[0]>0&&bs[1]>0))return null;
  const bp1=[(q.width-cW)/2,(q.height-cH)*.5];const br=parseFloat(hcs.borderTopLeftRadius)||0,kz=parseFloat(hcs.getPropertyValue('--kzf'))||0;
  let _th=null;try{const cx=q.left+q.width/2,cy=q.top+q.height/2;let bd=60;[].forEach.call(document.querySelectorAll('[data-kzthumb]'),e=>{if(e.__kzh)return;const b=e.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx)+Math.abs(b.top+b.height/2-cy);if(d<bd){bd=d;_th=e}})}catch(e){_th=null}
  const hideTh=()=>{if(_th&&!_th.__kzh){_th.style.visibility='hidden';_th.__kzh=1}};
  const rest=()=>{if(_th){try{_th.style.visibility='';_th.__kzh=0}catch(e){}_th=null}};
  const sh0=hcs.boxShadow&&hcs.boxShadow!=='none'&&!/0px 0px 0px 0px/.test(hcs.boxShadow);
  /* where the task name sits (viewport y, without the text's own rise/sink): the bg band starts there */
  const nameTop0=(()=>{try{const t=r.querySelector('[data-kztitle]');if(!t)return null;let best=null,bs=0;[].slice.call(t.querySelectorAll('*')).forEach(e=>{if(!e.children.length&&(e.textContent||'').trim()){const f=parseFloat(getComputedStyle(e).fontSize)||0;if(f>bs){bs=f;best=e}}});return (best||t).getBoundingClientRect().top-(window.__kzTy||0)}catch(e){return null}})();
  const nat=c=>{if(!c.hasAttribute('data-kzno')){const v=parseFloat(getComputedStyle(c).opacity);c.setAttribute('data-kzno',isNaN(v)?1:v)}return parseFloat(c.getAttribute('data-kzno'))};
  const col=()=>{const ks=[].slice.call(r.children).filter(c=>c!==hero&&!c.contains(hero));const w=[].slice.call(r.children).find(c=>c!==hero&&c.contains(hero));return ks.concat(w?[].slice.call(w.children).filter(g=>g!==hero&&!g.contains(hero)):[])};
  let fk=col();fk.forEach(nat);const sk=fk.map(c=>c.style.cssText);fk.forEach(c=>{c.style.transition='none'});
  const sv={h:hero.style.cssText,i:inner.style.cssText,t:r.style.transition,c:r.style.clipPath};
  const L=(a,b,p)=>a+(b-a)*p;let p0=0,raf=0,cm=false;
  hero.style.transition='none';inner.style.transition='none';r.style.transition='none';let bo=bgOv(r);
  const apply=p=>{if(p<.92)hideTh();sync();p0=p;hero.style.left=L(h0.left,q.left,p)+'px';hero.style.top=L(h0.top,q.top,p)+'px';hero.style.width=L(h0.width,q.width,p)+'px';hero.style.height=L(h0.height,q.height,p)+'px';hero.style.borderRadius=L(br,6,p)+'px';hero.style.setProperty('--kzf',(kz*Math.max(0,1-p))+'px');if(sh0)hero.style.boxShadow='0 20px 50px rgba(0,0,0,'+(.55*Math.max(0,1-p*1.5))+')';
    inner.style.backgroundSize=L(bs[0],cW,p)+'px '+L(bs[1],cH,p)+'px';inner.style.backgroundPosition=L(bp[0],bp1[0],p)+'px '+L(bp[1],bp1[1],p)+'px';
    ['left','top','width','height'].forEach(k=>{wr[k]=hero.style[k]});wr.bs=inner.style.backgroundSize;wr.bp=inner.style.backgroundPosition;
    const ty=70*p*(2-p);window.__kzTy=ty;shd().forEach((c,i)=>{c.style.transition='none';c.style.opacity=(gop[i]||0)*(1-p)});
    const sg=window.__kzStage||3;
    if(!window.__kzStage){/* closing: bg only under the photo's blend zone and as wide as the photo; text is never clipped, it just fades and sinks */
      const op=window.__kzOp,pf=p,o=fo(p,false),pt=L(h0.top,q.top,p),ph=L(h0.height,q.height,p);
      const T0=h0.top+h0.height-kz,ob=Math.min(1,o*1.7),pl=L(h0.left,q.left,p),pw=L(h0.width,q.width,p); /* blur = exactly what the settled screen shows: fades in over the photo's own fade px at its final place, solid below; PLUS opaque only under the photo's own rect (so the list never shows through the photo's fade), never bigger */
      const mi='linear-gradient(to bottom,rgba(0,0,0,0) '+T0+'px,rgba(0,0,0,'+ob+') '+(T0+kz)+'px),linear-gradient(#000,#000)',ms='100% 100%,'+pw+'px '+ph+'px',mp='0 0,'+pl+'px '+pt+'px';
      hero.style.setProperty('--kzf',kz+'px');{const yy=T0-pt,f=kz*Math.max(0,1-p),cw=ob,r1=y=>1-(1-Math.min(1,Math.max(0,1-(y-yy)/kz)))*cw,r2=y=>f>0?Math.min(1,Math.max(0,(ph-y)/f)):(y<ph?1:0);const ys=[...new Set([0,yy,yy+kz,ph-f,ph,...[1,2,3,4,5,6,7].map(k=>yy+kz*k/8)].map(y=>Math.min(ph,Math.max(0,y))))].sort((a,b)=>a-b);const gi='linear-gradient(to bottom,'+ys.map(y=>'rgba(0,0,0,'+Math.min(r1(y),r2(y)).toFixed(3)+') '+y.toFixed(1)+'px').join(',')+')';hero.style.webkitMaskImage=gi;hero.style.maskImage=gi} /* the part of the photo the blend covers is gone: same fixed blend zone as the blur, nothing of its own */
      r.style.clipPath='';{const S=bo.ov.style;S.opacity=1;S.clipPath='';S.visibility='';S.webkitMaskImage=mi;S.maskImage=mi;S.webkitMaskSize=ms;S.maskSize=ms;S.webkitMaskPosition=mp;S.maskPosition=mp;S.webkitMaskRepeat='no-repeat';S.maskRepeat='no-repeat'}
      fk.forEach(c=>{if(c===bo.ov)return;const z=c.style.zIndex;const bg=c===bo.ov||c.parentElement!==r||z==='-1'||z==='-2';c.style.opacity=(bg?1:Math.pow(Math.min(1,Math.max(0,1-pf)),_tp[window.__kzFeel||0]||1))*nat(c);if(bg){c.style.clipPath='';const S=c.style;S.webkitMaskImage=mi;S.maskImage=mi;S.webkitMaskSize=ms;S.maskSize=ms;S.webkitMaskPosition=mp;S.maskPosition=mp;S.webkitMaskRepeat='no-repeat';S.maskRepeat='no-repeat';S.transform=''}else{c.style.clipPath='';c.style.transform='translateY('+ty+'px)'}});return}
    r.style.clipPath=sg===3?'':'inset('+L(0,q.top,p)+'px '+L(0,Wd-q.left-q.width,p)+'px '+L(0,H-q.top-q.height,p)+'px '+L(0,q.left,p)+'px round '+L(0,6,p)+'px)';
    const o=sg===7?Math.max(0,1-p):fo(p,false);const ob=o;bo.ov.style.opacity=ob;fk.forEach(c=>{const z=c.style.zIndex;const bg=c===bo.ov||c.parentElement!==r||z==='-1'||z==='-2';c.style.opacity=bg?ob:o;c.style.clipPath='';c.style.transform=(sg===7||bg)?'':'translateY('+(70*p)+'px)'})};
  const reset=()=>{rest();try{shd().forEach((c,i)=>{c.style.transition='none';c.style.opacity=''+gop[i]});void hero.offsetHeight;shd().forEach((c,i)=>{c.style.transition=sht[i]||''});window.__kzTy=0;cancelAnimationFrame(raf);sync();hero.style.cssText=sv.h;inner.style.cssText=sv.i;['left','top','width','height'].forEach(k=>{hero.style[k]=h0[k]+'px'});inner.style.backgroundSize=bs[0]+'px '+bs[1]+'px';inner.style.backgroundPosition=bp[0]+'px '+bp[1]+'px';r.style.transition='none';fk.forEach((c,i)=>{c.style.cssText=sk[i]||''});r.style.clipPath=sv.c||'';bo.restore();void r.offsetHeight;r.style.transition=sv.t||''}catch(e){}};
  return {apply,p:()=>p0,reset,closing(){cm=true},stop(){cancelAnimationFrame(raf)},
    move(dy){cm=true;apply(Math.min(1,dy/(H*.6)))},
    run(a,b,ms,done){ms*=(window.__kzSpd||1.5);cancelAnimationFrame(raf);window.__kzPf=null;window.__kzOp=a>b;let last=0,acc=0;const st=ts=>{if(last)acc+=Math.min(Math.max(ts-last,0),34);last=ts;const k=Math.min(1,acc/ms);window.__kzPf=L(a,b,_ez(Math.min(1,k*1.5)));apply(L(a,b,_ez(k)));if(k<1)raf=requestAnimationFrame(st);else{window.__kzPf=null;window.__kzOp=false;rest();done&&done()}};raf=requestAnimationFrame(st)},
    rebind(cl){hero=cl.querySelector('[data-kzhero]');inner=hero.firstElementChild;r=cl;const ov=[].slice.call(cl.children).find(c=>c.style&&c.style.zIndex==='-2');bo=ov?{ov,restore(){}}:bgOv(cl);fk=col()},
    cancel(){cancelAnimationFrame(raf);window.__kzPf=null;window.__kzOp=false;const f0=p0,t0=performance.now();const st=ts=>{const k=Math.min(1,(ts-t0)/(380*(window.__kzSpd||1.5)));apply(L(f0,0,_ez(k)));if(k<1)raf=requestAnimationFrame(st);else reset()};raf=requestAnimationFrame(st)}}}catch(e){return null}};

// Moves the root's own background (colour + accent gradient) into an overlay div so it can be faded as a whole (backgroundImage can't be interpolated).
const bgOv=r=>{if(r.__kzov)return r.__kzov;const cs=getComputedStyle(r);const ov=document.createElement('div');ov.style.cssText='position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:-2;background-color:'+(r.style.backgroundColor||cs.backgroundColor)+';background-image:'+cs.backgroundImage+';background-size:'+cs.backgroundSize+';background-position:'+cs.backgroundPosition+';background-repeat:'+cs.backgroundRepeat;r.setAttribute('data-kzbgx','1');r.insertBefore(ov,r.firstChild);const o={ov,restore(){try{r.removeAttribute('data-kzbgx');ov.remove();r.__kzov=null}catch(e){}}};r.__kzov=o;return o};


// Close without React in the loop: the live task screen is cloned onto <body>, the original is hidden and unmounted AT ONCE, and the clone plays the shrink over the list on the shared driver, then removes itself.
export const flyCloneClose=(r,tid,pre,unmount,fd0)=>{let cl=null;try{
  if(_fcBusy)return false;
  const d=fd0||flyDrag(r,tid);if(!d)return false;
  const p0=d.p();d.closing();
  cl=r.cloneNode(true);cl.removeAttribute('data-noswipe');cl.style.pointerEvents='none';
  cloneCss();cl.setAttribute('data-kzclone','1');document.body.appendChild(cl);d.rebind(cl);
  _fcBusy=true;setTimeout(()=>{_fcBusy=false},900);
  r.style.visibility='hidden';if(pre)pre();unmount();
  d.run(p0,1,300+520*(1-p0),()=>{try{cl.remove()}catch(e){}});
  return true}catch(e){try{cl&&cl.remove()}catch(x){}return false}};
