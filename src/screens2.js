import React,{useState,useRef} from 'react';
import {View,Text,Pressable,Share,PanResponder,TextInput,StyleSheet} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {createPortal} from 'react-dom';
import {Hero,Tiles,Group,ShareRows,Bars,SHead,Seg2} from './statsui';
import {swipeDown,scrolledDown} from './swipedown';
import {Feather,MaterialCommunityIcons} from '@expo/vector-icons';
import {Card,Title,Cap,CapKeep,Btn,Chip,Field,Stat,Grid,Row,Sec,Empty} from './ui';
import {Pill} from './Pill';
import {useStore,uid} from './store';
import {Audio} from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import {usePlayer,usePos,keepFile} from './audio';
import {fileUri,dropFile,DIR,storageInfo,fmtBytes,orphanBytes,SQL,loadCfg,saveCfg,testConn,runSync,syncFiles,ready,setupCode,parseSetupCode,filesOf} from './cloud';
import * as FS from 'expo-file-system';
import {Image} from 'react-native';
import {T,glow,hex2,hsl2hex,hex2rgb,rgb2hsl,PH} from './theme';
import {FL,BF,QChips,SaveRow} from './forms';
import {BackupView} from './backup';
import {CoverArt} from './CoverArt';
import {fmt,onAcc} from './FullPlayer';
import {scrollLock} from './scrollLock';

function Notes({kind,nameS,nameP,addL,emptyL,statL,sec}){
  const {s,set}=useStore();const list=s[kind];const [q,setQ]=useState('');const [all,setAll]=useState(false);const [open,setOpen]=useState({});const [fsn,setFsn]=useState(null);
  const flt=list.filter(x=>(x.title+' '+x.text).toLowerCase().includes(q.toLowerCase()));
  const rnd=()=>{if(!list.length)return;const x=list[Math.floor(Math.random()*list.length)];setFsn(x)};
  return <View>
    <Field style={{textAlign:'center',paddingVertical:0,textTransform:'uppercase',fontWeight:'700'}} placeholder={'Search '+nameP+' or lyrics'} value={q} onChangeText={setQ}/>
    <Pill label={'+ '+addL} style={{marginBottom:10}}>{({close})=><NoteForm close={close} onSave={x=>set(p=>({[kind]:[...p[kind],x]}))}/>}</Pill>
    <View style={{flexDirection:'row',gap:8,marginBottom:10}}><Stat style={{flex:1,paddingVertical:16}} n={list.length} l={statL}/><Stat style={{flex:1,paddingVertical:16}} n={Object.values(open).filter(Boolean).length} l="Open"/></View>
    <Btn icon="shuffle" label={'Random '+nameS} onPress={rnd}/>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:20,marginBottom:10}}><Cap style={{color:T.tx}}>Collection</Cap>
      <Btn small label={all?'Collapse all':'Expand all'} onPress={()=>{const n=!all;setAll(n);const o={};list.forEach(x=>o[x.id]=n);setOpen(o)}}/></View>
    {flt.length?flt.map(x=><Pressable key={x.id} onPress={()=>setFsn(x)} onLongPress={()=>set(p=>({[kind]:p[kind].filter(y=>y.id!==x.id)}))}
      style={{minHeight:PH,justifyContent:'center',backgroundColor:T.row,borderTopWidth:1,borderBottomWidth:1,borderColor:T.line,borderRadius:0,marginHorizontal:T.kz?-14:0,paddingHorizontal:T.kz?10:12,paddingVertical:10,marginBottom:8}}>
      <Text style={[{color:T.tx,fontWeight:'800',letterSpacing:1,textTransform:'uppercase',fontSize:12},glow]}>{x.title}</Text></Pressable>)
      :<Empty>{emptyL}</Empty>}{fsn?<FullNote x={fsn} onClose={()=>setFsn(null)}/>:null}</View>}
function FullNote({x,onClose}){
  const [on,setOn]=React.useState(false);const lt=!!T.light;
  React.useEffect(()=>{const r=requestAnimationFrame(()=>requestAnimationFrame(()=>setOn(true)));return()=>cancelAnimationFrame(r)},[]);
  const close=()=>{setOn(false);setTimeout(onClose,420)};const rt=React.useRef(),[dg,setDg]=React.useState(null),[rel,setRel]=React.useState(false);const clr=React.useRef(close);clr.current=close;
  React.useEffect(()=>swipeDown(rt.current,{canStart:t=>!scrolledDown(t,rt.current),move:dy=>setDg(dy),release:d=>{if(d){setRel(true);setDg(window.innerHeight);setTimeout(onClose,300)}else{setDg(0);setTimeout(()=>setDg(null),320)}}}),[]);
  const SL='cubic-bezier(.32,.72,0,1)';
  const ff='Inter,-apple-system,BlinkMacSystemFont,sans-serif';
  return createPortal(<div ref={rt} style={{position:'fixed',inset:0,zIndex:9999,background:lt?'#fff':'#0a0a0a',transform:dg!=null?'translateY('+dg+'px)':on?'translateY(0)':'translateY(100%)',transition:dg!=null&&dg>0&&!rel?'none':'transform '+(dg!=null?'.3s ':'.45s ')+SL,display:'flex',flexDirection:'column',fontFamily:ff,boxSizing:'border-box',paddingTop:'max(env(safe-area-inset-top),44px)'}}>
    <div style={{display:'flex',alignItems:'center',padding:'0 18px 12px',gap:12}}>
      <div onClick={close} style={{width:36,height:36,borderRadius:18,background:lt?'rgba(0,0,0,.07)':'rgba(255,255,255,.12)',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',color:T.hi,fontSize:18,fontWeight:800}}>✕</div>
      <div style={{flex:1,color:T.hi,fontWeight:800,fontSize:18,letterSpacing:1,textTransform:'uppercase',textAlign:'center',paddingRight:48,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{x.title}</div>
    </div>
    <div data-kzlyric="1" style={{flex:1,overflowY:'auto',WebkitOverflowScrolling:'touch',padding:'8px 22px max(env(safe-area-inset-bottom),32px)',color:T.cl2||T.mu,fontSize:17,fontWeight:500,textTransform:'none',letterSpacing:0,lineHeight:1.6,whiteSpace:'pre-wrap',userSelect:'text',WebkitUserSelect:'text'}}>{x.text||'—'}</div>
  </div>,document.body)}
function NoteForm({onSave,close}){const [t,setT]=useState('');const [x,setX]=useState('');
  return <View><FL>Song name</FL><BF placeholder="Song name" value={t} onChangeText={setT}/><FL>Lyrics</FL>
    <Field multiline placeholder="Lyrics" value={x} onChangeText={setX} style={{minHeight:150,textAlignVertical:'top'}}/>
    <SaveRow saveFirst onCancel={close} onSave={()=>{if(!t.trim())return;onSave({id:uid(),title:t.trim(),text:x});setT('');setX('');close()}}/></View>}
export function Disco({sub}){
  if(sub===0)return <Notes kind="songs" nameS="song" nameP="songs" addL="Add song" statL="Songs" emptyL="No songs yet. Tap + Add song."/>;
  if(sub===1)return <Notes kind="ideas" nameS="idea" nameP="song ideas" addL="Add idea" statL="Ideas" emptyL="No song ideas yet. Tap + Add idea."/>;
  return <Voice/>}
function Voice(){
  const {s,set}=useStore();const rec=useRef(null);const [on,setOn]=useState(false);const [sec,setSec]=useState(0);const [pl,setPl]=useState(null);const snd=useRef(null);const [title,setTitle]=useState('');
  React.useEffect(()=>{if(!on)return;const i=setInterval(()=>setSec(x=>x+1),1000);return()=>clearInterval(i)},[on]);
  const start=async()=>{try{const p=await Audio.requestPermissionsAsync();if(!p.granted)return;await Audio.setAudioModeAsync({allowsRecordingIOS:true,playsInSilentModeIOS:true});
    const {recording}=await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);rec.current=recording;setSec(0);setOn(true)}catch(e){}};
  const stop=async close=>{try{const r=rec.current;rec.current=null;setOn(false);await r.stopAndUnloadAsync();await Audio.setAudioModeAsync({allowsRecordingIOS:false});
    const kf=await keepFile(r.getURI(),'voice.m4a');set(p=>({voice:[...p.voice,{id:uid(),title:title.trim()||'Voice note '+(p.voice.length+1),...kf,sec,date:Date.now()}]}));setTitle('');close()}catch(e){}};
  const playV=async x=>{try{if(snd.current){await snd.current.unloadAsync();snd.current=null}if(pl===x.id){setPl(null);return}
    await Audio.setAudioModeAsync({allowsRecordingIOS:false,playsInSilentModeIOS:true});const {sound}=await Audio.Sound.createAsync({uri:fileUri(x)},{shouldPlay:true},st=>{if(st.didJustFinish)setPl(null)});snd.current=sound;setPl(x.id)}catch(e){}};
  return <View><Pill label="+ Add voice note" style={{marginBottom:10}}>{({close})=><View>
      <FL>Title</FL><BF placeholder="Voice note title" value={title} onChangeText={setTitle}/>
      <View style={{flexDirection:'row',justifyContent:'center',gap:10,marginTop:12}}>
        <Btn small label="Choose audio file" onPress={async()=>{try{const r=await DocumentPicker.getDocumentAsync({type:'audio/*',copyToCacheDirectory:true});if(r.canceled)return;const x=r.assets[0];const kf=await keepFile(x.uri,x.name);set(p=>({voice:[...p.voice,{id:uid(),title:title.trim()||x.name.replace(/\.[^.]+$/,''),...kf,sec:0,date:Date.now()}]}));setTitle('');close()}catch(e){}}}/>
        <Btn small label={on?'■ Stop · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'● Record'} onPress={()=>on?stop(close):start()}/></View>
      <SaveRow saveFirst onCancel={()=>{if(on){try{rec.current&&rec.current.stopAndUnloadAsync()}catch(e){}rec.current=null;setOn(false)}close()}} onSave={()=>{if(on)stop(close);else close()}}/></View>}</Pill>
    {s.voice.length?s.voice.map(x=><View key={x.id} style={{flexDirection:'row',alignItems:'center',backgroundColor:T.row,borderWidth:1,borderColor:T.line,borderRadius:14,padding:12,marginBottom:8}}>
      <Pressable onPress={()=>playV(x)} style={{width:34,height:34,borderRadius:17,backgroundColor:'#f5f5f7',alignItems:'center',justifyContent:'center'}}><Feather name={pl===x.id?'pause':'play'} size={14} color="#000"/></Pressable>
      <View style={{flex:1,marginLeft:12}}><Text style={[{color:T.tx,fontWeight:'800',fontSize:12,textTransform:'uppercase'},glow]}>{x.title}</Text><Cap>{Math.floor((x.sec||0)/60)}:{String((x.sec||0)%60).padStart(2,'0')}</Cap></View>
      <Pressable onPress={()=>{dropFile(x.fid);set(p=>({voice:p.voice.filter(y=>y.id!==x.id)}))}}><Feather name="trash-2" size={16} color={T.mu}/></Pressable></View>)
    :<Empty>No voice notes yet. Tap + Add voice note.</Empty>}</View>}
const dur=sec=>{sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),r=sec%60;return h?h+'H '+m+'M':m?m+'M '+r+'S':r+'S'};
const Cover=({c,size=34,t,radius})=><CoverArt t={t||{c}} size={size} radius={radius}/>;
export function MusicView({sub}){
  const {s,set}=useStore();const P=usePlayer();const [q,setQ]=useState('');const [f,setF]=useState('All tracks');const [open,setOpen]=useState(null);
  const play=t=>P.play(t,true);
  const trow=({t,sub,mk})=>{const kp=false;const on=P.cur&&P.cur.id===t.id;return <Pressable key={mk||t.id} onPress={()=>play(t)} style={{height:T.apple?80:T.kz?52:T.ios?58:PH,backgroundColor:kp?(T.light?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)'):T.row,borderBottomWidth:T.apple?StyleSheet.hairlineWidth:0,borderBottomColor:T.line,marginHorizontal:T.apple?-16:kp?0:T.kz?-20:0,borderWidth:T.ios?0:1,borderColor:on?T.accent:T.line,borderRadius:kp?10:T.ios?T.rr:16,paddingHorizontal:T.apple?16:kp?14:T.kz?20:T.ios?10:8,marginBottom:kp?8:T.kz?0:T.ios&&T.lay==='full'?1:8,flexDirection:'row',alignItems:'center'}}>
      <Cover c={t.c} t={t} size={T.apple?60:T.kz?36:T.ios?40:30}/>
      <View style={{flex:1,marginLeft:10}}><Text numberOfLines={1} style={[{color:on?T.accent:T.tx,fontWeight:'800',fontSize:T.apple?18:T.kz?14.5:T.ios?16:12,lineHeight:T.apple?24:T.kz?18:T.ios?20:14},glow]}>{t.title}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:T.apple?15:T.kz?11.5:T.ios?13:9,lineHeight:T.apple?20:T.kz?14:T.ios?17:11}}>{t.artist}{t.dur?' · '+fmt(t.dur):''}</Text></View>
      <Pressable onPress={()=>P.setSheet(t.id)} hitSlop={8} style={{marginRight:T.kz?-5:0,width:28,height:28,borderRadius:14,borderWidth:T.ios?0:1,borderColor:T.line,backgroundColor:T.ios?'transparent':T.pill,alignItems:'center',justifyContent:'center'}}><Feather name="more-horizontal" size={T.ios?18:14} color={T.mu}/></Pressable></Pressable>};
  const body=(()=>{
  if(sub===0){const tr=s.tracks.filter(t=>(t.title+t.artist).toLowerCase().includes(q.toLowerCase()));
    return <View><View style={{flexDirection:'row',gap:8}}><Field style={{flex:1,textAlign:'center',paddingVertical:0,textTransform:'uppercase',fontWeight:'700'}} placeholder="Search title or singer" value={q} onChangeText={setQ}/>
      <Btn small label="Shuffle all" style={{marginBottom:8}} onPress={()=>{if(!s.tracks.length)return;set({order:'Shuffle'});play(s.tracks[Math.floor(Math.random()*s.tracks.length)])}}/></View>
      <Seg2 items={['All tracks','EPs','Albums','Playlists']} v={f} set={setF}/>
      <Pill label="+ Add new track" small style={{marginBottom:10}}>{({close})=><TrackForm close={close} onSave={t=>set(p=>({tracks:[...p.tracks,t]}))}/>}</Pill>
      {tr.filter(t=>f==='All tracks'||f==='Playlists'||(f==='EPs'&&t.kind==='ep')||(f==='Albums'&&t.kind==='album')).map(t=>trow({t}))}</View>}
  if(sub===1){const byId=id=>s.tracks.find(x=>x.id===id);const up=s.queue.map(byId).filter(Boolean);const past=[...P.hist].reverse().map(byId).filter(Boolean);
    const lab=(x,c)=><Text style={{color:c||T.accent,fontSize:12,fontWeight:'800',letterSpacing:2,textTransform:'uppercase',marginTop:16,marginBottom:8}}>{x}</Text>;
    return <View><Btn style={{marginBottom:8}} label={'Order - '+s.order} onPress={()=>set({order:s.order==='Sequence'?'Shuffle':'Sequence'})}/>
    <Btn label={'Repeat - '+s.repeat} onPress={()=>set({repeat:{Forever:'Once',Once:'Off',Off:'Forever'}[s.repeat]})}/>
    {P.cur?<>{lab('Now playing')}{trow({t:P.cur})}</>:null}
    {lab('Next up')}{up.length?up.map((t,i)=>trow({t,mk:t.id+i})):<Text style={{color:T.mu,fontSize:11,textAlign:'center',letterSpacing:1.6,textTransform:'uppercase',marginVertical:6}}>Queue is empty</Text>}
    {past.length?<>{lab('Played earlier')}{past.map(t=>trow({t}))}</>:null}</View>}
  if(sub===3){const by={};s.tracks.forEach(t=>by[t.artist]=(by[t.artist]||0)+1);return <View>{Object.keys(by).map(a=><Card key={a} style={{padding:14}}><Text style={[{color:T.tx,fontWeight:'800',fontSize:13,textTransform:'uppercase'},glow]}>{a}</Text><Cap>{by[a]} songs</Cap></Card>)}</View>}
  if(sub===4)return <View><Btn label="Singer backgrounds" style={{marginBottom:8}}/><Btn label="Set backgrounds"/></View>;
  const tot=s.tracks.reduce((a,t)=>a+t.sec,0),pl=s.tracks.reduce((a,t)=>a+t.plays,0);const top=[...s.tracks].sort((a,b)=>b.plays-a.plays);
  if(T.kz){const dl=x=>dur(x).toLowerCase();const played=s.tracks.filter(t=>t.plays).length;const mxp=Math.max(1,...top.map(t=>t.plays));
    return <View>
      <Hero label="Total listening" value={dl(tot)} pct={s.tracks.length?played/s.tracks.length*100:0} color="#bf5af2" left={played+' of '+s.tracks.length+' tracks played'} right={pl+' plays'}/>
      <Tiles items={[['Plays',pl,'#bf5af2'],['Avg song',pl?dl(tot/pl):'—','#bf5af2'],['Sessions',pl,'#bf5af2']]}/>
      <Group title="Highlights" rows={[['Most played',pl?top[0].title:'—'],['Top artist',pl?top[0].artist:'—']]}/>
      <SHead>Top songs</SHead>
      <View style={{backgroundColor:T.light?'rgba(0,0,0,.05)':'rgba(255,255,255,.07)',borderRadius:14,paddingHorizontal:14}}>{top.length?top.slice(0,20).map((t,i)=><View key={t.id} style={{flexDirection:'row',alignItems:'center',paddingVertical:10,borderTopWidth:i?1:0,borderColor:T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)'}}>
        <Cover c={t.c} size={36} t={t}/><View style={{flex:1,marginLeft:12}}><Text numberOfLines={1} style={{color:T.tx,fontWeight:'600',fontSize:15,textTransform:'none'}}>{t.title}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:12,marginTop:1,textTransform:'none'}}>{t.artist+' · '+dl(t.sec)}</Text></View>
        <Text style={{color:T.tx,fontWeight:'700',fontSize:14,textTransform:'none'}}>{t.plays}</Text></View>):<Text style={{color:T.mu,fontSize:15,paddingVertical:12,textTransform:'none'}}>No tracks yet</Text>}</View>
    </View>}
  return <Card><Sec>Overview</Sec><Row a="Total listening" b={dur(tot)}/><Row a="Plays counted" b={pl}/><Row a="Tracks played" b={s.tracks.filter(t=>t.plays).length+' / '+s.tracks.length}/>
    <Row a="Avg song played" b={pl?dur(tot/pl):'—'}/><Row a="Listening sessions" b={pl}/><Sec>Highlights</Sec><Row a="Most played" b={pl?top[0].title:'—'}/><Row a="Top artist by plays" b={pl?top[0].artist:'—'}/>
    <Sec>Top songs</Sec>{top.map((t,i)=><View key={t.id} style={{flexDirection:'row',alignItems:'center',paddingVertical:6}}><Cover c={t.c} size={28} t={t}/><View style={{flex:1,marginLeft:10}}><Text style={[{color:T.tx,fontWeight:'800',fontSize:11,textTransform:'uppercase'},glow]}>{i+1}. {t.title}</Text><Cap>{t.artist} · {dur(t.sec)} listened</Cap></View><Text style={[{color:T.tx,fontWeight:'800',fontSize:10},glow]}>{t.plays} PLAYS</Text></View>)}</Card>;
  })();
  return body}
function TrackForm({onSave,close}){const cols=[['#d0176b','#3a0d5a'],['#2a8ae0','#0b2f6b'],['#f08a2c','#a2234a'],['#2fbf71','#0b4f3a']];
  const [files,setFiles]=useState([]);const [t,setT]=useState('');const [sg,setSg]=useState(['']);const [kind,setKind]=useState('single');const [cp,setCp]=useState(['']);const [photo,setPhoto]=useState(null);const [ly,setLy]=useState('');
  const pick=async()=>{try{const r=await DocumentPicker.getDocumentAsync({type:'audio/*',multiple:true,copyToCacheDirectory:true});if(r.canceled)return;setFiles(r.assets);if(!t&&r.assets.length===1)setT(r.assets[0].name.replace(/\.[^.]+$/,''))}catch(e){}};
  const pickP=async()=>{try{const r=await DocumentPicker.getDocumentAsync({type:'image/*',copyToCacheDirectory:true});if(!r.canceled)setPhoto(r.assets[0].uri)}catch(e){}};
  const setAt=(arr,set,i,v)=>set(arr.map((x,j)=>j===i?v:x));
  const save=async()=>{const photoK=photo?await keepFile(photo,'cover.jpg'):{};const fl=files.length?files:[null];const artist=sg.filter(Boolean).join(', ')||'Unknown';
    for(let k=0;k<fl.length;k++){const f=fl[k];const kf=f?await keepFile(f.uri,f.name):{};const title=(fl.length>1||!t.trim())&&f?f.name.replace(/\.[^.]+$/,''):t.trim();if(!title)continue;
      onSave({id:uid(),title,artist,kind,producers:cp.filter(Boolean),lyrics:ly.trim()||'',photoFid:photoK.fid||null,photo:photoK.fid?null:photo,c:cols[Math.floor(Math.random()*4)],plays:0,sec:0,...kf})}
    setFiles([]);setT('');setSg(['']);setCp(['']);setPhoto(null);close()};
  return <View>
    <Text style={[{color:T.tx,fontWeight:'800',fontSize:18,textAlign:'center',marginBottom:10},glow]}>ADD MUSIC</Text>
    <Btn icon="music" label={files.length?files.length+' file(s) chosen':'Choose audio files'} onPress={pick}/>
    <View style={{height:8}}/><BF placeholder="Song name" value={t} onChangeText={setT}/>
    {sg.map((v,i)=><View key={i} style={{marginTop:8}}><BF placeholder={'Singer '+(i+1)} value={v} onChangeText={x=>setAt(sg,setSg,i,x)}/></View>)}
    <View style={{alignItems:'center',marginTop:10}}><Btn small label="+ Add another singer" onPress={()=>setSg([...sg,''])}/></View>
    <View style={{alignItems:'center',marginTop:14}}><View style={{width:70,height:70,borderRadius:16,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,alignItems:'center',justifyContent:'center'}}><Text style={{color:T.tx,fontSize:28}}>{photo?'✓':'♪'}</Text></View>
      <View style={{marginTop:10,alignSelf:'stretch'}}><Btn label="Choose a photo" onPress={pickP}/></View></View>
    <QChips items={[['single','Single'],['ep','Part of EP'],['album','Part of Album']]} on={kind} onPress={setKind}/>
    {cp.map((v,i)=><View key={i} style={{marginTop:8}}><BF placeholder={'Composer / Producer '+(i+1)} value={v} onChangeText={x=>setAt(cp,setCp,i,x)}/></View>)}
    <View style={{alignItems:'center',marginTop:10}}><Btn small label="+ Add another composer / producer" onPress={()=>setCp([...cp,''])}/></View>
    <View style={{marginTop:10}}><Field multiline placeholder="Lyrics (optional)" value={ly} onChangeText={setLy} style={{minHeight:90,textAlign:'left',textAlignVertical:'top'}}/></View>
    <View style={{marginTop:14}}><Btn label="Add to library" onPress={save}/></View><View style={{marginTop:8}}><Btn label="Close" onPress={close}/></View></View>}
export function MiniPlayer(){const P=usePlayer();const [p,d]=usePos();if(!P||!P.cur)return null;const mopen=e=>{try{const el=e&&e.currentTarget;const r=el.getBoundingClientRect();const c=el.firstElementChild.getBoundingClientRect();window.__kzMini={top:r.top,x:c.left,w:c.width}}catch(x){}P.setFs(true)};const t=P.cur;const f=d?Math.min(1,p/d):0;
  if(T.ios)return <Pressable onPress={mopen} style={T.kz?{backgroundColor:'transparent',flexDirection:'row',alignItems:'center',height:64,marginHorizontal:0,marginBottom:0,borderRadius:0,borderTopWidth:1,borderTopColor:T.sep,overflow:'hidden',paddingLeft:20}:{backgroundColor:T.apple?'rgba(30,30,32,.96)':'rgba(44,44,46,.97)',flexDirection:'row',alignItems:'center',height:64,marginHorizontal:T.apple?12:10,marginBottom:6,borderRadius:T.apple?32:14,overflow:'hidden',paddingLeft:T.apple?10:8}}>
    <View style={{borderRadius:T.kz?3:8,overflow:'hidden'}}><CoverArt t={t} size={48} radius={0}/></View>
    <View style={{flex:1,marginLeft:12,justifyContent:'center'}}><Text numberOfLines={1} style={{color:T.tx,fontWeight:'600',fontSize:15}}>{t.title}</Text>
      <Text numberOfLines={1} style={{color:T.mu,fontSize:12,marginTop:2}}>{t.artist} · {fmt(p)} / {fmt(d)}</Text></View>
    <Pressable onPress={P.toggle} hitSlop={8} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><MaterialCommunityIcons name={P.playing?'pause':'play'} size={30} color={T.tx}/></Pressable>
    <Pressable onPress={T.apple?P.next:P.close} hitSlop={8} style={{width:T.apple?44:36,height:44,alignItems:'center',justifyContent:'center',marginRight:T.apple?10:4}}>{T.apple?<MaterialCommunityIcons name="skip-next" size={30} color={T.tx}/>:<Feather name="x" size={18} color={T.mu}/>}</Pressable>
    <View style={{position:'absolute',left:T.kz?0:T.apple?30:10,right:T.kz?0:T.apple?30:10,bottom:T.apple?3:0,height:2,backgroundColor:'rgba(255,255,255,.12)'}}><View style={{height:2,width:(f*100)+'%',backgroundColor:T.accent}}/></View></Pressable>;
  return <Pressable onPress={()=>P.setFs(true)} style={{backgroundColor:'rgba(8,8,12,.97)',borderTopWidth:1,borderColor:T.lineHi,flexDirection:'row',alignItems:'center',height:72,overflow:'hidden'}}>
    <CoverArt t={t} size={72} radius={0}/>
    <View style={{flex:1,marginLeft:12,justifyContent:'center'}}><Text numberOfLines={1} style={[{color:T.accent,fontWeight:'800',fontSize:15,textTransform:'uppercase'},glow]}>{t.title}</Text>
      <Text numberOfLines={1} style={{color:T.mu,fontSize:11,textTransform:'uppercase',marginTop:1}}>{t.artist}</Text>
      <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:5,paddingRight:8}}><Text style={{color:T.tx,fontSize:12,fontWeight:'700'}}>{fmt(p)}</Text><Text style={{color:T.accent,fontSize:11,fontWeight:'800',letterSpacing:1}}>-{fmt(Math.max(0,d-p))} LEFT</Text></View></View>
    <Pressable onPress={P.toggle} style={{width:52,height:52,borderRadius:26,backgroundColor:T.accent,alignItems:'center',justifyContent:'center',marginRight:6}}><MaterialCommunityIcons name={P.playing?'pause':'play'} size={28} color={onAcc()}/></Pressable>
    <View style={{alignItems:'center',justifyContent:'space-between',height:52,marginRight:10}}><Pressable onPress={P.close} hitSlop={8}><Feather name="x" size={16} color={T.mu}/></Pressable><Text style={{color:T.mu,fontSize:11}}>{fmt(d)}</Text></View>
    <View style={{position:'absolute',left:0,bottom:0,height:3,width:(f*100)+'%',backgroundColor:T.accent}}/></Pressable>}

export function SettingsView({sub}){
  const {s,set}=useStore();const L=s.look;const [tab,setTab]=useState('Mode');const [hex,setHex]=useState(L.accent);const [mode,setMode]=useState('custom');const [pin,setPin]=useState('');
  const setL=o=>set(p=>({look:{...p.look,...o}}));const pick=c=>{setL({accent:c,fade:false});setHex(c)};
  const dayN=['MON','TUE','WED','THU','FRI','SAT','SUN'];const fm=n=>new Date(n).toLocaleString();
  if(sub===1){const u=s.usage;const days=Object.keys(u.days);const hrs=[...Array(24)].map((_,h)=>u.hours?.[h]||0);const hmx=Math.max(1,...hrs);const peak=hrs.indexOf(Math.max(...hrs));
    const wd=[0,0,0,0,0,0,0];days.forEach(d=>{const x=(new Date(d+'T00:00:00').getDay()+6)%7;wd[x]+=u.days[d]});const wmx=Math.max(1,...wd);
    const secs=Object.entries(u.sections||{}).sort((a,b)=>b[1]-a[1]);const totS=secs.reduce((a,x)=>a+x[1],0)||1;const best=Math.max(0,...Object.values(u.days));
    const fmt=x=>dur(x);
    if(T.kz){const fl=x=>fmt(x).toLowerCase();const dN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
      return <View>
        <Hero label="Total time in app" value={fl(u.secs)} color="#0a84ff" left={'Since '+new Date(u.since).toDateString()}/>
        <Tiles items={[['Sessions',u.sessions,'#0a84ff'],['Opens',u.opens,'#0a84ff'],['Active days',days.length,'#0a84ff'],['Taps',u.taps,'#0a84ff']]}/>
        <Group title="Details" rows={[['Avg session',fl(u.sessions?u.secs/u.sessions:0)],['Avg / active day',fl(days.length?u.secs/days.length:0)],['Peak hour',hrs.some(x=>x)?((peak%12)||12)+(peak<12?' AM':' PM'):'—'],['Best day',fl(best)],['Section visits',Object.values(u.visits||{}).reduce((a,x)=>a+x,0)]]}/>
        <Bars title="Activity by hour" color="#0a84ff" data={hrs.map((v,i)=>({l:i,v}))} labels={['12A','','','','','','6A','','','','','','12P','','','','','','6P','','','','','']}/>
        <Bars title="Busiest weekday" color="#0a84ff" data={wd.map((v,i)=>({l:dN[i],v}))}/>
        <ShareRows title="Where your time goes" color="#0a84ff" rows={secs.map(([k,v])=>[k,fl(v)+' · '+Math.round(v/totS*100)+'%',v/totS])}/>
        <Group title="Highlights" rows={[['Most used',secs[0]?secs[0][0]:'—'],['Most visited',Object.entries(u.visits||{}).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—']]}/>
      </View>}
    return <Card><Sec>Overview</Sec><Title style={{fontSize:26}}>{fmt(u.secs)}</Title><Cap style={{textAlign:'center'}}>Tracking on this device since {new Date(u.since).toDateString()}</Cap>
      <Grid cols={2}><Stat n={u.sessions} l="Sessions"/><Stat n={u.opens} l="App opens"/><Stat n={days.length} l="Active days"/><Stat n={u.taps} l="Taps"/></Grid>
      <Sec>Details</Sec><Row a="Avg session" b={fmt(u.sessions?u.secs/u.sessions:0)}/><Row a="Avg / active day" b={fmt(days.length?u.secs/days.length:0)}/><Row a="Peak hour" b={hrs.some(x=>x)?((peak%12)||12)+(peak<12?' AM':' PM'):'—'}/><Row a="Best day" b={fmt(best)}/><Row a="Section visits" b={Object.values(u.visits||{}).reduce((a,x)=>a+x,0)}/>
      <Sec>Activity by hour</Sec><View style={{flexDirection:'row',alignItems:'flex-end',height:60,gap:2}}>{hrs.map((x,i)=><View key={i} style={{flex:1,height:2+x/hmx*56,backgroundColor:T.tx,borderRadius:2}}/>)}</View>
      <View style={{flexDirection:'row',justifyContent:'space-between'}}>{['12A','6A','12P','6P'].map(x=><Cap key={x}>{x}</Cap>)}</View>
      <Sec>Busiest weekday</Sec><View style={{flexDirection:'row',alignItems:'flex-end',height:60,gap:6}}>{wd.map((x,i)=><View key={i} style={{flex:1,alignItems:'center'}}><View style={{width:'100%',height:2+x/wmx*50,backgroundColor:T.tx,borderRadius:2}}/><Cap style={{marginTop:4}}>{dayN[i]}</Cap></View>)}</View>
      <Sec>Where your time goes</Sec>{secs.length?secs.map(([k,v])=><Row key={k} a={k.toUpperCase()} b={fmt(v)+' · '+Math.round(v/totS*100)+'%'}/>):<Row a="—" b=""/>}
      <Sec>Highlights</Sec><Row a="Most used" b={secs[0]?secs[0][0]:'—'}/><Row a="Most visited" b={Object.entries(u.visits||{}).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—'}/></Card>}
  if(sub===2)return <BackupView/>;
  const [r,g,b]=hex2rgb(L.accent);const [h,sa,li]=rgb2hsl(r,g,b);const fromRgb=(R,G,B)=>pick('#'+hex2(R)+hex2(G)+hex2(B));
  const presets=['#dadada','#ff453a','#ff9f0a','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff375f'];
  return <Card style={{padding:0,overflow:'hidden'}}>
    <View style={{flexDirection:'row',borderBottomWidth:1,borderColor:T.line}}>{['Mode','Color','Glow','Look'].map(x=><Pressable key={x} onPress={()=>setTab(x)} style={{flex:1,paddingVertical:14,alignItems:'center',backgroundColor:tab===x?T.chip:'transparent'}}><Text style={{color:tab===x?T.tx:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,textTransform:'uppercase'}}>{x}</Text></Pressable>)}</View>
    <View style={{padding:12}}>
    {tab==='Mode'?<View style={{flexDirection:'row',gap:8}}>{[['Gradient','glow'],['Plain','plain']].map(([n,v])=><Chip key={v} label={n} on={(L.mode==='glow'||!L.mode?'glow':'plain')===v} onPress={()=>{const pl=L.mode==='plain';if(v==='glow'&&pl)setL({mode:'glow',pbg:L.accent,accent:L.gacc||'#2a7fff',fade:false});else if(v==='plain'&&!pl)setL({mode:'plain',gacc:L.accent,accent:L.pbg||'#000000',pacc:L.pacc||'auto',fade:false,hi:'auto'})}}/>)}</View>:null}
    {tab==='Color'?<View>{L.mode==='plain'?<View style={{marginBottom:18}}>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginBottom:8}}>Accent (logo, text & icons)</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:11}}>{['auto','#ffffff','#000000','#ff453a','#ff9f0a','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff375f'].map(c=>{const cur=(L.pacc||'auto')===c;return <Pressable key={c} onPress={()=>setL({pacc:c})} style={{width:34,height:34,borderRadius:17,backgroundColor:c==='auto'?T.hi:c,alignItems:'center',justifyContent:'center',borderWidth:cur?3:1,borderColor:cur?'#7d7f85':'rgba(128,128,128,.4)'}}>{c==='auto'?<Text style={{color:T.onhi,fontSize:8,fontWeight:'800'}}>AUTO</Text>:null}</Pressable>})}</View>
      <Cap style={{marginTop:8}}>Auto picks white on dark backgrounds and black on light ones. Pick any color to change it. The picker below sets the background.</Cap>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Auto fade · accent</Text><View style={{flexDirection:'row',gap:8}}>{[['Off',false],['On',true]].map(([n,v])=><Chip key={n} label={n} on={!!L.pfade===v} onPress={()=>setL({pfade:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Auto fade · background</Text><View style={{flexDirection:'row',gap:8}}>{[['Off',false],['On',true]].map(([n,v])=><Chip key={n} label={n} on={!!L.bfade===v} onPress={()=>setL({bfade:v})}/>)}</View></View>:null}
      <ColorPanel L={L} setL={setL} pick={pick} hex={hex} setHex={setHex}/></View>:null}
    {tab==='Background'?<View style={{flexDirection:'row',gap:8}}>{[['Designed','designed'],['Plain','plain']].map(([n,v])=><Chip key={v} label={n} on={L.bg===v} onPress={()=>setL({bg:v})}/>)}</View>:null}
    {tab==='Style'?<View><View style={{flexDirection:'row',gap:8}}>{[['Classic','classic'],['iOS','ios'],['Testing','kz']].map(([n,v])=><Chip key={v} label={n} on={(L.ui||'classic')===v} onPress={()=>setL({ui:v})}/>)}</View>
      {L.ui==='ios'?<View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:12}}>{[['Boxed','box'],['No outer cards','inset'],['Edge to edge','full'],['Apple Music','apple']].map(([n,v])=><Chip key={v} label={n} on={(L.lay||'box')===v} onPress={()=>setL({lay:v})}/>)}</View>:null}</View>:null}
    {tab==='Glow'?<View><View style={{flexDirection:'row',gap:8}}>{[['Off',false],['On',true]].map(([n,v])=><Chip key={n} label={n} on={L.glow===v} onPress={()=>setL({glow:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Text & icon glow</Text><View style={{flexDirection:'row',gap:8}}>{[['Off',false],['On',true]].map(([n,v])=><Chip key={n} label={n} on={!!L.tglow===v} onPress={()=>setL({tglow:v})}/>)}</View></View>:null}
    {tab==='Look'?<View><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{[['Off',false],['On',true]].map(([n,v])=><Chip key={n} label={'Auto fade '+n} on={!!L.fade===v} onPress={()=>setL({fade:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Font</Text><View style={{flexDirection:'row',gap:8}}>{[['Inter (default)','inter'],['iOS system','sys']].map(([n,v])=><Chip key={v} label={n} on={(L.font||'inter')===v} onPress={()=>setL({font:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Overview box (daily tasks)</Text><View style={{flexDirection:'row',gap:8}}>{[['On',true],['Off',false]].map(([n,v])=><Chip key={n} label={n} on={(L.ov!==false)===v} onPress={()=>setL({ov:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Calendar box</Text><View style={{flexDirection:'row',gap:8}}>{[['On',true],['Off',false]].map(([n,v])=><Chip key={n} label={n} on={(L.cb!==false)===v} onPress={()=>setL({cb:v})}/>)}</View><Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Task & song bars</Text><View style={{flexDirection:'row',gap:8}}>{[['Pill','pill'],['Plain','plain']].map(([n,v])=><Chip key={v} label={n} on={(L.pl||'pill')===v} onPress={()=>setL({pl:v})}/>)}</View><Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Text case</Text><View style={{flexDirection:'row',gap:8}}>{[['All capital','all'],['Normal','normal']].map(([n,v])=><Chip key={v} label={n} on={(L.caps||'normal')===v} onPress={()=>setL({caps:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Animations</Text><View style={{flexDirection:'row',gap:8}}>{[['Smooth & slow','smooth'],['Quick (before)','quick']].map(([n,v])=><Chip key={v} label={n} on={(L.calanim||'smooth')===v} onPress={()=>setL({calanim:v})}/>)}</View>
      <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginTop:16,marginBottom:8}}>Task status style</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{[['Big number','T'],['Badge',''],['Line','A'],['Tint','B'],['Dot','C'],['Time','D'],['Glow','E'],['Divider','F'],['Line+Tint','G'],['Title','H'],['Bar','I'],['Rail','J'],['Border','K'],['Right','L'],['Text','M'],['Dot+Text','N'],['Icon','O'],['Time left','P'],['Inline','Q'],['Mini tag','R']].map(([n,v])=><Chip key={v||'x'} label={n} on={(L.tc===undefined?'T':L.tc)===v} onPress={()=>setL({tc:v})}/>)}</View></View>:null}
    </View></Card>}

const PRESETS=['#dadada','#e5384b','#ff6b35','#f5a623','#f7d33a','#7ed321','#2ecc71','#1abc9c','#17c3e8','#3b82f6','#6366f1','#8b5cf6','#c026d3','#ec4899','#f43f5e','#94a3b8','#ffffff'];
const WheelDot=()=><View style={{width:16,height:16,borderRadius:8,overflow:'hidden',flexDirection:'row',flexWrap:'wrap',marginRight:8}}>{['#ff3b30','#34c759','#0a84ff','#ffd60a'].map(c=><View key={c} style={{width:8,height:8,backgroundColor:c}}/>)}</View>;
function useDrag(onMove){const sz=useRef({w:1,h:1});const f=useRef(onMove);f.current=onMove;
  const pr=useRef(PanResponder.create({onStartShouldSetPanResponder:()=>true,onMoveShouldSetPanResponder:()=>true,onPanResponderTerminationRequest:()=>false,onPanResponderRelease:()=>scrollLock.fn&&scrollLock.fn(true),onPanResponderTerminate:()=>scrollLock.fn&&scrollLock.fn(true),
    onPanResponderGrant:e=>{scrollLock.fn&&scrollLock.fn(false);f.current(e.nativeEvent.locationX/sz.current.w,e.nativeEvent.locationY/sz.current.h)},onPanResponderMove:e=>f.current(e.nativeEvent.locationX/sz.current.w,e.nativeEvent.locationY/sz.current.h)})).current;
  return {onLayout:e=>{sz.current={w:e.nativeEvent.layout.width||1,h:e.nativeEvent.layout.height||1}},...pr.panHandlers}}
const cl01=x=>Math.max(0,Math.min(1,x));
function SVBox({h,sv,onChange}){const d=useDrag((x,y)=>onChange(cl01(x),cl01(y)));
  return <View {...d} dataSet={{noswipe:1}} style={{height:150,borderRadius:14,overflow:'hidden',marginTop:12,backgroundColor:hsl2hex(h,100,50)}}>
    <LinearGradient pointerEvents="none" start={{x:0,y:0}} end={{x:1,y:0}} colors={['#fff','rgba(255,255,255,0)']} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/>
    <LinearGradient pointerEvents="none" start={{x:0,y:0}} end={{x:0,y:1}} colors={['rgba(0,0,0,0)','#000']} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}/>
    <View pointerEvents="none" style={{position:'absolute',left:(sv[0]*100)+'%',top:(100-sv[1]*100)+'%',width:18,height:18,marginLeft:-9,marginTop:-9,borderRadius:9,borderWidth:2,borderColor:'#fff',backgroundColor:'rgba(0,0,0,.15)'}}/></View>}
function Slider({v,max,colors,onChange}){const d=useDrag(x=>onChange(cl01(x)*max));
  return <View {...d} dataSet={{noswipe:1}} style={{flex:1,height:28,justifyContent:'center'}}><LinearGradient pointerEvents="none" start={{x:0,y:0}} end={{x:1,y:0}} colors={colors} style={{height:10,borderRadius:5}}/>
    <View pointerEvents="none" style={{position:'absolute',left:(v/max*100)+'%',marginLeft:-10,top:4,width:20,height:20,borderRadius:10,backgroundColor:'#fff',borderWidth:1,borderColor:'rgba(0,0,0,.3)'}}/></View>}
function Num({v,onChange,max}){return <TextInput value={String(Math.round(v))} keyboardType="numeric" onChangeText={x=>{const n=parseInt(x);onChange(isNaN(n)?0:Math.max(0,Math.min(max,n)))}} style={{width:62,height:36,backgroundColor:T.input,borderWidth:1,borderColor:T.line,borderRadius:10,color:T.tx,textAlign:'center',fontWeight:'800',fontSize:15,marginLeft:10}}/>}
const Row3=({n,v,cols,ch})=><View style={{flexDirection:'row',alignItems:'center',marginTop:8}}><Text style={{color:T.mu,fontWeight:'800',fontSize:10,width:14}}>{n}</Text><Slider v={v} max={255} colors={cols} onChange={ch}/><Num v={v} max={255} onChange={ch}/></View>;
function ColorPanel({L,setL,pick}){
  const [mode,setMode]=useState('custom');const [hx,setHx]=useState(L.accent);
  const [r,g,b]=hex2rgb(L.accent);const [h0,s0,l0]=rgb2hsl(r,g,b);const hue=useRef(h0);if(s0>3&&l0>3&&l0<97)hue.current=h0;const h=hue.current;
  // saturation/value from rgb
  const mx=Math.max(r,g,b)/255,mn=Math.min(r,g,b)/255;const sv=[mx?(mx-mn)/mx:0,mx];
  const A=L.fade?T.accent:L.accent;const P=c=>{pick(c);setHx(c)};const fromHSV=(hh,s,v)=>{const f=n=>{const k=(n+hh/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};P('#'+hex2(f(5)*255)+hex2(f(3)*255)+hex2(f(1)*255))};
  const setRGB=(R,G,B)=>P('#'+hex2(R)+hex2(G)+hex2(B));
  React.useEffect(()=>setHx(L.accent),[L.accent]);
  const chp=(id,label)=><Pressable key={id} onPress={()=>{if(id==='fade')setL({fade:!L.fade});else{setMode(id);if(L.fade)setL({fade:false})}}} style={[{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:18,paddingVertical:10,paddingHorizontal:6},(id==='fade'?!!L.fade:(!L.fade&&mode===id))&&{borderColor:'#fff',borderWidth:2}]}><WheelDot/><Text style={[{color:T.tx,fontWeight:'800',fontSize:10.5,letterSpacing:1,textTransform:'uppercase',textAlign:'center'},glow]}>{label}</Text></Pressable>;
  const [hh2,setHh2]=useState(L.hi&&L.hi!=='auto'?L.hi.toUpperCase():'');React.useEffect(()=>{if(L.hi&&L.hi!=='auto')setHh2(L.hi.toUpperCase());else setHh2('')},[L.hi]);const HI=['auto','#ffffff','#ff453a','#ff9f0a','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff375f'];
  return <View>
    <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginBottom:8}}>Highlight color (auto follows background / song)</Text>
    <View style={{flexDirection:'row',justifyContent:'space-between',marginBottom:16}}>{HI.map(c=>{const cur=(L.hi||'auto')===c;return <Pressable key={c} onPress={()=>setL({hi:c})} style={{width:32,height:32,borderRadius:16,backgroundColor:c==='auto'?T.hi:c,alignItems:'center',justifyContent:'center',borderWidth:cur?3:1,borderColor:cur?'#7d7f85':'rgba(255,255,255,.2)'}}>{c==='auto'?<Text style={{color:'#0a0a0a',fontSize:8,fontWeight:'800'}}>AUTO</Text>:null}</Pressable>})}</View>
    <View style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:16}}><View style={{width:36,height:36,borderRadius:18,backgroundColor:T.hi,borderWidth:1,borderColor:'rgba(128,128,128,.5)'}}/><TextInput value={hh2} placeholder="Code  #FF5733" placeholderTextColor={T.mu} autoCapitalize="characters" autoCorrect={false} spellCheck={false} maxLength={7} onBlur={()=>{const c=String(hh2).replace('#','');if(c.length===3)setL({hi:('#'+c.split('').map(x=>x+x).join('')).toLowerCase()})}} onChangeText={v=>{let c=String(v).replace(/[^0-9a-f]/gi,'').slice(0,6).toUpperCase();const o=c.length?'#'+c:'';setHh2(o);if(c.length===6)setL({hi:o.toLowerCase()});}} style={[fld(),{flex:1,letterSpacing:1}]}/></View>
    <Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.2,marginBottom:8}}>Background color</Text>
    <View style={{flexDirection:'row',gap:8,marginBottom:12}}>{chp('custom','Custom\ncolor')}{chp('saved','Saved\ncolors')}{L.mode==='plain'?null:chp('fade','Auto\nfade')}</View>
    <View style={{flexDirection:'row',alignItems:'center',backgroundColor:T.input,borderRadius:14,padding:12,borderWidth:1,borderColor:T.line}}>
      <View style={{width:34,height:34,borderRadius:17,backgroundColor:A}}/><View style={{flex:1,marginLeft:12,alignItems:'center'}}><Text style={[{color:T.tx,fontWeight:'800',fontSize:15},glow]}>{A.toUpperCase()}</Text><Cap>{L.fade?'Auto fade · whole app':'Live preview'}</Cap></View>
      <View style={{backgroundColor:A,borderRadius:18,paddingVertical:11,paddingHorizontal:16,borderWidth:1,borderColor:'rgba(128,128,128,.5)'}}><Text style={{color:onAcc(A),fontWeight:'800',fontSize:11,letterSpacing:1}}>{L.mode==='plain'?'BG':'ACCENT'}</Text></View></View>
    {L.fade?<Cap style={{marginTop:12,textAlign:'center'}}>Colors fade automatically across the whole app. Pick Custom or Saved to choose a fixed color.</Cap>:mode==='saved'?<View><Sec>Saved colors</Sec>
      {L.saved.length?<View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{L.saved.map(c=><Pressable key={c} onPress={()=>P(c)} onLongPress={()=>setL({saved:L.saved.filter(x=>x!==c)})} style={{width:34,height:34,borderRadius:17,backgroundColor:c}}/>)}</View>:<Cap style={{marginVertical:8}}>Tap + Save current to keep colors here.</Cap>}
      <View style={{flexDirection:'row',gap:8,marginTop:12}}><Btn small style={{flex:1}} label="+ Save current" onPress={()=>setL({saved:[...new Set([...L.saved,L.accent])]})}/><Btn small style={{flex:1}} label="Reset to default" onPress={()=>P('#dadada')}/></View></View>:<View><Sec>Background color code</Sec><View style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:12}}><View style={{width:36,height:36,borderRadius:18,backgroundColor:A,borderWidth:1,borderColor:'rgba(128,128,128,.5)'}}/><TextInput value={hx} placeholder="#FF5733" placeholderTextColor={T.mu} autoCapitalize="characters" autoCorrect={false} spellCheck={false} maxLength={7} onBlur={()=>{const c=String(hx).replace('#','');if(c.length===3)pick('#'+c.split('').map(x=>x+x).join(''))}} onChangeText={v=>{let c=String(v).replace(/[^0-9a-f]/gi,'').slice(0,6).toUpperCase();const o=c.length?'#'+c:'';setHx(o);if(c.length===6)pick(o);}} style={[fld(),{flex:1,letterSpacing:1}]}/></View>
      <SVBox h={h} sv={sv} onChange={(x,y)=>fromHSV(h,x,1-y)}/>
      <View style={{marginTop:10}}><Slider v={h} max={360} colors={['#f00','#ff0','#0f0','#0ff','#00f','#f0f','#f00']} onChange={x=>{hue.current=x;fromHSV(x,sv[0]||.8,sv[1]||.8)}}/></View>
      <Row3 n="R" v={r} cols={[toC(0,g,b),toC(255,g,b)]} ch={x=>setRGB(x,g,b)}/><Row3 n="G" v={g} cols={[toC(r,0,b),toC(r,255,b)]} ch={x=>setRGB(r,x,b)}/><Row3 n="B" v={b} cols={[toC(r,g,0),toC(r,g,255)]} ch={x=>setRGB(r,g,x)}/>
      <View style={{flexDirection:'row',gap:8,marginTop:12}}>
        {[['H',h0,360,x=>P(hsl2hex(x,s0,l0))],['S %',s0,100,x=>P(hsl2hex(h0,x,l0))],['L %',l0,100,x=>P(hsl2hex(h0,s0,x))]].map(([n,v,m,f])=><View key={n} style={{flex:1}}><CapKeep>{n}</CapKeep><TextInput value={String(Math.round(v))} keyboardType="numeric" onChangeText={x=>{const q=parseInt(x);f(isNaN(q)?0:Math.max(0,Math.min(m,q)))}} style={fld()}/></View>)}</View>
      <View style={{flexDirection:'row',gap:8,marginTop:12}}><Btn small icon="shuffle" label="Random" onPress={()=>P(hsl2hex(Math.random()*360,65+Math.random()*30,45+Math.random()*15))}/><Btn small icon="bookmark" label="Save" onPress={()=>setL({saved:[...new Set([...L.saved,L.accent])]})}/></View>
      <Sec>Presets</Sec><View style={{flexDirection:'row',flexWrap:'wrap',gap:11}}>{PRESETS.map(c=><Pressable key={c} onPress={()=>P(c)} style={{width:32,height:32,borderRadius:16,backgroundColor:c,borderWidth:L.accent.toLowerCase()===c?2:0,borderColor:'#fff'}}/>)}</View></View>}</View>}
const toC=(r,g,b)=>'#'+hex2(r)+hex2(g)+hex2(b);
const fld=()=>({height:38,backgroundColor:T.input,borderWidth:1,borderColor:T.line,borderRadius:10,color:T.tx,textAlign:'center',fontWeight:'800',fontSize:14,marginTop:4});
