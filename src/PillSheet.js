// iOS look: a top-level pill opens its content in a bottom sheet instead of collapsing inline.
import React,{useState,useEffect,useRef} from 'react';
import {View,Text,Pressable,ScrollView,useWindowDimensions} from 'react-native';
import {createPortal} from 'react-dom';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,Easing,runOnJS} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {T} from './theme';
import {kzPopFixSoon} from './popbg';
import {swipeDown,scrolledDown} from './swipedown';
import {kzConfirm} from './confirm';
let saver=null,dirty=false;
export const markDirty=()=>{dirty=true};
export const regSave=(fn,label)=>{saver={fn,label};subs.forEach(f=>f())};
export const unregSave=()=>{saver=null;subs.forEach(f=>f())};
let st={id:null,title:'',el:null,close:null};const subs=new Set();
const put=p=>{if(p.id&&p.id!==st.id)dirty=false;st={...st,...p};subs.forEach(f=>f())};
export const sheetBus={clear:id=>{if(st.id===id){dirty=false;saver=null;st={id:null,title:'',el:null,close:null};subs.forEach(f=>f())}}};
export function SheetPortal({title,onClose,children}){const id=useRef({}).current;
  useEffect(()=>{put({id,title,close:onClose,el:children})});
  useEffect(()=>()=>sheetBus.clear(id),[]);
  return null}
export function PillSheetHost(){
  const [,r]=useState(0);useEffect(()=>{const f=()=>r(x=>x+1);subs.add(f);return()=>subs.delete(f)},[]);
  const {height:H}=useWindowDimensions();const ins=useSafeAreaInsets();
  const a=useSharedValue(0);const dd=useSharedValue(0);const closeRef=useRef(null);const [mnt,setMnt]=useState(false);const last=useRef(st);if(st.id)last.current=st;const open=!!st.id;
  useEffect(()=>{if(open){setMnt(true);a.value=withTiming(1,{duration:560,easing:Easing.bezier(.32,.72,0,1)})}else{a.value=withTiming(0,{duration:400,easing:Easing.bezier(.32,.72,0,1)},fin=>{if(fin)runOnJS(setMnt)(false)})}},[open]);
  useEffect(()=>{try{const h=String(T.sheet||'');const m=/^#([0-9a-f]{6})$/i.exec(h);const n=m?parseInt(m[1],16):0x1c1c20;document.documentElement.style.setProperty('--kz-sheet','rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+',1)')}catch(e){}},[open,T.sheet]);
  const bd=useAnimatedStyle(()=>({opacity:a.value*0.42*Math.max(0,1-dd.value/(H*.8))}));const pn=useAnimatedStyle(()=>({transform:[{translateY:(1-a.value)*H+dd.value}]}));
  useEffect(()=>{if(!open&&!mnt)dd.value=0},[open,mnt]);
  useEffect(()=>{if(!mnt)return;return swipeDown(document,{canStart:(t,c)=>{const pnl=t.closest&&t.closest('[data-kzpop="sheet"]');if(!pnl)return false;if(window.__kzSheetFull)return false;{const nz=t.closest('[data-noswipe]');if(nz&&!nz.hasAttribute('data-kzpg'))return false}const r0=pnl.getBoundingClientRect();if(c.clientY-r0.top<72)return true;return !scrolledDown(t,pnl)},move:dy=>{dd.value=dy},release:d=>{if(d){const ok=closeRef.current&&closeRef.current();if(ok===false)dd.value=withTiming(0,{duration:300,easing:Easing.bezier(.32,.72,0,1)})}else dd.value=withTiming(0,{duration:300,easing:Easing.bezier(.32,.72,0,1)})}})},[mnt]);
  useEffect(()=>{if(open&&T.kz)kzPopFixSoon()},[open,st.title]);
  useEffect(()=>{const f=e=>{try{if(e.target.closest&&e.target.closest('[data-kzpop="sheet"]'))dirty=true}catch(x){}};document.addEventListener('input',f,true);return()=>document.removeEventListener('input',f,true)},[]);
  if(!mnt)return null;const cur=last.current;const hardClose=()=>{cur.close&&cur.close()};const close=()=>{if(dirty){kzConfirm({title:'Discard changes?',msg:'Your changes will be lost if you leave without saving',ok:'Discard',cancel:'Keep editing',onOk:hardClose});return false}hardClose();return true};closeRef.current=close;
  const _sh=<View style={{position:'absolute',left:0,right:0,top:0,bottom:0,zIndex:200,justifyContent:'flex-end'}}>
    <Animated.View style={[{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000'},bd]}><Pressable style={{flex:1}} onPress={close}/></Animated.View>
    <Animated.View dataSet={T.kz?{kzpop:'sheet'}:undefined} style={[{backgroundColor:T.kz?T.sheet:'#1c1c1e',borderTopLeftRadius:28,borderTopRightRadius:28,maxHeight:H*0.92,paddingBottom:ins.bottom+8},pn]}>
      <View style={{alignItems:'center',paddingTop:9}}><View style={{width:36,height:5,borderRadius:3,backgroundColor:'rgba(128,128,128,.45)'}}/></View>
      {/^\+?\s*add task$/i.test(cur.title||'')?<View style={{height:6}}/>:<View style={{paddingHorizontal:16,paddingTop:10}}>
        <View style={{height:30,alignItems:'flex-end',justifyContent:'center'}}><Pressable onPress={()=>{if(saver)saver.fn();else hardClose()}} hitSlop={10}><Text style={{color:T.hi,fontSize:17,fontWeight:'700',letterSpacing:0,textTransform:'none'}}>{saver?saver.label:'Done'}</Text></Pressable></View>
        <Text numberOfLines={1} style={{color:T.tx,fontSize:30,fontWeight:'800',letterSpacing:-.5,marginTop:2,textTransform:'none'}}>{(cur.title||'').replace(/^\+\s*/,'')}</Text></View>}
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{padding:16,paddingTop:4,paddingBottom:30}}>{cur.el}</ScrollView>
    </Animated.View></View>;
  return typeof document!=='undefined'?createPortal(<div className="kz-pop" style={{position:'fixed',left:0,right:0,top:0,bottom:0,zIndex:200,pointerEvents:'none'}}><div style={{position:'absolute',left:0,right:0,top:0,bottom:0,pointerEvents:'auto'}}>{_sh}</div></div>,document.body):_sh}
