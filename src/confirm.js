import {swipeDown} from './swipedown';
// Red warning popup (DOM based so it works from anywhere, incl. replacing RN-web's no-op Alert).
export function kzConfirm({title,msg,ok='OK',cancel='Cancel',onOk,single}){
  if(typeof document==='undefined')return;
  const f='Inter, -apple-system, sans-serif';
  const ov=document.createElement('div');
  ov.className='kz-pop';
  ov.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:30px;animation:kzfade .2s ease both;font-family:'+f;
  const card=document.createElement('div');
  card.style.cssText='width:100%;max-width:244px;border-radius:16px;background:#9b1c20;padding:15px 12px 12px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,.45);animation:kzpopin .25s cubic-bezier(.2,.9,.3,1.2) both';
  const h=document.createElement('div');h.textContent=title;h.style.cssText='color:#ffffff;font-size:14.5px;font-weight:700';
  const m=document.createElement('div');m.textContent=msg||'';m.style.cssText='color:rgba(255,255,255,.85);font-size:11.5px;font-weight:500;margin-top:3px;line-height:15px';
  const row=document.createElement('div');row.style.cssText='display:flex;gap:7px;margin-top:12px';
  let closing=false;const close=()=>{if(closing)return;closing=true;ov.style.animation='kzfadeout .22s ease both';card.style.animation='kzpopout .22s cubic-bezier(.4,0,1,1) both';setTimeout(()=>ov.remove(),230)};
  const btn=(t,bg,col,fn)=>{const b=document.createElement('div');b.textContent=t;b.style.cssText='flex:1;height:32px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;cursor:pointer;background:'+bg+';color:'+col;b.onclick=()=>{close();fn&&fn()};return b};
  if(!single)row.appendChild(btn(cancel,'rgba(0,0,0,.22)','#ffffff'));
  row.appendChild(btn(ok,'#ffffff','#9b1c20',onOk));
  card.append(h,m,row);ov.appendChild(card);
  ov.onclick=e=>{if(e.target===ov)close()};
  document.body.appendChild(ov);
  swipeDown(ov,{move:dy=>{card.style.animation='none';card.style.transition='none';card.style.transform='translateY('+dy+'px)';ov.style.animation='none';ov.style.opacity=String(Math.max(0,1-dy/400))},
    release:(d)=>{card.style.transition='transform .28s cubic-bezier(.32,.72,0,1)';ov.style.transition='opacity .28s ease';if(d){closing=true;card.style.transform='translateY(100vh)';ov.style.opacity='0';setTimeout(()=>ov.remove(),300)}else{card.style.transform='translateY(0)';ov.style.opacity='1'}}});
}
// Alert.alert(title,msg,buttons) shaped helper
export function kzAlert(title,msg,buttons){
  const b=buttons||[];const okb=b.find(x=>x.style!=='cancel')||{text:'OK'};const hasCancel=b.some(x=>x.style==='cancel');
  kzConfirm({title,msg,ok:okb.text||'OK',single:!hasCancel,onOk:okb.onPress});
}
