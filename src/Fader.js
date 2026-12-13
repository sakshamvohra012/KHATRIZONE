import React,{useEffect,useRef,useState} from 'react';
import {T} from './theme';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,runOnJS,Easing} from 'react-native-reanimated';
// Slow cross-fade between screens: old screen fades out, content swaps while invisible, new screen fades in.
export const FADE_OUT=260,FADE_IN=620;
export default function Fader({k,children,onSwap}){
  const op=useSharedValue(0);const [cur,setCur]=useState(k);const last=useRef(children);
  if(k===cur)last.current=children;
  const swap=nk=>{setCur(nk);onSwap&&onSwap()};
  useEffect(()=>{if(k===cur)return;if(typeof window!=='undefined'&&window.__kzSwipe){op.value=1;swap(k);return}op.value=withTiming(0,{duration:(typeof window!=='undefined'&&window.__kzSwipe)?1:T.calQuick?FADE_OUT:380,easing:T.calQuick?Easing.bezier(.32,.72,0,1):Easing.out(Easing.quad)},fin=>{if(fin)runOnJS(swap)(k)})},[k]);
  useEffect(()=>{if(cur===k)op.value=withTiming(1,{duration:(typeof window!=='undefined'&&window.__kzSwipe)?1:T.calQuick?700:950,easing:T.calQuick?Easing.bezier(.32,.72,0,1):Easing.inOut(Easing.quad)})},[cur]);
  const st=useAnimatedStyle(()=>({opacity:op.value}));
  return <Animated.View style={st}>{k===cur?children:last.current}</Animated.View>}
