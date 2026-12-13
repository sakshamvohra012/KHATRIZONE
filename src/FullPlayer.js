import React,{useState,useRef,useEffect} from 'react';
import {Pill} from './Pill';
import Bg from './Bg';
import SongBg from './SongBg';
import {themeVersion,iosMerge} from './theme';
import {artColor} from './artColor';
import {View,Text,Pressable,ScrollView,TextInput,useWindowDimensions,PanResponder} from 'react-native';
import Animated,{FadeIn,FadeOut,withTiming,Easing,useSharedValue,useAnimatedStyle,runOnJS} from 'react-native-reanimated';
import {LinearGradient} from 'expo-linear-gradient';
import Svg,{Defs,Pattern,Rect,Circle} from 'react-native-svg';
import {Feather,MaterialCommunityIcons as MC} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {T,glow,dyn,hex2rgb,PH} from './theme';
import {useStore} from './store';
import {usePlayer,usePos} from './audio';
import {CoverArt} from './CoverArt';
import {dropFile} from './cloud';
import {tick,thud} from './haptic';

export const fmt=ms=>{ms=Math.max(0,Math.round((ms||0)/1000));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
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

// position ticks live here only, so the big player screen is not re-rendered 4x a second
function SeekRow({P,lock}){const [p,d]=usePos();const [drag,setDrag]=useState(null);const frac=drag!=null?drag:(d?Math.min(1,p/d):0);
  return <View style={s.seek}><Text style={s.time}>{fmt(drag!=null?drag*d:p)}</Text>
    <Seek frac={frac} onDrag={f=>{lock(true);setDrag(f)}} onEnd={f=>{P.seek(f);setDrag(null);lock(false)}}/><Text style={[s.time,{textAlign:'right'}]}>{fmt(d)}</Text></View>}

function Panel({title,open,onToggle,children,onLayout}){return <View onLayout={onLayout} style={{marginTop:14}}>
  <Pressable onPress={onToggle} style={[s.ph,open&&{borderBottomLeftRadius:0,borderBottomRightRadius:0,borderColor:T.openLine||T.lineHi}]}><Text style={[s.pt,glow]}>{title}</Text></Pressable>
  {open?<Animated.View entering={FadeIn.duration(400)} style={s.pb}>{children}</Animated.View>:null}</View>}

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
export function TrackSheet({t,onClose,P}){const {s:S,set}=useStore();const [mode,setMode]=useState(null);const [ly,setLy]=useState(lyricsOf(t));const [col,setCol]=useState(t.theme||null);const [del,setDel]=useState(false);const ins=useSafeAreaInsets();
  const card=(k,h,sub,btn,fn,danger)=><View style={s.sc}><Text style={s.sk}>{k}</Text><Text style={[s.sh,glow]}>{h}</Text>{sub?<Text style={s.ss}>{sub}</Text>:null}
    <Pressable onPress={fn} style={[s.sb,danger&&{backgroundColor:'#7a1c1c'}]}><Text style={s.sbt}>{btn}</Text></Pressable></View>;
  const upd=patch=>set(p=>({tracks:p.tracks.map(x=>x.id===t.id?{...x,...patch}:x)}));
  return <Animated.View entering={FadeIn.duration(350)} exiting={FadeOut.duration(300)} style={s.shWrap}>
    <Pressable style={{flex:1}} onPress={onClose}/>
    <View style={[s.sheet,{paddingBottom:ins.bottom+16}]}><View style={s.grab}/>
      <ScrollView style={{maxHeight:'100%'}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={[s.stt,glow]} numberOfLines={1}>{t.title}</Text>
        {mode==='ly'?<View style={s.sc}><Text style={s.sk}>Edit</Text><Text style={[s.sh,glow]}>Lyrics</Text>
            <TextInput multiline value={ly} onChangeText={setLy} placeholder={'Verse 1\nFirst line…'} placeholderTextColor="#77777c" style={s.ta}/>
            <View style={{flexDirection:'row',gap:10,marginTop:12}}><Pressable onPress={()=>setMode(null)} style={[s.sb,{flex:1,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Cancel</Text></Pressable>
              <Pressable onPress={()=>{upd({lyrics:ly.trim()});setMode(null)}} style={[s.sb,{flex:1}]}><Text style={s.sbt}>Save</Text></Pressable></View></View>
        :mode==='col'?<View style={s.sc}><Text style={s.sk}>Appearance</Text><Text style={[s.sh,glow]}>Theme color</Text><Text style={s.ss}>Used for the app colors while this song is loaded.</Text>
            <View style={{flexDirection:'row',flexWrap:'wrap',gap:12,marginTop:14,justifyContent:'center'}}>
              <Pressable onPress={()=>setCol(null)} style={{alignItems:'center'}}><View style={[s.dot,{backgroundColor:t.c[0],borderColor:col==null?'#fff':'rgba(255,255,255,.25)'}]}/><Text style={s.ss}>Auto</Text></Pressable>
              {SW.map(h=><Pressable key={h} onPress={()=>setCol(h)}><View style={[s.dot,{backgroundColor:h,borderColor:col===h?'#fff':'rgba(255,255,255,.25)'}]}/></Pressable>)}</View>
            <View style={{flexDirection:'row',gap:10,marginTop:16}}><Pressable onPress={()=>setMode(null)} style={[s.sb,{flex:1,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Cancel</Text></Pressable>
              <Pressable onPress={()=>{upd({theme:col});setMode(null)}} style={[s.sb,{flex:1}]}><Text style={s.sbt}>Confirm color</Text></Pressable></View></View>
        :<>{card('Appearance','Theme color',t.theme?'Custom color is applied':'Default, picked from the song photo','Choose color',()=>setMode('col'))}
          {card('Queue','Play next','Right after the current song','Play next',()=>{set(p=>({queue:[t.id,...p.queue.filter(x=>x!==t.id)]}));onClose()})}
          {card('Queue','Add to queue','At the end of the queue','Add to queue',()=>{set(p=>({queue:[...p.queue,t.id]}));onClose()})}
          {card('Edit','Lyrics',lyricsOf(t)?'Lyrics are set':'No lyrics yet','Edit lyrics',()=>setMode('ly'))}
          {card('Danger','Delete track','Removes the song and its files',del?'Tap again to delete':'Delete',()=>{if(!del){setDel(true);return}dropFile(t.fid);dropFile(t.photoFid);if(P.cur&&P.cur.id===t.id)P.close();set(p=>({tracks:p.tracks.filter(x=>x.id!==t.id),queue:p.queue.filter(q=>q!==t.id)}));onClose()},true)}</>}
        <Pressable onPress={onClose} style={[s.sb,{marginTop:6,marginBottom:6,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi}]}><Text style={s.sbt}>Close</Text></Pressable>
      </ScrollView></View></Animated.View>}


// ---------- iOS "Now Playing" screen (Apple Music style). Used only when the iOS look is on. ----------
const mixc=(a,b,k)=>a.map((v,i)=>Math.max(0,Math.min(255,Math.round(v*(1-k)+b[i]*k))));
const hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
function IosBar({P}){const [p,d]=usePos();const [drag,setDrag]=useState(null);const [w,setW]=useState(300);
  const frac=drag!=null?drag:(d?Math.min(1,p/d):0);const f=e=>Math.max(0,Math.min(1,e.nativeEvent.locationX/Math.max(1,w)));
  return <View style={{marginTop:22}}>
    <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={{height:30,justifyContent:'center'}} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderTerminationRequest={()=>false}
      onResponderGrant={e=>setDrag(f(e))} onResponderMove={e=>setDrag(f(e))} onResponderRelease={e=>{P.seek(f(e));setDrag(null)}}>
      <View pointerEvents="none" style={{height:drag!=null?10:6,borderRadius:5,backgroundColor:'rgba(255,255,255,.28)',overflow:'hidden'}}><View style={{height:'100%',width:(frac*100)+'%',backgroundColor:'rgba(255,255,255,.88)'}}/></View></View>
    <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:2}}><Text style={{color:'rgba(255,255,255,.6)',fontSize:13,fontWeight:'500'}}>{fmt(drag!=null?drag*d:p)}</Text><Text style={{color:'rgba(255,255,255,.6)',fontSize:13,fontWeight:'500'}}>-{fmt(Math.max(0,d-(drag!=null?drag*d:p)))}</Text></View></View>}
function IosNow({P,S,set,t,W,H,ins,pan,rootSt,setSOn,a,dm}){
  const mi=(typeof window!=='undefined'&&window.__kzMini)||{x:20,w:48};const cx=useSharedValue(0),cy=useSharedValue(0);const cwr=useRef(null),rtr=useRef(null);
  const mx=useSharedValue(mi.x),mw=useSharedValue(mi.w);useEffect(()=>{mx.value=mi.x;mw.value=mi.w});
  const fadeSt=useAnimatedStyle(()=>({opacity:Math.max(0,Math.min(1,(a.value-0.5)*2.2))}));
  const csz=useSharedValue(300);const rdy=useSharedValue(0);
  const morph=useAnimatedStyle(()=>{const k=1-a.value;const s=(mw.value/Math.max(1,csz.value))*k+a.value;return {opacity:rdy.value,transformOrigin:'0% 0%',transform:[{translateX:k*(mx.value-cx.value)},{translateY:k*(8-cy.value)},{scale:s}]}});
  const measure=()=>{try{const c=cwr.current,r=c&&c.closest&&c.closest('[data-noswipe]');if(!c||!r)return;const cb=c.getBoundingClientRect?c.getBoundingClientRect():null,rb=r.getBoundingClientRect?r.getBoundingClientRect():null;if(!cb||!rb)return;const cs0=Math.min(W-56,H*0.4,420);const ty=1-a.value;cx.value=cb.left-rb.left+(cb.width-cs0)/2;cy.value=cb.top-rb.top-ty*0+(cb.height-cs0)/2;csz.value=cs0;rdy.value=1}catch(e){}};
  React.useLayoutEffect(()=>{measure()},[]);useEffect(()=>{const id=setTimeout(measure,0);return()=>clearTimeout(id)},[]);
  const [view,setView]=useState(null);useEffect(()=>{setSOn(!view)},[view]);const lyr=lyricsOf(t);
  const c=hex2rgb(songHex(t)||'#808080');const top=hx(mixc(mixc(c,[120,120,122],.5),[0,0,0],.2)),mid=hx(mixc(c,[44,44,46],.72)),bot=hx(mixc(c,[18,18,19],.82));
  const sc=useSharedValue(P.playing?1:0.78);useEffect(()=>{sc.value=withTiming(P.playing?1:0.78,{duration:480,easing:Easing.out(Easing.cubic)})},[P.playing]);
  const cs=Math.min(W-56,H*0.4,420);const cst=useAnimatedStyle(()=>({transform:[{scale:sc.value}]}));
  const shuf=S.order==='Shuffle',rep=S.repeat;
  const ib=(on,icon,fn)=><Pressable onPress={fn} hitSlop={10} style={{width:54,height:54,borderRadius:27,alignItems:'center',justifyContent:'center',backgroundColor:on?'rgba(255,255,255,.55)':'transparent'}}>{icon(on?'#2a2a2c':'rgba(255,255,255,.75)')}</Pressable>;
  const dotsBtn=<Pressable onPress={()=>P.setSheet(t.id)} hitSlop={10} style={{width:34,height:34,borderRadius:17,backgroundColor:'rgba(255,255,255,.2)',alignItems:'center',justifyContent:'center'}}><Feather name="more-horizontal" size={20} color="#fff"/></Pressable>;
  return <Animated.View dataSet={{noswipe:1}} style={[s.root,rootSt,{backgroundColor:bot}]} {...pan.panHandlers}>
    <LinearGradient colors={[top,mid,bot]} locations={[0,0.55,1]} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/>
    <SongBg t={t} w={W} h={H} bare={false}/>
    <Animated.View style={[{alignItems:'center',paddingTop:ins.top+8},fadeSt]}><Pressable onPress={()=>P.setFs(false)} hitSlop={{top:12,bottom:14,left:60,right:60}}><View style={{width:70,height:5,borderRadius:3,backgroundColor:'rgba(255,255,255,.4)'}}/></Pressable>
      <Pressable onPress={P.close} hitSlop={10} style={{position:'absolute',right:18,top:ins.top+2,width:32,height:32,borderRadius:16,backgroundColor:'rgba(255,255,255,.2)',alignItems:'center',justifyContent:'center'}}><Feather name="x" size={17} color="#fff"/></Pressable></Animated.View>
    {view?<View style={{flex:1,paddingTop:14}}>
        <View style={{flexDirection:'row',alignItems:'center',paddingHorizontal:24,marginBottom:6}}>
          <View style={{width:56,height:56,borderRadius:8,overflow:'hidden'}}><CoverArt t={t} size={56} radius={0}/></View>
          <View style={{flex:1,marginLeft:12}}><Text numberOfLines={1} style={{color:'#fff',fontSize:18,fontWeight:'700'}}>{t.title}</Text><Text numberOfLines={1} style={{color:'rgba(255,255,255,.6)',fontSize:16}}>{t.artist||'Unknown singer'}</Text></View>{dotsBtn}</View>
        <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:view==='q'?14:4,paddingBottom:20}}>
          {view==='ly'?(lyr?<LyricsBody text={lyr}/>:<Text style={{color:'rgba(255,255,255,.6)',fontSize:17,textAlign:'center',marginTop:50}}>No lyrics yet. Add them from the … menu.</Text>):<QueueBody P={P} s={S} set={set}/>}</ScrollView></View>
    :<View style={{flex:1,paddingHorizontal:28,paddingTop:46,justifyContent:'space-between'}}>
        <View ref={cwr} onLayout={()=>setTimeout(measure,0)} style={{height:H*0.42,alignItems:'center',justifyContent:'center'}}>
          <Animated.View style={morph}><Animated.View key={'c'+t.id} entering={FadeIn.duration(450)} style={[{width:cs,height:cs,borderRadius:12,overflow:'hidden'},cst]}><CoverArt t={t} size={cs} radius={12}/></Animated.View></Animated.View></View>
        <Animated.View style={fadeSt}>
          <View style={{flexDirection:'row',alignItems:'center'}}>
            <View style={{flex:1}}><Text numberOfLines={1} style={{color:'#fff',fontSize:24,fontWeight:'700'}}>{t.title}</Text><Text numberOfLines={1} style={{color:'rgba(255,255,255,.6)',fontSize:22,fontWeight:'500'}}>{t.artist||'Unknown singer'}</Text></View>{dotsBtn}</View>
          <IosBar P={P}/>
          <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:46,marginTop:18}}>
            <Pressable onPress={()=>{tick();P.prev()}} hitSlop={10}><MC name="skip-previous" size={44} color="#fff"/></Pressable>
            <Pressable onPress={()=>{thud();P.toggle()}} hitSlop={10}><MC name={P.playing?'pause':'play'} size={70} color="#fff"/></Pressable>
            <Pressable onPress={()=>{tick();P.next()}} hitSlop={10}><MC name="skip-next" size={44} color="#fff"/></Pressable></View></Animated.View>
        <View/></View>}
    <Animated.View style={[{flexDirection:'row',justifyContent:'space-around',paddingHorizontal:34,paddingTop:10,paddingBottom:ins.bottom+14},fadeSt]}>
      {ib(view==='ly',col=><MC name="comment-quote" size={26} color={col}/>,()=>setView(v=>v==='ly'?null:'ly'))}
      {ib(shuf,col=><MC name="shuffle-variant" size={26} color={col}/>,()=>set({order:shuf?'Sequence':'Shuffle'}))}
      {ib(rep!=='Off',col=><MC name={rep==='Once'?'repeat-once':rep==='Off'?'repeat-off':'repeat'} size={26} color={col}/>,()=>set({repeat:{Forever:'Once',Once:'Off',Off:'Forever'}[rep]}))}
      {ib(view==='q',col=><Feather name="list" size={26} color={col}/>,()=>setView(v=>v==='q'?null:'q'))}</Animated.View>
  </Animated.View>}

export default function FullPlayer(){
  const P=usePlayer();const {s:S,set}=useStore();const ins=useSafeAreaInsets();const {width:W,height:H}=useWindowDimensions();
  const lyR=useRef(null),qR=useRef(null),[sOn,setSOn]=useState(true);
  const sv=useRef(null);const ys=useRef({ly:0,q:0});
  // slide up from the bottom + fade in on open; slide down + fade out on close (kept mounted until the exit finishes)
  const a=useSharedValue(0);const fast=useRef(false);const [mnt,setMnt]=useState(false);const lastT=useRef(null);if(P.cur)lastT.current=P.cur;
  const dm=useSharedValue(H*0.8);const rootSt=useAnimatedStyle(()=>({opacity:Math.min(1,a.value*3),transform:[{translateY:(1-a.value)*dm.value}]}));
  useEffect(()=>{{const mi=typeof window!=='undefined'&&window.__kzMini;dm.value=mi&&mi.top>H*0.3?mi.top:H-150}if(P.fs&&P.cur){setMnt(true);a.value=withTiming(1,{duration:760,easing:Easing.out(Easing.cubic)})}
    else{lyR.current&&lyR.current.close();qR.current&&qR.current.close();const f=fast.current;fast.current=false;a.value=withTiming(0,{duration:f?300:520,easing:f?Easing.out(Easing.cubic):Easing.in(Easing.cubic)},fin=>{if(fin)runOnJS(setMnt)(false)})}},[P.fs]);
  // swipe down (when scrolled to the top) = back button; the sheet follows the finger
  const scY=useRef(0),sOnR=useRef(true),Pr=useRef(P),Hr=useRef(H);sOnR.current=sOn;Pr.current=P;Hr.current=H;
  const pan=useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture:(e,g)=>sOnR.current&&scY.current<=2&&g.dy>12&&g.dy>Math.abs(g.dx)*1.6,
    onPanResponderMove:(e,g)=>{a.value=Math.max(0,1-Math.max(0,g.dy)/dm.value)},
    onPanResponderRelease:(e,g)=>{if(g.dy>90||(g.vy>0.45&&g.dy>20)){fast.current=true;Pr.current.setFs(false)}else a.value=withTiming(1,{duration:320,easing:Easing.out(Easing.cubic)})},
    onPanResponderTerminate:()=>{a.value=withTiming(1,{duration:260})}})).current;
  const t=P.cur||lastT.current;
  if(!mnt||!t)return null;
  if(T.ios)return <IosNow P={P} S={S} set={set} t={t} W={W} H={H} ins={ins} pan={pan} rootSt={rootSt} setSOn={setSOn} a={a} dm={dm}/>;
  const lyr=lyricsOf(t);const cs=Math.min(W*.88,H*.46,520);
  const go=(k,o)=>{if(o)setTimeout(()=>sv.current&&sv.current.scrollTo({y:Math.max(0,ys.current[k]-ins.top-70),animated:true}),80)};
  const shuf=S.order==='Shuffle',rep=S.repeat;
  const btn=(on)=>({color:on?T.accent:T.tx});
  return <Animated.View dataSet={{noswipe:1}} style={[s.root,rootSt]} {...pan.panHandlers}>
    {S.look.bg==='designed'?<Bg w={W} h={H} v={themeVersion()}/>:null}
    <SongBg t={t} w={W} h={H} bare={false}/>
    <ScrollView ref={sv} scrollEnabled={sOn} onScroll={e=>{scY.current=e.nativeEvent.contentOffset.y}} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" delaysContentTouches={false} showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow:1,justifyContent:'flex-end',paddingTop:ins.top+66,paddingHorizontal:22,paddingBottom:ins.bottom+40,width:'100%',maxWidth:640,alignSelf:'center'}}>
      <View style={{alignItems:T.ios?'stretch':'center'}}>
        <Animated.View key={'c'+t.id} entering={FadeIn.duration(500)} style={[T.ios&&{alignSelf:'center',borderRadius:14,overflow:'hidden'},{width:cs,height:cs,backgroundColor:'#000',borderWidth:T.ios?0:1,borderColor:T.lineHi,shadowColor:'#000',shadowOpacity:.65,shadowRadius:30,shadowOffset:{width:0,height:10}}]}><CoverArt t={t} size={T.ios?cs:cs-2} radius={T.ios?14:0}/></Animated.View>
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
      <Pressable style={s.tb} onPress={()=>P.setFs(false)}><Feather name="chevron-down" size={20} color={T.tx}/></Pressable>
      <Pressable style={[s.tb,{borderColor:T.lineHi,backgroundColor:rgba(T.accent,.16)}]} onPress={P.close}><Feather name="x" size={20} color={T.accent}/></Pressable>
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
