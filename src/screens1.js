import TimeWheel,{DateWheel as DateWheelCols,Ruler} from './TimeWheel';
import React,{useState,useRef,useEffect} from 'react';
import {View,Text,Pressable,StyleSheet,TextInput,ScrollView} from 'react-native';
import {Card,Title,Cap,Btn,Chip,Field,Stat,Grid,Row,Sec,Empty,KzLine,Ring,fmtDur} from './ui';
import {Feather,Ionicons} from '@expo/vector-icons';
import {Pill} from './Pill';
import * as DocumentPicker from 'expo-document-picker';
import {Image} from 'react-native';
import {useStore,uid} from './store';
import {T,glow,pbg,pbd} from './theme';
import {createPortal} from 'react-dom';
import {kzPopFixSoon} from './popbg';
import {swipeDown,scrolledDown} from './swipedown';
import {kzConfirm} from './confirm';
import {Hero,Tiles,Group,ShareRows,SHead} from './statsui';
import {DailyStats,FitnessStats,MoneyStats} from './stats2';
import {FL,BF,QChips,SaveRow,DateField,TimeField,DatePill,parseTime,fmtTime,ds,addDays,pad,longDate} from './forms';

const kzLt=(c,a)=>{if(!/^#[0-9a-f]{6}$/i.test(c))return c;const n=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return 'rgb('+n.map(v=>Math.round(v+(255-v)*a)).join(',')+')'};
const cl=m=>fmtTime(m).replace(/^0/,'');
const clS=ms=>{const d=new Date(ms),h=d.getHours();return ((h%12)||12)+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0')+' '+(h<12?'AM':'PM')};
const DEMO_SET=[['Morning workout',420,480],['Breakfast & plan the day',495,525],['Deep work',540,660],['Lunch break',780,840],['Evening walk',1080,1110],['Team catch-up call',660,690],['Reply to emails',690,720],['Study session',900,1000],['Gym stretching',1140,1170],['Dinner',1215,1260],['Read a book',1290,1335],['Plan tomorrow',1350,1380]];
const demosFor=d=>[].map(([title,start,end],i)=>({id:'demo-'+d+'-'+i,title,start,end,status:'pending',demo:true,date:d}));
const DEMO={id:'demo',title:'Demo task',start:540,end:600,note:'This is a demo – Add a task to hide it',status:'pending',demo:true};
const dur=t=>t.end==null?0:Math.max(0,t.end-t.start);
const num=t=>parseFloat(t)||0;
const lbl=()=>({color:T.tx,fontWeight:'800',fontSize:12,letterSpacing:1,textTransform:'uppercase'});

export function TaskCard({t,onStatus,onDel}){
  const col=t.status==='done'?'#22c55e':t.status==='running'?'#cfe8ff':'#e5383b';
  return <View style={T.ios?{paddingVertical:T.kz?15.12:14,paddingHorizontal:0,borderBottomWidth:T.kz?1:StyleSheet.hairlineWidth,borderBottomColor:T.kz?T.sep:T.line}:{backgroundColor:T.row,borderWidth:1,borderColor:T.line,borderRadius:14,padding:12,marginBottom:8}}>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
      <View style={{flex:1}}><Text style={T.ios?{color:T.tx,fontSize:16,fontWeight:'600',textAlign:'left'}:[lbl(),glow]}>{t.title}</Text>
      <Text style={{color:T.ios?T.mu:T.tx,fontSize:T.ios?13:10,fontWeight:T.ios?'500':'700',marginTop:5}}>{cl(t.start)}{t.end!=null?' – '+cl(t.end)+'  |  '+fmtDur(dur(t)):''}</Text>
      {t.note&&!T.kz?<Text style={{color:T.mu,fontSize:10,marginTop:4}}>{t.note}</Text>:null}</View>
      <Pressable onPress={onStatus} onLongPress={onDel} style={{backgroundColor:col,borderRadius:12,paddingVertical:4,paddingHorizontal:10}}>
        <Text style={{color:'#fff',fontWeight:'800',fontSize:9,letterSpacing:1,textTransform:'uppercase'}}>{t.status}</Text></Pressable></View></View>}

const START_CH=[['Now','Now'],['6:00 AM','6 AM'],['8:00 AM','8 AM'],['10:00 AM','10 AM'],['12:00 PM','12 PM'],['2:00 PM','2 PM'],['4:00 PM','4 PM'],['6:00 PM','6 PM'],['8:00 PM','8 PM']];
const END_CH=[['+15','+15M'],['+30','+30M'],['+45','+45M'],['+60','+1H'],['+90','+1H 30M'],['+120','+2H'],['+180','+3H'],['none','No end']];
const pickTaskImg=()=>new Promise(async res=>{try{const r=await DocumentPicker.getDocumentAsync({type:'image/*',copyToCacheDirectory:true});if(r.canceled){res(null);return}const im=new window.Image();im.onload=()=>{const S=120,c=document.createElement('canvas');c.width=S;c.height=S;const x=c.getContext('2d');const m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);res(c.toDataURL('image/jpeg',.82))};im.onerror=()=>res(null);im.src=r.assets[0].uri}catch(e){res(null)}});
function TaskForm({date:d0,onSave,close,withDate=true,init,saveLabel}){
  const [title,setTitle]=useState(init?init.title:'');const [date,setDate]=useState(init?init.date||d0:d0);const [st,setSt]=useState(init?fmtTime(init.start):'09:00 AM');const [en,setEn]=useState(init&&init.end!=null?fmtTime(init.end):'10:00 AM');const [note,setNote]=useState(init?init.note||'':'');
  const [img,setImg]=useState(init&&init.img||null);const [openT,setOpenT]=useState(null);const [dd,setDd]=useState(1);const reset=()=>{setImg(null);setTitle('');setNote('');setEn('10:00 AM');setSt('09:00 AM')};
  const sm=parseTime(st)??540;
  const pickEnd=k=>{if(k==='none')setEn('');else setEn(fmtTime(sm+(+k.slice(1))))};
  const now=()=>{const d=new Date();return fmtTime(d.getHours()*60+d.getMinutes())};
  const em=parseTime(en);
  if(T.kz){const grp={...pbd(),borderRadius:14,marginTop:16,overflow:'hidden'};
    const rowS=(i)=>({minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,borderTopWidth:0});
    const lb={color:T.tx,fontSize:15,fontWeight:'600'};
    const inp={color:T.tx,fontSize:15,fontWeight:'600',textAlign:'right',flex:1,paddingVertical:0,height:48,marginLeft:12};
    const strip=(items,fn)=>null;const strip0=(items,fn)=><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:12,paddingBottom:10,gap:6}} style={{flexGrow:0}}>{items.map(([k,l])=><Pressable key={k} onPress={()=>fn(k)} style={{backgroundColor:T.light?'rgba(0,0,0,.07)':'rgba(255,255,255,.1)',borderRadius:14,paddingVertical:6,paddingHorizontal:11}}><Text style={{color:T.tx,fontSize:12,fontWeight:'600'}}>{l}</Text></Pressable>)}</ScrollView>;
    const today=ds(new Date());let ri=0;
    const doSave=()=>{if(!title.trim())return;onSave({id:init?init.id:uid(),title:title.trim(),date,start:sm,end:em!=null&&em>sm?em:Math.min(1439,sm+60),note,img,status:init?init.status:'pending'});if(!init)reset();close()};
    const can=!!title.trim();
    return <View dataSet={{kztb:1}}>
      <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',height:34}}>
        <View/>
        <Pressable onPress={doSave} hitSlop={10}><Text style={{color:can?T.hi:T.mu,fontSize:17,fontWeight:'700',textTransform:'none',opacity:can?1:.5}}>{saveLabel||'Save'}</Text></Pressable></View>
      <Text style={{color:T.tx,fontSize:30,fontWeight:'800',letterSpacing:-.5,marginTop:6,marginBottom:12,textTransform:'none'}}>{init?'Edit task':'New task'}</Text>
      <View style={{...pbd(),borderRadius:14}}><TextInput value={title} onChangeText={setTitle} placeholder="Task name" placeholderTextColor="#77777c" style={{color:T.tx,fontSize:17,fontWeight:'600',paddingVertical:14,paddingHorizontal:14}}/></View>
      <View style={grp}>
        {withDate?<><Pressable onPress={()=>setOpenT(openT==='dt'?null:'dt')} style={rowS(ri++)}><View style={{flexDirection:'row',alignItems:'center'}}><Text style={lb}>Date</Text>
          <Pressable hitSlop={8} onPress={()=>{setDd(-1);setOpenT(null);setDate(addDays(date,-1))}} style={{marginLeft:12}}><Feather name="chevron-left" size={18} color={T.mu}/></Pressable>
          <Pressable hitSlop={8} onPress={()=>{setDd(1);setOpenT(null);setDate(addDays(date,1))}} style={{marginLeft:6}}><Feather name="chevron-right" size={18} color={T.mu}/></Pressable></View>
          <Text key={date} dataSet={{kzdt:dd>=0?'r':'l'}} style={{color:T.tx,fontSize:15,fontWeight:'700',textAlign:'right'}}>{longDate(date)}</Text></Pressable>
          {openT==='dt'?<DateWheelCols value={date} onChange={v=>{setDd(v>=date?1:-1);setDate(v)}}/>:null}
          {strip([['0','Today'],['1','Tomorrow'],['2','In 2 days'],['7','Next week']],k=>setDate(addDays(today,+k)))}</>:null}
        <Pressable onPress={()=>setOpenT(openT==='st'?null:'st')} style={rowS(ri++)}><Text style={lb}>Start</Text><Text key={st} dataSet={{kztbf:1}} style={{color:openT==='st'?T.hi:T.tx,fontSize:15,fontWeight:'700'}}>{st||'09:00 AM'}</Text></Pressable>
        {openT==='st'?<TimeWheel value={sm} onChange={m=>{const d=em!=null&&em>sm?em-sm:60;setSt(fmtTime(m));setEn(fmtTime(Math.min(1439,m+d)))}}/>:null}
        <Pressable onPress={()=>setOpenT(openT==='en'?null:'en')} style={rowS(1)}><Text style={lb}>End</Text><Text key={en} dataSet={{kztbf:1}} style={{color:openT==='en'?T.hi:en?T.tx:T.mu,fontSize:15,fontWeight:'700'}}>{en}</Text></Pressable>
        {openT==='en'?<TimeWheel value={em!=null?em:sm+60} onChange={m=>setEn(fmtTime(m))}/>:null}
      </View>
      <Text key={sm+'-'+em} dataSet={{kztbf:1}} style={{color:T.mu,fontWeight:'600',textAlign:'center',marginTop:10,fontSize:12}}>{em!=null?cl(sm)+' – '+cl(em):cl(sm)}</Text>
      <Pressable onPress={async()=>{if(img){setImg(null);return}const u=await pickTaskImg();if(u)setImg(u)}} style={[grp,{marginTop:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,height:54}]}><View style={{flexDirection:'row',alignItems:'center'}}><View style={{width:34,height:34,borderRadius:10,overflow:'hidden',alignItems:'center',justifyContent:'center',backgroundColor:'rgba(255,255,255,.08)',marginRight:12}}>{img?<Image source={{uri:img}} style={{width:34,height:34}}/>:<Feather name="image" size={17} color={T.mu}/>}</View><Text style={{color:T.tx,fontSize:15,fontWeight:'600',textTransform:'none'}}>{img?'Photo added':'Photo instead of icon'}</Text></View><Text style={{color:img?'#ff453a':T.hi,fontSize:14,fontWeight:'700',textTransform:'none'}}>{img?'Remove':'Add'}</Text></Pressable>
      <View style={[grp,{marginTop:10}]}><TextInput multiline value={note} onChangeText={setNote} placeholder="Notes" placeholderTextColor="#77777c" style={{color:T.tx,fontSize:15,fontWeight:'500',minHeight:64,paddingHorizontal:14,paddingVertical:12,textAlignVertical:'top'}}/></View>
    </View>}
  return <View>
    <FL>Task</FL><BF placeholder="Task name" value={title} onChangeText={setTitle}/>
    {withDate?<DateField date={date} setDate={setDate}/>:null}
    <FL>Scheduled start</FL><TimeField value={st} setValue={v=>setSt(v==='Now'?now():v)} placeholder="09:00 AM" chips={START_CH}/>
    <FL>Scheduled end (optional)</FL><TimeField value={en} setValue={v=>v.startsWith('+')||v==='none'?pickEnd(v):setEn(v)} placeholder="--:-- --" chips={END_CH}/>
    <Text style={{color:T.tx,fontWeight:'800',textAlign:'center',marginTop:10,fontSize:13}}>{em!=null?cl(em):cl(sm)}</Text>
    <FL>Photo (optional – shows instead of the icon)</FL>
    <View style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:4}}>
      <View style={{width:46,height:46,borderRadius:14,overflow:'hidden',alignItems:'center',justifyContent:'center',...pbd()}}>{img?<Image source={{uri:img}} style={{width:46,height:46}}/>:<Feather name="image" size={20} color={T.mu}/>}</View>
      <Pressable onPress={async()=>{const u=await pickTaskImg();if(u)setImg(u)}} style={{height:40,paddingHorizontal:16,borderRadius:12,justifyContent:'center',...pbd()}}><Text style={{color:T.tx,fontSize:14,fontWeight:'700',textTransform:'none'}}>{img?'Change photo':'Add photo'}</Text></Pressable>
      {img?<Pressable onPress={()=>setImg(null)} style={{height:40,paddingHorizontal:14,borderRadius:12,justifyContent:'center',...pbd()}}><Text style={{color:'#ff453a',fontSize:14,fontWeight:'700',textTransform:'none'}}>Remove</Text></Pressable>:null}
    </View>
    <FL>Notes (optional)</FL><Field multiline value={note} onChangeText={setNote} style={{minHeight:54,textAlignVertical:'top'}}/>
    <SaveRow saveLabel={saveLabel} onCancel={()=>{if(!init)reset();close()}} onSave={()=>{if(!title.trim())return;onSave({id:init?init.id:uid(),title:title.trim(),date,start:sm,end:em!=null&&em>sm?em:null,note,img,status:init?init.status:'pending'});if(!init)reset();close()}}/></View>}

function BulkEdit({n,date,onSave}){const [d,setD]=useState(date);return <View dataSet={{kztb:1}}><Text style={{color:T.mu,fontSize:13,fontWeight:'600',marginTop:4,textTransform:'none'}}>{'Move '+n+' task'+(n>1?'s':'')+' to another date'}</Text><DateField date={d} setDate={setD}/><Pressable onPress={()=>onSave(d)} style={{marginTop:16,height:48,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:T.hi}}><Text style={{color:T.onhi,fontSize:16,fontWeight:'700',textTransform:'none'}}>{'Apply to '+n}</Text></Pressable></View>}
function JumpForm({tasks,onJump,close}){
  const [off,setOff]=useState({});const [dir,setDir]=useState('back');const [amt,setAmt]=useState(15);const [hm,setHm]=useState('0:00');
  if(T.kz){const d=(dir==='back'?-1:1)*amt;const fh=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
    const ids=tasks.filter(t=>!off[t.id]).map(t=>t.id);
    return <View dataSet={{kztb:1}}>
      <View style={{flexDirection:'row',...pbd(),borderRadius:12,padding:3,marginTop:6}}>{[['back','Back'],['fwd','Forward']].map(([k,l])=><Pressable key={k} onPress={()=>setDir(k)} style={{flex:1,alignItems:'center',paddingVertical:9,borderRadius:10,backgroundColor:dir===k?pbg(2.6):'transparent'}}><Text style={{color:dir===k?T.tx:T.mu,fontSize:15,fontWeight:'600',textTransform:'none'}}>{l}</Text></Pressable>)}</View>
      <Text key={amt} dataSet={{kztbf:1}} style={{color:T.tx,fontSize:56,fontWeight:'800',letterSpacing:-1,textAlign:'center',marginTop:20,textTransform:'none'}}>{fh(amt)}</Text>
      <Text style={{color:T.mu,fontSize:13,fontWeight:'500',textAlign:'center',textTransform:'none',marginBottom:6}}>hours : minutes</Text>
      <Ruler value={amt} onChange={setAmt}/>
      <FL>After jump</FL>
      <View>
        {tasks.length?tasks.map(t=>{const on=!off[t.id];const ns=on?Math.max(0,t.start+d):t.start,ne=t.end!=null?(on?Math.max(0,t.end+d):t.end):null;const dm=ne!=null?Math.max(0,ne-ns):0;return <Pressable key={t.id} onPress={()=>setOff(o=>({...o,[t.id]:!o[t.id]}))} style={{flexDirection:'row',alignItems:'center',...pbd(),borderRadius:14,paddingVertical:12,paddingHorizontal:14,marginBottom:8,opacity:on?1:.45}}>
          <View style={{flex:1}}><Text numberOfLines={1} style={{color:T.hi,fontSize:14.5,fontWeight:'600',textAlign:'left',alignSelf:'flex-start'}}>{t.title}</Text>
            <Text key={ns+'-'+ne} dataSet={{kztbf:1}} style={{color:T.ct,fontSize:11.5,fontWeight:'500',marginTop:2}}>{cl(ns)+(ne!=null?' – '+cl(ne)+'  |  '+fmtDur(dm).toLowerCase():'')}</Text></View>
          <View style={{width:22,height:22,borderRadius:11,borderWidth:on?0:1.5,borderColor:T.mu,backgroundColor:on?T.hi:'transparent',alignItems:'center',justifyContent:'center',marginLeft:12}}>{on?<Feather name="check" size={13} color={T.light?'#fff':'#000'}/>:null}</View></Pressable>}):<Text style={{color:T.mu,fontSize:15,padding:16,textTransform:'none'}}>No tasks on this day</Text>}</View>
      <SaveRow saveLabel="Jump" onCancel={close} onSave={()=>{if(!amt||!ids.length)return;onJump(ids,d);close()}}/></View>}
  const [sel,setSel]=useState('all');
  const mins=(()=>{const m=/^(\d+):(\d{1,2})$/.exec(hm.trim());return m?(+m[1])*60+(+m[2]):(parseInt(hm)||0)})();
  return <View>
    <FL>Tasks</FL><QChips items={[['all','All tasks'],...tasks.map(t=>[t.id,t.title+' · '+cl(t.start)])]} on={sel} onPress={setSel}/>
    <FL>Direction</FL><QChips items={[['back','Back'],['fwd','Forward']]} on={dir} onPress={setDir}/>
    <FL>How much (hours:minutes)</FL><Field value={hm} onChangeText={setHm} style={{width:110,textAlign:'center',fontWeight:'800'}}/>
    <View style={{alignItems:'center',marginTop:4}}><Pressable onPress={()=>{if(!mins)return;onJump(sel,(dir==='back'?-1:1)*mins);close()}} style={{backgroundColor:T.chip,borderWidth:1,borderColor:T.lineHi,borderRadius:14,paddingVertical:9,paddingHorizontal:24}}><Text style={[{color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1.2},glow]}>JUMP</Text></Pressable></View></View>}


const minOf=ms=>{const d=new Date(ms);return d.getHours()*60+d.getMinutes()};
const hms=ms=>{const t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600);return (h?h+':'+pad(Math.floor(t%3600/60)):Math.floor(t%3600/60))+':'+pad(t%60)};
const actualMin=t=>t.aStart&&t.aEnd?Math.max(0,Math.round((t.aEnd-t.aStart)/60000)):t.status==='done'?dur(t):0;
const SNAP=['status','aStart','aEnd','note','title','start','end','date','paused','pAt','oS','oE','oD'];
const shiftNow=x=>{const d=new Date(),m=d.getHours()*60+d.getMinutes();if(x.start==null)return {};const du=x.end!=null?Math.max(1,x.end-x.start):null;return {oS:x.oS!=null?x.oS:x.start,oE:x.oS!=null?x.oE:x.end,oD:x.oS!=null?x.oD:x.date,date:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),start:m,end:du!=null?m+du:x.end}};
const snap=t=>{const o={};SNAP.forEach(k=>o[k]=t[k]);return o};
const lite=(c,k)=>{const n=parseInt(c.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255,m=v=>Math.round(v+(255-v)*k);return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('')};
const StatusBadge=({col,label})=>{if(!T.kz)return <View style={{backgroundColor:col,borderRadius:12,paddingVertical:4,paddingHorizontal:10}}><Text style={{color:'#fff',fontWeight:'800',fontSize:9,letterSpacing:1,textTransform:'uppercase'}}>{label}</Text></View>;
  const done=label==='done',run=label==='ongoing';const tc=T.light?col:lite(col,.3);
  return <div style={{position:'relative',overflow:'hidden',display:'inline-flex',alignItems:'center',gap:5,padding:'3px 9px 3px 7px',borderRadius:14,background:'linear-gradient(135deg,'+col+'55,'+col+'14)',border:'1px solid '+col+'99',boxShadow:'0 0 18px '+col+'44, inset 0 1px 0 '+col+'66'}}>
    {!done&&!run?<div style={{position:'absolute',top:0,bottom:0,width:'40%',left:0,background:'linear-gradient(100deg,transparent,'+col+'55,transparent)',animation:'kzshine 2.8s ease-in-out infinite',pointerEvents:'none'}}/>:null}
    {done?<Feather name="check" size={10} color={tc}/>:run?<div style={{width:5,height:5,borderRadius:'50%',background:col,'--pc':col,animation:'kzpulse 1s ease-in-out infinite'}}/>:<Feather name="clock" size={10} color={tc}/>}
    <Text style={{color:tc,fontWeight:'800',fontSize:8.5,letterSpacing:1,textTransform:'uppercase',textShadow:'0 0 8px '+col+'88'}}>{label}</Text></div>};
function Chip2({label,onPress,dim,round,on}){return <Pressable onPress={onPress} disabled={dim} style={[{backgroundColor:T.chip,borderWidth:1,borderColor:T.lineHi,borderRadius:16,paddingVertical:8,paddingHorizontal:round?0:13,minWidth:round?38:0,height:round?38:undefined,alignItems:'center',justifyContent:'center',opacity:dim?.45:1},on&&{borderColor:T.light?'#000':'#fff'}]}>
  <Text style={[{color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1,textTransform:'uppercase'},glow]}>{label}</Text></Pressable>}
const RowL=({a,children,last})=><View style={{flexDirection:'row',alignItems:'center',paddingVertical:9,borderBottomWidth:last?0:StyleSheet.hairlineWidth,borderColor:T.line}}><Text style={{color:T.mu,fontWeight:'800',fontSize:10,letterSpacing:1.3,width:86,textTransform:'uppercase'}}>{a}</Text><View style={{flex:1,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{children}</View></View>;
const Val=({children})=><Text style={[{color:T.tx,fontWeight:'800',fontSize:13,letterSpacing:.5,textTransform:'uppercase'},glow]}>{children}</Text>;
function Elapsed({from}){const [n,setN]=useState(Date.now());React.useEffect(()=>{const i=setInterval(()=>setN(Date.now()),1000);return()=>clearInterval(i)},[]);return <>{hms(n-from)}</>}
const stCol=(t,date)=>{if(t.status==='done')return '#22c55e';if(t.status==='running')return '#fbbf24';try{const [y,m,d]=String(t.date||date).split('-').map(Number);if(Date.now()<new Date(y,m-1,d,0,0).getTime()+(t.start||0)*60000)return T.hi}catch(e){}return '#e5383b'};
const taskIcon=(ti)=>{const x=(ti||'').toLowerCase();const m=[[/walk|jog|hike|cycle|bike/,'map-pin'],[/gym|workout|exercise|run|fitness|yoga|train/,'activity'],[/breakfast|lunch|dinner|eat|food|meal|coffee|tea|cook/,'coffee'],[/read|book|study|learn|class|homework/,'book-open'],[/work|focus|office|project|code|job/,'briefcase'],[/sleep|nap|bed|rest/,'moon'],[/call|meet|phone|talk/,'phone'],[/shop|buy|market|grocer/,'shopping-bag'],[/pay|bill|money|bank/,'credit-card'],[/music|song|sing/,'music'],[/clean|wash|laundry|tidy/,'droplet'],[/plan|review|think|journal|write/,'edit-3'],[/medic|doctor|pill|health/,'heart']];for(const [r,n] of m)if(r.test(x))return n;return 'target'};
const BAR_ROW=false; // progress-bar task row (off: classic row)
const BOX_EMPTY=true; // options inside the opened task box are hidden for now
// ---- sleek inline editors used inside the opened task box ----
function SInput({style,...p}){return <TextInput placeholderTextColor={T.mu} {...p} style={[{backgroundColor:'rgba(0,0,0,.28)',borderRadius:12,paddingHorizontal:13,color:T.tx,fontSize:13.5,fontWeight:'600',textTransform:'none',outlineStyle:'none',borderWidth:0},style]}/>}
function SBtns({pb,onfg,onCancel,onSave,label='Save'}){return <View style={{flexDirection:'row',marginTop:12}}>
  <Pressable onPress={onCancel} style={{flex:1,height:36,borderRadius:18,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(0,0,0,.28)',marginRight:8}}><Text style={{color:T.tx,fontSize:12.5,fontWeight:'800'}}>Cancel</Text></Pressable>
  <Pressable onPress={onSave} style={{flex:1,height:36,borderRadius:18,alignItems:'center',justifyContent:'center',backgroundColor:pb}}><Text style={{color:onfg,fontSize:12.5,fontWeight:'800'}}>{label}</Text></Pressable></View>}
function SleekNote({init,pb,onfg,onCancel,onSave}){const [v,setV]=useState(init||'');
  return <div className="kz-rise" style={{marginTop:14,display:'flex',flexDirection:'column',alignItems:'stretch'}}><SInput multiline value={v} onChangeText={setV} placeholder="Add a note…" style={{minHeight:76,paddingTop:11,paddingBottom:11,textAlignVertical:'top'}}/><SBtns pb={pb} onfg={onfg} onCancel={onCancel} onSave={()=>onSave(v)}/></div>}
function SleekEdit({t,pb,onfg,onCancel,onSave}){
  const [title,setTitle]=useState(t.title||'');const [st,setSt]=useState(fmtTime(t.start||0));const [en,setEn]=useState(t.end!=null?fmtTime(t.end):'');const [bad,setBad]=useState(false);
  const save=()=>{const sm=parseTime(st),em=parseTime(en);if(!title.trim()||sm==null){setBad(true);return}onSave({title:title.trim(),start:sm,end:em!=null&&em>sm?em:null})};
  return <div className="kz-rise" style={{marginTop:14,display:'flex',flexDirection:'column',alignItems:'stretch'}}>
    <SInput value={title} onChangeText={setTitle} placeholder="Task name" style={{height:40,borderWidth:bad&&!title.trim()?1:0,borderColor:'#ffb4b6'}}/>
    <View style={{flexDirection:'row',marginTop:8}}>
      <SInput value={st} onChangeText={setSt} placeholder="Start · 9:00 AM" style={{flex:1,width:0,minWidth:0,height:40,marginRight:8,textAlign:'center',borderWidth:bad&&parseTime(st)==null?1:0,borderColor:'#ffb4b6'}}/>
      <SInput value={en} onChangeText={setEn} placeholder="End · optional" style={{flex:1,width:0,minWidth:0,height:40,textAlign:'center'}}/></View>
    <SBtns pb={pb} onfg={onfg} onCancel={onCancel} onSave={save}/></div>}

export function TaskPill({t,date,sm,onSel,onLong}){
  const {s,set}=useStore();const [mode,setMode]=useState(null);const [note,setNote]=useState(t.note||'');const [cd,setCd]=useState(false);const [arm,setArm]=useState(false);const armT=useRef(null);const [tm,setTm]=useState(null);
  const [,tick]=useState(0);useEffect(()=>{const i=setInterval(()=>tick(x=>x+1),1000);return()=>clearInterval(i)},[]);
  const upcoming=t.status==='pending'&&(()=>{try{const [y,m,d]=String(t.date||date).split('-').map(Number);return Date.now()<new Date(y,m-1,d,0,0).getTime()+(t.start||0)*60000}catch(e){return false}})();
  const abs=x=>{try{const [y,m,d]=String(x.date||date).split('-').map(Number);return new Date(y,m-1,d).getTime()+(x.start||0)*60000}catch(e){return 0}};
  const nowT=Date.now(),pend=(s.tasks||[]).filter(x=>x.status==='pending'),fut=pend.filter(x=>abs(x)>nowT),pastL=pend.filter(x=>abs(x)<=nowT);
  const nextId=fut.length?fut.reduce((a,b)=>abs(b)<abs(a)?b:a).id:null,lateId=pastL.length?pastL.reduce((a,b)=>abs(b)>abs(a)?b:a).id:null;
  const kind=t.status!=='pending'?null:abs(t)>nowT?(t.id===nextId?'next':'up'):(t.id===lateId?'late':'miss');
  const hm=(()=>{const m=t.start||0,h=Math.floor(m/60),r=m%60;return ((h%12)||12)+':'+String(r).padStart(2,'0')+' '+(h<12?'AM':'PM')})();
  const col0=t.status==='done'?'#22c55e':t.status==='running'?'#fbbf24':kind==='miss'?'#e5383b':upcoming?T.hi:'#e5383b';const label=t.status==='running'?(t.paused?'paused':'ongoing'):kind==='miss'?'missed':upcoming?'upcoming':t.status;const tc=s.look.tc===undefined?'T':s.look.tc;const bn=(()=>{const fm=m=>{const q=Math.max(0,Math.floor(m*60)),h=Math.floor(q/3600),r=Math.floor(q%3600/60),c=q%60;return [h?h+'h':'',r?r+'m':'',c?c+'s':''].filter(Boolean).join(' ')||'0s'};if(t.status==='done')return {v:fm(t.aStart&&t.aEnd?(t.aEnd-t.aStart)/60000:actualMin(t)),l:'took'};try{const [y,mo,d]=String(t.date||date).split('-').map(Number);const b0=new Date(y,mo-1,d).getTime();const st=b0+(t.start||0)*60000,en=t.end!=null?b0+t.end*60000:null,n=Date.now();if(t.status==='running'){const ne=t.paused&&t.pAt?t.pAt:n;return {v:fm((ne-(t.aStart||ne))/60000),l:t.paused?'paused':'ongoing'}}if(kind==='up')return {v:'in '+fm((st-n)/60000),l:''};if(kind==='miss')return {v:'Missed',l:fm((n-st)/60000)+' late'};return n<st?{v:fm((st-n)/60000),l:'to go'}:{v:fm((n-st)/60000),l:'late'}}catch(e){return {v:'',l:label}}})();
  const tl=(()=>{if(t.status==='done')return 'done';if(t.status==='running')return 'ongoing';try{const [y,m,d]=String(t.date||date).split('-').map(Number);const dm=Math.round((new Date(y,m-1,d).getTime()+(t.start||0)*60000-Date.now())/60000),a=Math.abs(dm),h=Math.floor(a/60),r=a%60,f=h?h+'h'+(r?' '+r+'m':''):r+'m';return dm>0?'in '+f:'late '+f}catch(e){return label}})();
  // demo task becomes a real task the first time you act on it
  const apply=(fn)=>{const id=t.id;set(p=>{const list=p.tasks.some(x=>x.id===id)?p.tasks:[...p.tasks,{...t,demo:false,date}];return {tasks:list.map(x=>{if(x.id!==id)return x;const n=fn(x);return {...x,...n,hist:[...(x.hist||[]),snap(x)].slice(-20),redo:[]}})}})};
  const undo=()=>set(p=>({tasks:p.tasks.map(x=>x.id===t.id&&x.hist&&x.hist.length?{...x,...x.hist[x.hist.length-1],hist:x.hist.slice(0,-1),redo:[...(x.redo||[]),snap(x)]}:x)}));
  const redo=()=>set(p=>({tasks:p.tasks.map(x=>x.id===t.id&&x.redo&&x.redo.length?{...x,...x.redo[x.redo.length-1],redo:x.redo.slice(0,-1),hist:[...(x.hist||[]),snap(x)]}:x)}));
  const now=()=>Date.now();
  const pb=col0==='#e5383b'?'#9b1c20':col0;const onfg=col0===T.hi?T.onhi:(col0!=='#e5383b'?'#0a0a0a':'#ffffff');
  const head=({toggle,on,held,hold})=>{const hc=(held||on)&&T.kz;const hl=(hold||on)&&T.kz;const fillc0=col0;const fillc=on?(fillc0+(T.light?'26':'2e')):'rgba(0,0,0,0)';const tx=hc?(on?fillc0:T.tx):null;const col=hc?tx:col0;return <Pressable onPress={sm?onSel:(T.kz?()=>openTaskFull(t.id):toggle)} onLongPress={onLong} delayLongPress={380} style={[T.kz&&{transitionProperty:'background-color',transitionDuration:on?'.32s':'.2s',transitionTimingFunction:on?'cubic-bezier(.32,.72,0,1)':'cubic-bezier(.4,0,.2,1)'},hl&&{backgroundColor:fillc,borderTopLeftRadius:12,borderTopRightRadius:12,marginHorizontal:-14,paddingHorizontal:14},T.kz?{paddingVertical:BAR_ROW?12:9}:T.ios?{paddingVertical:14}:{padding:12},tc==='A'&&{borderLeftWidth:2,borderLeftColor:col+'aa',paddingLeft:12},tc==='B'&&{backgroundColor:col+'12',borderRadius:12,paddingHorizontal:14,marginVertical:4},tc==='E'&&{backgroundImage:'linear-gradient(90deg,'+col+'1f,transparent 45%)',borderRadius:10,paddingHorizontal:14},tc==='G'&&{borderLeftWidth:2,borderLeftColor:col+'cc',backgroundImage:'linear-gradient(90deg,'+col+'1a,transparent 60%)',paddingHorizontal:14,borderRadius:4},tc==='J'&&{paddingLeft:22},tc==='K'&&{borderWidth:1,borderColor:col+'55',borderRadius:14,paddingHorizontal:14,marginVertical:4},tc==='L'&&{borderRightWidth:2,borderRightColor:col+'aa',paddingRight:12}]}>{tc==='J'?<View style={{position:'absolute',left:3,top:0,bottom:0,width:1,backgroundColor:col+'55'}}/>:null}{tc==='J'?<View style={{position:'absolute',left:0,top:'50%',marginTop:-3.5,width:7,height:7,borderRadius:4,backgroundColor:col,boxShadow:'0 0 8px '+col}}/>:null}{T.kz&&BAR_ROW?(()=>{const fm=m=>{const q=Math.max(0,Math.floor(m*60)),h=Math.floor(q/3600),r=Math.floor(q%3600/60),c=q%60;return [h?h+'h':'',r?r+'m':'',(!h&&!r)||(h===0&&c&&r===0)?c+'s':''].filter(Boolean).join(' ')||'0s'};
      const dmin=t.end!=null?Math.max(1,t.end-t.start):0;const nowN=Date.now();
      const pc=t.status==='done'?100:t.status==='running'&&dmin&&t.aStart?Math.min(100,Math.max(0,(nowN-t.aStart)/60000/dmin*100)):0;
      const stx0=t.status==='done'?'took '+bn.v:t.status==='running'?(dmin&&t.aStart?(((t.aStart/60000+dmin)-nowN/60000)>0?fm((t.aStart/60000+dmin)-nowN/60000)+' left':'over by '+fm(nowN/60000-(t.aStart/60000+dmin))):bn.v):bn.l==='to go'?'in '+bn.v:kind==='miss'?'late '+String(bn.l).replace(/ late$/,''):bn.l==='late'?'late '+bn.v:bn.v;
      const stx=stx0.replace(/(\d[hm]) \d+s$/,'$1');
      const sub=hc?tx:T.ct;const trk=hc?(on&&fillc0!=='#e5383b'?'rgba(0,0,0,.18)':'rgba(255,255,255,.22)'):(T.light?'rgba(0,0,0,.1)':'rgba(255,255,255,.12)');const fil=hc?tx:col0;
      return <View style={{paddingVertical:3}}>
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text numberOfLines={1} style={{flex:1,color:hc?tx:T.hi,fontSize:14.5,fontWeight:'600',textAlign:'left',alignSelf:'flex-start'}}>{t.title}</Text><Text key={stx.replace(/\d+s?$/,'')} style={{color:hc?tx:col0,fontSize:13,fontWeight:'700',marginLeft:10}}>{stx}</Text></View>
        <div style={{height:5,borderRadius:3,background:trk,overflow:'hidden',margin:'9px 0 6px'}}><div style={{height:'100%',width:pc+'%',borderRadius:3,background:fil,transition:'width .9s cubic-bezier(.32,.72,0,1)'}}/></div>
        <View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={{color:sub,fontSize:11.5,fontWeight:'500'}}>{cl(t.start)}</Text><Text style={{color:sub,fontSize:11.5,fontWeight:'500'}}>{t.end!=null?((s.look.caps||'normal')==='normal'?fmtDur(dur(t)).toLowerCase():fmtDur(dur(t))):''}</Text><Text style={{color:sub,fontSize:11.5,fontWeight:'500'}}>{t.end!=null?cl(t.end):''}</Text></View></View>})():null}{T.kz&&!BAR_ROW?<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:7}}>{t.img?<Image source={{uri:t.img}} style={{width:26,height:26,borderRadius:9,marginRight:11,marginLeft:-3}}/>:<Feather name={taskIcon(t.title)} size={19} color={on?tx:col0} style={{marginRight:14}}/>}<View style={{flex:1}}><Text numberOfLines={1} style={{color:on?tx:col0,fontSize:16,fontWeight:'600',textTransform:'none'}}>{t.title}</Text><Text numberOfLines={1} style={{color:on?tx:col0,fontSize:11.5,fontWeight:'500',opacity:.6,marginTop:3,textTransform:'none'}}>{cl(t.start)+(t.end!=null?' – '+cl(t.end)+' · '+fmtDur(dur(t)).toLowerCase():'')}</Text></View><View style={{marginLeft:10,alignItems:'flex-end'}}><Text style={{color:on?tx:col0,fontSize:14,fontWeight:'700',lineHeight:19,textTransform:'none'}}>{t.status==='done'?'Done':t.status==='running'?(t.paused?'Paused':'Ongoing'):kind==='miss'?'Missed':kind==='late'?'Late':'Upcoming'}</Text><Text style={{color:on?tx:col0,fontSize:11.5,fontWeight:'500',opacity:.6,marginTop:3,textTransform:'none'}}>{t.status==='done'?'took '+bn.v:kind==='miss'?bn.l:bn.v}</Text></View><Pressable hitSlop={6} dataSet={{kzdots:1}} onPress={e=>{try{e.stopPropagation&&e.stopPropagation()}catch(_){}const el=e.currentTarget||e.target;const r=el&&el.getBoundingClientRect?el.getBoundingClientRect():{right:300,bottom:300,top:300};setTm({r:r.right,b:r.bottom,t:r.top});kzPopFixSoon()}} style={({pressed})=>({width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center',marginLeft:2,marginRight:-8,backgroundColor:pressed?(T.light?'rgba(0,0,0,.14)':'rgba(255,255,255,.2)'):'transparent',transform:[{scale:pressed?.86:1}]})}><Feather name="more-vertical" size={18} color={on?tx:col0}/></Pressable></View>:null}<View style={[{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},T.kz&&{display:'none'}]}>
    <View style={{flex:1}}><View style={{flexDirection:'row',alignItems:'center'}}>{tc==='C'?<View style={{width:7,height:7,borderRadius:4,backgroundColor:col,marginRight:10}}/>:null}<Text style={T.ios?{color:hc?tx:tc==='H'?col:T.hi,fontSize:T.kz?14.5:16,fontWeight:'600',textAlign:'left',alignSelf:'flex-start'}:[lbl(),glow]}>{t.title}</Text></View>{tc==='I'?<View style={{width:22,height:2,borderRadius:1,backgroundColor:col,marginTop:6}}/>:null}
      <Text style={{color:hc?tx:tc==='D'?col+'dd':T.ios?T.ct:T.tx,fontSize:T.kz?11.5:T.ios?13:10,fontWeight:T.ios?'500':'700',marginTop:T.kz?2:5}}>{cl(t.start)+(t.end!=null?' – '+cl(t.end)+'  |  '+((s.look.caps||'normal')==='normal'?fmtDur(dur(t)).toLowerCase():fmtDur(dur(t))):'')}{tc==='Q'?<Text style={{color:col,fontWeight:'800'}}>{'   ·   '+label}</Text>:null}</Text>
      {t.note&&!T.kz?<Text style={{color:T.mu,fontSize:10,marginTop:4}}>{t.note}</Text>:null}</View>
    {tc==='T'?<View style={{marginLeft:10,alignItems:'flex-end',flexDirection:t.status==='done'?'column-reverse':'column'}}><Text style={{color:col,fontWeight:'800',fontSize:T.kz?(kind==='up'?12:15):(kind==='up'?14:19),lineHeight:T.kz?18:22,opacity:kind==='up'?.65:1}}>{bn.v}</Text><Text style={{color:col,fontWeight:'800',fontSize:T.kz?7.5:8.5,letterSpacing:1.3,textTransform:'uppercase',marginTop:t.status==='done'?0:T.kz?0:2,marginBottom:t.status==='done'?2:0}}>{bn.l}</Text></View>:tc==='Q'?null:tc==='O'?<Feather name={t.status==='done'?'check-circle':t.status==='running'?'play-circle':upcoming?'clock':'alert-circle'} size={20} color={col} style={{marginLeft:10}}/>:tc==='N'?<View style={{flexDirection:'row',alignItems:'center',marginLeft:10}}><View style={{width:6,height:6,borderRadius:3,backgroundColor:col,marginRight:7}}/><Text style={{color:col,fontWeight:'800',fontSize:10.5,letterSpacing:1.4,textTransform:'uppercase'}}>{label}</Text></View>:tc==='R'?<View style={{marginLeft:10,borderWidth:1,borderColor:col+'88',borderRadius:8,paddingVertical:2,paddingHorizontal:7}}><Text style={{color:col,fontWeight:'800',fontSize:9,letterSpacing:1.2,textTransform:'uppercase'}}>{label}</Text></View>:tc?<Text style={{color:col,fontWeight:'800',fontSize:10.5,letterSpacing:1.4,textTransform:'uppercase',marginLeft:10}}>{tc==='P'?tl:label}</Text>:<StatusBadge col={col} label={label}/>}</View></Pressable>};
  const editR=useRef(null);const pr=useRef(null);const me=useRef({}).current;me.close=()=>{if(pr.current)pr.current.close()};
  const closeTm=fn=>{setTm(v=>v&&!v.out?{...v,out:1}:v);setTimeout(()=>{setTm(null);if(fn)fn()},230)};
  const tmenu=tm&&T.kz?createPortal(<div data-noswipe="1" onClick={()=>closeTm()} style={{position:'fixed',left:0,top:0,right:0,bottom:0,zIndex:9999}}><div style={{position:'absolute',left:Math.max(8,tm.r-176),top:tm.b+2,width:176,transformOrigin:'top right',animation:tm.out?'kzmenuout .24s cubic-bezier(.4,0,.6,1) forwards':'kzmenu .42s cubic-bezier(.34,1.3,.5,1) both'}} onClick={e=>e.stopPropagation()}><div style={{borderRadius:12,overflow:'hidden',border:'1px solid '+T.hi+'33',backgroundColor:T.light?'#ffffff':'#0a0a0a',backgroundImage:'none',boxShadow:'0 12px 40px rgba(0,0,0,.38), 0 0 0 .5px '+(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)')}}>{[['Edit','edit-2',()=>closeTm(()=>editR.current&&editR.current.open())],['Delete','trash-2',()=>{closeTm(()=>{if(t.demo)return;kzConfirm({title:'Delete task?',msg:'"'+t.title+'" will be removed – This can\'t be undone',ok:'Delete',onOk:()=>{if(pr.current)pr.current.close();setTimeout(()=>set(p=>({tasks:p.tasks.filter(x=>x.id!==t.id)})),400)}})})},true]].map(([n,ic,fn,red],i)=><Pressable key={n} onPress={fn} style={({pressed})=>({flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,height:30,borderTopWidth:i?StyleSheet.hairlineWidth:0,borderTopColor:T.hi+'2e',backgroundColor:pressed?'rgba(128,128,128,.25)':'transparent'})}><Text style={{color:red?'#e5383b':T.hi,fontSize:17,fontWeight:'400',textTransform:'none'}}>{n}</Text><Feather name={ic} size={18} color={red?'#e5383b':T.hi}/></Pressable>)}</div></div></div>,document.getElementById('root')||document.body):null;
  return <><Pill ref={pr} onOpen={()=>{if(window.__kzOpenTP&&window.__kzOpenTP!==me)window.__kzOpenTP.close();window.__kzOpenTP=me}} onState={on=>{if(!on&&window.__kzOpenTP===me)window.__kzOpenTP=null}} inline bodyBg={T.kz?(col0)+(T.light?'26':'2e'):null} style={{marginBottom:T.ios?0:8}} headNode={head}>{({close})=>T.kz?<View dataSet={{kztb:1}} style={{paddingTop:6,paddingBottom:0}}>
    {(()=>{const dm=t.end!=null?Math.max(1,t.end-t.start):0;const pc=t.status==='done'?100:t.status==='running'&&dm&&t.aStart?Math.min(100,Math.max(0,Math.round(((t.paused&&t.pAt?t.pAt:Date.now())-t.aStart)/60000/dm*100))):0;const fg=col0;const bg=fg+'40';const onfg=fg===T.hi?T.onhi:(fg!=='#e5383b'?'#0a0a0a':'#ffffff');const pb=fg==='#e5383b'?'#9b1c20':fg;const fb=T.light?'rgba(255,255,255,.9)':'rgba(0,0,0,.35)';
      const hap=()=>{try{navigator.vibrate&&navigator.vibrate(9)}catch(e){}};
      const disarm=()=>{clearTimeout(armT.current);setArm(false)};
      const doReset=()=>{disarm();apply(x=>({status:'pending',aStart:null,aEnd:null,paused:false,pAt:null}))};
      const resetB=['refresh',arm?'Tap again':'Reset',()=>{if(arm){doReset()}else{setArm(true);clearTimeout(armT.current);armT.current=setTimeout(()=>setArm(false),3000)}},arm];
      const complB=['checkmark','Complete',()=>apply(x=>({status:'done',aEnd:x.paused&&x.pAt?x.pAt:now(),paused:false,pAt:null}))];
      const hasU=!!(t.hist&&t.hist.length);
      const mains=t.status==='running'?[complB,t.paused?['play','Resume',()=>apply(x=>({paused:false,pAt:null,aStart:(x.aStart||now())+(now()-(x.pAt||now()))}))]:['pause','Pause',()=>apply(x=>({paused:true,pAt:now()}))],resetB]:t.status==='done'?[resetB,['arrow-undo','Undo',()=>{if(hasU)undo()},false,!hasU]]:[['play','Start now',()=>apply(x=>({...shiftNow(x),status:'running',aStart:now(),aEnd:null,paused:false,pAt:null}))],['checkmark','Complete',()=>apply(x=>({status:'done',aStart:null,aEnd:null}))]];
      const nfg=fg===T.hi?T.onhi:(fg==='#e5383b'?'#ffffff':'#0a0a0a');
      return <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:2}}>
        <View style={{flexDirection:'row',alignItems:'center'}}>{mains.map((m,i)=>{const prim=i===0&&!m[3];const warn=!!m[3];const bgc=warn?'#e5383b':prim?fg:(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)');const fc=warn?'#ffffff':prim?nfg:T.tx;return <Pressable key={i} onPress={()=>{hap();m[2]()}} style={{marginRight:12,opacity:m[4]?.35:1}}><View dataSet={{kzg:1}} style={{width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:bgc}}><View key={m[1]} dataSet={{kztbf:1}}><Ionicons name={m[0]} size={m[0]==='play'?19:m[0]==='checkmark'?22:18} color={fc} style={m[0]==='play'?{marginLeft:2}:null}/></View></View></Pressable>})}
          <Pressable onPress={()=>{try{navigator.vibrate&&navigator.vibrate(9)}catch(e){}setMode(mode==='notes'?null:'notes')}} style={{marginRight:12}}><View style={{width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:mode==='notes'||t.note?fg:(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)')}}><Ionicons name="document-text-outline" size={19} color={mode==='notes'||t.note?nfg:T.tx}/></View></Pressable></View>
        {t.status!=='pending'?<Text key={pc} className="kz-tbf" style={{color:fg,fontSize:22,fontWeight:'800',letterSpacing:-.5,textTransform:'none'}}>{pc+'%'}</Text>:null}</View>})()}
    {mode==='notes'?<div className="kz-rise kz-pop" style={{fontFamily:'Inter,-apple-system,system-ui,sans-serif',marginTop:14,padding:'12px 14px',borderRadius:12,background:'rgba(0,0,0,.28)',color:t.note?T.tx:T.mu,fontSize:14,fontWeight:500,lineHeight:'20px',whiteSpace:'pre-wrap',wordBreak:'break-word',textTransform:'none'}}>{t.note||'No notes'}</div>:null}
    {mode==='edit'?<SleekEdit t={t} pb={pb} onfg={onfg} onCancel={()=>setMode(null)} onSave={n=>{apply(x=>n);setMode(null)}}/>:null}
  </View>:<View>
    <RowL a="Scheduled"><Val>{cl(t.start)}{t.end!=null?' – '+cl(t.end):''}</Val><Val>{t.end!=null?fmtDur(dur(t)):''}</Val></RowL>
    <RowL a="Actual">{t.status==='pending'?<Val>Not started</Val>:t.status==='running'?<><Val>{cl(minOf(t.aStart))} – ___</Val><Val><Elapsed from={t.aStart}/></Val></>:<><Val>{t.aStart?cl(minOf(t.aStart))+' – '+cl(minOf(t.aEnd)):cl(t.start)+(t.end!=null?' – '+cl(t.end):'')}</Val><Val>{fmtDur(actualMin(t))}</Val></>}</RowL>
    <RowL a="Status"><View style={{borderWidth:1,borderColor:T.lineHi,borderRadius:14,paddingVertical:6,paddingHorizontal:14}}><Val>{label}</Val></View><View/></RowL>
    <View style={{flexDirection:'row',justifyContent:'center',gap:10,marginTop:12}}><Chip2 label="Undo" dim={!(t.hist&&t.hist.length)} onPress={undo}/><Chip2 label="Redo" dim={!(t.redo&&t.redo.length)} onPress={redo}/></View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:12,alignItems:'center'}}>
      <Chip2 label="Notes" on={mode==='notes'} onPress={()=>setMode(mode==='notes'?null:'notes')}/><Chip2 label="Edit" on={mode==='edit'} onPress={()=>setMode(mode==='edit'?null:'edit')}/>
      <Chip2 label="Delete" onPress={()=>{if(t.demo)return;close();setTimeout(()=>set(p=>({tasks:p.tasks.filter(x=>x.id!==t.id)})),400)}}/>
      {t.status==='running'?<><Chip2 label="Stop" onPress={()=>apply(x=>({status:'done',aEnd:now()}))}/><Chip2 label="Reset" onPress={()=>apply(x=>({status:'pending',aStart:null,aEnd:null}))}/></>:
        <><Chip2 label="Now" onPress={()=>apply(x=>({...shiftNow(x),status:'running',aStart:now(),aEnd:null}))}/><Chip2 label="Scheduled" onPress={()=>apply(x=>({status:'done',aStart:null,aEnd:null}))}/></>}
      <Chip2 round label="✓" on={t.status==='done'} onPress={()=>apply(x=>t.status==='done'?{status:'pending',aStart:null,aEnd:null}:{status:'done',aStart:x.aStart||now(),aEnd:now()})}/></View>
    {mode==='notes'?<View style={{marginTop:12}}><Field multiline value={note} onChangeText={setNote} placeholder="Notes" style={{minHeight:70,textAlignVertical:'top'}}/><SaveRow saveFirst onCancel={()=>setMode(null)} onSave={()=>{apply(x=>({note}));setMode(null)}}/></View>:null}
    {mode==='edit'?<View style={{marginTop:6}}><TaskForm date={date} init={t} saveLabel="Save" close={()=>setMode(null)} onSave={n=>apply(x=>({title:n.title,date:n.date,start:n.start,end:n.end,note:n.note,img:n.img||null}))}/></View>:null}
  </View>}</Pill>
  {tmenu}
  {T.kz?<View style={{height:0,overflow:'hidden'}}><Pill ref={editR} headNode={()=>null} label="Add task">{({close})=><TaskForm date={t.date||date} init={t} saveLabel="Save" close={close} onSave={n=>apply(x=>({title:n.title,date:n.date,start:n.start,end:n.end,note:n.note,img:n.img||null}))}/>}</Pill></View>:null}</>}

export function Daily({sub,date,setDate}){
  const {s,set}=useStore();
  const [menu,setMenu]=useState(false);const [menuOut,setMenuOut]=useState(false);const closeMenu=fn=>{setMenuOut(true);setTimeout(()=>{setMenu(false);setMenuOut(false);if(fn)fn()},230)};const [calOpen,setCalOpen]=useState(false);const [pop,setPop]=useState(0);const sel=menu||pop>0;const popSt=on=>setPop(c=>Math.max(0,c+(on?1:-1)));const addRef=useRef(null),jumpRef=useRef(null),jumpSelRef=useRef(null),editMRef=useRef(null);const [selMode,setSelMode]=useState(false);const [selIds,setSelIds]=useState([]);const togSel=id=>setSelIds(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id]);const exitSel=()=>{setSelMode(false);setSelIds([])};
  const day=[...s.tasks.filter(t=>t.date===date&&!String(t.id).startsWith('demo-')),...(T.kz?demosFor(date).filter(d=>!s.tasks.some(x=>x.id===d.id)):[])].sort((a,b)=>a.start-b.start);const list=T.kz?day:(s.tasks.length?day:[DEMO]);
  const sched=list.reduce((a,t)=>a+dur(t),0);const done=list.filter(t=>t.status==='done');const run=list.filter(t=>t.status==='running');
  const pct=list.length?Math.min(100,(done.length+run.length*0.5)/list.length*100):0;const doneMin=done.reduce((a,t)=>a+(t.aStart&&t.aEnd?actualMin(t):dur(t)),0);
  const cycle=t=>{const n={pending:'running',running:'done',done:'pending'}[t.status];set(p=>({tasks:(p.tasks.some(x=>x.id===t.id)?p.tasks:[...p.tasks,{...t,demo:false}]).map(x=>x.id===t.id?{...x,status:n}:x)}))};
  const del=t=>{if(t.demo)return;set(p=>({tasks:p.tasks.filter(x=>x.id!==t.id)}))};
  if(sub===1)return <View>
    <Pill label="+ Save a new task" style={{marginBottom:10}}>{({close})=><TaskForm date={date} withDate={false} close={close} onSave={t=>set(p=>({saved:[...p.saved,t]}))}/>}</Pill>
    {s.saved.length?null:<Text style={{color:T.mu,fontSize:14,fontWeight:'600',textTransform:'none',paddingVertical:20,textAlign:'center'}}>No saved tasks yet</Text>}{s.saved.map(t=><TaskCard key={t.id} t={t} onStatus={()=>{}} onDel={()=>!t.demo&&set(p=>({saved:p.saved.filter(x=>x.id!==t.id)}))}/>)}</View>;
  if(sub===2&&T.kz)return <DailyStats s={s}/>;
  if(sub===2){const all=s.tasks;const dn=all.filter(t=>t.status==='done').length;const tot=all.reduce((a,t)=>a+dur(t),0);
    const top={};all.forEach(t=>top[t.title]=(top[t.title]||0)+1);const tn=Object.keys(top).sort((a,b)=>top[b]-top[a])[0]||'—';const dset=new Set(all.map(t=>t.date));
    const G='#30d158',pcS=all.length?dn/all.length*100:0;const actual=all.filter(t=>t.status==='done').reduce((a,t)=>a+dur(t),0);
    const sts=[['Pending',all.filter(t=>t.status==='pending').length,'#8e8e93'],['Running',all.filter(t=>t.status==='running').length,'#0a84ff'],['Paused',0,'#ff9f0a'],['Overdue',0,'#ff453a'],['Upcoming',0,'#ffd60a']];
    const grp=(t,rows)=><View><Text style={{color:T.mu,fontSize:11,fontWeight:'700',letterSpacing:.9,textTransform:'uppercase',marginTop:20,marginBottom:6,marginLeft:4}}>{t}</Text>{rows.map(([a,b],i)=><View key={a} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:12,paddingHorizontal:4,borderBottomWidth:i<rows.length-1?1:0,borderColor:'rgba(255,255,255,.07)'}}><Text style={{color:T.tx,fontSize:15,fontWeight:'500',textTransform:'none'}}>{a}</Text><Text style={{color:T.tx,fontSize:15,fontWeight:'700',textTransform:'none',marginLeft:16,flexShrink:1,textAlign:'right'}} numberOfLines={1}>{b}</Text></View>)}</View>;
    return <View className="kz-rise">
      <View style={{...pbd(),borderRadius:18,padding:16}}>
        <Text style={{color:T.mu,fontSize:12,fontWeight:'600',textTransform:'none'}}>Tasks done</Text>
        <Text style={{color:T.tx,fontSize:56,fontWeight:'800',letterSpacing:-1.5,lineHeight:62,textTransform:'none'}}>{dn}<Text style={{color:T.mu,fontSize:28,fontWeight:'700'}}>{'/'+all.length}</Text></Text>
        <View style={{height:8,borderRadius:4,backgroundColor:'rgba(255,255,255,.1)',overflow:'hidden',marginTop:10}}><View style={{width:pcS+'%',height:8,borderRadius:4,backgroundColor:G}}/></View>
        <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:8}}><Text style={{color:G,fontSize:12,fontWeight:'700',textTransform:'none'}}>{Math.round(pcS)+'%'}</Text><Text style={{color:T.mu,fontSize:12,textTransform:'none'}}>{fmtDur(tot)+' planned'}</Text></View></View>
      <View style={{flexDirection:'row',gap:6,marginTop:14}}>{sts.map(([l,n,c])=><View key={l} style={{flex:1,backgroundColor:c+'22',borderRadius:14,paddingVertical:10,alignItems:'center'}}><Text style={{color:c,fontSize:20,fontWeight:'800',textTransform:'none'}}>{n}</Text><Text style={{color:c,fontSize:9,fontWeight:'600',textTransform:'none',marginTop:1}} numberOfLines={1}>{l}</Text></View>)}</View>
      {grp('Time',[['Scheduled',fmtDur(tot)],['Actual time',fmtDur(actual)],['Longest task',fmtDur(Math.max(0,...all.map(dur)))]])}
      {grp('Habits',[['Active days',dset.size],['Tasks per day',all.length?(all.length/dset.size).toFixed(1):0]])}
      {grp('Library',[['Top task',tn],['Unique tasks',Object.keys(top).length],['Saved tasks',s.saved.length]])}
    </View>}
  const jump=(sel,m)=>set(p=>({tasks:p.tasks.map(t=>t.date===date&&(sel==='all'||(Array.isArray(sel)?sel.includes(t.id):t.id===sel))?{...t,start:Math.max(0,t.start+m),end:t.end!=null?Math.max(0,t.end+m):null}:t)}));
  return <View>
    <Card>
      {T.kz?<View style={{height:0,overflow:'hidden'}}>
        <Pill ref={addRef} onState={popSt} headNode={()=>null} label="Add task">{({close})=><TaskForm date={date} close={close} onSave={t=>set(p=>({tasks:[...p.tasks,t]}))}/>}</Pill>
        <Pill ref={jumpRef} onState={popSt} headNode={()=>null} label="Jump tasks">{({close})=><JumpForm tasks={day} onJump={jump} close={close}/>}</Pill>
        <Pill ref={jumpSelRef} onState={popSt} headNode={()=>null} label="Jump tasks">{({close})=><JumpForm tasks={list.filter(x=>selIds.includes(x.id))} onJump={(sel,m)=>{jump(sel,m);exitSel()}} close={close}/>}</Pill>
        <Pill ref={editMRef} onState={popSt} headNode={()=>null} label="Edit tasks">{({close})=><BulkEdit n={selIds.length} date={date} onSave={d=>{set(p=>({tasks:p.tasks.map(x=>selIds.includes(x.id)?{...x,date:d}:x)}));close();exitSel()}}/>}</Pill></View>:
        <Pill label="+ Add task" style={{marginBottom:10}}>{({close})=><TaskForm date={date} close={close} onSave={t=>set(p=>({tasks:[...p.tasks,t]}))}/>}</Pill>}
      {T.kz?<View style={{position:'absolute',top:14,right:0,flexDirection:'row',justifyContent:'flex-end',alignItems:'center',zIndex:30}}>
        <View>
        <Pressable onPress={()=>{if(menu){closeMenu();return}setMenu(true);kzPopFixSoon()}} hitSlop={8} style={{width:30,height:24,alignItems:'center',justifyContent:'center',marginRight:0}}><Feather name="more-horizontal" size={19} color={calOpen?T.onhi:T.tx}/></Pressable>
        {menu?<><div onClick={()=>closeMenu()} style={{position:'fixed',top:0,left:0,right:0,bottom:0,zIndex:-1}}/>
        <div style={{position:'absolute',right:0,top:32,width:210,zIndex:5,transformOrigin:'top right',animation:menuOut?'kzmenuout .24s cubic-bezier(.4,0,.6,1) forwards':'kzmenu .42s cubic-bezier(.34,1.3,.5,1) both'}}>
        <div style={{borderRadius:12,overflow:'hidden',border:'1px solid '+T.hi+'33',backgroundColor:T.light?'#ffffff':'#0a0a0a',backgroundImage:'none',boxShadow:'0 12px 40px rgba(0,0,0,.38), 0 0 0 .5px '+(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)')}}>
          {[['Add task','plus-circle',addRef],['Jump tasks','skip-forward',jumpRef],['Select tasks','check-square',null]].map(([n,ic,r],i)=><Pressable key={n} onPress={()=>closeMenu(()=>{if(!r){setSelMode(true);setSelIds([]);return}r.current&&r.current.open()})} style={({pressed})=>({flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,height:30,borderTopWidth:i?StyleSheet.hairlineWidth:0,borderTopColor:T.hi+'2e',backgroundColor:pressed?'rgba(128,128,128,.25)':'transparent'})}><Text style={{color:T.hi,fontSize:17,fontWeight:'400',textTransform:'none'}}>{n}</Text><Feather name={ic} size={19} color={T.hi}/></Pressable>)}</div></div></>:null}</View></View>:null}
      <DatePill date={date} setDate={setDate} style={{marginBottom:18}} onOpen={setCalOpen} joined={T.kz&&s.look.cb!==false&&!(s.look.ov!==false&&list.length>0)&&list.length>0&&(s.look.pl||'pill')!=='plain'}/>
      {T.kz&&s.look.ov!==false&&list.length>0?(()=>{const OC={blue:['#0a84ff','#dcebff','#0a4fb3'],green:['#1fae4b','#d8f6e1','#0f6b2c'],white:['#111114','#f2f2f7','#111114'],purple:['#8e44e8','#eadcff','#5a1fa8'],orange:['#ff8a00','#ffe8c8','#a35200']};const N=list.length,nd=done.length,nr=run.length,nm=list.filter(t=>t.status==='pending'&&(()=>{try{const [y,m,d]=String(t.date||date).split('-').map(Number);return Date.now()>=new Date(y,m-1,d).getTime()+(t.start||0)*60000}catch(e){return false}})()).length,nl=N-nd-nr-nm,R=42,C=2*Math.PI*R,gp=N>1?5:0;const arcs=[[nd,'#22c55e'],[nr,'#fbbf24'],[nm,'#e5383b']].filter(x=>x[0]>0);let off=0;const trk=T.light?'rgba(0,0,0,.1)':'rgba(255,255,255,.12)';return <View dataSet={{kzg:1}} style={{marginTop:10,marginBottom:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:2}}><View style={{flex:1,marginRight:14}}><Text style={{color:T.tx,fontSize:17,fontWeight:'700',textTransform:'none'}}>{nd+' of '+N+' done'}</Text><View style={{flexDirection:'row',marginTop:3,flexWrap:'wrap'}}>{[[nr,' running','#fbbf24'],[nm,' missed','#e5383b'],[nl,' upcoming',T.hi]].filter(x=>x[0]>0).map(([n,l,c],i,arr)=><Text key={l} style={{fontSize:12.5,fontWeight:'600',color:c,textTransform:'none'}}>{n+l+(i<arr.length-1?'  ·  ':'')}</Text>)}</View></View><View style={{width:54,height:54}}><svg width="54" height="54" viewBox="0 0 54 54" style={{transform:'rotate(-90deg)'}}><circle cx="27" cy="27" r="24" fill="none" stroke={trk} strokeWidth="3"/>{arcs.map(([n,c],i)=>{const C2=2*Math.PI*24;const len=Math.max(1,n/N*C2-(N>1?4:0));const o=arcs.slice(0,i).reduce((a,x)=>a+x[0]/N*C2,0);return <circle key={i} cx="27" cy="27" r="24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeDasharray={len+' '+C2} strokeDashoffset={-(o+(N>1?2:0))}/>})}</svg><View style={{position:'absolute',left:0,top:0,right:0,bottom:0,alignItems:'center',justifyContent:'center'}}><Text style={{color:T.tx,fontSize:13,fontWeight:'800',textTransform:'none'}}>{Math.round(N?nd/N*100:0)}%</Text></View></View></View>;if((s.look.ovs||'normal')==='normal')return <View dataSet={{kzg:1}} style={{...pbd(),borderRadius:22,marginHorizontal:-6,paddingHorizontal:20,paddingVertical:22,marginBottom:12}}>
        <View style={{flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between'}}><View style={{flexDirection:'row',alignItems:'flex-end'}}><Text style={{color:T.tx,fontSize:34,fontWeight:'800',letterSpacing:-.8,textTransform:'none'}}>{done.length}</Text><Text style={{color:T.mu,fontSize:15,fontWeight:'700',textTransform:'none',marginLeft:2,marginBottom:4}}>{'/'+list.length+' done'}</Text></View><Text style={{color:'#30d158',fontSize:14,fontWeight:'800',textTransform:'none',marginBottom:4}}>{Math.round(pr0)+'%'}</Text></View>
        <View style={{height:7,borderRadius:4,backgroundColor:T.light?'rgba(0,0,0,.09)':'rgba(255,255,255,.1)',overflow:'hidden',marginTop:14}}><View style={{width:pr0+'%',height:7,borderRadius:4,backgroundColor:'#30d158'}}/></View>
        <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:16}}>{[['Pending',list.filter(t=>t.status==='pending').length,T.mu],['Running',run.length,T.tx],['Planned',fmtDur(sched).toLowerCase()||'0m',T.tx]].map(([l,n,c])=><View key={l} style={{flexDirection:'row'}}><Text style={{color:c,fontSize:12.5,fontWeight:'800',textTransform:'none'}}>{n}</Text><Text style={{color:T.mu,fontSize:12.5,fontWeight:'600',textTransform:'none',marginLeft:4}}>{l}</Text></View>)}</View></View>;
      const ck=s.look.ovc||'white';const [sol,lite,ink]=OC[ck]||OC.white;const onLight=!T.light;const bgc=onLight?lite:sol;const tx=onLight?ink:'#ffffff';const mu=onLight?ink+'aa':'rgba(255,255,255,.75)';const fill=onLight?sol:'#ffffff';const track=onLight?'rgba(0,0,0,.12)':'rgba(255,255,255,.28)';const pc=ck==='white'&&onLight?'#1a8f3c':onLight?ink:'#ffffff';const pr=list.length?done.length/list.length*100:0;
      return <View dataSet={{kzg:1}} style={{backgroundColor:bgc,borderWidth:1,borderColor:onLight?'rgba(255,255,255,.6)':'rgba(0,0,0,.18)',borderRadius:22,marginHorizontal:-6,paddingHorizontal:20,paddingVertical:22,marginBottom:12,boxShadow:onLight?'0 8px 30px '+sol+'55':'0 8px 26px rgba(0,0,0,.35)'}}>
        <View style={{flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between'}}><View style={{flexDirection:'row',alignItems:'flex-end'}}><Text style={{color:tx,fontSize:34,fontWeight:'800',letterSpacing:-.8,textTransform:'none'}}>{done.length}</Text><Text style={{color:mu,fontSize:15,fontWeight:'700',textTransform:'none',marginLeft:2,marginBottom:4}}>{'/'+list.length+' done'}</Text></View><Text style={{color:pc,fontSize:14,fontWeight:'800',textTransform:'none',marginBottom:4}}>{Math.round(pr)+'%'}</Text></View>
        <View style={{height:7,borderRadius:4,backgroundColor:track,overflow:'hidden',marginTop:14}}><View style={{width:pr+'%',height:7,borderRadius:4,backgroundColor:fill}}/></View>
        <View style={{flexDirection:'row',justifyContent:'space-between',marginTop:16}}>{[['Pending',list.filter(t=>t.status==='pending').length],['Running',run.length],['Planned',fmtDur(sched).toLowerCase()||'0m']].map(([l,n])=><View key={l} style={{flexDirection:'row'}}><Text style={{color:tx,fontSize:12.5,fontWeight:'800',textTransform:'none'}}>{n}</Text><Text style={{color:mu,fontSize:12.5,fontWeight:'600',textTransform:'none',marginLeft:4}}>{l}</Text></View>)}</View></View>})():null}
      <View style={T.kz&&list.length&&((s.look.pl||'pill')==='plain'||s.look.cb===false||(s.look.ov!==false))?{marginTop:2}:T.kz&&list.length?{marginHorizontal:-8,borderTopLeftRadius:0,borderTopRightRadius:0,borderBottomLeftRadius:12,borderBottomRightRadius:12,padding:8,paddingTop:12,paddingBottom:4,...pbd()}:null}>
      {(()=>{const _n=new Date(),_nm=_n.getHours()*60+_n.getMinutes(),_isT=T.kz&&date===ds(_n);let _at=-1;if(_isT&&list.length){_at=list.findIndex(x=>x.start>_nm);if(_at<0)_at=list.length}const _hm=(()=>{const h=_n.getHours()%12||12;return h+':'+String(_n.getMinutes()).padStart(2,'0')})();const _line=<View key="nowline" style={{flexDirection:'row',alignItems:'center',marginVertical:8,paddingHorizontal:6}}><View style={{backgroundColor:'#ff453a',borderRadius:999,paddingHorizontal:10,paddingVertical:3}}><Text style={{color:'#ffffff',fontSize:12,fontWeight:'800',textTransform:'none'}}>{_hm}</Text></View><View style={{flex:1,height:1.5,backgroundColor:'#ff453a'}}/></View>;const out=list.map((t,i)=><React.Fragment key={t.id}>{i===_at?_line:null}<View dataSet={{kztp:1}} style={T.kz?{borderRadius:12,paddingHorizontal:6,marginBottom:2,paddingLeft:selMode?34:6,backgroundColor:selIds.includes(t.id)?(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)'):'transparent'}:null}>{selMode?<View pointerEvents="none" style={{position:'absolute',left:8,top:0,bottom:0,justifyContent:'center'}}><View style={{width:20,height:20,borderRadius:10,borderWidth:selIds.includes(t.id)?0:1.5,borderColor:T.mu,backgroundColor:selIds.includes(t.id)?T.hi:'transparent',alignItems:'center',justifyContent:'center'}}>{selIds.includes(t.id)?<Feather name="check" size={13} color={T.onhi}/>:null}</View></View>:null}<TaskPill t={t} date={date} sm={selMode} onSel={()=>togSel(t.id)} onLong={()=>{if(!selMode){setSelMode(true);setSelIds([t.id]);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}else togSel(t.id)}}/></View></React.Fragment>);if(_at===list.length&&_at>0)out.push(_line);return out})()}
      {selMode&&T.kz&&pop===0?createPortal(<div data-noswipe="1" style={{position:'fixed',left:0,right:0,bottom:84,zIndex:60,display:'flex',justifyContent:'center',pointerEvents:'none'}}><div style={{pointerEvents:'auto',display:'flex',alignItems:'center',gap:6,padding:'8px 10px 8px 16px',borderRadius:999,backgroundColor:T.light?'#f2f2f6':'#1c1c1e',boxShadow:'0 10px 34px rgba(0,0,0,.45), 0 0 0 .5px rgba(255,255,255,.1)',animation:'kztd .3s ease both'}}><span style={{color:T.tx,fontSize:14,fontWeight:700,marginRight:8,fontFamily:'Inter,-apple-system,sans-serif'}}>{selIds.length} selected</span>{[['edit-2',()=>selIds.length&&editMRef.current&&editMRef.current.open(),T.tx],['skip-forward',()=>selIds.length&&jumpSelRef.current&&jumpSelRef.current.open(),T.tx],['trash-2',()=>{if(!selIds.length)return;kzConfirm({title:'Delete '+selIds.length+' task'+(selIds.length>1?'s':'')+'?',msg:'They will be removed – This can\'t be undone',ok:'Delete',onOk:()=>{set(p=>({tasks:p.tasks.filter(x=>!selIds.includes(x.id))}));exitSel()}})},'#ff453a'],['x',exitSel,T.mu]].map(([ic,fn,c])=><div key={ic} onClick={fn} style={{width:38,height:38,borderRadius:19,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',opacity:selIds.length||ic==='x'?1:.35}}><Feather name={ic} size={19} color={c}/></div>)}</div></div>,document.getElementById('root')||document.body):null}
      {T.kz&&!list.length?<Text style={{color:T.ct,fontSize:T.ios?16:15,fontWeight:T.ios?'600':'700',textAlign:'center',paddingTop:15.12,paddingBottom:16.6}}>No tasks added</Text>:null}
      {T.kz&&!list.length?<KzLine/>:null}
      </View>
      {T.kz?null:<Pill label="Jump tasks" style={{marginTop:2}}>{({close})=><JumpForm tasks={day} onJump={jump} close={close}/>}</Pill>}
    </Card>
</View>}

// ---------- Fitness
export const parseEx=lines=>{let sets=0,reps=0,vol=0;lines.forEach(l=>{const body=l.includes(':')?l.split(':').slice(1).join(':'):l;(body.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)/gi)||[]).forEach(m=>{const [r,w]=m.split(/[x×]/i).map(parseFloat);sets++;reps+=r;vol+=r*w})});return {sets,reps,vol}};
function WorkoutForm({date:d0,onSave,close,plan,onPlan}){
  const [date,setDate]=useState(d0);const [name,setName]=useState('');const [mg,setMg]=useState('');const [ex,setEx]=useState('');const [sv,setSv]=useState(false);
  const reset=()=>{setName('');setMg('');setEx('')};
  return <View>
    {!plan?<DateField date={date} setDate={setDate}/>:null}
    <FL>{plan?'Plan name':'Session name'}</FL><BF placeholder="Chest day" value={name} onChangeText={setName}/>
    <FL>Muscle group (optional)</FL><BF placeholder="Chest, back, legs" value={mg} onChangeText={setMg}/>
    <FL>Exercises, one per line</FL><Field multiline value={ex} onChangeText={setEx} placeholder="Bench press: 8x60, 8x60, 6x65" style={{minHeight:100,textAlignVertical:'top',textTransform:'uppercase'}}/>
    {!plan?<View><FL>Also save as a workout plan</FL><QChips items={[['n','No'],['y','Yes']]} on={sv?'y':'n'} onPress={k=>setSv(k==='y')}/></View>:null}
    <SaveRow onCancel={()=>{reset();close()}} onSave={()=>{if(!name.trim())return;const w={id:uid(),date,name:name.trim(),muscle:mg.trim(),ex:ex.split('\n').map(x=>x.trim()).filter(Boolean)};onSave(w);if(sv&&onPlan)onPlan(w);reset();close()}}/></View>}
function FoodForm({onSave,close}){const [n,setN]=useState('');const [k,setK]=useState('');const [p,setP]=useState('');const [c,setC]=useState('');const [f,setF]=useState('');
  return <View><FL>Food name</FL><BF placeholder="Rice, 1 cup" value={n} onChangeText={setN}/><FL>Calories</FL><BF keyboardType="numeric" placeholder="kcal" value={k} onChangeText={setK}/>
    <View style={{flexDirection:'row',gap:8}}>{[['Protein g',p,setP],['Carbs g',c,setC],['Fat g',f,setF]].map(([l,v,sv])=><View key={l} style={{flex:1}}><FL>{l}</FL><BF keyboardType="numeric" value={v} onChangeText={sv} placeholder="0"/></View>)}</View>
    <SaveRow onCancel={close} onSave={()=>{if(!n.trim())return;onSave({id:uid(),name:n.trim(),kcal:num(k),p:num(p),c:num(c),f:num(f)});setN('');setK('');setP('');setC('');setF('');close()}}/></View>}
function FoodBox({date,close}){
  const {s,set}=useStore();const [q,setQ]=useState('');const [nw,setNw]=useState(false);
  const list=s.foodLib.filter(f=>f.name.toLowerCase().includes(q.toLowerCase()));
  return <View><BF placeholder="Search my foods" value={q} onChangeText={setQ}/>
    <View style={{marginTop:10}}><Btn label="+ New food" onPress={()=>setNw(!nw)}/></View>
    {nw?<FoodForm close={()=>setNw(false)} onSave={f=>set(p=>({foodLib:[...p.foodLib,f]}))}/>:null}
    {list.length?list.map(f=><Row key={f.id} a={f.name.toUpperCase()} b={f.kcal+' KCAL'} onPress={()=>{set(p=>({foods:[...p.foods,{...f,id:uid(),date}]}));close()}}/>):<Cap style={{textAlign:'center',color:T.tx,marginVertical:12}}>No saved foods</Cap>}
    <View style={{marginTop:8}}><Btn label="Close" onPress={close}/></View></View>}
function MetricForm({onSave,close}){const [n,setN]=useState('');const [u,setU]=useState('');
  return <View><FL>Name</FL><BF placeholder="e.g. Waist" value={n} onChangeText={setN}/><FL>Unit</FL><BF placeholder="e.g. cm" value={u} onChangeText={setU}/>
    <SaveRow onCancel={close} onSave={()=>{if(!n.trim())return;onSave({id:uid(),name:n.trim(),unit:u.trim(),recs:[]});setN('');setU('');close()}}/></View>}
function MetricRow({m,date,onRec}){const [v,setV]=useState('');const last=m.recs[m.recs.length-1];
  return <Pill style={{marginBottom:T.ios?0:8}} label={m.name} headNode={({toggle,on})=>T.ios?<Pressable onPress={toggle} style={{paddingVertical:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={{color:T.tx,fontWeight:'600',fontSize:16}}>{m.name}</Text><Text style={{color:T.mu,fontWeight:'500',fontSize:15}}>{last?last.v+' '+m.unit:'No records'}</Text></Pressable>:<Pressable onPress={toggle} style={{paddingVertical:12,paddingHorizontal:14}}>
      <Text style={[{color:T.tx,fontWeight:'800',fontSize:14,textAlign:'center'},glow]}>{m.name.toUpperCase()}</Text><Text style={{color:T.mu,fontWeight:'700',fontSize:9,letterSpacing:1}}>{last?last.v+' '+m.unit:'NO RECORDS'}</Text></Pressable>}>
    {({close})=><View><FL>Value ({m.unit})</FL><BF keyboardType="numeric" value={v} onChangeText={setV} placeholder="0"/>
      {m.recs.slice(-5).reverse().map((r,i)=><Row key={i} a={r.date} b={r.v+' '+m.unit}/>)}
      <SaveRow onCancel={close} onSave={()=>{if(!v)return;onRec(num(v));setV('');close()}}/></View>}</Pill>}
export function Fitness({sub,date,setDate,seg}){
  const {s,set}=useStore();const goalRef=useRef();const [goal,setGoal]=useState(String(s.goal));
  const ws=s.workouts.filter(w=>w.date===date);const week=s.workouts.filter(w=>{const d=(new Date(date)-new Date(w.date))/864e5;return d>=0&&d<7});
  const vol=week.reduce((a,w)=>a+parseEx(w.ex||[]).vol,0);
  const [secs,setSecs]=useState(0);const [run,setRun]=useState(false);
  React.useEffect(()=>{if(!run)return;const i=setInterval(()=>setSecs(x=>x+1),1000);return()=>clearInterval(i)},[run]);
  if(sub===0)return <View>
    <Card><DatePill date={date} setDate={setDate} style={{marginBottom:10}}/>
      <Pill label="+ Log workout">{({close})=><WorkoutForm date={date} close={close} onSave={w=>set(p=>({workouts:[...p.workouts,w]}))} onPlan={w=>set(p=>({plans:[...p.plans,{...w,id:uid()}]}))}/>}</Pill>
      {ws.length?ws.map(w=><Pressable key={w.id} onLongPress={()=>set(p=>({workouts:p.workouts.filter(x=>x.id!==w.id)}))} style={{backgroundColor:T.row,borderWidth:1,borderColor:T.line,borderRadius:14,padding:12,marginTop:8}}>
        <Text style={[lbl(),glow]}>{w.name}{w.muscle?' · '+w.muscle:''}</Text>{(w.ex||[]).map((l,i)=><Text key={i} style={{color:T.mu,fontSize:11,marginTop:3}}>{l}</Text>)}</Pressable>)
        :<Cap style={{textAlign:'center',marginTop:10,color:T.tx}}>{date===ds(new Date())?'No workout logged':'No workout on this date'}</Cap>}</Card>
    <Card><Title>Workout stats overview</Title><Grid><Stat n={week.length} l="This week"/><Stat n={Math.round(vol)+' KG'} l="Week volume"/><Stat n={Math.min(7,new Set(week.map(w=>w.date)).size)+' Days'} l="Streak"/></Grid></Card>
    <Card><Title>Workout time</Title><Text style={[{color:T.tx,fontWeight:T.ios?'700':'800',fontSize:T.ios?44:34,textAlign:T.ios?'left':'center'},glow]}>{Math.floor(secs/60)}:{pad(secs%60)}</Text>
      <Cap style={{textAlign:T.ios?'left':'center',marginVertical:8}}>{run?'Running':secs?'Paused':'Not started'}</Cap>
      <View style={{flexDirection:'row',gap:8}}><Btn style={{flex:1}} small label={run?'Pause':'Start'} onPress={()=>setRun(!run)}/><Btn style={{flex:1}} small label="Reset" onPress={()=>{setRun(false);setSecs(0)}}/></View></Card>
    <Pill label={'Saved workout plans · '+s.plans.length} style={{marginBottom:12}}>{({close})=><View>
      <Pill label="+ New workout plan" small style={{marginBottom:8}}>{({close:c2})=><WorkoutForm plan date={date} close={c2} onSave={w=>set(p=>({plans:[...p.plans,w]}))}/>}</Pill>
      {s.plans.map(p=><Pressable key={p.id} onPress={()=>{set(x=>({workouts:[...x.workouts,{...p,id:uid(),date}]}));close()}} onLongPress={()=>set(x=>({plans:x.plans.filter(y=>y.id!==p.id)}))} style={{paddingVertical:8}}><Text style={[lbl(),glow]}>{p.name}</Text><Cap>Tap to add to this day · hold to delete</Cap></Pressable>)}
      {!s.plans.length?<Cap style={{textAlign:'center',color:T.tx,marginTop:6}}>Build a plan once, then add it to any day</Cap>:null}</View>}</Pill></View>;
  if(sub===1){const fs=s.foods.filter(f=>f.date===date);const k=fs.reduce((a,f)=>a+f.kcal,0);const m=x=>fs.reduce((a,f)=>a+(f[x]||0),0);
    const sg=null;
    if(seg==='Foods')return <View>{sg}<Card><Pill label="+ New food" style={{marginBottom:8}}>{({close})=><FoodForm close={close} onSave={f=>set(p=>({foodLib:[...p.foodLib,f]}))}/>}</Pill>
      {s.foodLib.length?s.foodLib.map(f=><Row key={f.id} a={f.name.toUpperCase()} b={f.kcal+' KCAL'} onPress={()=>set(p=>({foodLib:p.foodLib.filter(x=>x.id!==f.id)}))}/>):<Empty>No saved foods</Empty>}</Card></View>;
    return <View>{sg}<Card><DatePill date={date} setDate={setDate} style={{marginBottom:10}}/>
      <Pill label="+ Add food">{({close})=><FoodBox date={date} close={close}/>}</Pill>
      <Pill ref={goalRef} chip small style={T.ios?{marginTop:10}:{alignSelf:'center',width:150,marginTop:10}} label="Daily goal">{({close})=><View><FL>Daily calorie goal</FL><BF keyboardType="numeric" placeholder="Calories per day" value={goal} onChangeText={setGoal}/>
        <SaveRow onCancel={close} onSave={()=>{if(num(goal)>0)set({goal:num(goal)});close()}}/></View>}</Pill>
      {fs.length?fs.map(f=><Row key={f.id} a={f.name.toUpperCase()} b={f.kcal+' KCAL'} onPress={()=>set(p=>({foods:p.foods.filter(x=>x.id!==f.id)}))}/>):<Cap style={{textAlign:'center',marginTop:10,color:T.tx}}>{date===ds(new Date())?'Nothing logged':'No food logged'}</Cap>}</Card>
      <Card><Title>Calories stats overview</Title><Grid><Stat n={k} l="Eaten"/><Stat n={s.goal} l="Goal"/><Stat n={Math.max(0,s.goal-k)} l="Left"/><Stat n={m('p')+'G'} l="Protein"/><Stat n={m('c')+'G'} l="Carbs"/><Stat n={m('f')+'G'} l="Fat"/></Grid></Card></View>}
  if(sub===2)return <View><Pill label="+ Add metric" style={{marginBottom:10}}>{({close})=><MetricForm close={close} onSave={m=>set(p=>({metrics:[...p.metrics,m]}))}/>}</Pill>
    <Card style={{padding:8}}>{s.metrics.map(m=><MetricRow key={m.id} m={m} date={date} onRec={v=>set(p=>({metrics:p.metrics.map(x=>x.id===m.id?{...x,recs:[...x.recs,{date,v}]}:x)}))}/>)}</Card></View>;
  const all=s.workouts;const pe=all.map(w=>parseEx(w.ex||[]));const sets=pe.reduce((a,x)=>a+x.sets,0),reps=pe.reduce((a,x)=>a+x.reps,0),v=pe.reduce((a,x)=>a+x.vol,0);
  const kc=s.foods.reduce((a,f)=>a+f.kcal,0);const days=new Set(s.foods.map(f=>f.date)).size;
  if(T.kz)return <FitnessStats s={s} date={date}/>;
  if(false){const wp=Math.min(100,all.length*10),cp=Math.min(100,days?kc/days/(s.goal||1)*100:0);const ad=new Set(all.map(w=>w.date)).size;
    return <View>
      <Hero label="Workout sessions" value={all.length} pct={wp} color="#ff9f0a" left={Math.round(wp)+'%'} right={ad+' active days'}/>
      <Tiles items={[['Sets',sets,'#ff9f0a'],['Reps',reps,'#ff9f0a'],['Exercises',all.reduce((a,w)=>a+(w.ex||[]).length,0),'#ff9f0a']]}/>
      <Group title="Workout" rows={[['Total volume',Math.round(v)+' kg'],['Average per session',(all.length?Math.round(v/all.length):0)+' kg']]}/>
      <Hero style={{marginTop:22}} label="Calories per day" value={days?Math.round(kc/days):0} pct={cp} color="#30d158" left={Math.round(cp)+'% of goal'} right={'Goal '+s.goal+' kcal'}/>
      <Group title="Totals" rows={[['Total kcal',kc],['Days logged',days],['Daily goal',s.goal+' kcal']]}/>
      {s.metrics.map(m=><Group key={m.id} title={m.name+' ('+m.unit+')'} rows={[['Latest',m.recs.length?m.recs[m.recs.length-1].v:'—'],['Records',m.recs.length]]}/>)}
    </View>}
  return <Card><Title style={{textAlign:'left'}}>Workout</Title><Ring pc={Math.min(100,all.length*10)} big={all.length} sub="Sessions"/>
    <Grid cols={4}><Stat n={new Set(all.map(w=>w.date)).size} l="Active days"/><Stat n={sets} l="Sets"/><Stat n={reps} l="Reps"/><Stat n={all.reduce((a,w)=>a+(w.ex||[]).length,0)} l="Exercises"/></Grid>
    <Sec>Summary</Sec><Row a="Total volume" b={Math.round(v)+' KG'}/><Row a="Average per session" b={all.length?Math.round(v/all.length):0}/>
    <Title style={{textAlign:'left',marginTop:18}}>Calories</Title><Ring pc={Math.min(100,days?kc/days/(s.goal||1)*100:0)} big={days?Math.round(kc/days):0} sub="Average kcal per day"/>
    <Sec>Totals</Sec><Row a="Total kcal" b={kc}/><Row a="Daily goal" b={s.goal+' KCAL'}/>
    <Title style={{textAlign:'left',marginTop:18}}>Body metrics</Title>{s.metrics.map(m=><View key={m.id}><Sec>{m.name} ({m.unit})</Sec><Row a="Latest" b={m.recs.length?m.recs[m.recs.length-1].v:0}/><Row a="Records" b={m.recs.length}/></View>)}</Card>}

// ---------- Money
function TxForm({date:d0,onSave,close}){const [t,setT]=useState('out');const [a,setA]=useState('');const [c,setC]=useState('');const [n,setN]=useState('');const [date,setDate]=useState(d0);
  return <View><FL>Type</FL><QChips items={[['out','Spent'],['in','Received']]} on={t} onPress={setT}/>
    <FL>Amount (₹)</FL><BF keyboardType="numeric" placeholder="0" value={a} onChangeText={setA}/><FL>Category</FL><BF placeholder="Food, travel, pocket money" value={c} onChangeText={setC}/>
    <FL>Note (optional)</FL><BF value={n} onChangeText={setN}/><DateField date={date} setDate={setDate}/>
    <SaveRow onCancel={close} onSave={()=>{if(!num(a))return;onSave({id:uid(),date,type:t,amt:num(a),cat:c.trim(),note:n.trim()});setA('');setC('');setN('');close()}}/></View>}
export function Money({sub,date,setDate}){
  const {s,set}=useStore();const mk=date.slice(0,7);const mo=s.tx.filter(t=>t.date.slice(0,7)===mk);
  const inc=mo.filter(t=>t.type==='in').reduce((a,t)=>a+t.amt,0),out=mo.filter(t=>t.type==='out').reduce((a,t)=>a+t.amt,0);
  const bal=s.tx.reduce((a,t)=>a+(t.type==='in'?t.amt:-t.amt),0);const mn=['December','January','February','March','April','May','June','July','August','September','October','November'][(+mk.slice(5))%12];
  const f=n=>'₹'+Math.round(n).toLocaleString('en-IN');
  if(sub===1){const cat={};s.tx.filter(t=>t.type==='out').forEach(t=>cat[t.cat||'Other']=(cat[t.cat||'Other']||0)+t.amt);
    const big=Math.max(0,...s.tx.filter(t=>t.type==='out').map(t=>t.amt));
    if(T.kz)return <MoneyStats s={s} date={date}/>;
    if(false){const sp=inc?out/inc*100:out?100:0;const cats=Object.entries(cat).sort((a,b)=>b[1]-a[1]);const tot=cats.reduce((a,x)=>a+x[1],0)||1;
      return <View>
        <Hero label="Net balance" value={f(inc-out)} pct={sp} color={sp>100?'#ff453a':'#30d158'} left={Math.round(sp)+'% spent'} right={f(out)+' of '+f(inc)}/>
        <Tiles items={[['Income',f(inc),'#30d158'],['Spent',f(out),'#ff453a'],['Txns',s.tx.length,'#0a84ff']]}/>
        <Group title="Summary" rows={[['Average per day',f(out/30)],['Biggest spend',f(big)],['Transactions',s.tx.length]]}/>
        <ShareRows title="Spent by category" color="#ff453a" rows={cats.map(([c,v])=>[c,f(v),v/tot])}/>
      </View>}
    return <Card><Cap style={{color:T.tx}}>Money</Cap><Ring pc={inc?out/inc*100:out?100:0} big={f(inc-out)} sub="Net balance" sub2={f(out)+' spent of '+f(inc)}/>
      <Grid><Stat n={f(inc)} l="Income"/><Stat n={f(out)} l="Spent"/><Stat n={s.tx.length} l="Txns"/></Grid>
      <Sec>Summary</Sec><Row a="Average per day" b={f(out/30)}/><Row a="Biggest spend" b={f(big)}/><Row a="Transactions" b={s.tx.length}/>
      <Sec>Spent by category</Sec>{Object.keys(cat).length?Object.keys(cat).map(c=><Row key={c} a={c} b={f(cat[c])}/>):<Row a="—" b=""/>}</Card>}
  const days=[...Array(7)].map((_,i)=>{const k=addDays(date,-6+i);return {l:'SMTWTFS'[new Date(k+'T00:00:00').getDay()],v:s.tx.filter(t=>t.date===k&&t.type==='out').reduce((a,t)=>a+t.amt,0)}});const mx=Math.max(1,...days.map(d=>d.v));
  const dayTx=s.tx.filter(t=>t.date===date);
  return <View><Card><DatePill date={date} setDate={setDate} style={{marginBottom:6}}/><Title>Transactions :</Title>
    <Pill label="+ Add transaction">{({close})=><TxForm date={date} close={close} onSave={t=>set(p=>({tx:[...p.tx,t]}))}/>}</Pill>
    {dayTx.length?dayTx.map(t=><Row key={t.id} a={(t.cat||'Other').toUpperCase()+(t.note?' · '+t.note:'')} b={(t.type==='in'?'+':'-')+f(t.amt)} onPress={()=>set(p=>({tx:p.tx.filter(x=>x.id!==t.id)}))}/>):<Cap style={{textAlign:'center',marginTop:10,color:T.tx}}>{date===ds(new Date())?'Nothing logged':'Nothing logged on this date'}</Cap>}</Card>
    <Card><Title>Money stats overview</Title><Grid><Stat n={f(bal)} l="Balance"/><Stat n={f(inc)} l={'In · '+mn}/><Stat n={f(out)} l={'Out · '+mn}/></Grid></Card>
    <Card><Title>Last 7 days</Title><View style={{flexDirection:'row',alignItems:'flex-end',height:90,gap:6}}>{days.map((d,i)=><View key={i} style={{flex:1,alignItems:'center'}}>
      <View style={{width:'100%',height:2+d.v/mx*60,backgroundColor:T.tx,borderRadius:2}}/><Cap style={{marginTop:6}}>{d.l}</Cap></View>)}</View></Card></View>}

// ---------- Full-screen task view + "now playing" task bar
let _otid=null;const _osubs=new Set();
let _tdir=null;let _tfEl=null;let _tfBar=null;let _bt=0;const clipTf=(r,ty,bt)=>{try{const H=r.offsetHeight||window.innerHeight||844;r.style.clipPath=(ty<=0||bt>=(window.innerHeight||844)-20)?'':'inset(-90px 0 '+Math.round(Math.min(H,Math.max(0,ty)*H/Math.max(1,bt)))+'px 0)'}catch(e){}};export const openTaskFull=(id,dir)=>{_tdir=dir||null;_otid=id;_osubs.forEach(f=>f())};
let _tfast=false;export const closeTaskFull=()=>{_otid=null;_osubs.forEach(f=>f())};const closeTaskFullFast=()=>{_tfast=true;closeTaskFull()};
const useOT=()=>{const [,f]=useState(0);useEffect(()=>{const g=()=>f(x=>x+1);_osubs.add(g);return()=>_osubs.delete(g)},[]);return _otid};
const tkAbs=t=>{try{const [y,m,d]=String(t.date).split('-').map(Number);return new Date(y,m-1,d).getTime()+(t.start||0)*60000}catch(e){return 0}};
const tkCol=t=>t.status==='done'?'#22c55e':t.status==='running'?'#fbbf24':(t.status==='pending'&&tkAbs(t)<=Date.now())?'#e5383b':T.hi;
const tkClk=ms=>{const q=Math.max(0,Math.floor(ms/1000)),h=Math.floor(q/3600),m=Math.floor(q%3600/60),s=q%60;const p=n=>String(n).padStart(2,'0');return h?h+':'+p(m)+':'+p(s):p(m)+':'+p(s)};
const tkRun=t=>{const dm=t.end!=null?Math.max(1,t.end-t.start):0;const ref=t.paused&&t.pAt?t.pAt:Date.now();const el=t.aStart?Math.max(0,ref-t.aStart):0;const pc=t.status==='done'?100:t.status==='running'&&dm?Math.min(100,el/60000/dm*100):0;return {dm,el,pc,left:dm*60000-el}};
const tkUpd=(set,id,fn)=>set(p=>({tasks:p.tasks.map(x=>{if(x.id!==id)return x;const n=fn(x);return {...x,...n,hist:[...(x.hist||[]),snap(x)].slice(-20),redo:[]}})}));
const tkAct=(set,t)=>{const now=Date.now();const u=fn=>tkUpd(set,t.id,fn);return {
  start:()=>u(x=>({...shiftNow(x),status:'running',aStart:now,aEnd:null,paused:false,pAt:null})),
  pause:()=>u(x=>({paused:true,pAt:now})),
  resume:()=>u(x=>({paused:false,pAt:null,aStart:(x.aStart||now)+(now-(x.pAt||now))})),
  done:()=>u(x=>x.status==='running'?{status:'done',aEnd:x.paused&&x.pAt?x.pAt:now,paused:false,pAt:null}:{status:'done',aStart:x.aStart||null,aEnd:now}),
  reset:()=>u(x=>({status:'pending',aStart:null,aEnd:null,paused:false,pAt:null,...(x.oS!=null?{start:x.oS,end:x.oE,date:x.oD||x.date,oS:null,oE:null,oD:null}:{})}))}};

const _gh={prev:null,next:null};
function TFBody({t,out,ghost}){
  const isRun=t.status==='running';
  React.useLayoutEffect(()=>{if(ghost)return;const rb=()=>{try{return document.querySelector('[data-kztmini]')}catch(e){return null}};if(isRun&&!(_tdir==='u'&&!window.__kzTh)){const b=rb();if(b){b.style.transition='none';b.style.opacity='0'}}return()=>{const b=rb();if(b){b.style.transition='none';b.style.opacity=''}}},[isRun]);
  const inAnim=useRef(null);
  if(!ghost&&typeof document!=='undefined'){try{const bm=document.querySelector('[data-kzmini]');const v=bm?Math.round(bm.getBoundingClientRect().bottom):0;if(v>200&&v<=window.innerHeight)_bt=v;else if(!bm)_bt=window.innerHeight}catch(e){}if(_tdir==='u'&&window.__kzBt0>200)_bt=window.__kzBt0;if(!isRun)_bt=window.innerHeight}
  if(inAnim.current==null)inAnim.current=(_bt&&_bt<(typeof window!=='undefined'?window.innerHeight:844)-20)?'kztfin':'kzpopin';
  const {s:st,set}=useStore();const [,tk]=useState(0);useEffect(()=>{const i=setInterval(()=>tk(x=>x+1),1000);return()=>clearInterval(i)},[]);
  const ref=useRef(null);const editR=useRef(null);const [nt,setNt]=useState(t.note||'');const sw=useRef(false);
  useEffect(()=>{kzPopFixSoon()},[]);
  useEffect(()=>{const r=ref.current;if(!r)return;if(ghost){_gh[ghost]=r;return()=>{if(_gh[ghost]===r)_gh[ghost]=null}}_tfEl=r;try{const bm=document.querySelector('[data-kzmini]');_bt=bm?Math.round(bm.getBoundingClientRect().bottom):window.innerHeight;if(!(_bt>200&&_bt<=window.innerHeight))_bt=window.innerHeight}catch(e){_bt=window.innerHeight}if(_tdir==='u'&&window.__kzBt0>200)_bt=window.__kzBt0;if(!isRun)_bt=window.innerHeight;if(_tdir==='u')r.style.borderRadius='0px';const _un=()=>{if(_tfEl===r)_tfEl=null};const _sd=swipeDown(r,{canStart:el=>!scrolledDown(el,r),move:dy=>{r.style.transition='none';r.style.borderRadius='0px';r.style.transform='translateY('+Math.min(dy,_bt)+'px)';clipTf(r,Math.min(dy,_bt),_bt)},release:(d)=>{r.style.transition='transform .4s cubic-bezier(.32,.72,0,1),clip-path .4s cubic-bezier(.32,.72,0,1)';if(d){sw.current=true;r.style.animation='none';r.style.borderRadius='0px';r.style.transform='translateY('+_bt+'px)';clipTf(r,_bt,_bt);setTimeout(()=>{try{const rb=document.querySelector('[data-kztmini]');if(rb){rb.style.transition='none';rb.style.opacity=''}}catch(e){}r.style.opacity='0';closeTaskFullFast()},400)}else{r.style.transform='';r.style.clipPath='inset(-90px 0 0px 0)';setTimeout(()=>{r.style.clipPath=''},400);setTimeout(()=>{r.style.borderRadius=''},400)}},min:90});return()=>{_un();if(typeof _sd==='function')_sd()}},[]);
  const nbR=useRef(null);nbR.current=(()=>{const l=(st.tasks||[]).filter(x=>x.date===t.date).sort((a,b)=>(a.start||0)-(b.start||0));const k=l.findIndex(x=>x.id===t.id);return {prev:k>0?l[k-1].id:null,next:k>=0&&k<l.length-1?l[k+1].id:null}})();
  useEffect(()=>{const r=ref.current;if(!r||ghost)return;let x0=0,y0=0,on=false,lock=false,dxl=0;const nb=d=>d<0?nbR.current.next:nbR.current.prev;
    const ts=e=>{const q=e.touches[0];x0=q.clientX;y0=q.clientY;on=true;lock=false;dxl=0};
    const tm=e=>{if(!on)return;const q=e.touches[0];const dx=q.clientX-x0,dy=q.clientY-y0;if(!lock){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3)lock=true;else return}dxl=dx;r.style.transition='none';r.style.animation='none';r.style.borderRadius='0px';r.style.transform='translateX('+(nb(dx)?dx:dx*.3)+'px)';const W=window.innerWidth||390;[['next',dx+W],['prev',dx-W]].forEach(([k,v])=>{const g=_gh[k];if(g){g.style.transition='none';g.style.transform='translateX('+v+'px)'}})};
    const te=e=>{if(!on)return;on=false;if(!lock)return;lock=false;const n=nb(dxl);const W=window.innerWidth||390;
      if(n&&Math.abs(dxl)>W*.28){sw.current=true;const tr='transform .22s cubic-bezier(.32,.72,0,1)';r.style.transition=tr;r.style.transform='translateX('+(dxl<0?-W:W)+'px)';const g=_gh[dxl<0?'next':'prev'];if(g){g.style.transition=tr;g.style.transform='translateX(0px)'}setTimeout(()=>openTaskFull(n,'n'),210)}
      else{const tr='transform .3s cubic-bezier(.32,.72,0,1)';r.style.transition=tr;r.style.transform='';const W2=window.innerWidth||390;[['next',W2],['prev',-W2]].forEach(([k,v])=>{const g=_gh[k];if(g){g.style.transition=tr;g.style.transform='translateX('+v+'px)'}});setTimeout(()=>{r.style.borderRadius=''},300)}};
    r.addEventListener('touchstart',ts,{passive:true});r.addEventListener('touchmove',tm,{passive:true});r.addEventListener('touchend',te,{passive:true});r.addEventListener('touchcancel',te,{passive:true});return()=>{r.removeEventListener('touchstart',ts);r.removeEventListener('touchmove',tm);r.removeEventListener('touchend',te);r.removeEventListener('touchcancel',te)}},[]);
  const col=tkCol(t),{dm,el,pc,left}=tkRun(t),A=tkAct(set,t);const hap=()=>{try{navigator.vibrate&&navigator.vibrate(9)}catch(e){}};
  const late=t.status==='pending'&&tkAbs(t)<=Date.now();const lab=t.status==='done'?'Done':t.status==='running'?(t.paused?'Paused':'Ongoing'):late?(Date.now()-tkAbs(t)>dm*60000&&dm?'Missed':'Late'):'Upcoming';
  const big=t.status==='done'?fmtDur(t.aStart&&t.aEnd?(t.aEnd-t.aStart)/60000:dur(t)).toLowerCase():t.status==='running'?(left>=0?tkClk(left):'+'+tkClk(-left)):tkClk(Math.abs(tkAbs(t)-Date.now()));
  const cap=t.status==='done'?'time taken':t.status==='running'?(left>=0?'left':'over time'):late?'late':'starts in';
  const onc=col===T.hi?T.onhi:(col==='#e5383b'?'#fff':'#0a0a0a');const cin=lab==='Upcoming'?'#0a0a0a':onc;const bc=lab==='Upcoming'?'#ffffff':col;const bcon=lab==='Upcoming'?'#0a0a0a':onc;const [view,setView]=useState(null);const [menu,setMenu]=useState(false);const [mOut,setMOut]=useState(false);const closeM=fn=>{setMOut(true);setTimeout(()=>{setMenu(false);setMOut(false);if(fn)fn()},230)};
  const cb=T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)';
  const hasU=!!(t.hist&&t.hist.length),hasR=!!(t.redo&&t.redo.length);
  const undo=()=>{if(hasU)set(p=>({tasks:p.tasks.map(x=>x.id===t.id&&x.hist&&x.hist.length?{...x,...x.hist[x.hist.length-1],hist:x.hist.slice(0,-1),redo:[...(x.redo||[]),snap(x)]}:x)}))};
  const redo=()=>{if(hasR)set(p=>({tasks:p.tasks.map(x=>x.id===t.id&&x.redo&&x.redo.length?{...x,...x.redo[x.redo.length-1],redo:x.redo.slice(0,-1),hist:[...(x.hist||[]),snap(x)]}:x)}))};
  const del=()=>kzConfirm({title:'Delete task?',msg:'"'+t.title+'" will be removed – This can\'t be undone',ok:'Delete',onOk:()=>{closeTaskFull();setTimeout(()=>set(p=>({tasks:p.tasks.filter(x=>x.id!==t.id)})),300)}});
  const mainIc=t.status==='running'?(t.paused?'play':'pause'):t.status==='done'?'refresh':'play';
  const mainFn=t.status==='running'?(t.paused?A.resume:A.pause):t.status==='done'?A.reset:A.start;
  const lay=(st.look&&st.look.tfl)||'timer';const up=lab==='Upcoming';const kb=up?'up':t.status==='done'?'done':t.status==='running'?'run':'miss';
  const bgc={up:T.hi,run:'#e0a912',done:'#1fa84f',miss:'#c9302f'}[kb];const _dk=up&&T.onhi!=='#ffffff';const barBg=up?(_dk?'rgba(0,0,0,.14)':'rgba(255,255,255,.28)'):'rgba(0,0,0,.12)';const ink=up?T.onhi:'#0a0a0a',soft=up?(/^#[0-9a-f]{6}$/i.test(T.onhi)?T.onhi+'b3':T.onhi):'#6e6e73';
  const ac=up?T.onhi:col;const acT={up:T.onhi,run:'#b45309',done:'#15803d',miss:'#dc2626'}[kb];
  const mt=ms=>{const d=new Date(ms);return cl(d.getHours()*60+d.getMinutes())};const dd=m=>m<1?Math.max(1,Math.round(m*60))+'s':fmtDur(m).toLowerCase();
  const sS=t.oS!=null?t.oS:t.start,sE=t.oS!=null?t.oE:t.end;const sd=sE!=null&&sS!=null?sE-sS:null;const ad=t.aStart&&t.aEnd?(t.aEnd-t.aStart)/60000:null;
  const red=kb==='miss';const _L=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h||'');if(!m)return null;const v=[0,2,4].map(i=>{const c=parseInt(m[1].substr(i,2),16)/255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};const _a=_L(T.hi),_b=_L(bgc);const _ok=_a==null||_b==null||(Math.max(_a,_b)+.05)/(Math.min(_a,_b)+.05)>=2.2;const ci=up?T.onhi:(_ok?T.hi:onc);const cs=ci;const ct=/^#[0-9a-f]{6}$/i.test(T.hi)?T.hi+'40':'rgba(128,128,128,.3)';const cardBg=up?T.hi:col;
  const tm1={color:cs,fontSize:14,fontWeight:'700',marginTop:3,textTransform:'none'};
  const ib=(on,ic,fn,lb)=><Pressable key={lb} onPress={()=>{hap();fn()}} hitSlop={8} style={{alignItems:'center',width:70}}><View style={{width:50,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',backgroundColor:on?ci:'transparent'}}><Ionicons name={ic} size={24} color={on?bgc:ci}/></View></Pressable>;
  const side=(ic,fn,on)=><Pressable onPress={()=>{hap();fn()}} hitSlop={12} style={{padding:4,opacity:on?1:.3}}><Ionicons name={ic} size={32} color={ci}/></Pressable>;
  const labJ=<Text style={{color:ci,fontSize:12,fontWeight:'800',letterSpacing:.6,textTransform:'uppercase'}}>{lab}</Text>;
  const l1=cl(t.start)+(t.end!=null?' – '+cl(t.end):'')+' · '+(t.status==='running'?(left>=0?tkClk(left)+' left':tkClk(-left)+' over'):(late?'late ':'in ')+big);
  const infoJ=t.status==='done'?<View><Text style={tm1}>{'Scheduled  '+(sS!=null?cl(sS)+(sE!=null?' – '+cl(sE):''):'–')+(sd!=null?' · '+dd(sd):'')}</Text><Text style={tm1}>{'Actual  '+(t.aStart?mt(t.aStart):'–')+(t.aEnd?' – '+mt(t.aEnd):'')+(ad!=null?' · '+dd(ad):'')}</Text></View>:<Text style={tm1}>{l1}</Text>;
  const progJ=t.status==='running'?<View style={{height:6,borderRadius:3,backgroundColor:'rgba(0,0,0,.3)',overflow:'hidden',marginTop:12}}><View style={{height:6,width:Math.min(100,pc)+'%',backgroundColor:'#fbbf24',borderRadius:3}}/></View>:null;
  const titleJ=(sz,n)=><Text numberOfLines={n||2} style={{color:ci,fontSize:sz,fontWeight:'800',letterSpacing:-sz*.03,lineHeight:Math.round(sz*1.08),marginTop:4,textTransform:'none'}}>{t.title}</Text>;
  const bodyTimer=<><View>{labJ}{titleJ(26)}</View><View style={{flex:1,alignItems:'center',justifyContent:'center'}}><Text style={{color:ci,fontSize:72,fontWeight:'800',letterSpacing:-3,textTransform:'none'}}>{t.status==='done'&&ad!=null?dd(ad):big}</Text><Text style={{color:cs,fontSize:14,fontWeight:'700',marginTop:6,textTransform:'none'}}>{cap}</Text></View>{infoJ}{progJ}</>;
  const pp=t.status==='done'?100:t.status==='pending'?0:Math.min(86,Math.max(14,pc));
  const bodyLine=<><View>{labJ}{titleJ(30)}<Text style={tm1}>{t.status==='done'?'finished':l1}</Text></View>
    <View style={{flex:1,marginTop:20,marginBottom:t.status==='done'?64:12,marginLeft:4}}>
      <View style={{position:'absolute',left:7,top:8,bottom:8,width:3,borderRadius:2,backgroundColor:ct}}/>
      <View style={{position:'absolute',left:7,top:8,width:3,borderRadius:2,backgroundColor:ci,height:'calc((100% - 16px) * '+(pp/100)+')'}}/>
      {[[cl(t.start),'Start',0],[t.status==='running'?tkClk(el):null,'Now',pp],[t.end!=null?cl(t.end):null,t.status==='done'?'Done':'End',100]].map(([sub,nm,p],i)=>{if(i===1&&t.status!=='running')return null;return <View key={i} style={{position:'absolute',left:0,top:'calc((100% - 16px) * '+(p/100)+')',flexDirection:'row',alignItems:'center'}}>
        <View style={{width:17,height:17,borderRadius:9,backgroundColor:i===1||(i===2&&t.status==='done')?ci:'transparent',borderWidth:3,borderColor:p<=pp&&!(i===2&&t.status!=='done')?ci:ct}}/>
        <View style={{marginLeft:16}}><Text style={{color:ci,fontSize:i===1?17:15,fontWeight:'800',textTransform:'none'}}>{nm}</Text>{sub?<Text style={{color:cs,fontSize:12,fontWeight:'600',textTransform:'none'}}>{sub}</Text>:null}</View></View>})}</View>
    {t.status==='done'?<View style={{position:'absolute',left:18,right:18,bottom:18}}>{infoJ}</View>:null}</>;
  const bodyPoster=<><View style={{position:'absolute',right:-30,bottom:50,opacity:.1}}><Feather name={taskIcon(t.title)} size={280} color={ci}/></View><View style={{zIndex:1}}>{labJ}<Text numberOfLines={3} style={{color:ci,fontSize:50,fontWeight:'800',letterSpacing:-2,lineHeight:50,marginTop:10,textTransform:'none'}}>{t.title}</Text></View><View style={{flex:1}}/><View style={{zIndex:1}}>{infoJ}{progJ}</View></>;
  const bodyJ=lay==='timeline'?bodyLine:lay==='poster'?bodyPoster:bodyTimer;
  const pa=T.light?'#ffffff':'#000000';const popBorder=up?'rgba(0,0,0,.14)':col+'59';
  return <div ref={ref} data-noswipe="1" style={{'--kzbt':(_bt||window.innerHeight)+'px','--kzh':window.innerHeight+'px',position:'fixed',left:0,top:0,right:0,bottom:0,zIndex:ghost?89:90,pointerEvents:ghost?'none':undefined,transform:ghost?'translateX('+(ghost==='next'?'110%':'-110%')+')':(_tdir==='u'?'translateY(100%)':undefined),visibility:(!ghost&&_tdir==='u')?'hidden':undefined,display:'flex',flexDirection:'column',overflow:'visible',backgroundColor:bgc,transition:'background-color .4s ease',animation:ghost||sw.current?'none':(_tdir&&!out)?((_tdir==='n'||_tdir==='u')?'none':(_tdir==='r'?'kzslr':'kzsll')+' .34s cubic-bezier(.32,.72,0,1) backwards'):out?(inAnim.current==='kztfin'?'kztfout':'kzpopout')+' .4s cubic-bezier(.32,.72,0,1) forwards':inAnim.current+' .7s cubic-bezier(.32,.72,0,1) backwards',fontFamily:'Inter,-apple-system,system-ui,sans-serif'}}>
    {!ghost&&t.status==='running'?<div ref={e=>{_tfBar=e}} style={{position:'absolute',left:0,top:-64,right:0,height:64,zIndex:30,textTransform:'none',background:'#fbbf24',borderTopLeftRadius:18,borderTopRightRadius:18,pointerEvents:'none',display:'flex',alignItems:'center',paddingLeft:18,overflow:'hidden',}}>
      <div style={{width:42,height:42,borderRadius:12,background:'rgba(0,0,0,.12)',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',flexShrink:0}}>{t.img?<img src={t.img} style={{width:42,height:42,objectFit:'cover'}}/>:<Feather name={taskIcon(t.title)} size={19} color="#0a0a0a"/>}</div>
      <div style={{flex:1,marginLeft:12,minWidth:0}}><div dir="auto" style={{color:'#0a0a0a',fontWeight:600,fontSize:15,textTransform:'none',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{t.title}</div><div dir="auto" style={{color:'rgba(0,0,0,.6)',fontSize:12,marginTop:2,textTransform:'none'}}>{(dm?(left>=0?tkClk(left)+' left':'over by '+tkClk(-left)):'running')+(dm?' · '+Math.round(pc)+'%':'')}</div></div>
      <div style={{width:44,display:'flex',justifyContent:'center'}}><Ionicons name={t.paused?'play':'pause'} size={26} color="#0a0a0a"/></div><div style={{width:44,display:'flex',justifyContent:'center',marginRight:10}}><Ionicons name="checkmark" size={28} color="#0a0a0a"/></div><div style={{position:'absolute',left:0,right:0,bottom:2,height:1,background:/^#[0-9a-f]{6}$/i.test(st.look.accent)?st.look.accent+'59':'rgba(0,0,0,.35)'}}/><div style={{position:'absolute',left:0,right:0,bottom:0,height:2,background:'rgba(0,0,0,.3)'}}><div style={{height:2,width:Math.min(100,pc)+'%',background:'#fbbf24'}}/></div></div>:null}
    <View style={{alignItems:'center',paddingTop:'max(env(safe-area-inset-top),24px)'}}><Pressable onPress={closeTaskFull} hitSlop={{top:12,bottom:14,left:60,right:60}}><View style={{width:60,height:5,borderRadius:3,backgroundColor:ci,opacity:.3}}/></Pressable></View>
    {view==='notes'?<View style={{flex:1,paddingTop:14}}>
        <View style={{flexDirection:'row',alignItems:'center',paddingHorizontal:24,marginBottom:6}}>
          <View style={{width:56,height:56,borderRadius:12,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{t.img?<Image source={{uri:t.img}} style={{width:56,height:56}}/>:<Feather name={taskIcon(t.title)} size={24} color={ink}/>}</View>
          <View style={{flex:1,marginLeft:12}}><Text numberOfLines={1} style={{color:ci,fontSize:18,fontWeight:'700',textTransform:'none'}}>{t.title}</Text><Text numberOfLines={1} style={{color:ci,opacity:.7,fontSize:15,fontWeight:'600',textTransform:'none'}}>{lab}</Text></View></View>
        <ScrollView style={{flex:1}} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:26,paddingTop:14,paddingBottom:20}}>
          <TextInput value={nt} onChangeText={v=>{setNt(v);set(p=>({tasks:p.tasks.map(x=>x.id===t.id?{...x,note:v}:x)}))}} placeholder="Write your notes here" placeholderTextColor={cs} multiline style={{color:ci,fontSize:22,fontWeight:'700',lineHeight:32,minHeight:260,textTransform:'none',textAlignVertical:'top'}}/></ScrollView></View>
    :<View style={{flex:1,paddingHorizontal:16,paddingTop:10}}>
        <View style={{flexDirection:'row',justifyContent:'flex-end',marginBottom:10}}><Pressable onPress={()=>{if(menu)closeM();else setMenu(true)}} hitSlop={10} style={{width:34,height:34,borderRadius:17,backgroundColor:barBg,alignItems:'center',justifyContent:'center'}}><Feather name="more-horizontal" size={19} color={ci}/></Pressable></View>
        <View style={{flex:1,paddingHorizontal:8,paddingBottom:16,overflow:'hidden'}}>{bodyJ}</View>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:8,paddingHorizontal:30,marginTop:14}}>
          {side('arrow-undo',undo,hasU)}<Pressable onPress={()=>{hap();mainFn()}} hitSlop={12} style={{padding:4}}><Ionicons name={mainIc} size={60} color={ci} style={mainIc==='play'?{marginLeft:3}:null}/></Pressable>{side('arrow-redo',redo,hasR)}</View>
        <Text style={{color:ci,opacity:.75,fontSize:12,fontWeight:'700',textAlign:'center',marginTop:6,textTransform:'none'}}>{t.status==='running'?(t.paused?'Resume task':'Pause task'):t.status==='done'?'Reset task':'Start task'}</Text></View>}
    <View style={{flexDirection:'row',justifyContent:'space-around',paddingHorizontal:30,paddingTop:8,paddingBottom:'max(env(safe-area-inset-bottom),18px)'}}>
      {ib(view==='notes',t.note?'document-text':'document-text-outline',()=>setView(v=>v==='notes'?null:'notes'),'Notes')}
      {ib(t.status==='done','checkmark',A.done,'Complete')}
      {ib(false,'refresh',A.reset,'Reset')}</View>
    {menu?<div onClick={()=>closeM()} style={{position:'absolute',left:0,top:0,right:0,bottom:0,zIndex:5}}><div onClick={e=>e.stopPropagation()} style={{position:'absolute',right:16,top:'calc(max(env(safe-area-inset-top),24px) + 58px)',width:176,borderRadius:12,overflow:'hidden',backgroundColor:T.light?'#ffffff':'#0a0a0a',border:'1px solid '+T.hi+'33',boxShadow:'0 10px 36px rgba(0,0,0,.35)',transformOrigin:'top right',animation:mOut?'kzmenuout .24s cubic-bezier(.4,0,.6,1) forwards':'kzmenu .42s cubic-bezier(.34,1.3,.5,1) both'}}>{[['Edit','edit-2',()=>closeM(()=>editR.current&&editR.current.open())],['Delete','trash-2',()=>closeM(del)]].map(([n,ic,fn],i)=><Pressable key={n} onPress={fn} style={({pressed})=>({flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14,height:30,borderTopWidth:i?StyleSheet.hairlineWidth:0,borderTopColor:T.hi+'2e',backgroundColor:pressed?'rgba(128,128,128,.25)':'transparent'})}><Text style={{color:n==='Delete'?'#e5383b':T.hi,fontSize:17,fontWeight:'400',textTransform:'none'}}>{n}</Text><Feather name={ic} size={18} color={n==='Delete'?'#e5383b':T.hi}/></Pressable>)}</div></div>:null}
    <View style={{height:0,overflow:'hidden'}}><Pill ref={editR} headNode={()=>null} label="Edit task">{({close})=><TaskForm date={t.date} init={t} saveLabel="Save" close={close} onSave={n=>set(p=>({tasks:p.tasks.map(x=>x.id===t.id?{...x,title:n.title,date:n.date,start:n.start,end:n.end,note:n.note,img:n.img||null}:x)}))}/>}</Pill></View>
  </div>}

export function TaskFull(){
  const id=useOT();const {s}=useStore();const [vis,setVis]=useState(null);const [out,setOut]=useState(false);
  useEffect(()=>{if(id){setVis(id);setOut(false);return}if(vis){if(_tfast){_tfast=false;setVis(null);setOut(false);return}setOut(true);const h=setTimeout(()=>{setVis(null);setOut(false)},440);return()=>clearTimeout(h)}},[id]);
  const t=vis&&(s.tasks||[]).find(x=>x.id===vis);
  if(!t||!T.kz||typeof document==='undefined')return null;
  const nbl=(s.tasks||[]).filter(x=>x.date===t.date).sort((a,b)=>(a.start||0)-(b.start||0));const kk=nbl.findIndex(x=>x.id===t.id);const pv=kk>0?nbl[kk-1]:null,nx=kk>=0&&kk<nbl.length-1?nbl[kk+1]:null;
  return createPortal(<>{pv?<TFBody key={'g'+pv.id} t={pv} ghost="prev"/>:null}{nx?<TFBody key={'g'+nx.id} t={nx} ghost="next"/>:null}<TFBody key={t.id} t={t} out={out}/></>,document.getElementById('root')||document.body)}

export function TaskMini(){
  const {s,set}=useStore();const [,tk]=useState(0);useEffect(()=>{const i=setInterval(()=>tk(x=>x+1),1000);return()=>clearInterval(i)},[]);
  const ot=useOT();const t0=(s.tasks||[]).find(x=>x.status==='running');const tid=useRef(null);tid.current=t0&&t0.id;
  useEffect(()=>{if(typeof document==='undefined')return;let on=false,live=false,x0=0,y0=0,top=700,last=0,lt=0,vy=0;const H=()=>window.innerHeight||844;
    const ts=e=>{on=false;live=false;if(e.touches.length!==1||!tid.current)return;const el=e.target.closest&&e.target.closest('[data-kztmini]');if(!el)return;if(e.target.closest&&e.target.closest('[data-notmini]'))return;const _rb=el.getBoundingClientRect();top=_rb.top;window.__kzBt0=_rb.bottom;const c=e.touches[0];x0=c.clientX;y0=c.clientY;last=y0;lt=Date.now();on=true};
    const tm=e=>{if(!on)return;const c=e.touches[0];const dy=y0-c.clientY,dx=c.clientX-x0;if(!live){if(dy>2&&dy>Math.abs(dx)*1.2){live=true;window.__kzTdrag=true;window.__kzTh=false;openTaskFull(tid.current,'u')}else{if(Math.abs(dx)>12||dy<-10)on=false;return}}if(e.cancelable)e.preventDefault();
      const now=Date.now();if(now>lt)vy=vy*.6+((last-c.clientY)/(now-lt))*.4;last=c.clientY;lt=now;const r=_tfEl;if(!r){window.__kzBy=-Math.max(0,Math.min(dy,top));const ap=()=>{try{if(_tfEl||!on)return;const rb=document.querySelector('[data-kztmini]');if(rb){rb.style.transition='none';rb.style.transform='translateY('+window.__kzBy+'px)'}requestAnimationFrame(ap)}catch(e){}};ap();return}r.style.transition='none';r.style.borderRadius='0px';const ty=Math.min(top+64,Math.max(0,top+64-dy));r.style.transform='translateY('+ty+'px)';clipTf(r,ty,top+64);r.style.visibility='';r.style.transform='translateY('+ty+'px)';clipTf(r,ty,top+64);if(!window.__kzTh){window.__kzTh=true;const rb=document.querySelector('[data-kztmini]');if(rb){rb.style.transition='none';rb.style.opacity='0';rb.style.transform=''}}};
    const te=e=>{if(!on)return;on=false;if(!live)return;live=false;const r=_tfEl;const c=e.changedTouches[0];const dy=y0-c.clientY;setTimeout(()=>{window.__kzTdrag=false},400);if(_tfEl)_tfEl.style.visibility='';if(!r){try{const rb=document.querySelector('[data-kztmini]');if(rb){rb.style.transition='';rb.style.transform=''}}catch(e){}closeTaskFull();return}
      if(dy>80||(vy>.5&&dy>20)){r.style.transition='transform .7s cubic-bezier(.32,.72,0,1),clip-path .7s cubic-bezier(.32,.72,0,1)';r.style.transform='translateY(0px)';r.style.clipPath='inset(-90px 0 0px 0)';setTimeout(()=>{if(r){r.style.borderRadius='';r.style.clipPath=''}},700)}
      else{r.style.transition='transform .4s cubic-bezier(.32,.72,0,1),clip-path .4s cubic-bezier(.32,.72,0,1)';r.style.transform='translateY('+(top+64)+'px)';clipTf(r,top+64,top+64);setTimeout(()=>{try{const rb=document.querySelector('[data-kztmini]');if(rb){rb.style.transition='none';rb.style.opacity=''}}catch(e){}if(_tfEl)_tfEl.style.opacity='0';closeTaskFullFast()},400)}};
    document.addEventListener('touchstart',ts,{passive:true});document.addEventListener('touchmove',tm,{passive:false});document.addEventListener('touchend',te,{passive:true});document.addEventListener('touchcancel',te,{passive:true});
    return()=>{document.removeEventListener('touchstart',ts);document.removeEventListener('touchmove',tm);document.removeEventListener('touchend',te);document.removeEventListener('touchcancel',te)}},[]);
  const t=t0;if(!t||!T.kz)return null;
  const col='#fbbf24',{dm,pc,left}=tkRun(t),A=tkAct(set,t);const sub=(dm?(left>=0?tkClk(left)+' left':'over by '+tkClk(-left)):'running')+(dm?' · '+Math.round(pc)+'%':'');
  return <Pressable dataSet={{kzmini:1,kztmini:1}} onPress={()=>{if(!window.__kzTdrag)openTaskFull(t.id)}} style={{backgroundColor:col,flexDirection:'row',alignItems:'center',height:64,borderTopLeftRadius:18,borderTopRightRadius:18,overflow:'hidden',paddingLeft:18}}>
    <View style={{width:42,height:42,borderRadius:12,backgroundColor:'rgba(0,0,0,.12)',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{t.img?<Image source={{uri:t.img}} style={{width:42,height:42}}/>:<Feather name={taskIcon(t.title)} size={19} color="#0a0a0a"/>}</View>
    <View style={{flex:1,marginLeft:12,justifyContent:'center'}}><Text numberOfLines={1} style={{color:'#0a0a0a',fontWeight:'600',fontSize:15,textTransform:'none'}}>{t.title}</Text><Text numberOfLines={1} style={{color:'rgba(0,0,0,.6)',fontSize:12,marginTop:2,textTransform:'none'}}>{sub}</Text></View>
    <Pressable onPress={t.paused?A.resume:A.pause} hitSlop={8} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Ionicons name={t.paused?'play':'pause'} size={26} color="#0a0a0a"/></Pressable>
    <Pressable onPress={A.done} hitSlop={8} style={{width:44,height:44,alignItems:'center',justifyContent:'center',marginRight:10}}><Ionicons name="checkmark" size={28} color="#0a0a0a"/></Pressable>
    <View style={{position:'absolute',left:0,right:0,bottom:2,height:1,backgroundColor:/^#[0-9a-f]{6}$/i.test(s.look.accent)?s.look.accent+'59':'rgba(0,0,0,.35)'}}/><View style={{position:'absolute',left:0,right:0,bottom:0,height:2,backgroundColor:'rgba(0,0,0,.3)'}}><View style={{height:2,width:Math.min(100,pc)+'%',backgroundColor:'#fbbf24'}}/></View></Pressable>}
