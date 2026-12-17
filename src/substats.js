// Stats that belong to ONE section (shown via the Log | Stats switch inside that section)
import React from 'react';
import {View,Text} from 'react-native';
import {useStore} from './store';
import {T} from './theme';
import {fmtDur} from './ui';
import {parseEx} from './screens1';
import {Hero,Tiles,Group,Bars,SHead,ShareRows} from './statsui';
import {WorkoutStats,CalStats,BodyStats,NotesStats,VoiceStats} from './stats2';
const dur=t=>t.end==null?0:Math.max(0,t.end-t.start);
const nt={textTransform:'none'};
export const HAS={'1-0':1,'1-1':1,'1-2':1,'3-0':1,'3-1':1,'3-2':1};
export function SubStats({t,sb,date}){
  const {s}=useStore();const k=t+'-'+sb;const G='#30d158';
  if(k==='0-0'){const all=s.tasks.filter(x=>x.date===date);const dn=all.filter(x=>x.status==='done').length;const tot=all.reduce((a,x)=>a+dur(x),0);const pc=all.length?dn/all.length*100:0;
    const cnt=st=>all.filter(x=>x.status===st).length;
    return <View><Hero label="Done on this day" value={dn} total={all.length} pct={pc} color={G} left={Math.round(pc)+'%'} right={fmtDur(tot).toLowerCase()+' planned'}/>
      <Tiles items={[['Pending',cnt('pending'),'#8e8e93'],['Running',cnt('running'),'#0a84ff'],['Done',dn,G]]}/>
      <Group title="Time" rows={[['Scheduled',fmtDur(tot).toLowerCase()||'0m'],['Longest task',fmtDur(Math.max(0,...all.map(dur))).toLowerCase()||'0m'],['Tasks',all.length]]}/></View>}
  if(k==='0-1'){const sv=s.saved;const used={};s.tasks.forEach(x=>used[x.title]=(used[x.title]||0)+1);const top=[...sv].sort((a,b)=>(used[b.title]||0)-(used[a.title]||0));const mx=Math.max(1,...sv.map(x=>used[x.title]||0));
    return <View><Hero label="Saved tasks" value={sv.length} left={sv.filter(x=>used[x.title]).length+' used in plans'}/>
      <Tiles items={[['Total time',fmtDur(sv.reduce((a,x)=>a+dur(x),0)).toLowerCase()||'0m'],['Longest',fmtDur(Math.max(0,...sv.map(dur))).toLowerCase()||'0m']]}/>
      <ShareRows title="Most used" color={G} rows={top.slice(0,8).map(x=>[x.title,(used[x.title]||0)+'×',(used[x.title]||0)/mx])}/></View>}
  if(k==='1-0')return <WorkoutStats s={s}/>;
  if(k==='1-1')return <CalStats s={s} date={date}/>;
  if(k==='1-2')return <BodyStats s={s}/>;
  if(k==='3-0')return <NotesStats s={s} kind="songs"/>;
  if(k==='3-1')return <NotesStats s={s} kind="ideas"/>;
  if(k==='3-2')return <VoiceStats s={s}/>;
  return null}
