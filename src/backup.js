import React,{useState,useEffect,useRef} from 'react';
import {View,Text,Share,TextInput} from 'react-native';
import {kzAlert} from './confirm';
import * as FS from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {Card,Title,Cap,Btn,Field,Row,Sec} from './ui';
import {Pill} from './Pill';
import {T,glow} from './theme';
import {useStore} from './store';
import {fromRows,merge} from './legacy';
import {SQL,loadCfg,saveCfg,testConn,runSync,syncFiles,ready,setupCode,parseSetupCode,storageInfo,fmtBytes,orphanBytes,dropFile,DIR,filesOf} from './cloud';

// ---- tiny shared cloud state so Auto-sync and the Backup screen agree
let CS={cfg:{},busy:false,msg:'',loaded:false};const subs=new Set();
const upd=o=>{CS={...CS,...o};subs.forEach(f=>f(CS))};
export const useCS=()=>{const [c,setC]=useState(CS);useEffect(()=>{subs.add(setC);if(!CS.loaded)loadCfg().then(cfg=>upd({cfg,loaded:true}));else setC(CS);return()=>subs.delete(setC)},[]);return c};
const ago=t=>{if(!t)return 'never';const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
async function doSync(set,getS,mode){
  const cfg=CS.cfg;if(!ready(cfg)||CS.busy)return;upd({busy:true,msg:'Syncing…'});
  try{
    const r=await runSync(cfg,getS(),mode);
    if(Object.keys(r.patch).length)set(r.patch);
    let imp=0;{const add=fromRows(r.rows);if(add){set(p=>{const pt=merge(p,add);imp=Object.keys(pt).length?1:0;return pt})}}
    await new Promise(x=>setTimeout(x,50));
    await new Promise(x=>setTimeout(x,50));let cur;set(p=>{cur=p;return {}});const f=await syncFiles(cfg,cur||getS(),mode);
    const c2={...cfg,last:Date.now(),err:''};await saveCfg(c2);
    upd({cfg:c2,busy:false,msg:'Done. '+r.pulled+' pulled, '+r.pushed+' pushed'+(imp?' · old app data imported':'')+(f.up||f.down?' · files '+f.up+'↑ '+f.down+'↓':'')+(f.fail?' · '+f.fail+' file(s) failed':'')});
  }catch(e){const c2={...cfg,err:String(e.message||e)};await saveCfg(c2);upd({cfg:c2,busy:false,msg:'Problem: '+(e.message||e)})}}
export function useAutoSync(){
  const {s,set}=useStore();const ref=useRef(s);ref.current=s;const cs=useCS();const t=useRef(null);
  useEffect(()=>{if(!cs.cfg.on||!ready(cs.cfg))return;clearTimeout(t.current);t.current=setTimeout(()=>doSync(set,()=>ref.current,'sync'),5000);return()=>clearTimeout(t.current)},[s,cs.cfg.on,cs.cfg.url,cs.cfg.key,cs.cfg.ns]);
}
function CloudForm({close}){
  const {s,set}=useStore();const cs=useCS();const c=cs.cfg;
  const [url,setUrl]=useState(c.url||'');const [key,setKey]=useState(c.key||'');const [ns,setNs]=useState(c.ns||'');const [code,setCode]=useState('');
  const cur={url:url.trim(),key:key.trim(),ns:ns.trim()};
  const save=async()=>{if(!ready(cur)){upd({msg:'Fill in the URL, key and sync code first.'});return}
    upd({busy:true,msg:'Testing…'});try{await testConn(cur);const c2={...c,...cur,on:true,err:''};await saveCfg(c2);upd({cfg:c2,busy:false,msg:'Connected. Now tap Upload (phone with your data) or Download (new device).'})}catch(e){upd({busy:false,msg:'Problem: '+e.message+' (check the URL, key and that you ran the SQL)'})}};
  const ask=(txt,fn)=>kzAlert('Cloud sync',txt,[{text:'Cancel',style:'cancel'},{text:'Continue',onPress:fn}]);
  const apply=()=>{const o=parseSetupCode(code);if(!o||!o.url){upd({msg:'That setup code is not valid.'});return}setUrl(o.url);setKey(o.key);setNs(o.ns);setCode('')};
  const lines=['Keeps songs, photos, voice notes and plans the same on every phone that uses your sync code. Free Supabase account needed.','1. Create a free project at supabase.com.','2. Open SQL Editor, tap Copy setup SQL below, paste it there and tap Run.','3. Open Project Settings, then API. Copy the Project URL and the anon / publishable key.','4. Paste them below. Make up a Sync code (a secret word, the same on every device). Tap Save.','5. On the phone that has your songs: tap Upload. On every other phone: tap Download.','Keep the key and sync code private. Anyone who has all three can read your data.'];
  return <View>
    {lines.map((l,i)=><Text key={i} style={{color:i?T.mu:T.tx,fontSize:11,fontWeight:i?'600':'700',marginBottom:5,textAlign:i?'left':'center'}}>{l}</Text>)}
    <Btn label="Copy setup SQL" style={{marginVertical:8}} onPress={()=>Share.share({message:SQL})}/>
    <Field placeholder="Project URL (https://xxxx.supabase.co)" value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false}/>
    <Field placeholder="anon / publishable key" value={key} onChangeText={setKey} autoCapitalize="none" autoCorrect={false}/>
    <Field placeholder="Sync code (secret word)" value={ns} onChangeText={setNs} autoCapitalize="none" autoCorrect={false}/>
    <Text style={[{color:T.tx,textAlign:'center',fontWeight:'700',fontSize:12,minHeight:18,marginVertical:6},glow]}>{cs.msg||(c.on?'Sync is ON. Last synced '+ago(c.last)+(c.err?'. Problem: '+c.err:''):'Sync is OFF.')}</Text>
    <Btn label={cs.busy?'Working…':'Save and test connection'} onPress={save}/>
    <View style={{height:8}}/><Btn label="Upload this device’s data to cloud" onPress={()=>ask('Upload puts this device’s data in the cloud and overwrites matching cloud data. Continue?',async()=>{await save();doSync(set,()=>s,'up')})}/>
    <View style={{height:8}}/><Btn label="Download cloud data to this device" onPress={()=>ask('Download replaces matching data on this device with the cloud copy. Continue?',async()=>{await save();doSync(set,()=>s,'down')})}/>
    <View style={{height:8}}/><Btn label="Sync now" onPress={()=>doSync(set,()=>s,'sync')}/>
    <View style={{height:8}}/><Btn label="Turn off sync on this device" onPress={async()=>{const c2={...c,on:false};await saveCfg(c2);upd({cfg:c2,msg:'Sync is OFF.'})}}/>
    <View style={{height:8}}/><Btn label="Share auto-setup code for other devices" onPress={()=>Share.share({message:setupCode(cur)})}/>
    <Field style={{marginTop:10}} placeholder="Paste setup code from another device" value={code} onChangeText={setCode} autoCapitalize="none" autoCorrect={false}/>
    {code?<Btn small label="Use this code" onPress={apply}/>:null}
    <View style={{height:8}}/><Btn label="Close" onPress={close}/></View>}
export function BackupView(){
  const {s,set}=useStore();const cs=useCS();const c=cs.cfg;const [st,setSt]=useState(null);const [orph,setOrph]=useState({n:0,b:0,names:[]});
  const refresh=async()=>{setSt(await storageInfo(s));setOrph(await orphanBytes(s))};
  useEffect(()=>{refresh()},[]);
  const exportB=async()=>{try{const body=JSON.stringify({kz:1,date:Date.now(),state:{...s,usage:undefined}});
    if(DIR&&await Sharing.isAvailableAsync()){const f=FS.cacheDirectory+'khatri-zone-backup.json';await FS.writeAsStringAsync(f,body);await Sharing.shareAsync(f,{mimeType:'application/json',dialogTitle:'Save backup'})}else await Share.share({message:body})}catch(e){}};
  const restore=async()=>{try{const r=await DocumentPicker.getDocumentAsync({type:['application/json','text/plain','*/*'],copyToCacheDirectory:true});if(r.canceled)return;
    const txt=await FS.readAsStringAsync(r.assets[0].uri);const o=JSON.parse(txt);const st2=o.state||o;
    kzAlert('Restore backup','This replaces the data on this device with the backup. Songs/voice files are not inside a backup file; use Cloud sync for those. Continue?',[{text:'Cancel',style:'cancel'},{text:'Restore',onPress:()=>{const {usage,pin,...rest}=st2;set(rest);upd({msg:'Backup restored.'})}}])}catch(e){kzAlert('Restore failed','That file is not a Khatri Zone backup.')}};
  const nSec=Object.keys(s).filter(k=>k!=='usage'&&k!=='pin').length;const files=filesOf(s).length;
  const on=c.on&&ready(c);
  return <View>
    <Card><Title>Backup & restore</Title><Cap style={{textAlign:'center',marginBottom:12}}>Your data is saved on this phone</Cap>
      <Btn label="Export backup" onPress={exportB}/><View style={{height:8}}/><Btn label="Restore from backup file" onPress={restore}/></Card>
    <Card><Title>Cloud sync</Title><Cap style={{textAlign:'center'}}>Storage: this phone and Supabase sync</Cap>
      <Text style={[{color:T.tx,textAlign:'center',fontWeight:'700',fontSize:12,marginVertical:10},glow]}>{!on?'Supabase is not set up yet.':(c.err?'Problem: '+c.err:'Supabase sync is ON. Last synced '+ago(c.last))}</Text>
      {on?<View style={{marginBottom:8}}><Btn label={cs.busy?'Syncing…':'Sync now'} onPress={()=>doSync(set,()=>s,'sync')}/></View>:null}
      <Pill label={on?'Cloud sync settings':'Set up Cloud sync'}>{({close})=><CloudForm close={close}/>}</Pill></Card>
    <Card><Title>Storage</Title>
      <Sec>In Supabase</Sec>{on?<View><Row a="App data and settings" b={nSec+' sections'}/><Row a="Songs, photos and voice notes" b={files+' files'}/></View>:<Cap style={{marginVertical:6}}>Nothing yet. Turn on Cloud sync to keep a copy in Supabase.</Cap>}
      <Sec>Only on this phone</Sec>{on?<View><Row a="Time-spent counter" b="device"/><Row a="Lock PIN" b="device"/></View>:<View><Row a="Everything" b={nSec+' sections, '+files+' files'}/><Row a="Time-spent counter" b="device"/></View>}
      <Cap style={{marginTop:6}}>{on?'Everything that can be in Supabase is there.':'These stay on this phone until Cloud sync is turned on.'}</Cap>
      <Sec>This phone</Sec>
      {st?<View><Row a="App data" b={fmtBytes(st.json)}/><Row a="Songs, photos, voice notes" b={st.files+' files · '+fmtBytes(st.fileBytes)}/><Row a="Free space on phone" b={st.free!=null?fmtBytes(st.free)+' of '+fmtBytes(st.total):'—'}/>
        <Row a="Unused files left behind" b={orph.n+' · '+fmtBytes(orph.b)}/></View>:<Cap>Checking storage…</Cap>}
      <View style={{flexDirection:'row',gap:8,marginTop:10}}><Btn small style={{flex:1}} label="Refresh" onPress={refresh}/>{orph.n?<Btn small style={{flex:1}} label="Clean unused files" onPress={async()=>{for(const n of orph.names)await dropFile(n);refresh()}}/>:null}</View></Card></View>}
