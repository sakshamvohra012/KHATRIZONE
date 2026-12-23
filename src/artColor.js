// Dominant "vivid" colour of a song's image -> drives the whole app theme while that song is current.
import {useEffect,useState} from 'react';
const cache={};const tiny={};const subs=new Set();
export function domFromPixels(d){let r=0,g=0,b=0,w=0;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const R=d[i]/255,G=d[i+1]/255,B=d[i+2]/255;const mx=Math.max(R,G,B),mn=Math.min(R,G,B),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));
    const wt=s*s*(1-Math.abs(2*l-1))+0.002;r+=R*wt;g+=G*wt;b+=B*wt;w+=wt}
  r/=w;g/=w;b/=w;return vivid(r,g,b)}
function vivid(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0;const d=mx-mn;
  if(d){h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}
  const s=0.72,l=0.58;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));
  const x=v=>Math.round(v*255).toString(16).padStart(2,'0');return '#'+x(f(0))+x(f(8))+x(f(4))}
// demo-track colours (precomputed from the bundled artwork)
export const DEMO_COL={t1:'#e98bb6',t2:'#e07aa8',t3:'#6fb8e0',t4:'#35c98f'};
const keyOf=t=>t&&(t.photoFid||t.photo||t.id);
export const tinyOf=t=>{const k=keyOf(t);return k?tiny[k]||null:null};
export const artColor=t=>{if(!t)return null;if(t.theme)return t.theme;const k=keyOf(t);if(cache[k])return cache[k];if(!(t.photoFid||t.photo)&&DEMO_COL[t.id])return DEMO_COL[t.id];return null};
export function computeArt(uri,k){if(typeof document==='undefined'||!uri||cache[k]||cache['p'+k])return;cache['p'+k]=1;
  const im=new window.Image();im.crossOrigin='anonymous';
  const draw=()=>{try{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.drawImage(im,0,0,40,40);cache[k]=domFromPixels(x.getImageData(0,0,40,40).data);tiny[k]=c.toDataURL('image/jpeg',.85);subs.forEach(f=>f())}catch(e){}};
  // decode off the main thread first, so drawImage() doesn't have to decode a big photo synchronously (that froze song changes)
  im.src=uri;if(im.decode)im.decode().then(draw,()=>{im.onload=draw});else im.onload=draw}
export function useArtColor(t,uri){const [,n]=useState(0);
  useEffect(()=>{const f=()=>n(x=>(x+1)%1e9);subs.add(f);f();return()=>subs.delete(f)},[]);
  const k=keyOf(t);useEffect(()=>{if(t&&uri)computeArt(uri,k)},[k,uri]);
  return artColor(t)}
