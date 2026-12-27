// Shared "swipe down to dismiss" touch handler for popups. Finger-follow via move(dy); release(dismiss,dy).
export function swipeDown(root,{canStart,move,release,min=70}){
  if(!root)return()=>{};
  let y0=0,x0=0,on=false,live=false,vy=0,ly=0,lt=0;
  const ts=e=>{live=false;on=false;if(e.touches.length!==1)return;const c=e.touches[0];if(canStart&&!canStart(e.target,c)){return}on=true;y0=c.clientY;x0=c.clientX;ly=y0;lt=Date.now();vy=0};
  const tm=e=>{if(window.__kzImgDrag){on=false;live=false;return}if(!on||e.touches.length!==1)return;const c=e.touches[0],dy=c.clientY-y0,dx=c.clientX-x0;
    if(!live){if(dy>10&&dy>Math.abs(dx)*1.2)live=true;else{if(Math.abs(dx)>12||dy<-10)on=false;return}}
    const n=Date.now();if(n>lt){vy=vy*.6+((c.clientY-ly)/(n-lt))*.4}ly=c.clientY;lt=n;
    if(e.cancelable)e.preventDefault();move(Math.max(0,dy))};
  const te=e=>{if(!on)return;on=false;if(!live)return;live=false;const c=e.changedTouches[0],dy=Math.max(0,c.clientY-y0);release(dy>min||(vy>.5&&dy>20),dy)};
  root.addEventListener('touchstart',ts,{passive:true});root.addEventListener('touchmove',tm,{passive:false});root.addEventListener('touchend',te);root.addEventListener('touchcancel',te);
  return()=>{root.removeEventListener('touchstart',ts);root.removeEventListener('touchmove',tm);root.removeEventListener('touchend',te);root.removeEventListener('touchcancel',te)};
}
// true if the touched element sits in a vertically scrolled container (not at its top)
export function scrolledDown(el,stop){while(el&&el!==stop&&el.nodeType===1){const cs=getComputedStyle(el);if((cs.overflowY==='auto'||cs.overflowY==='scroll')&&el.scrollHeight>el.clientHeight+1&&el.scrollTop>0)return true;el=el.parentNode}return false}
