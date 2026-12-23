// One shared "open from the bar" driver, used by the task sheet AND the music player so they animate identically:
// translate + clip in the same frame, one rAF loop, 850ms, curve (.4,.3,.1,1), dt clamped to 24ms.
const bx=(m,x1,x2)=>3*(1-m)*(1-m)*m*x1+3*(1-m)*m*m*x2+m*m*m,by=(m,y1,y2)=>3*(1-m)*(1-m)*m*y1+3*(1-m)*m*m*y2+m*m*m;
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
  const app=r.parentElement&&r.parentElement.firstElementChild!==r?r.parentElement.firstElementChild:null;const TAU=95,DUR=470,K=1-Math.exp(-DUR/TAU);
  const put=e=>{const t=rc.top*(1-e),b=(H-rc.bottom)*(1-e),l=rc.left*(1-e),rr=(W-rc.right)*(1-e),rad=18*(1-e)+40*e*(1-e)*2;
    r.style.clipPath=e>=.999?'':'inset('+t.toFixed(1)+'px '+rr.toFixed(1)+'px '+b.toFixed(1)+'px '+l.toFixed(1)+'px round '+rad.toFixed(1)+'px)';
    if(app){app.style.filter='brightness('+(1-.45*e).toFixed(3)+')'}};
  const clear=()=>{if(app){app.style.filter=''}r.style.clipPath='';window.__kzTapA=false};
  const fin=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);clear();onEnd&&onEnd()};
  const step=ts=>{if(dead)return;if(!last)last=ts;acc+=Math.min(Math.max(ts-last,0),24);last=ts;if(acc>=DUR){fin();return}put((1-Math.exp(-acc/TAU))/K);raf=requestAnimationFrame(step)};
  put(0);let n=pre;const wait=ts=>{if(--n>0){raf=requestAnimationFrame(wait);return}last=0;step(ts)};raf=requestAnimationFrame(wait);
  return {cancel(){dead=true;cancelAnimationFrame(raf);clear()},finish:fin}};
