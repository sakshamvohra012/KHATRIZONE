import React from 'react';
import {Image,Platform,StyleSheet} from 'react-native';
import Animated,{FadeIn,FadeOut} from 'react-native-reanimated';
import {LinearGradient} from 'expo-linear-gradient';
import {photoUri} from './cloud';
import {DEMO_ART} from './demoArt';
import {useArtColor} from './artColor';
export const uriOf=t=>!t?null:(t.photoFid||t.photo)?photoUri(t):(!t.file&&DEMO_ART[t.id])||null;
// the current song's image (sharp, not blurred) blended into the app background (cross-fades when the song changes)
function SongBg({t,w,h,bare}){const full=uriOf(t);useArtColor(t,full);
  const uri=full;const [bu,setBu]=React.useState(null);
  React.useEffect(()=>{setBu(null);if(!uri||bare||typeof document==='undefined')return;let ok=true;const im=new window.Image();im.onload=()=>{try{const c=document.createElement('canvas');const r=im.height/Math.max(1,im.width);c.width=40;c.height=Math.max(10,Math.round(40*r));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.9);ok&&setBu(d)}catch(e){}};im.src=uri;return()=>{ok=false}},[uri,bare]);
  if(!uri||bare)return null;
  return <Animated.View key={t.id+':'+uri.length} pointerEvents="none" style={{position:'absolute',left:0,top:0,width:w,height:h,overflow:'hidden'}}>
    <Image source={{uri:bu||uri}} resizeMode="cover" style={[{width:w,height:h,opacity:.8},Platform.OS==='web'&&(bu?{transform:[{scale:1.05}]}:{filter:'blur(16px)',transform:[{scale:1.18}]})]}/>
    <LinearGradient colors={['rgba(0,0,0,.18)','rgba(0,0,0,.42)','rgba(0,0,0,.66)']} style={StyleSheet.absoluteFill}/></Animated.View>}
export default React.memo(SongBg,(a,b)=>a.w===b.w&&a.h===b.h&&a.bare===b.bare&&(a.t&&a.t.id)===(b.t&&b.t.id)&&(a.t&&(a.t.photoFid||a.t.photo))===(b.t&&(b.t.photoFid||b.t.photo)));
