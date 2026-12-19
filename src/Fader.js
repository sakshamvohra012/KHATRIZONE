import React,{useEffect,useRef,useState} from 'react';
import {T} from './theme';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,runOnJS,Easing} from 'react-native-reanimated';
// Slow cross-fade between screens: old screen fades out, content swaps while invisible, new screen fades in.
export const FADE_OUT=100,FADE_IN=260;
export default function Fader({k,children,onSwap}){
  const op=useSharedValue(0);const [cur,setCur]=useState(k);const last=useRef(children);
  if(k===cur)last.current=children;
  const hR=useRef(0);const [mh,setMh]=useState(0);const swap=nk=>{setMh(hR.current);setCur(nk);onSwap&&onSwap();setTimeout(()=>setMh(0),FADE_IN+60)};
  useEffect(()=>{if(k===cur)return;if(typeof window!=='undefined'&&window.__kzSwipe){op.value=1;swap(k);return}op.value=withTiming(0,{duration:(typeof window!=='undefined'&&window.__kzSwipe)?1:FADE_OUT,easing:Easing.bezier(.4,0,.6,1)},fin=>{if(fin)runOnJS(swap)(k)})},[k]);
  useEffect(()=>{if(cur===k)op.value=withTiming(1,{duration:(typeof window!=='undefined'&&window.__kzSwipe)?1:FADE_IN,easing:Easing.bezier(.32,.72,0,1)})},[cur]);
  const st=useAnimatedStyle(()=>({opacity:op.value}));
  return <Animated.View onLayout={e=>{if(!mh)hR.current=e.nativeEvent.layout.height}} style={[st,mh?{minHeight:mh}:null]}>{k===cur?children:last.current}</Animated.View>}
