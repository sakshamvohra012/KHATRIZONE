import React,{useRef,useState,useCallback,useImperativeHandle,forwardRef,useContext,createContext} from 'react';
const Depth=createContext(0);
import {View,Text,Pressable,StyleSheet} from 'react-native';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,Easing,runOnUI,interpolate,interpolateColor,Extrapolation} from 'react-native-reanimated';
import {T,glow,dyn,PH,iosMerge,pbd} from './theme';
import {tick} from './haptic';
import {Feather} from '@expo/vector-icons';
import {SheetPortal} from './PillSheet';
const KzLine=()=>null;
const CORNER=330,R=16;
// Duration scales with the box height so every pill opens/closes at the same visual speed (big pill = longer, small = shorter)
const totalMs=h=>CORNER+Math.max(340,Math.min(1500,h*3.6));
// ONE shared value p (0 closed .. 1 open). Corners and box both derive from p, so reversing mid-way is seamless.
export const Pill=forwardRef(function Pill({label,children,style,small,headNode,chip,onOpen,onState,pad,nobleed,inline,bodyBg},ref){
  const p=useSharedValue(0);const goal=useRef(0);const [H,setH]=useState(0);const [on,setOn]=useState(false);
  const depth=useContext(Depth);const top=T.apple&&depth===0;const bleed=top&&!nobleed;
  const osRef=useRef(onState);osRef.current=onState;const sp=useSharedValue(0.34);const Hr=useRef(0);
  const modeRef=useRef(false);
  const go=useCallback(t=>{goal.current=t;setOn(t===1);if(osRef.current)osRef.current(t===1);if(modeRef.current)return;
    const D=totalMs(Hr.current||120);const s=CORNER/D;
    runOnUI(()=>{'worklet';sp.value=s;p.value=withTiming(t,{duration:Math.max(120,D*Math.abs(t-p.value)),easing:Easing.linear})})()},[p,sp]);
  modeRef.current=T.ios&&depth===0;
  const op=useRef(onOpen);op.current=onOpen;
  const toggle=useCallback(()=>{tick();const t=goal.current?0:1;if(t&&op.current)op.current();go(t)},[go]);
  useImperativeHandle(ref,()=>({close:()=>go(0),open:()=>go(1),toggle}),[go,toggle]);
  const c0=T.pillLine,c1=T.openLine;
  const head=useAnimatedStyle(()=>{const r=interpolate(p.value,[0,sp.value],[T.ios?T.rr:R,0],Extrapolation.CLAMP);
    return {borderBottomLeftRadius:r,borderBottomRightRadius:r,borderColor:interpolateColor(p.value,[0,1],[c0,c1])}});
  const box=useAnimatedStyle(()=>{const t=interpolate(p.value,[sp.value,1],[0,1],Extrapolation.CLAMP);const e=t*t*(3-2*t);
    return {height:H*e,opacity:p.value>sp.value?1:0,borderBottomLeftRadius:T.ios?T.rr:R,borderBottomRightRadius:T.ios?T.rr:R,borderColor:interpolateColor(p.value,[0,1],[c0,c1])}});
  const chev=useAnimatedStyle(()=>({transform:[{rotate:(p.value*90)+'deg'}]}));
  const inner=useAnimatedStyle(()=>({opacity:interpolate(p.value,[sp.value+(1-sp.value)*0.35,1],[0,1],Extrapolation.CLAMP)}));
  const sheetMode=T.ios&&depth===0;
  const [mt2,setMt2]=useState(false);React.useEffect(()=>{if(on){setMt2(true);return}const id=setTimeout(()=>setMt2(false),270);return()=>clearTimeout(id)},[on]);
  const [mt,setMt]=useState(false);React.useEffect(()=>{if(on){setMt(true);return}const id=setTimeout(()=>setMt(false),230);return()=>clearTimeout(id)},[on]);
  if(inline&&sheetMode)return <Depth.Provider value={depth+1}><View style={[style,T.kz&&{marginTop:0,marginBottom:0}]}>
    {headNode?headNode({toggle,on,held:on||mt,hold:on||mt2}):null}
    <div style={{display:'grid',gridTemplateRows:on?'1fr':'0fr',transition:on?'grid-template-rows .32s cubic-bezier(.32,.72,0,1), background-color .2s':'grid-template-rows .2s cubic-bezier(.4,0,.2,1), background-color .14s',...(bodyBg?{background:bodyBg,borderBottomLeftRadius:12,borderBottomRightRadius:12,marginLeft:-14,marginRight:-14,paddingLeft:14,paddingRight:14}:null)}}>
      <div style={{overflow:'hidden',minHeight:0}}>
        <div style={{opacity:on?1:0,transform:on?'none':'translateY(-8px)',transition:on?'opacity .28s ease .06s, transform .34s cubic-bezier(.32,.72,0,1)':'opacity .1s ease, transform .2s cubic-bezier(.4,0,.2,1)',paddingTop:2,paddingBottom:12,pointerEvents:on?'auto':'none'}}>
          {mt?(typeof children==='function'?children({close:()=>go(0)}):children):null}
        </div>
      </div>
    </div>
  </View></Depth.Provider>;
  if(sheetMode)return <Depth.Provider value={depth+1}><View style={[style,bleed&&{marginHorizontal:-16},T.kz&&{marginTop:0,marginBottom:0}]}>
    <Animated.View style={[st.head,head,chip&&{borderRadius:16},top&&{paddingHorizontal:nobleed?22:16},T.tglow&&{overflow:'visible'}]}>
      {headNode?headNode({toggle,on,held:on||mt,hold:on||mt2}):<Pressable onPress={toggle} style={({pressed})=>[st.hp,T.kz&&{...pbd(),borderRadius:12,paddingHorizontal:14,minHeight:44,justifyContent:'flex-start',marginHorizontal:0},pressed&&{opacity:.78}]} android_ripple={null}><Text dataSet={T.kz?undefined:{kzh:1}} style={[st.t,glow,T.kz&&{textAlign:'left',textTransform:'none',fontSize:15,fontWeight:'700',letterSpacing:0,flex:1}]}>{label}</Text>{T.kz?null:<Feather name="chevron-right" size={18} color={T.mu}/>}</Pressable>}
    </Animated.View>
    {on?<SheetPortal title={label||''} onClose={()=>go(0)}><Depth.Provider value={depth+1}>{typeof children==='function'?children({close:()=>go(0)}):children}</Depth.Provider></SheetPortal>:null}
    <KzLine/>
  </View></Depth.Provider>;
  return <Depth.Provider value={depth+1}><View style={[style,bleed&&{marginHorizontal:-16},T.kz&&{marginTop:0,marginBottom:0}]}>
    <Animated.View style={[st.head,head,chip&&{borderRadius:16},top&&{paddingHorizontal:nobleed?22:16},T.tglow&&{overflow:'visible'}]}>
      {headNode?headNode({toggle,on,held:on||mt,hold:on||mt2}):<Pressable onPress={toggle} style={({pressed})=>[st.hp,pressed&&{opacity:.78,transform:[{scale:.985}]}]} android_ripple={null}><Text dataSet={{kzh:1}} style={[st.t,glow]}>{label}</Text>{T.kz?null:T.ios?<Animated.View style={chev}>{T.kz?null:<Feather name="chevron-right" size={18} color={T.mu}/>}</Animated.View>:null}</Pressable>}
    </Animated.View>
    <Animated.View style={[st.box,box]} pointerEvents={on?'auto':'none'}>
      <Animated.View style={[st.inner,inner,pad!=null&&{padding:pad}]} onLayout={e=>{const h=e.nativeEvent.layout.height;if(Math.abs(h-H)>0.5){Hr.current=h;setH(h)}}}>
        {typeof children==='function'?children({close:()=>go(0)}):children}
      </Animated.View>
    </Animated.View>
  </View></Depth.Provider>});
const st=dyn(()=>iosMerge({
  head:{minHeight:PH,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,borderRadius:R,overflow:'hidden'},
  hp:{minHeight:PH-2,paddingVertical:0,alignItems:'center',justifyContent:'center'},
  t:{color:T.tx,fontWeight:'800',letterSpacing:1.4,fontSize:13,textTransform:'uppercase'},
  box:{overflow:'hidden',backgroundColor:T.box,borderWidth:1,borderTopWidth:0,borderColor:T.lineHi},
  inner:{position:'absolute',left:0,right:0,top:0,padding:12},
},T.ios?{
  head:{borderRadius:T.rr,borderWidth:0,...(T.kz?{minHeight:0}:{}),...(T.lay==='full'||T.lay==='apple'?{marginHorizontal:0,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:T.line}:{})},
  hp:{flexDirection:'row',justifyContent:T.kz?'center':'space-between',...(T.kz?{minHeight:0,paddingVertical:15.12}:{}),paddingHorizontal:T.kz?0:T.lay==='full'||T.lay==='apple'?(T.apple?0:16):14},
  t:{fontSize:15,letterSpacing:0},
  box:{backgroundColor:T.box,borderWidth:0},
}:{}));
