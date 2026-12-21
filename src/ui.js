import React,{useState} from 'react';
import {View,Text,TextInput,Pressable,StyleSheet} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Feather} from '@expo/vector-icons';
import {T,glow,dyn,PH,iosMerge,pbg,pbd} from './theme';

export const KzLine=()=>null;
export const Card=({children,style})=><LinearGradient colors={T.ios&&T.lay!=='box'?['transparent','transparent']:T.card} style={[s.card,style]}>{children}</LinearGradient>;
export const Title=({children,style})=><Text dataSet={{kzh:1}} style={[s.title,glow,T.kz&&{color:T.mu,textAlign:'left',alignSelf:'stretch',fontSize:12,letterSpacing:.8,fontWeight:'700',marginTop:6,marginBottom:8},style]}>{children}</Text>;
export const CapKeep=({children,style})=><Text style={[s.cap,style]}>{children}</Text>;
export const Cap=({children,style})=>T.kz?null:<Text style={[s.cap,style]}>{children}</Text>;
export const Btn=({label,onPress,style,small,icon})=><Pressable onPress={onPress} style={({pressed})=>[s.btn,T.kz&&{...pbd(),borderRadius:small?12:14,minHeight:small?40:50},small&&{minHeight:0,paddingVertical:9,paddingHorizontal:16},pressed&&{opacity:.72,transform:[{scale:.985}]},style]}>
  {icon?<Feather name={icon} size={14} color={T.tx} style={{marginRight:8}}/>:null}<Text style={[s.btnt,T.kz?null:glow,small&&{fontSize:11},T.kz&&{fontSize:small?14:17,fontWeight:'600',letterSpacing:0,textTransform:'none',color:T.tx}]}>{label}</Text></Pressable>;
export const Chip=({label,on,onPress,style})=><Pressable onPress={onPress} style={[s.chip,on&&(T.ios?{backgroundColor:T.light?'#d6d6da':'#636366'}:{borderColor:'#fff',borderWidth:2}),style]}><Text style={[s.chipt,glow]}>{label}</Text></Pressable>;
export const Field=({style,...p})=><TextInput placeholderTextColor="#77777c" {...p} style={[s.field,T.kz&&{borderWidth:0,borderRadius:14,...pbd(),paddingHorizontal:14,color:T.tx,fontSize:17,fontWeight:'600',textTransform:'none'},style]}/>;
export const Stat=({n,l,style})=>T.kz?<View style={[{...pbd(),borderRadius:12,paddingVertical:8,paddingHorizontal:12},style]}><Text numberOfLines={1} style={{color:T.tx,fontSize:20,fontWeight:'700',letterSpacing:-.3,lineHeight:24,textTransform:'none'}}>{n}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:11,fontWeight:'600',textTransform:'none'}}>{l}</Text></View>:<View style={[s.stat,style]}><Text style={[s.statn,glow,T.kz&&{color:T.ct}]}>{n}</Text><Text style={[s.statl,T.kz&&{color:T.ct}]}>{l}</Text></View>;
export const Grid=({children,cols=3})=>{const a=React.Children.toArray(children);const rows=[];for(let i=0;i<a.length;i+=cols)rows.push(a.slice(i,i+cols));
  return <View>{rows.map((r,i)=><View key={i} style={{flexDirection:'row',gap:T.kz?6:8,marginTop:i?(T.kz?6:8):0}}>{r.map((c,j)=><View key={j} style={{flex:1}}>{c}</View>)}</View>)}</View>};
export const Row=({a,b,onPress})=><Pressable onPress={onPress} style={s.row}><Text style={s.ra}>{a}</Text><Text style={[s.rb,glow]}>{b}</Text></Pressable>;
export const Sec=({children})=><Text dataSet={{kzh:1}} style={[s.sec,T.kz&&{color:T.mu,fontSize:12,letterSpacing:.8,fontWeight:'700',marginTop:18,marginBottom:8}]}>{children}</Text>;
export const Empty=({children})=>T.kz?null:<Text style={s.empty}>{children}</Text>;
export const Ring=({pc,big,sub,sub2})=>{const p=Math.max(0,Math.min(100,pc||0));
  return <View style={{flexDirection:'row',alignItems:'center',marginVertical:6}}>
    <View style={s.ring}><Text style={[s.ringt,glow]}>{Math.round(p)}%</Text></View>
    <View style={{flex:1,marginLeft:14}}><Text style={[s.big,glow]}>{big}</Text><Text style={s.statl}>{sub}</Text>
      <View style={s.bar}><View style={[s.barf,{width:p+'%'}]}/></View>{sub2?<Text style={[s.statl,{marginTop:4}]}>{sub2}</Text>:null}</View></View>};
export const Seg=({a,b,v,set})=><View style={{flexDirection:'row',justifyContent:'center',gap:10,marginBottom:10}}>
  {[a,b].map(x=><Chip key={x} label={x} on={v===x} onPress={()=>set(x)}/>)}</View>;
const pad=n=>String(n).padStart(2,'0');
export const ArrowBtn=({dir,onPress})=><Pressable onPress={onPress} hitSlop={14} style={({pressed})=>[s.arr,pressed&&{opacity:.7,transform:[{scale:.94}]}]}>
  <View style={{width:8,height:8,borderRightWidth:1.6,borderBottomWidth:1.6,borderColor:T.tx,borderRadius:1,transform:[{rotate:dir<0?'135deg':'-45deg'},{translateX:dir<0?-1:-1},{translateY:dir<0?-1:-1}]}}/></Pressable>;
export function DateBar({date,setDate}){
  const d=new Date(date+'T00:00:00');const sh=n=>{const x=new Date(d);x.setDate(x.getDate()+n);setDate(x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate()))};
  const n=d.getDate();const o=(n%10==1&&n!=11)?'ST':(n%10==2&&n!=12)?'ND':(n%10==3&&n!=13)?'RD':'TH';
  const M=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
  return <View style={s.dbar}>
    <ArrowBtn dir={-1} onPress={()=>sh(-1)}/>
    <View style={{flexDirection:'row',alignItems:'center'}}><Feather name="calendar" size={16} color={T.tx} style={{marginRight:8}}/>
      <Text style={[s.dt,glow]}>{T.ios?n+o.toLowerCase()+' '+M[d.getMonth()].charAt(0)+M[d.getMonth()].slice(1).toLowerCase():n+"'"+o+' '+M[d.getMonth()]} {d.getFullYear()}</Text></View>
    <ArrowBtn dir={1} onPress={()=>sh(1)}/></View>}
export const fmtDur=m=>{m=Math.round(m);if(m<=0)return '0M';const h=Math.floor(m/60),r=m%60;return (h?h+'H':'')+(r?(h?' ':'')+r+'M':'')};
const s=dyn(()=>iosMerge({
  card:{borderRadius:T.RC,borderWidth:1,borderColor:T.line,borderTopColor:T.lineHi,padding:14,marginBottom:14,shadowColor:T.accent,shadowOpacity:T.glowOn?.16:.06,shadowRadius:22,shadowOffset:{width:0,height:6},elevation:3},
  title:{color:T.tx,fontWeight:'800',letterSpacing:1.7,textTransform:'uppercase',fontSize:12.5,textAlign:'center',marginVertical:8},
  cap:{color:T.mu,fontWeight:'700',fontSize:9,letterSpacing:1.5,textTransform:'uppercase'},
  btn:{minHeight:PH,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderTopColor:T.openLine,borderRadius:T.R,paddingVertical:0,alignItems:'center',justifyContent:'center',flexDirection:'row'},
  btnt:{color:T.tx,fontWeight:'800',letterSpacing:1.4,fontSize:13,textTransform:'uppercase'},
  chip:{backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:16,paddingVertical:10,paddingHorizontal:13},
  chipt:{color:T.tx,fontWeight:'800',fontSize:11,letterSpacing:1,textTransform:'uppercase'},
  field:{minHeight:PH,backgroundColor:T.input,borderWidth:1,borderColor:T.line,borderRadius:12,color:T.tx,paddingVertical:10,paddingHorizontal:12,marginBottom:8,fontSize:14},
  stat:{backgroundColor:T.stat,borderWidth:1,borderColor:T.line,borderTopColor:T.lineHi,borderRadius:16,paddingVertical:12,alignItems:'center'},
  statn:{color:T.tx,fontWeight:'800',fontSize:20,textTransform:'uppercase'},statl:{color:T.mu,fontWeight:'700',fontSize:8.5,letterSpacing:1.5,textTransform:'uppercase',marginTop:3},
  row:{flexDirection:'row',justifyContent:'space-between',paddingVertical:8,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:T.line},
  ra:{color:T.tx,fontSize:11.5,fontWeight:'600'},rb:{color:T.tx,fontSize:11.5,fontWeight:'800',textTransform:'uppercase'},
  sec:{color:T.hi,fontWeight:'800',fontSize:9,letterSpacing:2,textTransform:'uppercase',marginTop:18,marginBottom:6},
  empty:{color:T.mu,fontWeight:'700',fontSize:11,letterSpacing:1,textTransform:'uppercase',textAlign:'center',marginVertical:10},
  ring:{width:62,height:62,borderRadius:31,borderWidth:5,borderColor:T.track,alignItems:'center',justifyContent:'center'},
  ringt:{color:T.tx,fontWeight:'800',fontSize:14},big:{color:T.tx,fontWeight:'800',fontSize:22},
  bar:{height:5,borderRadius:3,backgroundColor:T.track,marginTop:10},barf:{height:5,borderRadius:3,backgroundColor:T.mu},
  dbar:{flexDirection:'row',alignItems:'center',justifyContent:'center',minHeight:PH,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:T.R,padding:8,marginBottom:10},
  arr:{width:22,height:28,alignItems:'center',justifyContent:'center',marginHorizontal:2},
  dt:{color:T.tx,fontWeight:'700',letterSpacing:1.5,fontSize:13},
},T.ios?(()=>{const lay=T.lay,full=lay==='full',apple=lay==='apple',nb=lay!=='box';return {
  card:nb?{borderWidth:0,borderTopColor:'transparent',backgroundColor:'transparent',padding:0,marginBottom:apple?26:full?14:16,shadowOpacity:0,elevation:0}:{borderWidth:0,borderTopColor:'transparent',backgroundColor:'#1c1c1e',padding:16,marginBottom:16,shadowOpacity:0,elevation:0},
  title:{color:T.mu,fontSize:13,fontWeight:'600',textAlign:'left',marginTop:apple?4:8,marginBottom:10,marginVertical:undefined,...(full?{paddingHorizontal:16}:{})},
  cap:{fontSize:12,...(full?{paddingHorizontal:16}:{})},
  btn:{borderWidth:0,borderTopColor:'transparent',borderRadius:T.rr},btnt:{fontSize:15},
  chip:{borderWidth:0,borderRadius:18,paddingVertical:9,paddingHorizontal:15},chipt:{fontSize:14},
  field:{borderWidth:0,borderRadius:full?0:10,fontSize:16},
  stat:{borderWidth:0,borderTopColor:'transparent',borderRadius:T.rr,paddingVertical:14},statn:{fontSize:22},statl:{fontSize:11,letterSpacing:0,marginTop:4},
  row:{paddingVertical:11,...(full?{paddingHorizontal:16,backgroundColor:T.apple?'transparent':'#1c1c1e'}:{})},ra:{fontSize:15,fontWeight:'500'},rb:{fontSize:15},
  sec:{fontSize:13,letterSpacing:0,marginTop:22,marginBottom:8,...(full?{paddingHorizontal:16}:{})},
  empty:{fontSize:13,letterSpacing:0,...(nb?{textAlign:'left',marginVertical:12}:{}),...(full?{paddingHorizontal:16}:{})},
  dbar:{borderWidth:0,borderRadius:T.rr},dt:{fontSize:15,letterSpacing:0},
}})():{}));
