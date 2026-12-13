import React from 'react';
import {Image,Platform,StyleSheet} from 'react-native';
import Animated,{FadeIn,FadeOut} from 'react-native-reanimated';
import {LinearGradient} from 'expo-linear-gradient';
import {photoUri} from './cloud';
import {DEMO_ART} from './demoArt';
import {useArtColor} from './artColor';
const uriOf=t=>!t?null:(t.photoFid||t.photo)?photoUri(t):(!t.file&&DEMO_ART[t.id])||null;
// the current song's image (sharp, not blurred) blended into the app background (cross-fades when the song changes)
function SongBg({t,w,h,bare}){const full=uriOf(t);useArtColor(t,full);
  const uri=full;if(!uri||bare)return null;
  return <Animated.View key={t.id+':'+uri.length} entering={FadeIn.duration(1200)} exiting={bare===false?undefined:FadeOut.duration(1200)} pointerEvents="none" style={{position:'absolute',left:0,top:0,width:w,height:h,overflow:'hidden'}}>
    <Image source={{uri}} resizeMode="cover" style={[{width:w,height:h,opacity:.8},Platform.OS==='web'&&{filter:'blur(16px)',transform:[{scale:1.18}]}]}/>
    <LinearGradient colors={['rgba(0,0,0,.18)','rgba(0,0,0,.42)','rgba(0,0,0,.66)']} style={StyleSheet.absoluteFill}/></Animated.View>}
export default React.memo(SongBg,(a,b)=>a.w===b.w&&a.h===b.h&&a.bare===b.bare&&(a.t&&a.t.id)===(b.t&&b.t.id)&&(a.t&&(a.t.photoFid||a.t.photo))===(b.t&&(b.t.photoFid||b.t.photo)));
