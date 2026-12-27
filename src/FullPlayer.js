import React,{useState,useRef,useEffect} from 'react';
import {Pill} from './Pill';
import {TrackForm} from './TrackForm';
import Bg from './Bg';
import SongBg,{uriOf as songUriOf} from './SongBg';
import {themeVersion,iosMerge} from './theme';
import {artColor,useArtColor} from './artColor';
import {View,Text,Pressable,ScrollView,TextInput,useWindowDimensions,PanResponder,StyleSheet} from 'react-native';
import {swipeDown,scrolledDown} from './swipedown';
import Animated,{FadeIn,FadeOut,SlideInDown,SlideOutDown,withTiming,Easing,useSharedValue,useAnimatedStyle,runOnJS} from 'react-native-reanimated';
import {LinearGradient} from 'expo-linear-gradient';
import Svg,{Defs,Pattern,Rect,Circle,Path,G,RadialGradient,Stop} from 'react-native-svg';
import {Feather,MaterialCommunityIcons as MC} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {T,glow,dyn,hex2rgb,PH,pbd} from './theme';
import {useStore} from './store';
import {usePlayer,usePos,useFs} from './audio';
import {CoverArt,PosterSlice} from './CoverArt';
import {dropFile} from './cloud';
import {tick,thud} from './haptic';

export const fmt=ms=>{ms=Math.max(0,Math.round((ms||0)/1000));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
const blurCache={};
const _dc=new Map();const decodeUri=u=>{if(!u||typeof window==='undefined')return Promise.resolve();let e=_dc.get(u);if(!e){const im=new window.Image();im.src=u;e={im,done:false};e.p=(im.decode?im.decode():new Promise(r=>{im.onload=r;im.onerror=r})).catch(()=>{}).then(()=>{e.done=true});_dc.set(u,e);if(_dc.size>6){const k=_dc.keys().next().value;_dc.delete(k)}}return e.p};const isDecoded=u=>{const e=_dc.get(u);return !!(e&&e.done)};
function useBlurUri(t){const u=songUriOf(t);const [b,setB]=useState(u&&blurCache[u]||null);useEffect(()=>{if(!u||typeof document==='undefined'){setB(null);return}if(blurCache[u]){setB(blurCache[u]);return}let dead=false;const im=new window.Image();im.crossOrigin='anonymous';const draw=()=>{if(dead)return;try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,24,24);blurCache[u]=c.toDataURL('image/jpeg',.8);if(!dead)setB(blurCache[u])}catch(e){}};im.src=u;if(im.decode)im.decode().then(draw,()=>{im.onload=draw});else im.onload=draw;return()=>{dead=true}},[u]);return b}
const barHide=h=>{try{if(window.__kzFlat)h=false;const b=document.querySelector('[data-kzmini]:not([data-kztmini])');if(b){b.style.transition='none';b.style.opacity=h?'0':''}}catch(e){}};
export const songHex=t=>(t&&(artColor(t)||(t.c&&t.c[0])))||null;
const DEMO_LY='Intro\n\nVerse 1\nStreetlights hum a quiet tune\nWhile the city drifts to sleep\nI hold the night inside my hands\nAnd let the silence keep\n\nChorus\nOh, play it loud, play it slow\nLet the whole world hear it glow\nEvery beat, every word\nBrings me closer to the sound\n\nVerse 2\nHeadlights paint the open road\nIn a ribbon made of gold\nEvery mile a memory\nEvery turn a story told\n\nOutro\nFade out, fade out\nStay with the sound';
export const lyricsOf=t=>t?(t.lyrics!=null&&t.lyrics!==''?t.lyrics:(/^t[123]$/.test(t.id)&&t.lyrics==null?DEMO_LY:'')):'';
export const onAcc=()=>{const [r,g,b]=hex2rgb(T.accent);return (r*299+g*587+b*114)/1000>170?'#101012':'#fff'};
const rgba=(h,a)=>{const [r,g,b]=hex2rgb(h);return `rgba(${r},${g},${b},${a})`};
const SEC=/^\[?\s*(verse|chorus|bridge|outro|intro|hook|pre-?chorus|refrain|demo lyrics)\b[^\n]*$/i;

function Seek({frac,onDrag,onEnd}){const [w,setW]=useState(200);
  const f=e=>Math.max(0,Math.min(1,(e.nativeEvent.locationX-14)/Math.max(1,w-28)));
  return <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={s.cap} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderTerminationRequest={()=>false}
    onResponderGrant={e=>onDrag(f(e))} onResponderMove={e=>onDrag(f(e))} onResponderRelease={e=>onEnd(f(e))}>
    <View style={s.tr} pointerEvents="none"><View style={{width:frac*(w-30)+14,height:5,borderRadius:3,backgroundColor:T.accent}}/></View>
    <View pointerEvents="none" style={[s.th,{left:6+frac*(w-28)}]}/></View>}


// SF-Symbols-like glyphs (iOS look)
const TRI='M10.5 7.1v9.8c0 .9-1 1.4-1.7.9l-5.7-4.9c-.6-.5-.6-1.3 0-1.8l5.7-4.9c.7-.5 1.7 0 1.7.9z';
const SFS={strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round',fill:'none'};
function SF({n,size=24,color='#fff'}){
  let b=null;
  if(n==='play')b=<Path d="M8.2 5.8v12.4L19.2 12z" fill={color} stroke={color} strokeWidth={3.2} strokeLinejoin="round"/>;
  else if(n==='pause')b=<><Rect x="6.8" y="5.3" width="3.2" height="13.4" rx="1.6" fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round"/><Rect x="14" y="5.3" width="3.2" height="13.4" rx="1.6" fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round"/></>;
  else if(n==='prev')b=<G transform="translate(0 3) scale(1 .75)"><Path d={TRI} fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round"/><G transform="translate(10 0)"><Path d={TRI} fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round"/></G></G>;
  else if(n==='next')b=<G transform="translate(24 3) scale(-1 .75)"><Path d={TRI} fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round"/><G transform="translate(10 0)"><Path d={TRI} fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round"/></G></G>;
  else if(n==='shuf')b=<Path d="M3 7.5h3c4 0 5 9 9 9h4M3 16.5h3c1.5 0 2.5-1 3.5-2.5M13 8.5c.8-.7 1.2-1 2-1h4M16.5 4.5l3 3-3 3M16.5 13.5l3 3-3 3" stroke={color} {...SFS}/>;
  else if(n==='rep'||n==='rep1')b=<><Path d="M4 11.5v-2a3 3 0 0 1 3-3h12M16 3.5l3 3-3 3M20 12.5v2a3 3 0 0 1-3 3H5M8 20.5l-3-3 3-3" stroke={color} {...SFS}/>{n==='rep1'&&<Path d="M11.2 10.6l1.4-.9v4.8" stroke={color} {...SFS}/>}</>;
  else if(n==='star')b=<Path d="M12 3.6l2.5 5.3 5.8.8-4.2 4.1 1 5.8-5.1-2.7-5.1 2.7 1-5.8-4.2-4.1 5.8-.8z" stroke={color} {...SFS} strokeWidth={1.9}/>;
  else if(n==='starf')b=<Path d="M12 3.6l2.5 5.3 5.8.8-4.2 4.1 1 5.8-5.1-2.7-5.1 2.7 1-5.8-4.2-4.1 5.8-.8z" fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round"/>;
  else if(n==='vol0')b=<Path d="M4 9.5h3.2L12 5.8v12.4l-4.8-3.7H4z" fill={color}/>;
  else if(n==='vol1')b=<><Path d="M3 9.5h3.2L11 5.8v12.4l-4.8-3.7H3z" fill={color}/><Path d="M14.5 9a4.2 4.2 0 0 1 0 6M17.3 6.4a8 8 0 0 1 0 11.2" stroke={color} {...SFS}/></>;
  else if(n==='airplay')b=<><Path d="M7.6 16.6a6.4 6.4 0 1 1 8.8 0M10.2 14.3a2.9 2.9 0 1 1 3.6 0" stroke={color} {...SFS}/><Path d="M12 14.2l4.7 5.8H7.3z" fill={color} stroke={color} strokeWidth={1.2} strokeLinejoin="round"/></>;
  else if(n==='quote')b=<><Path d="M6 3.5h12a3 3 0 0 1 3 3v8.2a3 3 0 0 1-3 3h-6.2l-4.1 3.4c-.5.4-1.2.1-1.2-.6v-2.8H6a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3z" fill={color}/><Path d="M8.6 8.2h2.3v2.3c0 1.2-.7 2-1.8 2.2l-.4-.9c.6-.2.9-.5.9-1H8.6zM13.1 8.2h2.3v2.3c0 1.2-.7 2-1.8 2.2l-.4-.9c.6-.2.9-.5.9-1h-1z" fill="#000" fillOpacity=".55"/></>;
  else if(n==='list')b=<><Path d="M9 6h11.5M9 12h11.5M9 18h11.5" stroke={color} {...SFS} strokeWidth={2.4}/><Circle cx="4.6" cy="6" r="1.5" fill={color}/><Circle cx="4.6" cy="12" r="1.5" fill={color}/><Circle cx="4.6" cy="18" r="1.5" fill={color}/></>;
  return <Svg width={size} height={size} viewBox="0 0 24 24">{b}</Svg>}
// iOS-style press: quick shrink + dim, like a native button highlight
const ios=(extra)=>({pressed})=>[extra,{transform:[{scale:pressed?0.94:1}],opacity:pressed?0.55:1}];
// position ticks live here only, so the big player screen is not re-rendered 4x a second
function SeekRow({P,lock}){const [p,d]=usePos();const [drag,setDrag]=useState(null);const frac=drag!=null?drag:(d?Math.min(1,p/d):0);
  return <View style={s.seek}><Text style={s.time}>{fmt(drag!=null?drag*d:p)}</Text>
    <Seek frac={frac} onDrag={f=>{lock(true);setDrag(f)}} onEnd={f=>{P.seek(f);setDrag(null);lock(false)}}/><Text style={[s.time,{textAlign:'right'}]}>{fmt(d)}</Text></View>}

function Panel({title,open,onToggle,children,onLayout}){return <View onLayout={onLayout} style={{marginTop:14}}>
  <Pressable onPress={onToggle} style={[s.ph,open&&{borderBottomLeftRadius:0,borderBottomRightRadius:0,borderColor:T.openLine||T.lineHi}]}><Text style={[s.pt,glow]}>{title}</Text></Pressable>
  {open?<Animated.View style={s.pb}>{children}</Animated.View>:null}</View>}

// identical to the track pill in Music > All tracks
function QRow({t,sub,onPress,left,hot,right}){return <Pressable onPress={onPress} style={{height:T.ios?58:PH,backgroundColor:T.row,borderWidth:T.ios?0:1,borderColor:hot?T.accent:T.line,borderRadius:T.ios?T.rr:16,paddingHorizontal:T.ios?10:8,marginBottom:8,flexDirection:'row',alignItems:'center'}}>
  <CoverArt t={t} size={T.ios?40:30}/>
  <View style={{flex:1,marginLeft:10}}><Text numberOfLines={1} style={[{color:hot?T.accent:T.tx,fontWeight:'800',fontSize:T.ios?16:12,lineHeight:T.ios?20:14},glow]}>{t.title}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:T.ios?13:9,lineHeight:T.ios?17:11}}>{sub}</Text></View>{right}</Pressable>}
const dots=(P,t)=><Pressable onPress={()=>P.setSheet(t.id)} hitSlop={8} style={{width:28,height:28,borderRadius:14,borderWidth:T.ios?0:1,borderColor:T.line,backgroundColor:T.ios?'transparent':T.pill,alignItems:'center',justifyContent:'center'}}><Feather name="more-horizontal" size={T.ios?18:14} color={T.mu}/></Pressable>;
const xBtn=onPress=><Pressable onPress={onPress} hitSlop={8} style={{width:28,height:28,borderRadius:14,borderWidth:1,borderColor:T.line,backgroundColor:T.pill,alignItems:'center',justifyContent:'center'}}><Feather name="x" size={14} color={T.mu}/></Pressable>;

export function QueueBody({P,s:S,set}){const byId=id=>S.tracks.find(x=>x.id===id);const up=S.queue.map(byId).filter(Boolean);const past=[...P.hist].reverse().map(byId).filter(Boolean);
  return <View>
    <QRow hot t={P.cur} sub={P.cur.artist} onPress={()=>P.toggle()} right={dots(P,P.cur)} left={P.playing?<MC name="pause" size={12} color={T.accent}/>:<Feather name="play" size={8} color={T.accent}/>}/>
    {up.length?<><Text style={s.lab}>Up next</Text>{up.map((t,i)=><QRow key={t.id+i} t={t} sub={t.artist+(t.dur?' · '+fmt(t.dur):'')} left={<Feather name="play" size={8} color={T.mu}/>} onPress={()=>{set(p=>({queue:p.queue.filter((_,j)=>j!==i)}));P.play(t)}}
        right={<View style={{flexDirection:'row',alignItems:'center',gap:6}}>{xBtn(()=>set(p=>({queue:p.queue.filter((_,j)=>j!==i)})))}{dots(P,t)}</View>}/>)}</>
      :<Text style={s.end}>Queue ends after this track</Text>}
    {past.length?<><Text style={[s.lab,{color:T.accent,marginTop:22}]}>Played earlier</Text>{past.map(t=><QRow key={t.id} t={t} sub={t.artist+(t.dur?' · '+fmt(t.dur):'')} onPress={()=>P.play(t)} right={dots(P,t)} left={<MC name="restart" size={12} color={T.mu}/>}/>)}</>:null}</View>}

export function LyricsBody({text}){const lines=(text||'').split('\n');
  return <View style={{padding:20,paddingBottom:30}}>{lines.map((l,i)=>{l=l.trim();if(!l)return <View key={i} style={{height:10}}/>;
    if(SEC.test(l))return <View key={i} style={{flexDirection:'row',alignItems:'center',marginTop:i?10:0,marginBottom:8}}><Text style={[s.sec,T.glowOn?{textShadowColor:rgba(T.accent,.9),textShadowRadius:8,textShadowOffset:{width:0,height:0}}:null]}>{l.replace(/^\[|\]$/g,'')}</Text><View style={{flex:1,height:1,backgroundColor:T.line,marginLeft:12}}/></View>;
    return <Text key={i} style={[s.ly,T.glowOn?{textShadowColor:rgba(T.accent,1),textShadowRadius:14,textShadowOffset:{width:0,height:0}}:null]}>{l}</Text>})}</View>}

const SW=['#d0176b','#2a8ae0','#f08a2c','#2fbf71','#9b59ff','#e5c100','#ff453a','#dadada'];
export function TrackSheet({t,onClose,P}){const {s:S,set}=useStore();const [mode,setMode]=useState(null);const [ly,setLy]=useState(lyricsOf(t));const [col,setCol]=useState(t.theme||null);const [del,setDel]=useState(false);const ins=useSafeAreaInsets();useArtColor(t,songUriOf(t));const shx=songHex(t);const dk=k=>{if(!shx)return null;const [r,g,b]=hex2rgb(shx);return 'rgb('+Math.round(r*k)+','+Math.round(g*k)+','+Math.round(b*k)+')'};const sbg=dk(.2),gbg=dk(.34),acc=(()=>{if(!shx)return null;const [r,g,b]=hex2rgb(shx);return 'rgb('+Math.round(r+(255-r)*.55)+','+Math.round(g+(255-g)*.55)+','+Math.round(b+(255-b)*.55)+')'})();
  const card=(k,h,sub,btn,fn,danger)=><View style={s.sc}><Text style={s.sk}>{k}</Text><Text style={[s.sh,glow]}>{h}</Text>{sub?<Text style={s.ss}>{sub}</Text>:null}
    <Pressable onPress={fn} style={[s.sb,danger&&{backgroundColor:'#7a1c1c'}]}><Text style={s.sbt}>{btn}</Text></Pressable></View>;
  const upd=patch=>set(p=>({tracks:p.tracks.map(x=>x.id===t.id?{...x,...patch}:x)}));
  const pnl=useRef(null);const {height:HH}=useWindowDimensions();const a=useSharedValue(0);const dd=useSharedValue(0);const gone=useRef(false);const onCloseP=onClose;const cl=()=>{if(gone.current)return;gone.current=true;a.value=withTiming(0,{duration:400,easing:Easing.bezier(.32,.72,0,1)},f=>{if(f)runOnJS(onCloseP)()})};const closeR=useRef(cl);closeR.current=cl;useEffect(()=>{a.value=withTiming(1,{duration:560,easing:Easing.bezier(.32,.72,0,1)})},[]);const bd=useAnimatedStyle(()=>({opacity:a.value*0.42*Math.max(0,1-dd.value/(HH*.8))}));const pn=useAnimatedStyle(()=>({transform:[{translateY:(1-a.value)*HH+dd.value}]}));
  useEffect(()=>{if(typeof document==='undefined')return;const E='transform .3s cubic-bezier(.32,.72,0,1)';return swipeDown(document,{canStart:(el,c)=>{const n=pnl.current;if(!n||!n.contains||!n.contains(el))return false;const r=n.getBoundingClientRect();return c.clientY-r.top<72||!scrolledDown(el,n)},move:dy=>{dd.value=dy},release:d=>{if(d){closeR.current()}else{dd.value=withTiming(0,{duration:300,easing:Easing.bezier(.32,.72,0,1)})}}})},[]);
  return <View style={[s.shWrap,{backgroundColor:"transparent"}]}>
    <Animated.View style={[{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000'},bd]}/><Pressable style={{flex:1}} onPress={cl}/>
    <Animated.View ref={pnl} style={[pn,s.sheet,{backgroundColor:T.kz?T.sheet:'#1c1c1e',backgroundImage:(T.kz&&songUriOf(t))?'linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.78)),url("'+songUriOf(t)+'")':undefined,backgroundSize:'cover',backgroundPosition:'50% 30%',borderTopLeftRadius:28,borderTopRightRadius:28,maxHeight:'92%',paddingTop:9,paddingBottom:ins.bottom+16}]}><View style={{alignItems:'center',marginBottom:14}}><View style={{width:36,height:5,borderRadius:3,backgroundColor:'rgba(128,128,128,.45)'}}/></View>
      <ScrollView style={{maxHeight:'100%'}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {mode?<Text style={[s.stt,glow]} numberOfLines={1}>{t.title}</Text>:null}
        {mode==='ed'?<View><TrackForm init={t} close={()=>setMode(null)} onSave={n=>upd(n)}/></View>:mode==='ly'?<View style={s.sc}><Text style={s.sk}>Edit</Text><Text style={[s.sh,glow]}>Lyrics</Text>
            <TextInput multiline value={ly} onChangeText={setLy} placeholder={'Verse 1\nFirst line…'} placeholderTextColor="#77777c" style={s.ta}/>
            <View style={{flexDirection:'row',gap:10,marginTop:12}}><Pressable onPress={()=>setMode(null)} style={[s.sb,{flex:1,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Cancel</Text></Pressable>
              <Pressable onPress={()=>{upd({lyrics:ly.trim()});setMode(null)}} style={[s.sb,{flex:1}]}><Text style={s.sbt}>Save</Text></Pressable></View></View>
        :mode==='col'?<View style={s.sc}><Text style={s.sk}>Appearance</Text><Text style={[s.sh,glow]}>Theme color</Text><Text style={s.ss}>Used for the app colors while this song is loaded</Text>
            <View style={{flexDirection:'row',flexWrap:'wrap',gap:12,marginTop:14,justifyContent:'center'}}>
              <Pressable onPress={()=>setCol(null)} style={{alignItems:'center'}}><View style={[s.dot,{backgroundColor:t.c[0],borderColor:col==null?'#fff':'rgba(255,255,255,.25)'}]}/><Text style={s.ss}>Auto</Text></Pressable>
              {SW.map(h=><Pressable key={h} onPress={()=>setCol(h)}><View style={[s.dot,{backgroundColor:h,borderColor:col===h?'#fff':'rgba(255,255,255,.25)'}]}/></Pressable>)}</View>
            <View style={{flexDirection:'row',gap:10,marginTop:16}}><Pressable onPress={()=>setMode(null)} style={[s.sb,{flex:1,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Cancel</Text></Pressable>
              <Pressable onPress={()=>{upd({theme:col});setMode(null)}} style={[s.sb,{flex:1}]}><Text style={s.sbt}>Confirm color</Text></Pressable></View></View>
        :<View>
          <View style={{flexDirection:'row',alignItems:'center',marginBottom:16}}><CoverArt t={t} size={52} radius={12}/><View style={{flex:1,marginLeft:12}}><Text numberOfLines={1} style={{color:T.tx,fontSize:17,fontWeight:'700'}}>{t.title}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:14,marginTop:2}}>{t.artist}</Text></View></View>
          <View style={{borderRadius:16,overflow:'hidden',...pbd()}}>
            {[['skip-forward','Play next',()=>{set(p=>({queue:[t.id,...p.queue.filter(x=>x!==t.id)]}));cl()}],['list','Add to queue',()=>{set(p=>({queue:[...p.queue,t.id]}));cl()}],['droplet','Theme color',()=>setMode('col')],['shuffle','Shuffle: '+(S.order==='Shuffle'?'On':'Off'),()=>{set({order:S.order==='Shuffle'?'Sequence':'Shuffle'})}],['repeat','Repeat: '+(S.repeat||'Off'),()=>{set({repeat:{Forever:'Once',Once:'Off',Off:'Forever'}[S.repeat||'Off']})}],['edit-3','Edit song',()=>setMode('ed')]].map((r,i)=>
              <Pressable key={r[1]} onPress={r[2]} style={({pressed})=>({height:54,flexDirection:'row',alignItems:'center',paddingHorizontal:16,opacity:pressed?.5:1})}><Feather name={r[0]} size={20} color={T.hi}/><Text style={{flex:1,marginLeft:14,color:T.tx,fontSize:17}}>{r[1]}</Text></Pressable>)}</View>
          <Pressable onPress={()=>{if(!del){setDel(true);return}dropFile(t.fid);dropFile(t.photoFid);if(P.cur&&P.cur.id===t.id)P.close();set(p=>({tracks:p.tracks.filter(x=>x.id!==t.id),queue:p.queue.filter(q=>q!==t.id)}));cl()}} style={({pressed})=>({height:54,marginTop:12,borderRadius:16,flexDirection:'row',alignItems:'center',paddingHorizontal:16,...pbd(),opacity:pressed?.5:1})}><Feather name="trash-2" size={20} color="#ff453a"/><Text style={{flex:1,marginLeft:14,color:'#ff453a',fontSize:17}}>{del?'Tap again to delete':'Delete song'}</Text></Pressable></View>}
      </ScrollView></Animated.View></View>}


// ---------- iOS "Now Playing" screen (Apple Music style). Used only when the iOS look is on. ----------
const mixc=(a,b,k)=>a.map((v,i)=>Math.max(0,Math.min(255,Math.round(v*(1-k)+b[i]*k))));
const hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
function VolRow({P}){const [v,setV]=useState(()=>{try{const x=parseFloat(localStorage.getItem('kzvol'));return isNaN(x)?1:x}catch(e){return 1}});const [w,setW]=useState(300);const f=e=>Math.max(0,Math.min(1,e.nativeEvent.locationX/Math.max(1,w)));const ap=x=>{setV(x);P.setVol&&P.setVol(x)};
  return <View style={{flexDirection:'row',alignItems:'center'}}><SF n="vol0" size={18} color="rgba(255,255,255,.6)"/>
    <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={{flex:1,height:30,justifyContent:'center',marginHorizontal:12}} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderTerminationRequest={()=>false} onResponderGrant={e=>ap(f(e))} onResponderMove={e=>ap(f(e))}>
      <View pointerEvents="none" style={{height:6,borderRadius:3,backgroundColor:'rgba(255,255,255,.28)',overflow:'hidden'}}><View style={{height:'100%',width:(v*100)+'%',backgroundColor:'rgba(255,255,255,.88)'}}/></View></View>
    <SF n="vol1" size={20} color="rgba(255,255,255,.6)"/></View>}
function IosBar({P}){const [p,d]=usePos();const [drag,setDrag]=useState(null);const [w,setW]=useState(300);
  const frac=drag!=null?drag:(d?Math.min(1,p/d):0);const f=e=>Math.max(0,Math.min(1,e.nativeEvent.locationX/Math.max(1,w)));
  return <View style={{marginTop:22}}>
    <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={{height:30,justifyContent:'center'}} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderTerminationRequest={()=>false}
      onResponderGrant={e=>setDrag(f(e))} onResponderMove={e=>setDrag(f(e))} onResponderRelease={e=>{P.seek(f(e));setDrag(null)}}>
      <View pointerEvents="none" style={{height:drag!=null?10:6,borderRadius:5,backgroundColor:'rgba(255,255,255,.28)',overflow:'hidden'}}><View style={{height:'100%',width:(frac*100)+'%',backgroundColor:'rgba(255,255,255,.88)'}}/></View></View>
    <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:2}}><Text style={{color:'rgba(255,255,255,.6)',fontSize:13,fontWeight:'500'}}>{fmt(drag!=null?drag*d:p)}</Text><Text style={{color:'rgba(255,255,255,.6)',fontSize:13,fontWeight:'500'}}>-{fmt(Math.max(0,d-(drag!=null?drag*d:p)))}</Text></View></View>}
const bez=(x1,y1,x2,y2)=>{const X=u=>3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u,Y=u=>3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;return t=>{if(t<=0)return 0;if(t>=1)return 1;let lo=0,hi=1,u=t;for(let i=0;i<24;i++){const x=X(u);if(Math.abs(x-t)<1e-5)break;if(x<t)lo=u;else hi=u;u=(lo+hi)/2}return Y(u)}};
if(typeof window!=='undefined'&&!window.__kzTapL){window.__kzTapL=1;window.addEventListener('pointerdown',e=>{window.__kzTap={x:e.clientX,y:e.clientY,t:Date.now(),had:!!window.__kzHasCur}},true)}
const EZ_OPEN=bez(.4,.3,.1,1),EZ_CLOSE=bez(.4,.3,.1,1),EZ_SNAP=bez(.4,.3,.1,1);
import {tapOpen} from './tapOpen';
const navUp=()=>{window.__kzNavUp=true};
const navDown=()=>{window.__kzNavUp=false};
const bodyOp=(o,tr)=>{try{const rt=document.querySelector('[data-kzfp]');if(!rt)return;if(o===0){if(rt.__kzbg==null)rt.__kzbg=rt.style.backgroundColor;rt.style.transition='background-color '+tr+'ms linear';rt.style.backgroundColor='transparent'}else if(rt.__kzbg!=null){rt.style.transition='';rt.style.backgroundColor=rt.__kzbg;rt.__kzbg=null}[].slice.call(rt.children).forEach(k=>{if(k.getAttribute&&k.getAttribute('data-strip'))return;k.style.transition=tr?'opacity '+tr+'ms linear':'';k.style.opacity=o==null?'':String(o)})}catch(e){}};
function IosNow({P,S,set,t,W,H,ins,pan,rootSt,setSOn,a,dm,tyk,dragY,upT,animR}){
  const mi=(typeof window!=='undefined'&&window.__kzMini)||{x:20,w:48};const cx=useSharedValue(0),cy=useSharedValue(0);const cwr=useRef(null),rtr=useRef(null);
  const mx=useSharedValue(mi.x),mw=useSharedValue(mi.w);useEffect(()=>{mx.value=mi.x;mw.value=mi.w});
  const fadeSt=useAnimatedStyle(()=>({opacity:1}));
  useEffect(()=>{const id=setTimeout(()=>{const rt=cwr.current&&cwr.current.closest&&cwr.current.closest('[data-kzfp]');if(!rt||window.__kzAnim||P.fs)return;const pt=rt.style.transform,po=rt.style.opacity;rt.style.transform='translate3d(0,0,0)';rt.style.opacity='0.01';requestAnimationFrame(()=>requestAnimationFrame(()=>{rt.style.opacity=po;if(!window.__kzAnim)rt.style.transform=pt}))},700);return()=>clearTimeout(id)},[t&&t.id]);
  const rr=useRef({id:t.id,t,old:null});if(rr.current.id!==t.id)rr.current={id:t.id,t,old:rr.current.t};else rr.current.t=t;const pv=rr.current.old;const [,fu]=useState(0);useEffect(()=>{if(!rr.current.old)return;const id=setTimeout(()=>{rr.current.old=null;fu(x=>x+1)},1900);return()=>clearTimeout(id)},[t.id]);
  // song change: decode the new cover BEFORE its fade starts (a big photo decoded mid-fade is what froze the animation), and pre-decode the neighbours while idle
  const {s:SXd}=useStore();const uNow=songUriOf(t);const [okId,setOkId]=useState(t.id);const coverReady=!uNow||okId===t.id||isDecoded(uNow);
  useEffect(()=>{if(!uNow){setOkId(t.id);return}let dead=false;const tm=setTimeout(()=>{if(!dead)setOkId(t.id)},700);decodeUri(uNow).then(()=>{if(!dead){clearTimeout(tm);setOkId(t.id)}});return()=>{dead=true;clearTimeout(tm)}},[t.id]);
  useEffect(()=>{const id=setTimeout(()=>{try{const tr=SXd.tracks||[],i=tr.findIndex(x=>x.id===t.id);const q=(SXd.queue||[]).map(id=>tr.find(x=>x.id===id)).filter(Boolean);[q[0],tr[i+1],tr[i-1]].forEach(x=>{const u=x&&songUriOf(x);if(u)decodeUri(u)})}catch(e){}},1400);return()=>clearTimeout(id)},[t.id]);
  const [fpm,setFpm]=useState(()=>{try{const v=localStorage.getItem('kz-fp-alt');return v==='2'?2:v==='1'?1:0}catch(e){return 0}});const alt=fpm===1,ap=fpm===2;const blurU=useBlurUri(t);const togAlt=()=>{tick();setFpm(v=>{const n=(v+1)%3;try{localStorage.setItem('kz-fp-alt',String(n))}catch(e){}return n})};
  const apc=(()=>{const h=artColor(t)||'#2a8ae0';const m=/^#([0-9a-f]{6})$/i.exec(h);const v=m?[0,2,4].map(i=>parseInt(m[1].substr(i,2),16)):[42,138,224];const f=k=>'rgb('+v.map(x=>Math.round(x*k)).join(',')+')';return {mid:f(.5),dark:f(.34),midA:'rgba('+v.map(x=>Math.round(x*.46)).join(',')+',0)'}})();
  const csz=useSharedValue(300);const rdy=useSharedValue(0);
  const op=useSharedValue(P.fs&&a.value<1?1:0);const cur=useRef({from:0,to:0,t0:0,dur:1,ez:null,anims:[]});
  const [stP,stD]=usePos();const {s:SS0}=useStore();window.__kzFlat=!!(SS0.look&&SS0.look.fbar);useEffect(()=>{if(P.fs)return;const tt=setTimeout(()=>{if(!window.__kzAnim)barHide(false)},900);return()=>clearTimeout(tt)},[P.fs]);const stR=useRef(null);const calcY1=curT=>{try{const m0=window.__kzMini;const rt0=cwr.current&&cwr.current.closest&&cwr.current.closest('[data-kzfp]');if(m0&&m0.top>0&&rt0){return m0.top+64-(rt0.getBoundingClientRect().top-curT)}}catch(e){}try{const me=document.querySelector('[data-kzmini]');const sr=stR.current;if(me&&sr&&sr.getBoundingClientRect){const rb=me.getBoundingClientRect(),sb=sr.getBoundingClientRect();if(rb.height>0&&sb.height>0&&rb.top>0)return curT+(rb.top-sb.top)}}catch(e){}return null};if(typeof window!=='undefined')window.__kzCalcY1=calcY1;const sbar=(()=>{const h=songHex(t);if(!h)return T.light?'#f2f2f6':'#1c1c1e';const [r,g,b]=hex2rgb(h);return 'rgb('+Math.round(r*.25)+','+Math.round(g*.25)+','+Math.round(b*.25)+')'})();
  const run=(to,dur,ez,mode,done)=>{if(typeof document!=='undefined')document.documentElement.removeAttribute('data-kzhold');const c=cur.current;clearTimeout(c.hideT);c.anims.forEach(x=>{try{x.cancel()}catch(e){}});c.anims=[];try{c.nvA&&c.nvA.cancel()}catch(e){}c.nvA=null;const deferBar=to&&upT.value<0&&!(dragY.value>0);if(to){if(!deferBar)barHide(true);bodyOp(null,0);try{stR.current&&(stR.current.style.opacity='')}catch(e){}}
    const rt=cwr.current&&cwr.current.closest&&cwr.current.closest('[data-kzfp]');const Hh=(typeof window!=='undefined'?window.innerHeight:800);window.__kzAnim=true;try{window.__kzClipGo&&window.__kzClipGo()}catch(e){}const upA=upT.value>=0;const y0=upA?upT.value:(dragY.value>0?dragY.value:0);
    if(!rt||!rt.animate){window.__kzAnim=false;dragY.value=0;upT.value=-1;a.value=to;done&&done();return}
    const mi2=typeof window!=='undefined'&&window.__kzMini;let y1=((mi2&&mi2.top>0&&mi2.top<Hh)?mi2.top:Hh-64)+64;{let live=0;if(!upA&&!(dragY.value>0)){try{const be=document.querySelector('[data-kzmini]:not([data-kztmini])');if(be){const bt=be.getBoundingClientRect();if(bt.height>0&&bt.top>0&&bt.top<Hh)live=bt.top+64}}catch(e){}}if(live)y1=live;else{const cy=calcY1(upA?upT.value:(dragY.value>0?dragY.value:(1-a.value)*dm.value));if(cy&&cy>0&&cy<Hh+300)y1=cy}}rt.style.overflow='visible';
    const fr=to?[{transform:'translate3d(0,'+(upA?y0:y1)+'px,0)'},{transform:'translate3d(0,0,0)'}]:[{transform:'translate3d(0,'+y0+'px,0)'},{transform:'translate3d(0,'+y1+'px,0)'}];
    
    const tapGo=to&&!upA&&y1>2;if(tapGo)upT.value=-2;dragY.value=0;a.value=to;
    let an;if(tapGo){const dr=tapOpen(rt,y1,()=>{an.onfinish&&an.onfinish()},3,()=>barHide(true));an={cancel(){dr.cancel();upT.value=-1},onfinish:null,__js:1}}else{if(deferBar)barHide(true);an=rt.animate(fr,{duration:to?850:600,easing:'cubic-bezier(.4,.3,.1,1)',fill:'both'})}c.anims=[an];const fo=(()=>{try{const dist=Math.abs(y1-y0);if(dist<2)return 0;const tg=Math.max(0,1-1.5/dist);const B=(u,a,b)=>3*(1-u)*(1-u)*u*a+3*(1-u)*u*u*b+u*u*u;let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(B(m,.3,1)<tg)lo=m;else hi=m}return Math.min(.9,Math.max(0,B(lo,.4,.1)))}catch(e){return .88}})();if(!to){try{[].slice.call(rt.children).forEach(k=>{if(k===stR.current)return;const o0=Math.min(1,+getComputedStyle(k).opacity||0);k.style.transition='';k.style.opacity='';c.anims.push(k.animate([{opacity:o0,offset:0},{opacity:o0,offset:fo},{opacity:0,offset:Math.min(1,fo+.0005)},{opacity:0,offset:1}],{duration:540,easing:'linear',fill:'forwards'}))})}catch(e){}}upT.value=an.__js?-2:-1;
    an.onfinish=()=>{if(an.__js)upT.value=-1;c.anims.forEach(x=>{try{x.cancel()}catch(e){}});try{rt.style.transform='translateY('+(to?0:y1)+'px)';rt.style.clipPath=''}catch(e){}c.anims=[];if(to){bodyOp(null,0);try{stR.current&&(stR.current.style.opacity='')}catch(e){}}else{bodyOp(0,0);barHide(false);try{stR.current&&(stR.current.style.opacity='0')}catch(e){}clearTimeout(c.hideT);c.hideT=setTimeout(()=>{try{if(a.value<1&&!window.__kzAnim){rt.style.transform='translateY('+dm.value+'px)';stR.current&&(stR.current.style.opacity='0')}}catch(e){}},620)}{try{c.nvA&&c.nvA.cancel()}catch(e){}c.nvA=null;const nv2=document.querySelector('[data-kznav]');if(nv2){nv2.style.zIndex='';nv2.style.position='';nv2.style.backgroundColor=''}}window.__kzNavUp=false;window.__kzAnim=false;window.__kzFlush&&window.__kzFlush();done&&done()}};
  const cancel=()=>{const c=cur.current;c.anims.forEach(x=>{try{x.cancel()}catch(e){}});c.anims=[];c.ez=null};
  animR.current={run,cancel};
  const morph=useAnimatedStyle(()=>({opacity:rdy.value}));
  const measure=()=>{try{const c=cwr.current,r=c&&c.closest&&c.closest('[data-kzfp]');if(!c||!r)return;const cb=c.getBoundingClientRect?c.getBoundingClientRect():null,rb=r.getBoundingClientRect?r.getBoundingClientRect():null;if(!cb||!rb)return;const cs0=Math.min(W-56,H*0.4,420);const ty=1-a.value;cx.value=cb.left-rb.left+(cb.width-cs0)/2;cy.value=cb.top-rb.top-ty*0+(cb.height-cs0)/2;csz.value=cs0;rdy.value=1}catch(e){}};
  React.useLayoutEffect(()=>{measure()},[]);useEffect(()=>{const id=setTimeout(measure,0);return()=>clearTimeout(id)},[]);
  const [view,setView]=useState(null);useEffect(()=>{setSOn(!view)},[view]);const lyr=lyricsOf(t);
  const c=hex2rgb(songHex(t)||'#808080');const top=hx(mixc(c,[0,0,0],.58)),mid=hx(mixc(c,[0,0,0],.78)),bot=hx(mixc(c,[8,8,9],.9));
  const hist=useRef({cur:[top,mid,bot],prev:null});if(hist.current.cur.join()!==[top,mid,bot].join()){hist.current={cur:[top,mid,bot],prev:hist.current.cur}}
  const sc=useSharedValue(P.playing?1:0.78);useEffect(()=>{sc.value=P.playing?1:0.78},[P.playing]);
  const cs=Math.min(W-56,H*0.4,420);const cst=useAnimatedStyle(()=>({transform:[{scale:sc.value}]}));
  const shuf=S.order==='Shuffle',rep=S.repeat;
  const ib=(on,icon,fn)=><Pressable onPress={fn} hitSlop={12} style={ios({width:48,height:44,alignItems:'center',justifyContent:'center'})}><View style={{shadowColor:'#fff',shadowOpacity:on?.8:0,shadowRadius:8,shadowOffset:{width:0,height:0}}}>{icon(on?'#fff':'rgba(255,255,255,.42)')}</View></Pressable>;
  const dotsBtn=<Pressable onPress={()=>P.setSheet(t.id)} hitSlop={10} style={ios({width:34,height:34,borderRadius:17,alignItems:'center',justifyContent:'center'})}><Feather name="more-horizontal" size={20} color="#fff"/></Pressable>;
  return <Animated.View dataSet={{noswipe:1,kzfp:1}} pointerEvents={P.fs?'auto':'none'} style={[s.root,rootSt,{backgroundColor:'transparent',willChange:'transform, opacity'}]} {...pan.panHandlers}>
    <View pointerEvents="none" style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:bot}}/>
    {hist.current.prev&&<LinearGradient key={'p'+hist.current.prev.join()} colors={hist.current.prev} locations={[0,0.55,1]} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/>}
    <Animated.View key={'g'+top+mid+bot} pointerEvents="none" style={{position:'absolute',left:0,right:0,top:0,bottom:0}}><LinearGradient colors={[top,mid,bot]} locations={[0,0.55,1]} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/></Animated.View>
    <SongBg t={t} w={W} h={H} bare={true}/>
    <View ref={stR} dataSet={{strip:1}} pointerEvents="none" style={{position:'absolute',left:0,right:0,top:-64,height:64,zIndex:60,overflow:'hidden',willChange:'transform, opacity',transform:'translateZ(0)',backfaceVisibility:'hidden',borderTopLeftRadius:SS0.look&&SS0.look.fbar?0:18,borderTopRightRadius:SS0.look&&SS0.look.fbar?0:18,display:SS0.look&&SS0.look.fbar?'none':'flex',flexDirection:'row',alignItems:'center',paddingLeft:18}}><PosterSlice t={t} W={W} H={H}/><CoverArt t={t} size={42} radius={9}/><View style={{flex:1,marginLeft:12,justifyContent:'center'}}><Text numberOfLines={1} style={{color:'#fff',fontSize:15,fontWeight:'600'}}>{t.title}</Text><Text numberOfLines={1} style={{color:'rgba(255,255,255,.65)',fontSize:12,marginTop:2}}>{t.artist} · {fmt(stP)} / {fmt(stD)}</Text></View><View style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><MC name={P.playing?'pause':'play'} size={30} color={'#fff'}/></View><View style={{width:44,height:44,alignItems:'center',justifyContent:'center',marginRight:10}}><MC name="skip-next" size={30} color={'#fff'}/></View><View style={{position:'absolute',left:0,right:0,bottom:2,height:1,backgroundColor:/^#[0-9a-f]{6}$/i.test(SS0.look.accent)?SS0.look.accent+'59':'rgba(0,0,0,.35)'}}/><View style={{position:'absolute',left:0,right:0,bottom:0,height:2,backgroundColor:'rgba(255,255,255,.18)'}}><View style={{height:2,width:(stD?Math.min(100,stP/stD*100):0)+'%',backgroundColor:(T.kz&&songHex(t))||T.hi}}/></View></View>
    <Animated.View pointerEvents="none" style={[{position:'absolute',left:0,top:0,right:0,bottom:0,overflow:'hidden',alignItems:'center',justifyContent:'center'},fadeSt]}>
      {pv?<View pointerEvents="none" style={{position:'absolute',left:(W-(H+64))/2,top:-64,width:H+64,height:H+64,opacity:alt?0:1,transition:'opacity .35s ease'}}><CoverArt t={pv} size={H+64} radius={0}/></View>:null}
      <View key={'pp'+t.id} dataSet={pv?{kzfin:1}:undefined} style={{animationPlayState:coverReady?'running':'paused',opacity:(ap||alt)?0:1,position:'absolute',left:(W-(H+64))/2,top:-64,width:H+64,height:H+64,transform:alt?'scale(1.2)':'scale(1)',transition:'transform .35s ease, opacity .35s ease',willChange:'transform, opacity'}}><CoverArt t={t} size={H+64} radius={0}/></View>
      <View pointerEvents="none" style={{position:'absolute',left:0,top:0,right:0,bottom:0,opacity:alt?1:0,transition:'opacity .35s ease',backgroundColor:apc.dark,backgroundImage:blurU?'url('+blurU+')':undefined,backgroundSize:'cover',backgroundPosition:'center'}}><View style={{position:'absolute',left:0,top:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,.45)'}}/></View>
      <View pointerEvents="none" style={{position:'absolute',left:0,top:0,right:0,bottom:0,opacity:(alt||ap)?0:1,transition:'opacity .35s ease',backgroundImage:'radial-gradient(ellipse 62% 50% at 50% 38%, rgba(0,0,0,0) 18%, rgba(0,0,0,.93) 100%)'}}/>
      <View pointerEvents="none" style={{position:'absolute',left:0,top:0,right:0,bottom:0,opacity:ap?1:0,transition:'opacity .35s ease',backgroundImage:'linear-gradient(180deg, '+apc.mid+' 0%, '+apc.dark+' 100%)'}}><View style={{position:'absolute',left:0,top:0,width:W,height:Math.round(H*.6),overflow:'hidden',WebkitMaskImage:'linear-gradient(180deg,#000 0%,#000 42%,rgba(0,0,0,.7) 62%,rgba(0,0,0,.3) 82%,transparent 100%)',maskImage:'linear-gradient(180deg,#000 0%,#000 42%,rgba(0,0,0,.7) 62%,rgba(0,0,0,.3) 82%,transparent 100%)'}}><View style={{position:'absolute',left:(W-Math.round(H*.6))/2,top:0,width:Math.round(H*.6),height:Math.round(H*.6)}}><CoverArt t={t} size={Math.round(H*.6)} radius={0}/></View></View></View>
      {view?<View style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'rgba(0,0,0,.6)'}}/>:null}</Animated.View>
    <Animated.View dataSet={{kzf:1}} style={[{alignItems:'center',paddingTop:ins.top+8},fadeSt]}><Pressable onPress={()=>window.__kzClose()} hitSlop={{top:12,bottom:14,left:60,right:60}}><View style={{width:70,height:5,borderRadius:3,backgroundColor:'rgba(255,255,255,.4)'}}/></Pressable>
</Animated.View>
    {view?<View style={{flex:1,paddingTop:14}}>
        <View style={{flexDirection:'row',alignItems:'center',paddingHorizontal:24,marginBottom:6}}>
          <View style={{width:56,height:56,borderRadius:8,overflow:'hidden'}}><CoverArt t={t} size={56} radius={0}/></View>
          <View style={{flex:1,marginLeft:12}}><Text numberOfLines={1} style={{color:'#fff',fontSize:18,fontWeight:'700'}}>{t.title}</Text><Text numberOfLines={1} style={{color:'rgba(255,255,255,.6)',fontSize:16}}>{t.artist||'Unknown singer'}</Text></View>{dotsBtn}</View>
        <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:view==='q'?14:4,paddingBottom:20}}>
          {view==='ly'?(lyr?<LyricsBody text={lyr}/>:<Text style={{color:'rgba(255,255,255,.6)',fontSize:17,textAlign:'center',marginTop:50}}>No lyrics yet – Add them from the … menu</Text>):<QueueBody P={P} s={S} set={set}/>}</ScrollView></View>
    :<View style={{flex:1,paddingHorizontal:28,paddingTop:46,justifyContent:'space-between'}}>
        <View ref={cwr} onLayout={()=>setTimeout(measure,0)} style={{height:H*0.42,alignItems:'center',justifyContent:'center'}}>
          <Pressable onPress={togAlt} style={{position:'absolute',left:-28,right:-28,top:-30,bottom:-10}}/><Animated.View dataSet={{kzc:1}} pointerEvents="none" style={morph}><Animated.View style={{opacity:alt?1:0,transform:alt?'scale(1)':'scale(.9)',transition:'opacity .3s ease, transform .3s ease'}}><Animated.View key={'c'+t.id} dataSet={{kzfin:1}} style={[{width:cs,height:cs,borderRadius:alt?22:12,overflow:'hidden',boxShadow:'none'},cst]}><CoverArt t={t} size={cs} radius={12}/></Animated.View></Animated.View></Animated.View></View>
        <Animated.View dataSet={{kzf:1}} style={fadeSt}>
          <View style={{flexDirection:'row',alignItems:'center'}}>
            <Animated.View key={'t'+t.id} dataSet={{kzfin:1}} style={{flex:1,alignItems:'flex-start'}}><Text numberOfLines={1} style={{color:'#fff',fontSize:19,fontWeight:'800',letterSpacing:-.3,textAlign:'left'}}>{t.title}</Text><Text numberOfLines={1} style={{color:'rgba(255,255,255,.6)',fontSize:17,fontWeight:'600',marginTop:1,textAlign:'left'}}>{t.artist||'Unknown singer'}</Text></Animated.View><Pressable onPress={()=>{tick();set(p=>({tracks:p.tracks.map(x=>x.id===t.id?{...x,fav:!x.fav}:x)}))}} hitSlop={10} style={ios({width:44,height:44,alignItems:'center',justifyContent:'center'})}><SF n={t.fav?'starf':'star'} size={26} color="#fff"/></Pressable>{dotsBtn}</View>
          <IosBar P={P}/>
          <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:40,marginTop:18,alignItems:'center'}}>
            <Pressable onPress={()=>{tick();P.prev()}} hitSlop={12} style={ios({padding:6})}><SF n="prev" size={50} color="#fff"/></Pressable>
            <Pressable onPress={()=>{thud();P.toggle()}} hitSlop={12} style={ios({padding:6})}><SF n={P.playing?'pause':'play'} size={52} color="#fff"/></Pressable>
            <Pressable onPress={()=>{tick();P.next()}} hitSlop={12} style={ios({padding:6})}><SF n="next" size={50} color="#fff"/></Pressable></View><View style={{marginTop:44}}><VolRow P={P}/></View></Animated.View>
        <View/></View>}
    <Animated.View dataSet={{kzf:1}} style={[{flexDirection:'row',justifyContent:'space-around',paddingHorizontal:34,paddingTop:10,paddingBottom:ins.bottom+14},fadeSt]}>
      {ib(view==='ly',col=><SF n="quote" size={25} color={col}/>,()=>setView(v=>v==='ly'?null:'ly'))}
      {ib(false,col=><SF n="airplay" size={26} color={col}/>,()=>{tick();P.airplay&&P.airplay()})}
      {ib(view==='q',col=><SF n="list" size={25} color={col}/>,()=>setView(v=>v==='q'?null:'q'))}</Animated.View>
  </Animated.View>}

export default function FullPlayer(){
  const P0=usePlayer();const fsv=useFs();const P=React.useMemo(()=>({...P0,fs:fsv}),[P0,fsv]);const {s:S,set}=useStore();const ins=useSafeAreaInsets();const {width:W,height:H}=useWindowDimensions();
  const lyR=useRef(null),qR=useRef(null),[sOn,setSOn]=useState(true);
  const sv=useRef(null);const ys=useRef({ly:0,q:0});
  // slide up from the bottom + fade in on open; slide down + fade out on close (kept mounted until the exit finishes)
  const a=useSharedValue(0);const animR=useRef(null);const runA=(to,dur,ez,mode,done)=>{if(animR.current)animR.current.run(to,dur,ez,mode,done);else{a.value=to;done&&done()}};const fast=useRef(false);const [mnt,setMnt]=useState(false);const lastT=useRef(null);if(P.cur)lastT.current=P.cur;
  const mntR=useRef(false);mntR.current=mnt;const unmountIfIdle=()=>{if(!PrR.current.cur)setMnt(false)};const PrR=useRef(P);PrR.current=P;
  if(typeof window!=='undefined'){window.__kzOpen=()=>{const Pc=PrR.current;if(!Pc.cur||!animR.current)return Pc.setFs(true);clearTimeout(window.__kzFsT);animR.current.run(1,700,EZ_OPEN,'open');window.__kzFsT=setTimeout(()=>PrR.current.setFs(true),650)};window.__kzClose=()=>{if(!animR.current)return PrR.current.setFs(false);clearTimeout(window.__kzFsT);lyR.current&&lyR.current.close();qR.current&&qR.current.close();animR.current.run(0,400,EZ_CLOSE,'close',unmountIfIdle);window.__kzFsT=setTimeout(()=>PrR.current.setFs(false),450)}}
  const dm=useSharedValue(H*0.8);const tyk=useSharedValue(0.4);const dragY=useSharedValue(0);const upT=useSharedValue(-1);const rootSt=useAnimatedStyle(()=>{if(upT.value===-2)return {opacity:1};if(upT.value>=0)return {opacity:1,transform:[{translateY:upT.value}]};if(dragY.value>0)return {opacity:1,transform:[{translateY:dragY.value}]};return {opacity:1,transform:[{translateY:(1-a.value)*dm.value}]}});if(typeof window!=='undefined')window.__kzHasCur=!!P.cur;
  React.useLayoutEffect(()=>{if(P.fs&&typeof document!=='undefined'){const tp=window.__kzTap;if(tp&&!tp.had&&Date.now()-tp.t<2000){document.documentElement.setAttribute('data-kzhold','1');setTimeout(()=>document.documentElement.removeAttribute('data-kzhold'),1800)}}},[P.fs]);
  useEffect(()=>{{const mi=typeof window!=='undefined'&&window.__kzMini;dm.value=H+70}if(P.fs&&P.cur){if(mntR.current){if(a.value<1)runA(1,820,EZ_OPEN,'open')}else{setMnt(true)}}
    else{lyR.current&&lyR.current.close();qR.current&&qR.current.close();const f=fast.current;fast.current=false;if(a.value>0)runA(0,dragY.value>0?400:500,EZ_CLOSE,'close',unmountIfIdle)}},[P.fs]);
  // keep the player from covering the nav labels while it slides: clip everything below the mini-bar position (same as task full screen)
  useEffect(()=>{if(typeof document==='undefined')return;let raf=0,still=0,last=-9;const tick=()=>{const el=document.querySelector('[data-kzfp]');if(el&&!window.__kzTapA){const H=window.innerHeight||844;const ty=el.getBoundingClientRect().top;const m=window.__kzMini;const bt=Math.min(H,m&&m.top>0?m.top+64:H);el.style.clipPath=(window.__kzFlat||ty<=0.5||ty>=H-1)?'':'inset(-90px 0 '+Math.round(Math.min(H,Math.max(0,ty)*H/Math.max(1,bt)))+'px 0)';if(Math.abs(ty-last)<.5)still++;else still=0;last=ty}if(still<40)raf=requestAnimationFrame(tick);else raf=0};const go=()=>{still=0;if(!raf)raf=requestAnimationFrame(tick)};const EV=['touchstart','touchmove','touchend','touchcancel','click'];EV.forEach(n=>document.addEventListener(n,go,{capture:true,passive:true}));window.__kzClipGo=go;go();return()=>{EV.forEach(n=>document.removeEventListener(n,go,true));if(window.__kzClipGo===go)window.__kzClipGo=null;if(raf)cancelAnimationFrame(raf)}},[P.fs]);
  // pre-mount the (hidden) player as soon as a song is loaded, so opening only animates and never builds the screen mid-animation
  useEffect(()=>{if(P.cur)setMnt(true)},[!!P.cur]);
  useEffect(()=>{if(typeof document==='undefined')return;let on=false,live=false,y0=0,x0=0,y1=0,lastY=0,vy=0,ly=0,lt=0,cur=0,raf=0,rootEl=null,hd=false;
    const ts=e=>{on=false;live=false;const Pc=PrR.current;if(e.touches.length!==1||!Pc.cur||Pc.fs)return;const el=e.target.closest&&e.target.closest('[data-kzmini]');if(!el||el.getAttribute('data-kztmini'))return;const r=el.getBoundingClientRect();y1=r.top+64;const c=e.touches[0];rootEl=document.querySelector('[data-kzfp]');y0=c.clientY;x0=c.clientX;lastY=y0;ly=y0;lt=Date.now();vy=0;on=true};
    const tm=e=>{if(!on||e.touches.length!==1)return;const c=e.touches[0],dy=y0-c.clientY,dx=c.clientX-x0;if(!live){if(dy>2&&dy>Math.abs(dx)*1.2){live=true;hd=false;barHide(true);bodyOp(null,0);try{const sr=document.querySelector('[data-strip]');sr&&(sr.style.opacity='')}catch(e){}window.__kzAnim=true;navUp()}else{if(Math.abs(dx)>12||dy<-10)on=false;return}}
      if(e.cancelable)e.preventDefault();const n=Date.now();if(n>lt){vy=vy*.6+((ly-c.clientY)/(n-lt))*.4}ly=c.clientY;lt=n;lastY=c.clientY;cur=Math.min(y1,Math.max(0,y1-dy));if(!raf){raf=requestAnimationFrame(()=>{raf=0;const el=rootEl||(rootEl=document.querySelector('[data-kzfp]'));if(el){el.style.willChange='transform';el.style.transform='translate3d(0,'+cur+'px,0)';const atb=cur>=y1-1;if(atb!==hd){hd=atb;bodyOp(atb?0:null,0)}}})}};
    const te=e=>{if(!on)return;on=false;if(!live)return;live=false;if(raf){cancelAnimationFrame(raf);raf=0}upT.value=cur;const dy=y0-lastY;window.__kzMini={top:y1-64,x:20,w:48};if(dy>80||(vy>.5&&dy>20)){hd=false;bodyOp(null,0);window.__kzOpen()}else{animR.current&&animR.current.run(0,0,null,'close',null)}};
    document.addEventListener('touchstart',ts,{passive:true});document.addEventListener('touchmove',tm,{passive:false});document.addEventListener('touchend',te);document.addEventListener('touchcancel',te);
    return()=>{document.removeEventListener('touchstart',ts);document.removeEventListener('touchmove',tm);document.removeEventListener('touchend',te);document.removeEventListener('touchcancel',te)}},[]);
  useEffect(()=>{if(P.fs&&P.cur&&mnt&&a.value<1){let r2;const r1=requestAnimationFrame(()=>{r2=requestAnimationFrame(()=>{runA(1,820,EZ_OPEN,'open')})});return()=>{cancelAnimationFrame(r1);r2&&cancelAnimationFrame(r2)}}},[mnt]);
  useEffect(()=>{if(P.cur&&!mnt){const id=setTimeout(()=>setMnt(true),350);return()=>clearTimeout(id)}},[P.cur&&P.cur.id]);
  // swipe down (when scrolled to the top) = back button; the sheet follows the finger
  const scY=useRef(0),sOnR=useRef(true),Pr=useRef(P),Hr=useRef(H);sOnR.current=sOn;Pr.current=P;Hr.current=H;
  const pan=useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture:(e,g)=>typeof document==='undefined'&&sOnR.current&&scY.current<=2&&g.dy>12&&g.dy>Math.abs(g.dx)*1.6,
    onPanResponderMove:(e,g)=>{animR.current&&animR.current.cancel();{let mx=(window.__kzMini&&window.__kzMini.top>0?window.__kzMini.top:window.innerHeight-64)+64;try{const cy=window.__kzCalcY1&&window.__kzCalcY1(dragY.value);if(cy&&cy>0)mx=cy}catch(e){}if(!window.__kzNavUp)navUp();dragY.value=Math.min(mx,Math.max(1,g.dy))}},
    onPanResponderRelease:(e,g)=>{if(g.dy>90||(g.vy>0.45&&g.dy>20)){fast.current=true;window.__kzClose()}else{dragY.value=0;navDown()}},
    onPanResponderTerminate:()=>{dragY.value=0;navDown()}})).current;
  // web: finger-follow swipe-down on the element that was touched (keeps working even if React re-renders it mid-drag)
  useEffect(()=>{if(typeof document==='undefined')return;let el=null,on=false,live=false,y0=0,x0=0,ly=0,lt=0,vy=0,lastDy=0,mxs=0,idle=0,hid=false,hidAt=0;
    const mv=e=>{if(!on||e.touches.length!==1)return;const c=e.touches[0],dy=c.clientY-y0,dx=c.clientX-x0;
      if(!live){if(dy>12&&dy>Math.abs(dx)*1.6){live=true;bodyOp(null,0);try{const sr=document.querySelector('[data-strip]');sr&&(sr.style.opacity='')}catch(e){}animR.current&&animR.current.cancel()}else{if(Math.abs(dx)>14||dy<-10)end(true);return}}
      if(e.cancelable)e.preventDefault();const n=Date.now();if(n>lt){vy=vy*.6+((c.clientY-ly)/(n-lt))*.4}ly=c.clientY;lt=n;lastDy=dy;
      let mx=(window.__kzMini&&window.__kzMini.top>0?window.__kzMini.top:window.innerHeight-64)+64;if(mxs>0)mx=mxs;
      if(!window.__kzNavUp)navUp();const dd=Math.min(mx,Math.max(1,dy));dragY.value=dd;const at=dd>=mx-1;if(at&&!hid){hid=true;bodyOp(0,0)}else if(!at&&hid){hid=false;bodyOp(null,0)}};
    const end=(cancel)=>{if(el){el.removeEventListener('touchmove',mv);el.removeEventListener('touchend',en);el.removeEventListener('touchcancel',en)}el=null;clearTimeout(idle);hid=false;hidAt=0;const was=live;on=false;live=false;if(!was)return;
      if(!cancel&&(lastDy>90||(vy>.45&&lastDy>20))){fast.current=true;window.__kzClose()}else{dragY.value=0;navDown();bodyOp(null,0)}};
    const en=()=>end(false);
    const ts=e=>{if(e.touches.length!==1)return;const Pc=Pr.current;if(!Pc.fs||!Pc.cur||!sOnR.current||scY.current>2)return;const t0=e.target;if(!t0||!t0.closest||!t0.closest('[data-kzfp]'))return;if(el)end(true);el=t0;on=true;live=false;mxs=0;try{if(!window.__kzAnim){const cy=window.__kzCalcY1&&window.__kzCalcY1(0);if(cy&&cy>0)mxs=cy}}catch(er){}y0=e.touches[0].clientY;x0=e.touches[0].clientX;ly=y0;lt=Date.now();vy=0;lastDy=0;el.addEventListener('touchmove',mv,{passive:false});el.addEventListener('touchend',en);el.addEventListener('touchcancel',en)};
    document.addEventListener('touchstart',ts,{passive:true,capture:true});
    return()=>{document.removeEventListener('touchstart',ts,{capture:true});if(el)end(true)}},[]);
  useEffect(()=>{if(typeof document==='undefined')return;const f=()=>{if(PrR.current.fs||window.__kzAnim)return;const me=document.querySelector('[data-kzmini]');if(me){const r=me.getBoundingClientRect();if(r.height>0&&r.top>0)window.__kzMini={...(window.__kzMini||{x:20,w:48}),top:r.top}}};f();const id=setInterval(f,500);return()=>clearInterval(id)},[]);
  const [,flR]=useState(0);if(typeof window!=='undefined')window.__kzFlush=()=>flR(x=>x+1);const shownT=useRef(null);if(!(typeof window!=='undefined'&&window.__kzAnim)||!shownT.current)shownT.current=P.cur||lastT.current;const t=shownT.current;
  if(!mnt||!t)return null;
  if(T.ios)return <IosNow P={P} S={S} set={set} t={t} W={W} H={H} ins={ins} pan={pan} rootSt={rootSt} setSOn={setSOn} a={a} dm={dm} tyk={tyk} dragY={dragY} upT={upT} animR={animR}/>;
  const lyr=lyricsOf(t);const cs=Math.min(W*.88,H*.46,520);
  const go=(k,o)=>{if(o)setTimeout(()=>sv.current&&sv.current.scrollTo({y:Math.max(0,ys.current[k]-ins.top-70),animated:true}),80)};
  const shuf=S.order==='Shuffle',rep=S.repeat;
  const btn=(on)=>({color:on?T.accent:T.tx});
  return <Animated.View dataSet={{noswipe:1,kzfp:1}} style={[s.root,rootSt]} {...pan.panHandlers}>
    {S.look.bg==='designed'?<Bg w={W} h={H} v={themeVersion()}/>:null}
    <SongBg t={t} w={W} h={H} bare={true}/>
    <ScrollView ref={sv} scrollEnabled={sOn} onScroll={e=>{scY.current=e.nativeEvent.contentOffset.y}} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" delaysContentTouches={false} showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow:1,justifyContent:'flex-end',paddingTop:ins.top+66,paddingHorizontal:22,paddingBottom:ins.bottom+40,width:'100%',maxWidth:640,alignSelf:'center'}}>
      <View style={{alignItems:T.ios?'stretch':'center'}}>
        <Animated.View key={'c'+t.id} style={[T.ios&&{alignSelf:'center',borderRadius:14,overflow:'hidden'},{width:cs,height:cs,backgroundColor:'#000',borderWidth:T.ios?0:1,borderColor:T.lineHi,shadowColor:'#000',shadowOpacity:.65,shadowRadius:30,shadowOffset:{width:0,height:10}}]}><CoverArt t={t} size={T.ios?cs:cs-2} radius={T.ios?14:0}/></Animated.View>
        <Text style={[s.title,glow]}>{t.title}</Text><Text style={s.artist}>{t.artist||'Unknown singer'}</Text></View>
      <SeekRow P={P} lock={v=>setSOn(!v)}/>
      <View style={s.ctl}>
        <Pressable style={s.cb} onPress={()=>set({order:shuf?'Sequence':'Shuffle'})}><MC name="shuffle-variant" size={30} style={btn(shuf)}/></Pressable>
        <Pressable style={s.cb} onPress={()=>{tick();P.prev()}}><MC name="skip-previous" size={34} style={btn()}/></Pressable>
        <Pressable style={s.play} onPress={()=>{thud();P.toggle()}}><MC name={P.playing?'pause':'play'} size={T.ios?54:42} color={T.ios?T.tx:onAcc()}/></Pressable>
        <Pressable style={s.cb} onPress={()=>{tick();P.next()}}><MC name="skip-next" size={34} style={btn()}/></Pressable>
        <Pressable style={s.cb} onPress={()=>set({repeat:{Forever:'Once',Once:'Off',Off:'Forever'}[rep]})}><MC name={rep==='Once'?'repeat-once':rep==='Off'?'repeat-off':'repeat'} size={30} style={btn(rep!=='Off')}/></Pressable></View>
      {lyr?<View onLayout={e=>ys.current.ly=e.nativeEvent.layout.y} style={{marginTop:14,marginHorizontal:-22}}><Pill nobleed ref={lyR} label="Lyrics" onOpen={()=>{qR.current&&qR.current.close();go('ly',true)}}><LyricsBody text={lyr}/></Pill></View>:null}
      <View onLayout={e=>ys.current.q=e.nativeEvent.layout.y} style={{marginTop:14,marginHorizontal:-22}}><Pill nobleed ref={qR} pad={10} label="Queue" onOpen={()=>{lyR.current&&lyR.current.close();go('q',true)}}><QueueBody P={P} s={S} set={set}/></Pill></View>
    </ScrollView>
    <View style={[s.top,{top:ins.top+16}]}>
      <Pressable style={s.tb} onPress={()=>window.__kzClose()}><Feather name="chevron-down" size={20} color={T.tx}/></Pressable>
      <Pressable style={s.tb} onPress={()=>P.setSheet(t.id)}><Feather name="more-horizontal" size={20} color={T.tx}/></Pressable></View>
  </Animated.View>}

const s=dyn(()=>iosMerge({
  root:{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000',zIndex:60},bg:{position:'absolute',left:0,right:0,top:0,bottom:0},
  top:{position:'absolute',right:16,flexDirection:'row',gap:10},tb:{width:42,height:42,borderRadius:21,borderWidth:1,borderColor:T.line,backgroundColor:'rgba(18,14,18,.7)',alignItems:'center',justifyContent:'center'},
  title:{marginTop:22,color:T.tx,fontSize:30,fontWeight:'800',lineHeight:34,textAlign:'center',textTransform:'uppercase'},artist:{marginTop:8,color:T.accent,fontSize:15,fontWeight:'700',letterSpacing:1.2,textTransform:'uppercase',textAlign:'center'},
  seek:{flexDirection:'row',alignItems:'center',gap:10,marginTop:24,marginBottom:12},time:{width:38,color:T.mu,fontSize:13},
  cap:{flex:1,height:38,borderRadius:19,borderWidth:1,borderColor:T.lineHi,backgroundColor:'rgba(6,4,8,.82)',justifyContent:'center',paddingHorizontal:14},tr:{height:5,borderRadius:3,backgroundColor:'rgba(255,255,255,.2)'},
  th:{position:'absolute',top:11,width:16,height:16,borderRadius:8,backgroundColor:'#fff'},
  ctl:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:6},cb:{width:56,height:56,alignItems:'center',justifyContent:'center'},
  play:{width:76,height:76,borderRadius:38,backgroundColor:T.accent,alignItems:'center',justifyContent:'center',shadowColor:T.accent,shadowOpacity:.55,shadowRadius:22,shadowOffset:{width:0,height:0}},
  ph:{height:PH,borderRadius:16,borderWidth:1,borderColor:T.lineHi,backgroundColor:'rgba(10,6,10,.78)',alignItems:'center',justifyContent:'center'},pt:{color:T.tx,fontSize:13,fontWeight:'800',letterSpacing:1.4,textTransform:'uppercase'},
  pb:{borderWidth:1,borderTopWidth:0,borderColor:T.openLine||T.lineHi,backgroundColor:'rgba(10,8,12,.7)',borderBottomLeftRadius:16,borderBottomRightRadius:16},
  qr:{height:PH,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:T.line,borderRadius:16,paddingHorizontal:8,marginTop:8,backgroundColor:'rgba(255,255,255,.03)'},
  lab:{color:T.mu,fontSize:12,fontWeight:'800',letterSpacing:2.4,textTransform:'uppercase',marginTop:20,marginBottom:2,marginLeft:6},end:{color:T.mu,fontSize:13,fontWeight:'800',letterSpacing:2.2,textTransform:'uppercase',textAlign:'center',marginTop:22},
  sec:{color:T.mu,fontSize:12,fontWeight:'800',letterSpacing:2.6,textTransform:'uppercase'},ly:{color:T.accent,fontSize:26,lineHeight:32,fontWeight:'800',marginBottom:12},
  shWrap:{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'rgba(0,0,0,.55)',justifyContent:'flex-end',zIndex:5},
  sheet:{backgroundColor:'#08090c',borderTopLeftRadius:30,borderTopRightRadius:30,borderWidth:1,borderColor:T.line,padding:16,maxHeight:'88%'},grab:{alignSelf:'center',width:44,height:5,borderRadius:3,backgroundColor:'rgba(255,255,255,.25)',marginBottom:10},
  stt:{color:T.accent,fontSize:26,fontWeight:'800',textAlign:'center',textTransform:'uppercase',marginBottom:14},
  sc:{borderWidth:1,borderColor:T.line,borderRadius:20,padding:16,marginBottom:12,backgroundColor:'rgba(255,255,255,.03)',alignItems:'stretch'},
  sk:{color:T.mu,fontSize:10,fontWeight:'800',letterSpacing:2,textTransform:'uppercase',textAlign:'center'},sh:{color:T.accent,fontSize:22,fontWeight:'800',textTransform:'uppercase',textAlign:'center',marginTop:4},ss:{color:T.mu,fontSize:12,textAlign:'center',marginTop:4,textTransform:'uppercase'},
  sb:{height:52,borderRadius:14,backgroundColor:T.accent,alignItems:'center',justifyContent:'center',marginTop:12},sbt:{color:onAcc(),fontWeight:'800',fontSize:15},
  dot:{width:40,height:40,borderRadius:20,borderWidth:3},ta:{minHeight:180,borderWidth:1,borderColor:T.lineHi,borderRadius:14,backgroundColor:T.input,color:T.tx,padding:12,marginTop:12,textAlignVertical:'top',fontSize:15}
},{
  tb:{borderWidth:0,backgroundColor:'rgba(120,120,128,.32)'},
  title:{marginTop:26,fontSize:24,lineHeight:30,textAlign:'left',fontWeight:'700'},artist:{marginTop:4,fontSize:18,fontWeight:'500',letterSpacing:0,textAlign:'left'},
  seek:{marginTop:18},cap:{borderWidth:0,backgroundColor:'transparent',paddingHorizontal:4},tr:{height:4},th:{width:14,height:14,borderRadius:7,top:12},
  play:{width:76,height:76,backgroundColor:'transparent',shadowOpacity:0},
  ph:{borderRadius:12,borderWidth:0,backgroundColor:'rgba(44,44,46,.92)'},pt:{fontSize:15,letterSpacing:0},pb:{borderWidth:0,backgroundColor:'rgba(36,36,38,.94)',borderBottomLeftRadius:12,borderBottomRightRadius:12},
  qr:{height:58,borderWidth:0,borderRadius:12,paddingHorizontal:10,backgroundColor:'rgba(44,44,46,.92)'},
  lab:{fontSize:13,letterSpacing:0},end:{fontSize:13,letterSpacing:0},sec:{fontSize:13,letterSpacing:0},ly:{fontSize:24,lineHeight:30},
  ly:{color:'#fff',fontSize:28,lineHeight:34,fontWeight:'700',marginBottom:14},sec:{color:'rgba(255,255,255,.55)',fontSize:13,letterSpacing:0},
  sheet:{backgroundColor:'#1c1c1e',borderTopLeftRadius:14,borderTopRightRadius:14,borderWidth:0},
  stt:{fontSize:20,textAlign:'left',fontWeight:'700'},sc:{borderWidth:0,borderRadius:12,backgroundColor:'#2c2c2e'},
  sb:{borderRadius:12,height:50},ta:{borderWidth:0,borderRadius:10},
}));

export function SheetHost(){const P=usePlayer();const {s}=useStore();const t=P&&P.sheet&&s.tracks.find(x=>x.id===P.sheet);
  return t?<View style={{position:'absolute',left:0,right:0,top:0,bottom:0,zIndex:80}}><TrackSheet key={t.id} t={t} P={P} onClose={()=>P.setSheet(null)}/></View>:null}
