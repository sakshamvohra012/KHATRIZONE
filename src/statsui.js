// Clean iOS-style stats building blocks (used when the new look is on)
import React from 'react';
import {View,Text} from 'react-native';
import {T} from './theme';
const nt={textTransform:'none'};
const bg=()=>T.light?'rgba(0,0,0,.05)':'rgba(255,255,255,.07)';
const trk=()=>T.light?'rgba(0,0,0,.09)':'rgba(255,255,255,.1)';
const hair=()=>T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)';
export const SHead=({children})=><Text style={[nt,{color:T.mu,fontSize:11,fontWeight:'700',letterSpacing:.9,textTransform:'uppercase',marginTop:22,marginBottom:8,marginLeft:4}]}>{children}</Text>;
export const Hero=({label,value,total,pct,color='#30d158',left,right,style})=>
  <View style={[{backgroundColor:bg(),borderRadius:18,padding:16},style]}>
    <Text style={[nt,{color:T.mu,fontSize:12,fontWeight:'600'}]}>{label}</Text>
    <Text style={[nt,{color:T.tx,fontSize:value&&String(value).length>7?40:56,fontWeight:'800',letterSpacing:-1.5,lineHeight:value&&String(value).length>7?46:62}]} numberOfLines={1}>{value}{total!=null?<Text style={{color:T.mu,fontSize:28,fontWeight:'700'}}>{'/'+total}</Text>:null}</Text>
    {pct!=null?<View style={{height:8,borderRadius:4,backgroundColor:trk(),overflow:'hidden',marginTop:10}}><View style={{width:Math.max(0,Math.min(100,pct))+'%',height:8,borderRadius:4,backgroundColor:color}}/></View>:null}
    {left!=null||right!=null?<View style={{flexDirection:'row',justifyContent:'space-between',marginTop:8}}><Text style={[nt,{color:pct!=null?color:T.mu,fontSize:12,fontWeight:'700'}]}>{left}</Text><Text style={[nt,{color:T.mu,fontSize:12}]}>{right}</Text></View>:null}
  </View>;
export const Tiles=({items,cols})=>{const n=cols||items.length;const rows=[];for(let i=0;i<items.length;i+=n)rows.push(items.slice(i,i+n));
  return <View style={{marginTop:14}}>{rows.map((r,ri)=><View key={ri} style={{flexDirection:'row',gap:6,marginTop:ri?6:0}}>{r.map(([l,v,c])=>{const col=c||T.tx;return <View key={l} style={{flex:1,backgroundColor:c?c+'22':bg(),borderRadius:14,paddingVertical:10,paddingHorizontal:4,alignItems:'center'}}><Text style={[nt,{color:col,fontSize:v&&String(v).length>6?15:20,fontWeight:'800'}]} numberOfLines={1}>{v}</Text><Text style={[nt,{color:c||T.mu,fontSize:9.5,fontWeight:'600',marginTop:2}]} numberOfLines={1}>{l}</Text></View>})}</View>)}</View>};
export const Group=({title,rows})=><View>{title?<SHead>{title}</SHead>:null}<View style={{backgroundColor:bg(),borderRadius:14,paddingHorizontal:14}}>{rows.map(([a,b],i)=><View key={a+i} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:12,borderTopWidth:i?1:0,borderColor:hair()}}><Text style={[nt,{color:T.tx,fontSize:15,fontWeight:'500'}]}>{a}</Text><Text style={[nt,{color:T.tx,fontSize:15,fontWeight:'700',marginLeft:16,flexShrink:1,textAlign:'right'}]} numberOfLines={1}>{b}</Text></View>)}</View></View>;
// vertical bars; data=[{l,v}], the tallest bar is highlighted
export const Bars=({title,data,color='#0a84ff',h=70,labels})=>{const mx=Math.max(1,...data.map(d=>d.v));const top=data.findIndex(d=>d.v===mx&&mx>0);
  return <View>{title?<SHead>{title}</SHead>:null}<View style={{backgroundColor:bg(),borderRadius:14,padding:14}}>
    <View style={{flexDirection:'row',alignItems:'flex-end',height:h,gap:data.length>12?2:6}}>{data.map((d,i)=><View key={i} style={{flex:1,height:3+d.v/mx*(h-3),borderRadius:3,backgroundColor:i===top?color:color+'55'}}/>)}</View>
    <View style={{flexDirection:'row',marginTop:6}}>{data.length>12?(labels||[]).map((x,i)=><Text key={i} style={[nt,{flex:1,color:T.mu,fontSize:10,fontWeight:'600'}]}>{x}</Text>):data.map((d,i)=><Text key={i} style={[nt,{flex:1,textAlign:'center',color:T.mu,fontSize:10,fontWeight:'600'}]}>{d.l}</Text>)}</View></View></View>};
// rows with a thin share bar: rows=[label,value,fraction0-1]
export const ShareRows=({title,rows,color='#30d158'})=><View>{title?<SHead>{title}</SHead>:null}<View style={{backgroundColor:bg(),borderRadius:14,paddingHorizontal:14}}>{rows.length?rows.map(([a,b,f],i)=><View key={a+i} style={{paddingVertical:11,borderTopWidth:i?1:0,borderColor:hair()}}>
  <View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={[nt,{color:T.tx,fontSize:15,fontWeight:'500'}]}>{a}</Text><Text style={[nt,{color:T.tx,fontSize:15,fontWeight:'700'}]}>{b}</Text></View>
  <View style={{height:4,borderRadius:2,backgroundColor:trk(),marginTop:8,overflow:'hidden'}}><View style={{width:Math.max(2,Math.min(100,f*100))+'%',height:4,borderRadius:2,backgroundColor:color}}/></View></View>):<Text style={[nt,{color:T.mu,fontSize:15,paddingVertical:12}]}>No data yet</Text>}</View></View>;
// iOS style segmented control: items=['Log','Stats']
export const Seg2=({items,v,set})=>{const {Pressable}=require('react-native');return <View style={{flexDirection:'row',backgroundColor:T.light?'rgba(0,0,0,.07)':'rgba(255,255,255,.09)',borderRadius:10,padding:2,marginBottom:12}}>
  {items.map(x=><Pressable key={x} onPress={()=>set(x)} style={{flex:1,height:30,borderRadius:8,alignItems:'center',justifyContent:'center',backgroundColor:v===x?(T.light?'#fff':'rgba(255,255,255,.2)'):'transparent'}}><Text style={[nt,{color:v===x?T.tx:T.mu,fontSize:13,fontWeight:'700'}]}>{x}</Text></Pressable>)}</View>};
