import React,{useState} from 'react';
import {View,Text,Pressable,TextInput,StyleSheet} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {Btn,Field} from './ui';
import {uid} from './store';
import {keepFile} from './audio';
import {T,glow,pbg} from './theme';
import {FL,BF,QChips,SaveRow} from './forms';
export function TrackForm({onSave,close,init}){const cols=[['#d0176b','#3a0d5a'],['#2a8ae0','#0b2f6b'],['#f08a2c','#a2234a'],['#2fbf71','#0b4f3a']];
  const sp=x=>{const a=String(x||'').split(',').map(v=>v.trim()).filter(v=>v&&v!=='Unknown');return a.length?a:['']};const [files,setFiles]=useState([]);const [t,setT]=useState(init?init.title||'':'');const [sg,setSg]=useState(init?sp(init.artist):['']);const [kind,setKind]=useState(init&&init.kind||'single');const [cp,setCp]=useState(init&&init.producers&&init.producers.length?init.producers:['']);const [photo,setPhoto]=useState(null);const [ly,setLy]=useState(init?init.lyrics||'':'');
  const pick=async()=>{try{const r=await DocumentPicker.getDocumentAsync({type:'audio/*',multiple:true,copyToCacheDirectory:true});if(r.canceled)return;setFiles(r.assets);if(!t&&r.assets.length===1)setT(r.assets[0].name.replace(/\.[^.]+$/,''))}catch(e){}};
  const pickP=async()=>{try{const r=await DocumentPicker.getDocumentAsync({type:'image/*',copyToCacheDirectory:true});if(!r.canceled)setPhoto(r.assets[0].uri)}catch(e){}};
  const setAt=(arr,set,i,v)=>set(arr.map((x,j)=>j===i?v:x));
  const save=async()=>{const photoK=photo?await keepFile(photo,'cover.jpg'):{};const artist0=sg.filter(Boolean).join(', ')||'Unknown';if(init){let kf={};if(files[0])kf=await keepFile(files[0].uri,files[0].name);onSave({...init,title:t.trim()||init.title,artist:artist0,kind,producers:cp.filter(Boolean),lyrics:ly.trim()||'',...(photo?{photoFid:photoK.fid||null,photo:photoK.fid?null:photo}:{}),...kf});close();return}const fl=files.length?files:[null];const artist=sg.filter(Boolean).join(', ')||'Unknown';
    for(let k=0;k<fl.length;k++){const f=fl[k];const kf=f?await keepFile(f.uri,f.name):{};const title=(fl.length>1||!t.trim())&&f?f.name.replace(/\.[^.]+$/,''):t.trim();if(!title)continue;
      onSave({id:uid(),title,artist,kind,producers:cp.filter(Boolean),lyrics:ly.trim()||'',photoFid:photoK.fid||null,photo:photoK.fid?null:photo,c:cols[Math.floor(Math.random()*4)],plays:0,sec:0,...kf})}
    setFiles([]);setT('');setSg(['']);setCp(['']);setPhoto(null);close()};
  if(T.kz){const g={backgroundColor:pbg(1),borderRadius:14,overflow:'hidden',marginBottom:16};
    const ip={borderWidth:0,backgroundColor:'transparent',borderRadius:0,paddingVertical:14,paddingHorizontal:16,fontSize:17,fontWeight:'500',color:T.tx,textTransform:'none',textAlign:'left',marginBottom:0};
    const ln=<View style={{height:StyleSheet.hairlineWidth,backgroundColor:T.lineHi,marginLeft:16}}/>;
    const lk=(l,v,f)=><Pressable onPress={f} style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:14,paddingHorizontal:16}}><Text style={{color:T.tx,fontSize:17,fontWeight:'500',textTransform:'none'}}>{l}</Text><Text style={{color:v?T.hi:'#8e8e93',fontSize:17,fontWeight:'500',textTransform:'none'}}>{v||'Choose'}</Text></Pressable>;
    const ad=(l,f)=><Pressable onPress={f} style={{paddingVertical:14,paddingHorizontal:16}}><Text style={{color:T.hi,fontSize:17,fontWeight:'600',textTransform:'none'}}>{l}</Text></Pressable>;
    const cap=x=><Text style={{color:'#8e8e93',fontSize:13,fontWeight:'500',textTransform:'none',marginLeft:16,marginBottom:6}}>{x}</Text>;
    return <View>
      {init?<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:4}}><Pressable onPress={close} hitSlop={10}><Text style={{color:'#8e8e93',fontSize:17,fontWeight:'600',textTransform:'none'}}>Cancel</Text></Pressable><Pressable onPress={save} hitSlop={10}><Text style={{color:T.hi,fontSize:17,fontWeight:'700',textTransform:'none'}}>Save</Text></Pressable></View>:<SaveRow onCancel={close} onSave={save} saveLabel="Add"/>}<View style={{height:10}}/>
      <View style={g}>{lk(init?'Replace audio':'Audio',files.length?(files.length===1?'1 file':files.length+' files'):'',pick)}{ln}{lk('Cover photo',photo?'Added':'',pickP)}</View>
      {cap('Song')}
      <View style={g}><TextInput placeholder="Song name" placeholderTextColor="#77777c" value={t} onChangeText={setT} style={ip}/>
        {sg.map((v,i)=><View key={i}>{ln}<TextInput placeholder={sg.length>1?'Singer '+(i+1):'Singer'} placeholderTextColor="#77777c" value={v} onChangeText={x=>setAt(sg,setSg,i,x)} style={ip}/></View>)}
        {ln}{ad('Add singer',()=>setSg([...sg,'']))}</View>
      {cap('Type')}
      <View style={{marginBottom:16,marginTop:-8}}><QChips items={[['single','Single'],['ep','Part of EP'],['album','Part of Album']]} on={kind} onPress={setKind}/></View>
      {cap('Composer / Producer')}
      <View style={g}>{cp.map((v,i)=><View key={i}>{i?ln:null}<TextInput placeholder={cp.length>1?'Name '+(i+1):'Name'} placeholderTextColor="#77777c" value={v} onChangeText={x=>setAt(cp,setCp,i,x)} style={ip}/></View>)}{ln}{ad('Add another',()=>setCp([...cp,'']))}</View>
      {cap('Lyrics')}
      <View style={g}><TextInput multiline placeholder="Optional" placeholderTextColor="#77777c" value={ly} onChangeText={setLy} style={[ip,{minHeight:110,textAlignVertical:'top'}]}/></View>
    </View>}
  return <View>
    {T.kz?null:<Text style={[{color:T.tx,fontWeight:'800',fontSize:18,textAlign:'center',marginBottom:10},glow]}>ADD MUSIC</Text>}
    <Btn icon="music" label={files.length?files.length+' file(s) chosen':'Choose audio files'} onPress={pick}/>
    <View style={{height:8}}/><BF placeholder="Song name" value={t} onChangeText={setT}/>
    {sg.map((v,i)=><View key={i} style={{marginTop:8}}><BF placeholder={'Singer '+(i+1)} value={v} onChangeText={x=>setAt(sg,setSg,i,x)}/></View>)}
    <View style={{alignItems:'center',marginTop:10}}><Btn small label="+ Add another singer" onPress={()=>setSg([...sg,''])}/></View>
    <View style={{alignItems:'center',marginTop:14}}><View style={{width:70,height:70,borderRadius:16,backgroundColor:T.pill,borderWidth:1,borderColor:T.lineHi,alignItems:'center',justifyContent:'center'}}><Text style={{color:T.tx,fontSize:28}}>{photo?'✓':'♪'}</Text></View>
      <View style={{marginTop:10,alignSelf:'stretch'}}><Btn label="Choose a photo" onPress={pickP}/></View></View>
    <QChips items={[['single','Single'],['ep','Part of EP'],['album','Part of Album']]} on={kind} onPress={setKind}/>
    {cp.map((v,i)=><View key={i} style={{marginTop:8}}><BF placeholder={'Composer / Producer '+(i+1)} value={v} onChangeText={x=>setAt(cp,setCp,i,x)}/></View>)}
    <View style={{alignItems:'center',marginTop:10}}><Btn small label="+ Add another composer / producer" onPress={()=>setCp([...cp,''])}/></View>
    <View style={{marginTop:10}}><Field multiline placeholder="Lyrics (optional)" value={ly} onChangeText={setLy} style={{minHeight:90,textAlign:'left',textAlignVertical:'top'}}/></View>
    <View style={{marginTop:14}}><Btn label={init?"Save":"Add to library"} onPress={save}/></View><View style={{marginTop:8}}><Btn label="Close" onPress={close}/></View></View>}
