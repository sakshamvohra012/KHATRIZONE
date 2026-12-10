import React,{useEffect,useState,useRef} from 'react';
import {View,Text,Pressable,Image,useWindowDimensions} from 'react-native';
import {LOGO,LOGO_MASK} from './logos';
import Animated,{FadeIn,FadeOut,useSharedValue,useAnimatedStyle,withTiming,withRepeat,withSequence,withDelay,Easing} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Bg from './Bg';
import {T,glow,dyn} from './theme';

const CODE='KHATRI';
const SkipBtn=({onPress,delay=500})=>{const ins=useSafeAreaInsets();
  return <Animated.View entering={FadeIn.duration(1100).delay(delay)} style={{position:'absolute',right:24,bottom:ins.bottom+22}}>
    <Pressable onPress={onPress} style={{backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:18,paddingVertical:9,paddingHorizontal:26}}><Text style={[{color:T.tx,fontWeight:'800',fontSize:13,letterSpacing:1.6},glow]}>SKIP</Text></Pressable></Animated.View>};
function Splash({onEnter,onSkip}){
  const {width:W,height:H}=useWindowDimensions();const p=useSharedValue(1);
  useEffect(()=>{p.value=withDelay(1300,withRepeat(withSequence(withTiming(0.28,{duration:1200,easing:Easing.inOut(Easing.quad)}),withTiming(1,{duration:1200,easing:Easing.inOut(Easing.quad)})),-1))},[]);
  const pulse=useAnimatedStyle(()=>({opacity:p.value}));
  return <Animated.View exiting={FadeOut.duration(800)} style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000',zIndex:99}}>
    <Animated.View entering={FadeIn.duration(1100)} style={{position:'absolute',left:0,right:0,top:0,bottom:0}}><Bg w={W} h={H}/></Animated.View>
    <Pressable onPress={onEnter} style={{flex:1,alignItems:'center',justifyContent:'center'}}>
      <Animated.View entering={FadeIn.duration(1100).delay(200)}><Animated.Text style={[{color:T.tx,fontWeight:'800',fontSize:14,letterSpacing:4.5},glow,pulse]}>TAP TO ENTER</Animated.Text></Animated.View></Pressable>
    <SkipBtn onPress={onSkip}/></Animated.View>}
function LockScreen({onDone,onSkip}){
  const {width:W,height:H}=useWindowDimensions();const ins=useSafeAreaInsets();
  const [f,setF]=useState(0);const [msg,setMsg]=useState('ACCESS REQUIRED');const [state,setState]=useState('');const [ok,setOk]=useState([]);const [busy,setBusy]=useState(false);const [press,setPress]=useState(null);
  const sx=useSharedValue(0);const shake=useAnimatedStyle(()=>({transform:[{translateX:sx.value}]}));
  const tap=(L,i)=>{if(busy)return;
    if(L===CODE[f]){const n=f+1;setOk(o=>[...o,i]);setF(n);setMsg('ACCESS REQUIRED');setState('');
      if(n===CODE.length){setMsg('ACCESS GRANTED');setState('good');setBusy(true);setTimeout(onDone,900)}}
    else{setMsg('ACCESS DENIED');setState('bad');setBusy(true);sx.value=withSequence(withTiming(-10,{duration:60}),withTiming(10,{duration:120}),withTiming(0,{duration:70}));
      setTimeout(()=>{setF(0);setOk([]);setBusy(false);setMsg('ACCESS REQUIRED');setState('')},350)}};
  const S=dyn(()=>({k:{width:105,height:105,borderRadius:24,backgroundColor:T.chip,borderWidth:1,borderColor:T.line,alignItems:'center',justifyContent:'center'}}));
  const kw=Math.min(105,(W-48-24)/3);
  return <Animated.View entering={FadeIn.duration(900)} exiting={FadeOut.duration(900)} style={{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'#000',zIndex:99}}>
    <Bg w={W} h={H}/>
    <Animated.View entering={FadeIn.duration(900)} style={{position:'absolute',top:ins.top+16,left:0,right:0,alignItems:'center'}}><Image source={LOGO} style={{width:230,height:91}} resizeMode="contain"/></Animated.View>
    <Animated.View style={[{flex:1,alignItems:'center',justifyContent:'center'},shake]}>
      <Animated.Text entering={FadeIn.duration(900).delay(250)} style={[{fontWeight:'800',fontSize:15,letterSpacing:5.2,marginBottom:34,color:state==='bad'?T.red:state==='good'?'#fff':T.mu},glow,state==='bad'&&{textShadowColor:T.red,textShadowRadius:10},state==='good'&&{textShadowRadius:14}]}>{msg}</Animated.Text>
      <View style={{flexDirection:'row',gap:8,marginBottom:24}}>{[...CODE].map((_,i)=><View key={i} style={[{width:30,height:5,borderRadius:3,backgroundColor:T.track},i<f&&{backgroundColor:T.tx,shadowColor:T.tx,shadowOpacity:.9,shadowRadius:6,shadowOffset:{width:0,height:0}}]}/>)}</View>
      <Animated.View entering={FadeIn.duration(700).delay(400)} style={{width:kw*3+24,flexDirection:'row',flexWrap:'wrap',gap:12}}>{[...CODE].map((L,i)=>
        <Pressable key={i} onPressIn={()=>setPress(i)} onPressOut={()=>setPress(null)} onPress={()=>tap(L,i)} style={[S.k,{width:kw,height:kw},press===i&&{backgroundColor:T.track},ok.includes(i)&&{opacity:.5}]}>
          <Text style={[{color:T.tx,fontSize:34,fontWeight:'800'},glow]}>{L}</Text></Pressable>)}</Animated.View></Animated.View>
    <SkipBtn onPress={onSkip} delay={300}/></Animated.View>}
export default function Gate({stage,setStage}){
  return stage==='splash'?<Splash onEnter={()=>setStage('lock')} onSkip={()=>setStage('app')}/>:stage==='lock'?<LockScreen key="lock" onDone={()=>setStage('app')} onSkip={()=>setStage('app')}/>:null}
