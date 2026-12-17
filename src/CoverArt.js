import React from 'react';
import {View,Image} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import Svg,{Circle,Rect} from 'react-native-svg';
import {photoUri} from './cloud';
import {DEMO_ART} from './demoArt';
const BARS=[[15,14],[21.5,18],[28,10],[34.5,8],[41,17],[47.5,26],[54,28]];
// Same generated artwork as the HTML app: gradient + rings + equaliser bars (or the track's own photo)
export function CoverArt({t,size=44,radius}){const r=radius==null?(size>120?0:Math.round(size*.18)):radius;
  if(t&&(t.photoFid||t.photo))return <Image source={{uri:photoUri(t)}} style={{width:size,height:size,borderRadius:r}}/>;
  if(t&&DEMO_ART[t.id]&&!t.file)return <Image source={{uri:DEMO_ART[t.id]}} style={{width:size,height:size,borderRadius:r}}/>;
  const c=(t&&t.c)||['#d0176b','#3a0d5a'];
  return <View style={{width:size,height:size,borderRadius:r,overflow:'hidden'}}><LinearGradient colors={c} start={{x:0,y:0}} end={{x:1,y:1}} style={{width:size,height:size}}/>
    <Svg width={size} height={size} viewBox="0 0 100 100" style={{position:'absolute',left:0,top:0}}>
      {[14,22,30,38,46,54,64].map(R=><Circle key={R} cx={60} cy={38} r={R} stroke="#fff" strokeOpacity={.22} strokeWidth={.9} fill="none"/>)}
      <Circle cx={60} cy={38} r={7.5} fill="#fff" fillOpacity={.38}/>
      {BARS.map(([x,h],i)=><Rect key={i} x={x} y={88-h} width={4.4} height={h} fill="#fff" fillOpacity={.38}/>)}</Svg></View>}

export function PosterSlice({t,W,H,h=64}){const S=H+64;return <View pointerEvents="none" style={{position:'absolute',left:0,top:0,right:0,height:h,overflow:'hidden'}}><View style={{position:'absolute',left:(W-S)/2,top:0,width:S,height:S}}><CoverArt t={t} size={S} radius={0}/></View><View style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundImage:`radial-gradient(ellipse ${.62*W}px ${.5*H}px at 50% ${h+.38*H}px, rgba(0,0,0,0) 18%, rgba(0,0,0,.93) 100%)`,borderBottomWidth:1,borderBottomColor:'rgba(255,255,255,.22)'}}/></View>}
