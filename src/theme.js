// Mutable palette. Everything reads T.* at render time, so applyTheme() + a re-render recolors the whole app.
export const PH=44; // height of every long pill in the app (same as the Random song pill)
export const T={R:16,RC:24,red:'#ff453a'};
export const glow={textShadowColor:'rgba(255,255,255,0.45)',textShadowRadius:6,textShadowOffset:{width:0,height:0}};
export const hex2=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0');
export function hsl2hex(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+hex2(f(0)*255)+hex2(f(8)*255)+hex2(f(4)*255)}
export function hex2rgb(h){const m=/^#?([0-9a-f]{6})$/i.exec(h||'');const n=parseInt(m?m[1]:'dadada',16);return [n>>16&255,n>>8&255,n&255]}
export function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [h,s*100,l*100]}
const lerp=(a,b,t)=>a+(b-a)*t;
let ver=0;export const themeVersion=()=>ver;
// token: [grayL, colorL, colorS]
const TOK={bg0:[22.7,15,88],bg1:[5.9,4.2,75],bg2:[2,1.4,80],cardT:[16.5,11.5,55],cardB:[11,7.2,55],pill:[13.7,9.8,55],row:[11,7.8,55],input:[8.6,5.6,55],stat:[12.5,9,55],chip:[15,10.5,55],box:[10,6.8,55],nav:[4,3.6,50],track:[23,17,50],tx:[96,84,85],mu:[62,58,48]};
export const bumpTheme=()=>{ver++};
export const UI={ios:false,lay:'box',kz:false};
export function applyTheme(accent,glowOn=true){
  if(UI.kz){applyIos('#ffffff');T.kz=true;T.accent='#ffffff';T.ks=0;T.nav='rgba(0,0,0,0.3)';T.card=['transparent','transparent'];T.box='transparent';T.pill='transparent';T.row='transparent';T.input='transparent';T.stat='transparent';T.chip='rgba(255,255,255,0.08)';T.line='rgba(255,255,255,0.12)';T.lineHi='rgba(255,255,255,0.14)';{const [kr,kg,kb]=hex2rgb(accent);const [kh,ks2]=rgb2hsl(kr,kg,kb);const tn=ks2>=12;T.tx=tn?hsl2hex(kh,Math.min(75,ks2),90):'#aeb0b6';T.mu=T.tx;T.sheet=tn?hsl2hex(kh,Math.min(30,ks2*.45),9):'#121214';T.un=tn?hsl2hex(kh,Math.min(30,ks2*.42),58):'#8a8c92';T.sep=tn?hsl2hex(kh,Math.min(45,ks2*.6),27):'#38383a';const lt=UI.mode==='light';T.light=lt;T.onhi=lt?'#ffffff':'#0c0c0d';
    if(lt){T.nav='rgba(255,255,255,0)';T.chip='rgba(0,0,0,0.06)';T.tx=tn?hsl2hex(kh,Math.min(55,ks2),50):'#6a6c72';T.mu=T.tx;T.sheet=tn?hsl2hex(kh,Math.min(40,ks2*.5),96):'#f4f4f6';T.un=tn?hsl2hex(kh,Math.min(30,ks2*.4),72):'#b0b2b8';T.sep=tn?hsl2hex(kh,Math.min(40,ks2*.5),86):'#e0e0e3'}
    T.line=T.sep;T.lineHi=T.sep}return}
  if(UI.ios)return applyIos(accent);
  T.R=16;T.RC=24;T.ios=false;
  const [r,g,b]=hex2rgb(accent);const [h,s0]=rgb2hsl(r,g,b);const ks=Math.max(0,Math.min(1,s0/100*1.08));
  const c=k=>{const [lg,lc,sc]=TOK[k];return hsl2hex(h,sc*ks,lerp(lg,lc,ks))};
  T.kz=false;T.accent=accent;T.h=h;T.ks=ks;
  T.bg0=c('bg0');T.bg1=c('bg1');T.bg2=c('bg2');
  T.card=[c('cardT'),c('cardB')];T.pill=c('pill');T.row=c('row');T.input=c('input');T.stat=c('stat');T.chip=c('chip');T.box=c('box');T.nav=c('nav');T.track=c('track');
  T.tx=c('tx');T.mu=c('mu');
  const lineC=hsl2hex(h,70*ks,lerp(100,52,ks));const [lr,lg,lb]=hex2rgb(lineC);
  T.line=`rgba(${lr},${lg},${lb},${lerp(.13,.34,ks).toFixed(3)})`;T.lineHi=`rgba(${lr},${lg},${lb},${lerp(.28,.5,ks).toFixed(3)})`;T.pillLine=`rgba(${lr},${lg},${lb},${lerp(.5,.7,ks).toFixed(3)})`;
  T.openLine=hsl2hex(h,60*ks,lerp(77,72,ks));
  T.grid=`rgba(${lr},${lg},${lb},${lerp(.055,.16,ks).toFixed(3)})`;
  const gc=hsl2hex(h,lerp(0,100,ks),lerp(100,60,ks));const [gr,gg,gb]=hex2rgb(gc);
  glow.textShadowColor=glowOn?`rgba(${gr},${gg},${gb},${lerp(.5,.85,ks).toFixed(2)})`:'transparent';glow.textShadowRadius=glowOn?lerp(6,10,ks):0;
  T.glowC=glowOn?gc:'transparent';T.glowOn=glowOn;
  ver++;
}
applyTheme('#dadada',true);
// styles that read the live palette: dyn(() => ({...})) -> object whose keys are recomputed whenever the theme changes
export function dyn(fn){let v=-1,cache={};const get=()=>{if(v!==ver){cache=fn();v=ver}return cache};
  return new Proxy({},{get:(_,k)=>get()[k]})}
export const label={fontWeight:'800',letterSpacing:1.2,textTransform:'uppercase'};
export const setGlow=on=>applyTheme(T.accent,on);

// ---- iOS look: neutral system-style dark palette (grouped lists, hairline separators, flat, no glow). Accent only tints active states.
function applyIos(accent){
  const [r,g,b]=hex2rgb(accent);const [h,s0]=rgb2hsl(r,g,b);const ks=Math.max(0,Math.min(1,s0/100*1.08));
  T.accent=accent;T.h=h;T.ks=ks;T.ios=true;T.R=14;T.RC=18;T.lay=UI.lay||'box';const apple=T.lay==='apple';T.apple=apple;const full=T.lay==='full'||apple;T.rr=full?0:12;
  T.bg0=T.bg1=T.bg2='#000000';
  T.card=['#1c1c1e','#1c1c1e'];const P=apple?'rgba(0,0,0,0)':full?'#1c1c1e':'#2c2c2e';T.pill=P;T.row=P;T.input=P;T.stat=P;T.chip='#2c2c2e';T.box=apple?'rgba(255,255,255,0.05)':full?'#161618':'#1c1c1e';T.nav=apple?'rgba(30,30,32,0.94)':'rgba(22,22,24,0.94)';T.track='#3a3a3c';
  T.tx='#ffffff';T.mu='#8e8e93';
  T.line='rgba(84,84,88,0.45)';T.lineHi='rgba(84,84,88,0.65)';
  T.openLine='rgba(84,84,88,0.65)';T.pillLine='rgba(84,84,88,0)';T.grid='transparent';
  glow.textShadowColor='transparent';glow.textShadowRadius=0;T.glowC='transparent';T.glowOn=false;
  ver++;
}

// per-key style overrides applied only in the iOS look
export const iosMerge=(b,o)=>T.ios?Object.fromEntries(Object.keys(b).map(k=>[k,{...b[k],...(o[k]||{})}])):b;

// accent-tinted surface for pills / cards: follows T.hi, so it tracks accent in every mode (incl. auto fade)
export function pbg(k=1){try{const [r,g,b]=hex2rgb(T.hi);const [,sa]=rgb2hsl(r,g,b);const sat=sa>=12;const a=(T.light?(sat?.11:.05):(sat?.17:.06))*k;return 'rgba('+r+','+g+','+b+','+a.toFixed(3)+')'}catch(e){return T.light?'rgba(0,0,0,.05)':'rgba(255,255,255,.07)'}}

export function pbd(){if(T.plainPl)return {backgroundColor:'transparent'};if(T.outl)return {backgroundColor:'transparent',borderWidth:1,borderColor:T.light?'rgba(0,0,0,.3)':'rgba(255,255,255,.3)'};return {backgroundColor:pbg()}}
