// iOS look: a top-level pill opens its content in a bottom sheet instead of collapsing inline.
import React,{useState,useEffect,useRef} from 'react';
import {View,Text,Pressable,ScrollView,useWindowDimensions} from 'react-native';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,Easing,runOnJS} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {T} from './theme';
import {kzPopFixSoon} from './popbg';
import {swipeDown,scrolledDown} from './swipedown';
let st={id:null,title:'',el:null,close:null};const subs=new Set();
const put=p=>{st={...st,...p};subs.forEach(f=>f())};
export const sheetBus={clear:id=>{if(st.id===id){st={id:null,title:'',el:null,close:null};subs.forEach(f=>f())}}};
export function SheetPortal({title,onClose,children}){const id=useRef({}).current;
  useEffect(()=>{put({id,title,close:onClose,el:children})});
  useEffect(()=>()=>sheetBus.clear(id),[]);
  return null}
export function PillSheetHost(){
  const [,r]=useState(0);useEffect(()=>{const f=()=>r(x=>x+1);subs.add(f);return()=>subs.delete(f)},[]);
  const {height:H}=useWindowDimensions();const ins=useSafeAreaInsets();
  const a=useSharedValue(0);const dd=useSharedValue(0);const closeRef=useRef(null);const [mnt,setMnt]=useState(false);const last=useRef(st);if(st.id)last.current=st;const open=!!st.id;
  useEffect(()=>{if(open){setMnt(true);a.value=withTiming(1,{duration:T.calQuick?650:620,easing:T.calQuick?Easing.bezier(.32,.72,0,1):Easing.out(Easing.cubic)})}else{a.value=withTiming(0,{duration:T.calQuick?450:430,easing:T.calQuick?Easing.bezier(.32,.72,0,1):Easing.in(Easing.cubic)},fin=>{if(fin)runOnJS(setMnt)(false)})}},[open]);
  const bd=useAnimatedStyle(()=>({opacity:a.value*(T.kz?0.7:0.55)*Math.max(0,1-dd.value/(H*.8))}));const pn=useAnimatedStyle(()=>({transform:[{translateY:(1-a.value)*H+dd.value}]}));
  useEffect(()=>{if(!open&&!mnt)dd.value=0},[open,mnt]);
  useEffect(()=>{if(!mnt)return;return swipeDown(document,{canStart:(t,c)=>{const pnl=t.closest&&t.closest('[data-kzpop="sheet"]');if(!pnl)return false;const r0=pnl.getBoundingClientRect();if(c.clientY-r0.top<72)return true;return !scrolledDown(t,pnl)},move:dy=>{dd.value=dy},release:d=>{if(d){closeRef.current&&closeRef.current()}else dd.value=withTiming(0,{duration:300,easing:Easing.bezier(.32,.72,0,1)})}})},[mnt]);
  useEffect(()=>{if(open&&T.kz)kzPopFixSoon()},[open,st.title]);
  if(!mnt)return null;const cur=last.current;const close=()=>{cur.close&&cur.close()};closeRef.current=close;
  return <View style={{position:'absolute',left:0,right:0,top:0,bottom:0,zIndex:50,justifyContent:'flex-end'}}>
    <Animated.View style={[{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000'},bd]}><Pressable style={{flex:1}} onPress={close}/></Animated.View>
    <Animated.View dataSet={T.kz?{kzpop:'sheet'}:undefined} style={[{backgroundColor:T.kz?T.sheet:'#1c1c1e',borderTopLeftRadius:T.kz?24:14,borderTopRightRadius:T.kz?24:14,maxHeight:H*0.92,paddingBottom:ins.bottom+8},T.kz&&{borderTopWidth:1,borderColor:T.sep,shadowColor:T.hi,shadowOpacity:.18,shadowRadius:24,shadowOffset:{width:0,height:-6}},pn]}>
      <View style={{alignItems:'center',paddingTop:8}}><View style={{width:40,height:5,borderRadius:3,backgroundColor:T.kz?T.sep:'rgba(255,255,255,.25)'}}/></View>
      <View style={{height:48,justifyContent:'center'}}>
        <Text dataSet={{kzh:1}} numberOfLines={1} style={[{color:T.tx,fontSize:17,fontWeight:'600',textAlign:'center',marginHorizontal:80},T.kz&&{color:T.hi,fontSize:13,fontWeight:'800',letterSpacing:1.6,textTransform:'uppercase'}]}>{(cur.title||'').replace(/^\+\s*/,'')}</Text>
        <Pressable onPress={close} hitSlop={10} style={{position:'absolute',right:16,height:48,justifyContent:'center'}}><Text style={[{color:T.accent,fontSize:17,fontWeight:'600'},T.kz&&{color:T.hi,fontSize:13,fontWeight:'800',letterSpacing:1.2,textTransform:'uppercase'}]}>Done</Text></Pressable></View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{padding:16,paddingTop:4,paddingBottom:30}}>{cur.el}</ScrollView>
    </Animated.View></View>}
