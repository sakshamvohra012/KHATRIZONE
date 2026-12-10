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
