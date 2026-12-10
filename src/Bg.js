import React from 'react';
import Svg,{Path,Defs,RadialGradient,Stop,Rect} from 'react-native-svg';
import {T} from './theme';
export const gridD=(w,h)=>{let d='';for(let x=6;x<=w;x+=44)d+='M'+x+' 0V'+h;for(let y=6;y<=h;y+=44)d+='M0 '+y+'H'+w;return d};
const Bg=({w,h})=><Svg width={w} height={h} style={{position:'absolute',left:0,top:0}} pointerEvents="none"><Defs><RadialGradient id="g" cx="50%" cy="0%" rx="90%" ry="60%" fx="50%" fy="0%"><Stop offset="0" stopColor={T.bg0}/><Stop offset="0.6" stopColor={T.bg1}/><Stop offset="1" stopColor={T.bg2}/></RadialGradient></Defs>
  <Rect x="0" y="0" width={w} height={h} fill="url(#g)"/><Path d={gridD(w,h)} stroke={T.grid} strokeWidth="1" fill="none"/></Svg>;


export default React.memo(Bg);
