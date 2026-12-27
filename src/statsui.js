// Clean iOS-style stats building blocks (used when the new look is on)
import React from 'react';
import {View,Text} from 'react-native';
import {T,pbg} from './theme';
const nt={textTransform:'none'};
const bg=()=>pbg();
const trk=()=>T.light?'rgba(0,0,0,.09)':'rgba(255,255,255,.1)';
const hair=()=>T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)';
export const SHead=({children})=><Text style={[nt,{color:T.mu,fontSize:11,fontWeight:'700',letterSpacing:.9,textTransform:'uppercase',marginTop:22,marginBottom:8,marginLeft:4}]}>{children}</Text>;
const RED='#ff453a';
// only important status colours (red) stay; everything else follows the app accent
const ac=c=>c===RED?RED:T.hi;
export const Hero=({label,value,total,pct,color='#30d158',left,right,style})=>{const c=ac(color);const big=value&&String(value).length>7;
  return <View style={[{paddingTop:4,paddingBottom:6},style]}>
    <View style={{flexDirection:'row',alignItems:'center'}}>
      {pct!=null?<div style={{width:112,height:112,position:'relative',flexShrink:0,marginRight:20}}><div style={{position:'absolute',inset:0,borderRadius:56,background:'conic-gradient('+c+' 0 '+Math.max(0,Math.min(100,pct))+'%,'+trk()+' 0)',WebkitMask:'radial-gradient(farthest-side,transparent calc(100% - 11px),#000 calc(100% - 10px))',mask:'radial-gradient(farthest-side,transparent calc(100% - 11px),#000 calc(100% - 10px))'}}/><div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center'}}><Text style={[nt,{color:T.tx,fontSize:26,fontWeight:'800',letterSpacing:-.5}]}>{Math.round(pct)+'%'}</Text></div></div>:null}
      <View style={{flex:1}}>
        <Text style={[nt,{color:T.hi,fontSize:12,fontWeight:'600'}]}>{label}</Text>
        <Text style={[nt,{color:T.tx,fontSize:big?34:pct!=null?40:56,fontWeight:'800',letterSpacing:-1.2,lineHeight:big?40:pct!=null?44:62}]} numberOfLines={1}>{value}{total!=null?<Text style={{color:T.mu,fontSize:22,fontWeight:'700'}}>{'/'+total}</Text>:null}</Text>
        {left!=null&&pct==null?<Text style={[nt,{color:c,fontSize:12,fontWeight:'700',marginTop:2}]}>{left}</Text>:null}
        {right!=null?<Text style={[nt,{color:T.hi,fontSize:12,fontWeight:'600',marginTop:2}]}>{right}</Text>:null}
      </View>
    </View>
  </View>};
export const Tiles=({items,cols})=>{const n=cols||items.length;const rows=[];for(let i=0;i<items.length;i+=n)rows.push(items.slice(i,i+n));
  return <View style={{marginTop:16}}>{rows.map((r,ri)=><View key={ri} style={{flexDirection:'row',marginTop:ri?14:0}}>{r.map(([l,v,c],i)=>{const col=c?ac(c):T.tx;return <View key={l} style={{flex:1,paddingLeft:i?12:0,borderLeftWidth:i?1:0,borderColor:hair()}}><Text style={[nt,{color:c&&c===RED?RED:T.tx,fontSize:v&&String(v).length>6?16:22,fontWeight:'800'}]} numberOfLines={1}>{v}</Text><Text style={[nt,{color:T.mu,fontSize:11.5,fontWeight:'600',marginTop:2}]} numberOfLines={1}>{l}</Text></View>})}</View>)}</View>};
export const Group=({title,rows})=><View>{title?<SHead>{title}</SHead>:null}<View>{rows.map(([a,b],i)=><View key={a+i} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:11,borderTopWidth:i?1:0,borderColor:hair()}}><Text style={[nt,{color:T.mu,fontSize:15,fontWeight:'600'}]}>{a}</Text><Text style={[nt,{color:T.tx,fontSize:15,fontWeight:'700',marginLeft:16,flexShrink:1,textAlign:'right'}]} numberOfLines={1}>{b}</Text></View>)}</View></View>;
// vertical bars; data=[{l,v}], the tallest bar is highlighted
export const Bars=({title,data,color='#0a84ff',h=70,labels})=>{const c=ac(color);const mx=Math.max(1,...data.map(d=>d.v));const top=data.findIndex(d=>d.v===mx&&mx>0);
  return <View>{title?<SHead>{title}</SHead>:null}<View>
    <View style={{flexDirection:'row',alignItems:'flex-end',height:h,gap:data.length>12?2:7}}>{data.map((d,i)=><View key={i} style={{flex:1,height:3+d.v/mx*(h-3),borderRadius:5,backgroundColor:i===top?c:c+'44'}}/>)}</View>
    <View style={{flexDirection:'row',marginTop:6}}>{data.length>12?(labels||[]).map((x,i)=><Text key={i} style={[nt,{flex:1,color:T.mu,fontSize:10,fontWeight:'600'}]}>{x}</Text>):data.map((d,i)=><Text key={i} style={[nt,{flex:1,textAlign:'center',color:T.mu,fontSize:10.5,fontWeight:'600'}]}>{d.l}</Text>)}</View></View></View>};
// rows with a thin share bar: rows=[label,value,fraction0-1]
export const ShareRows=({title,rows,color='#30d158'})=>{const c=ac(color);return <View>{title?<SHead>{title}</SHead>:null}<View>{rows.length?rows.map(([a,b,f],i)=><View key={a+i} style={{paddingVertical:11,borderTopWidth:i?1:0,borderColor:hair()}}>
  <View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={[nt,{color:T.mu,fontSize:15,fontWeight:'600'}]}>{a}</Text><Text style={[nt,{color:T.tx,fontSize:15,fontWeight:'700'}]}>{b}</Text></View>
  <View style={{height:3,borderRadius:2,backgroundColor:trk(),marginTop:8,overflow:'hidden'}}><View style={{width:Math.max(2,Math.min(100,f*100))+'%',height:3,borderRadius:2,backgroundColor:c}}/></View></View>):<Text style={[nt,{color:T.mu,fontSize:15,paddingVertical:12}]}>No data yet</Text>}</View></View>};
// iOS style segmented control: items=['Log','Stats']
const _al=(c,h,p)=>/^#[0-9a-f]{6}$/i.test(c)?c+h:'color-mix(in srgb,'+c+' '+p+'%,transparent)';
export const Seg2=({items,v,set})=>{const {Pressable}=require('react-native');return <View style={{flexDirection:'row',backgroundColor:_al(T.hi,'1a',10),borderRadius:10,padding:2,marginBottom:12}}>
  {items.map(x=><Pressable key={x} onPress={()=>set(x)} style={{flex:1,height:30,borderRadius:8,alignItems:'center',justifyContent:'center',backgroundColor:v===x?_al(T.hi,T.light?'38':'4d',T.light?22:30):'transparent'}}><Text style={[nt,{color:v===x?T.hi:T.mu,fontSize:13,fontWeight:'700'}]}>{x}</Text></Pressable>)}</View>};
