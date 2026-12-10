import React,{useState} from 'react';
import {View,Text,Pressable,Image} from 'react-native';
import {LOGO,LOGO_MASK} from './logos';
import {Feather} from '@expo/vector-icons';
import {T,glow} from './theme';
export default function Lock({pin,onUnlock}){
  const [v,setV]=useState('');const [bad,setBad]=useState(false);
  const press=k=>{if(k==='<'){setV(v.slice(0,-1));return}const n=v+k;setBad(false);setV(n);if(n.length===4){if(n===pin){setV('');onUnlock()}else{setBad(true);setTimeout(()=>setV(''),250)}}};
  return <View style={{flex:1,backgroundColor:'#000',alignItems:'center',justifyContent:'center'}}>
    <Image source={LOGO} style={{width:228,height:90}} resizeMode="contain"/>
    <Feather name="lock" size={22} color={T.mu} style={{marginTop:30}}/>
    <View style={{flexDirection:'row',gap:14,marginVertical:24}}>{[0,1,2,3].map(i=><View key={i} style={{width:14,height:14,borderRadius:7,borderWidth:1.5,borderColor:bad?T.red:T.tx,backgroundColor:i<v.length?(bad?T.red:T.tx):'transparent'}}/>)}</View>
    <View style={{width:250,flexDirection:'row',flexWrap:'wrap',justifyContent:'center'}}>{['1','2','3','4','5','6','7','8','9','','0','<'].map((k,i)=>k===''?<View key={i} style={{width:80,height:64}}/>:
      <Pressable key={i} onPress={()=>press(k)} style={({pressed})=>({width:68,height:68,margin:6,borderRadius:34,backgroundColor:pressed?T.track:T.pill,borderWidth:1,borderColor:T.lineHi,alignItems:'center',justifyContent:'center'})}>
        {k==='<'?<Feather name="delete" size={20} color={T.tx}/>:<Text style={[{color:T.tx,fontSize:24,fontWeight:'800'},glow]}>{k}</Text>}</Pressable>)}</View></View>}
