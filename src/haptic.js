import {Platform} from 'react-native';
import * as H from 'expo-haptics';
const ok=Platform.OS==='ios'||Platform.OS==='android';
export const tick=()=>{if(ok)H.impactAsync(H.ImpactFeedbackStyle.Light).catch(()=>{})};
export const thud=()=>{if(ok)H.impactAsync(H.ImpactFeedbackStyle.Medium).catch(()=>{})};
export const good=()=>{if(ok)H.notificationAsync(H.NotificationFeedbackType.Success).catch(()=>{})};
