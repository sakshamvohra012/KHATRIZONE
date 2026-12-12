import React,{useState} from 'react';
import {View,Text,Pressable,TextInput} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {Pill} from './Pill';
import {T,glow,PH} from './theme';
import {Field,ArrowBtn} from './ui';

export const pad=n=>String(n).padStart(2,'0');
export const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const addDays=(k,n)=>{const d=new Date(k+'T00:00:00');d.setDate(d.getDate()+n);return ds(d)};
export const parseTime=t=>{const m=/^\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*$/i.exec(t||'');if(!m)return null;let h=+m[1],mi=+(m[2]||0);const ap=(m[3]||'').toLowerCase();if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;if(h>23||mi>59)return null;return h*60+mi};
export const fmtTime=m=>{if(m==null)return '';m=((m%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return pad((h%12)||12)+':'+pad(mm)+' '+(h<12?'AM':'PM')};
const MN=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export const ord=n=>n+"'"+((n%10==1&&n!=11)?'ST':(n%10==2&&n!=12)?'ND':(n%10==3&&n!=13)?'RD':'TH');
export const longDate=k=>{const d=new Date(k+'T00:00:00');const m=T.ios?MN[d.getMonth()].charAt(0)+MN[d.getMonth()].slice(1).toLowerCase():MN[d.getMonth()];const o=ord(d.getDate());return (T.ios?o.replace("'",'').toLowerCase():o)+' '+m+' '+d.getFullYear()};
const lab=()=>T.kz?{color:T.hi,fontWeight:'800',fontSize:11,letterSpacing:1.5,textTransform:'uppercase',textAlign:'left',marginTop:18,marginBottom:8}:T.ios?{color:T.mu,fontWeight:'600',fontSize:13,textAlign:'left',marginTop:14,marginBottom:6}:{color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1.3,textTransform:'uppercase',textAlign:'center',marginTop:12,marginBottom:6};
export const FL=({children})=><Text dataSet={{kzh:1}} style={lab()}>{children}</Text>;
export const BF=({style,...p})=><Field {...p} style={[{textAlign:T.ios?'left':'center',paddingVertical:13,fontWeight:'700',textTransform:'uppercase',fontSize:T.ios?16:13,marginBottom:0},style]}/>;
export const QChips=({items,on,onPress})=><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:5,marginTop:8}}>
  {items.map(([k,l])=><Pressable key={k} onPress={()=>onPress(k)} style={[{backgroundColor:T.chip,borderWidth:T.ios?0:1,borderColor:T.lineHi,borderRadius:T.ios?16:14,paddingVertical:T.ios?9:8,paddingHorizontal:T.ios?12:8,minWidth:44,alignItems:'center'},T.kz&&{backgroundColor:'transparent',borderWidth:1,borderColor:T.sep},on===k&&(T.kz?{borderColor:T.hi,backgroundColor:T.sep}:T.ios?{backgroundColor:'#636366'}:{borderColor:'#fff',borderWidth:2})]}>
    <Text style={[{color:T.kz?(on===k?T.hi:T.ct):T.tx,fontWeight:'800',fontSize:10.5,letterSpacing:.8,textTransform:'uppercase'},glow]}>{l}</Text></Pressable>)}</View>;
export const SaveRow=({onCancel,onSave,saveFirst,saveLabel='Save'})=>{const c=<Pressable key="c" onPress={onCancel} style={{flex:1,backgroundColor:T.kz?'transparent':T.chip,borderWidth:T.ios&&!T.kz?0:1,borderColor:T.kz?T.sep:T.lineHi,borderRadius:T.ios?12:14,paddingVertical:13,alignItems:'center'}}><Text style={[{color:T.kz?T.ct:T.tx,fontWeight:'800',letterSpacing:1,textTransform:'uppercase'},glow]}>Cancel</Text></Pressable>;
  const s=<Pressable key="s" onPress={onSave} style={{flex:1,backgroundColor:T.kz?T.hi:'#f5f5f7',borderRadius:T.ios?12:14,paddingVertical:13,alignItems:'center'}}><Text style={{color:'#000',fontWeight:'800',letterSpacing:1,textTransform:'uppercase'}}>{saveLabel}</Text></Pressable>;
  return <View style={{flexDirection:'row',gap:10,marginTop:16}}>{saveFirst?[s,c]:[c,s]}</View>};
export const Arrow=ArrowBtn;
export const DATE_CH=[['0','Today'],['1','Tomorrow'],['2','In 2 days'],['7','Next week']];
export function DateField({date,setDate,base}){
  const today=ds(new Date());const mid=Object.fromEntries(DATE_CH.map(([k])=>[k,addDays(today,+k)]));const on=DATE_CH.find(([k])=>mid[k]===date);
  return <View><FL>Date</FL><View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:T.input,borderWidth:T.ios&&!T.kz?0:1,borderColor:T.kz?T.sep:T.line,borderRadius:T.ios?T.rr:16,padding:8}}>
      <Arrow dir={-1} onPress={()=>setDate(addDays(date,-1))}/><View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={16} color={T.tx} style={{marginRight:8}}/><Text style={[{color:T.tx,fontWeight:'700',fontSize:13,letterSpacing:1.5},glow]}>{longDate(date)}</Text></View><Arrow dir={1} onPress={()=>setDate(addDays(date,1))}/></View>
    <QChips items={DATE_CH} on={on?on[0]:null} onPress={k=>setDate(addDays(today,+k))}/></View>}
export function TimeField({value,setValue,placeholder,chips}){
  return <View><View><TextInput value={value} onChangeText={setValue} placeholder={placeholder} placeholderTextColor="#77777c" style={{backgroundColor:T.input,borderWidth:T.ios&&!T.kz?0:1,borderColor:T.kz?T.sep:T.line,borderRadius:T.ios?10:14,color:T.tx,textAlign:T.ios?'left':'center',paddingHorizontal:T.ios?12:0,paddingVertical:0,height:PH,fontWeight:'800',fontSize:15,letterSpacing:1}}/></View>
    {chips?<QChips items={chips.map(([k,l])=>[k,l])} onPress={k=>setValue(k)}/>:null}</View>}
export function Calendar({date,onPick}){
  const d=new Date(date+'T00:00:00');const y=d.getFullYear(),m=d.getMonth();const first=(new Date(y,m,1).getDay()+6)%7;const n=new Date(y,m+1,0).getDate();const today=ds(new Date());
  const cells=[...Array(first).fill(null),...Array.from({length:n},(_,i)=>i+1)];while(cells.length%7)cells.push(null);
  return <View><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:8}}><Pressable onPress={()=>onPick(ds(new Date(y,m-1,1)),true)}><Feather name="chevron-left" size={18} color={T.tx}/></Pressable>
    <Text style={[{color:T.tx,fontWeight:'700',letterSpacing:1.5,fontSize:13},glow]}>{MN[m]} {y}</Text><Pressable onPress={()=>onPick(ds(new Date(y,m+1,1)),true)}><Feather name="chevron-right" size={18} color={T.tx}/></Pressable></View>
    <View style={{flexDirection:'row'}}>{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(x=><Text key={x} style={{flex:1,textAlign:'center',color:T.mu,fontWeight:'800',fontSize:8.5,letterSpacing:1}}>{x}</Text>)}</View>
    {Array.from({length:cells.length/7},(_,r)=><View key={r} style={{flexDirection:'row',marginTop:6}}>{cells.slice(r*7,r*7+7).map((c,i)=>{const k=c?y+'-'+pad(m+1)+'-'+pad(c):null;const sel=k===date,td=k===today;
      return <Pressable key={i} disabled={!c} onPress={()=>onPick(k)} style={{flex:1,alignItems:'center',paddingVertical:7}}>
        {c?<View style={[{width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center'},sel&&{backgroundColor:T.track}]}><Text style={[{color:td?'#30d158':T.tx,fontWeight:'800',fontSize:13,lineHeight:30,height:30,width:30,textAlign:'center',textAlignVertical:'center',includeFontPadding:false,paddingTop:0,paddingBottom:0,top:0.8},glow]}>{c}</Text></View>:null}</Pressable>})}</View>)}</View>}
export function KzCalendar({date,setDate,onOpen}){
  const [open,setOpen]=useState(false);const [view,setView]=useState(()=>{const d=new Date(date+'T00:00:00');return [d.getFullYear(),d.getMonth()]});
  const today=ds(new Date());const [y,m]=view;const sx=React.useRef(0),sy=React.useRef(0);
  const first=(new Date(y,m,1).getDay()+6)%7;const n=new Date(y,m+1,0).getDate();const rows=Math.ceil((first+n)/7);
  const cells=Array.from({length:rows*7},(_,i)=>{const d=new Date(y,m,1-first+i);return {k:ds(d),n:d.getDate(),out:d.getMonth()!==m}});
  const shift=d=>{const x=new Date(y,m+d,1);setView([x.getFullYear(),x.getMonth()])};
  const dd=new Date(date+'T00:00:00');const txt=MN[dd.getMonth()].charAt(0)+MN[dd.getMonth()].slice(1).toLowerCase()+' '+dd.getDate()+' '+dd.getFullYear();
  const toggle=()=>{if(!open){const d=new Date(date+'T00:00:00');setView([d.getFullYear(),d.getMonth()])}setOpen(!open);onOpen&&onOpen(!open)};
  return <View style={{alignItems:'stretch',paddingTop:10,paddingBottom:13.4}}><div style={{borderRadius:10,overflow:'hidden',background:T.hi+'14'}}>
    <Pressable onPress={toggle} style={{alignSelf:'stretch'}}><div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:'9px 0',background:open?T.hi:'transparent',transition:'background .55s cubic-bezier(.32,.72,0,1)'}}><Feather name="calendar" size={17} color={open?T.onhi:T.hi} style={{marginRight:8}}/><Text dataSet={open?{ul:1,kzh:1}:{kzh:1}} style={{color:open?T.onhi:T.hi,fontSize:15,fontWeight:"700"}}>{txt}</Text></div></Pressable>
    <div style={{display:'grid',gridTemplateRows:open?'1fr':'0fr',transition:'grid-template-rows .85s cubic-bezier(.32,.72,0,1)',alignSelf:'stretch',width:'100%'}}>
      <div style={{overflow:'hidden',minHeight:0}}>
        <div style={{opacity:open?1:0,transform:open?'none':'translateY(-8px)',transition:open?'opacity .7s ease .15s, transform .85s cubic-bezier(.32,.72,0,1)':'opacity .45s ease, transform .85s cubic-bezier(.32,.72,0,1)',pointerEvents:open?'auto':'none'}}>
    <View style={{alignSelf:'stretch',paddingTop:10,paddingBottom:12,paddingHorizontal:8}} onTouchStart={e=>{sx.current=e.nativeEvent.pageX;sy.current=e.nativeEvent.pageY}} onTouchEnd={e=>{const dx=e.nativeEvent.pageX-sx.current,dy=e.nativeEvent.pageY-sy.current;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)shift(dx<0?1:-1)}}>
      <View style={{flexDirection:'row',marginBottom:6}}>{['M','T','W','T','F','S','S'].map((w,i)=><Text key={i} style={{flex:1,textAlign:'center',color:T.mu,fontSize:10,fontWeight:'700'}}>{w}</Text>)}</View>
      <div key={y+'-'+m} style={{animation:'kzcal .28s cubic-bezier(.2,.8,.2,1) both'}}>{Array.from({length:rows},(_,r)=><View key={r} style={{flexDirection:'row',marginTop:4}}>{cells.slice(r*7,r*7+7).map(c=>{const sel=c.k===date,td=c.k===today;
        return <Pressable key={c.k} onPress={()=>{setDate(c.k);if(c.out)setView([+c.k.slice(0,4),+c.k.slice(5,7)-1])}} style={{flex:1,alignItems:'center'}}>
          <View style={{width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:sel?T.hi:td?(T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.16)'):'transparent'}}>
            <Text style={{color:sel?T.onhi:c.out?(T.light?'rgba(0,0,0,.28)':'rgba(255,255,255,.26)'):T.tx,fontSize:13,fontWeight:sel?'800':'600'}}>{c.n}</Text></View></Pressable>})}</View>)}</div></View>
        </div></div></div>
    </div>
  </View>}
export function DatePill({date,setDate,style,onOpen}){
  if(T.kz)return <KzCalendar date={date} setDate={setDate} onOpen={onOpen}/>;
  const [cal,setCal]=useState(date);const ref=React.useRef();
  React.useEffect(()=>setCal(date),[date]);
  return <Pill ref={ref} style={style} headNode={({toggle})=><View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',padding:8}}>
      <Arrow dir={-1} onPress={()=>setDate(addDays(date,-1))}/>
      <Pressable onPress={toggle} style={{alignItems:'center',paddingVertical:4,paddingHorizontal:6}}><View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={16} color={T.tx} style={{marginRight:8}}/><Text style={[{color:T.tx,fontWeight:'700',fontSize:13,letterSpacing:1.5},glow]}>{longDate(date)}</Text></View></Pressable>
      <Arrow dir={1} onPress={()=>setDate(addDays(date,1))}/></View>}>
    {()=><Calendar date={cal} onPick={(k,nav)=>{if(nav){setCal(k)}else{setDate(k);ref.current&&ref.current.close()}}}/>}</Pill>}
