// Stats that belong to ONE section (shown via the Log | Stats switch inside that section)
import React from 'react';
import {View,Text} from 'react-native';
import {useStore} from './store';
import {T} from './theme';
import {fmtDur} from './ui';
import {parseEx} from './screens1';
import {Hero,Tiles,Group,Bars,SHead,ShareRows} from './statsui';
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
  if(k==='1-0'){const all=s.workouts;const pe=all.map(w=>parseEx(w.ex||[]));const sets=pe.reduce((a,x)=>a+x.sets,0),reps=pe.reduce((a,x)=>a+x.reps,0),v=pe.reduce((a,x)=>a+x.vol,0);const ad=new Set(all.map(w=>w.date)).size;const wp=Math.min(100,all.length*10);
    const wk=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return {l:'SMTWTFS'[d.getDay()],v:all.filter(w=>w.date===ds).length}});
    return <View><Hero label="Workout sessions" value={all.length} pct={wp} color="#ff9f0a" left={Math.round(wp)+'%'} right={ad+' active days'}/>
      <Tiles items={[['Sets',sets,'#ff9f0a'],['Reps',reps,'#ff9f0a'],['Exercises',all.reduce((a,w)=>a+(w.ex||[]).length,0),'#ff9f0a']]}/>
      <Bars title="Last 7 days" color="#ff9f0a" data={wk}/>
      <Group title="Volume" rows={[['Total volume',Math.round(v)+' kg'],['Average per session',(all.length?Math.round(v/all.length):0)+' kg']]}/></View>}
  if(k==='1-1'){const fs=s.foods.filter(f=>f.date===date);const sum=x=>fs.reduce((a,f)=>a+(f[x]||0),0);const kc=sum('kcal');const pc=Math.min(100,kc/(s.goal||1)*100);
    const days=new Set(s.foods.map(f=>f.date)).size;const tk=s.foods.reduce((a,f)=>a+f.kcal,0);
    return <View><Hero label="Eaten on this day" value={kc} pct={pc} color={G} left={Math.round(pc)+'% of goal'} right={Math.max(0,s.goal-kc)+' kcal left'}/>
      <Tiles items={[['Protein',sum('p')+'g','#0a84ff'],['Carbs',sum('c')+'g','#ff9f0a'],['Fat',sum('f')+'g','#ff453a']]}/>
      <Group title="All time" rows={[['Daily goal',s.goal+' kcal'],['Average per day',(days?Math.round(tk/days):0)+' kcal'],['Days logged',days],['Foods logged',s.foods.length]]}/></View>}
  if(k==='1-2'){return <View>{s.metrics.map(m=>{const r=m.recs.slice(-7);const l=m.recs.length?m.recs[m.recs.length-1].v:null;const f=m.recs.length?m.recs[0].v:null;
      return <View key={m.id}><Hero style={{marginTop:14}} label={m.name+' ('+m.unit+')'} value={l==null?'—':l} left={m.recs.length+' records'} right={l!=null&&f!=null?(l-f>=0?'+':'')+Math.round((l-f)*10)/10+' since first':''}/>
        {r.length>1?<Bars color="#0a84ff" data={r.map((x,i)=>({l:i+1,v:x.v}))}/>:null}</View>})}</View>}
  if(k==='3-0'||k==='3-1'){const list=k==='3-0'?s.songs:s.ideas;const words=list.reduce((a,x)=>a+((x.text||'').trim()?(x.text||'').trim().split(/\s+/).length:0),0);const wl=list.filter(x=>(x.text||'').trim()).length;
    const lg=[...list].sort((a,b)=>(b.text||'').length-(a.text||'').length)[0];
    return <View><Hero label={k==='3-0'?'Songs':'Song ideas'} value={list.length} left={wl+' with lyrics'}/>
      <Tiles items={[['Words',words,'#bf5af2'],['Avg words',list.length?Math.round(words/list.length):0,'#bf5af2']]}/>
      <Group title="Highlights" rows={[['Longest',lg?lg.title:'—'],['Latest',list.length?list[list.length-1].title:'—']]}/></View>}
  if(k==='3-2'){const v=s.voice||[];const tot=v.reduce((a,x)=>a+(x.sec||0),0);const lg=[...v].sort((a,b)=>(b.sec||0)-(a.sec||0))[0];const f=x=>{x=Math.round(x);return x>=60?Math.floor(x/60)+'m '+x%60+'s':x+'s'};
    return <View><Hero label="Voice notes" value={v.length} left={f(tot)+' recorded'}/>
      <Tiles items={[['Average',v.length?f(tot/v.length):'0s','#bf5af2'],['Longest',lg?f(lg.sec||0):'0s','#bf5af2']]}/>
      <Group title="Highlights" rows={[['Longest',lg?lg.title:'—'],['Latest',v.length?v[v.length-1].title:'—']]}/></View>}
  return null}
