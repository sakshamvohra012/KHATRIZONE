import {swipeDown} from './swipedown';
import {pbg} from './theme';
// Red warning popup (DOM based so it works from anywhere, incl. replacing RN-web's no-op Alert).
export function kzConfirm({title,msg,ok='OK',cancel='Cancel',onOk,single,okColor}){
  if(typeof document==='undefined')return;
  const f='Inter, -apple-system, sans-serif';
  const ov=document.createElement('div');
  ov.className='kz-pop';
  ov.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;padding:30px;animation:kzfade .5s ease both;font-family:'+f;
  const lt=document.documentElement.classList.contains('kz-light');
  const card=document.createElement('div');
  card.style.cssText='width:100%;max-width:270px;border-radius:16px;overflow:hidden;background-color:'+(lt?'rgb(242,242,246)':'rgb(0,0,0)')+';background-image:linear-gradient('+pbg()+','+pbg()+');-webkit-backdrop-filter:blur(34px) saturate(1.8);backdrop-filter:blur(34px) saturate(1.8);text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);animation:kzpopin .56s cubic-bezier(.32,.72,0,1) both';
  const tx=lt?'#111':'#fff',mu=lt?'rgba(0,0,0,.6)':'rgba(255,255,255,.65)',ln=lt?'rgba(0,0,0,.12)':'rgba(255,255,255,.14)';
  const body=document.createElement('div');body.style.cssText='padding:20px 16px 18px';
  const h=document.createElement('div');h.textContent=title;h.style.cssText='color:'+tx+';font-size:17px;font-weight:600;text-transform:none !important';
  const m=document.createElement('div');m.textContent=msg||'';m.style.cssText='color:'+mu+';font-size:13px;font-weight:400;margin-top:4px;line-height:18px;text-transform:none !important';
  body.append(h);if(msg)body.append(m);
  const row=document.createElement('div');row.style.cssText='display:flex;border-top:1px solid '+ln;
  let closing=false;const close=()=>{if(closing)return;closing=true;ov.style.animation='kzfadeout .4s ease both';card.style.animation='kzpopout .4s cubic-bezier(.32,.72,0,1) both';setTimeout(()=>ov.remove(),400)};
  const btn=(t,col,wt,fn,first)=>{const b=document.createElement('div');b.textContent=t;b.style.cssText='flex:1;height:46px;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:'+wt+';cursor:pointer;color:'+col+';text-transform:none !important;'+(first?'':'border-left:1px solid '+ln);b.onclick=()=>{close();fn&&fn()};b.onpointerdown=()=>{b.style.background=lt?'rgba(0,0,0,.06)':'rgba(255,255,255,.08)'};b.onpointerup=b.onpointerleave=()=>{b.style.background='transparent'};return b};
  if(!single)row.appendChild(btn(cancel,'#0a84ff',400,null,true));
  row.appendChild(btn(ok,single?'#0a84ff':(okColor||'#ff453a'),600,onOk,single));
  card.append(body,row);ov.appendChild(card);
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

if(typeof window!=='undefined')window.kzConfirm=kzConfirm;
