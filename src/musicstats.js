// Full music statistics screen
import React from 'react';
import {View,Text} from 'react-native';
import {T,pbg,pbd} from './theme';
import {Hero,Tiles,Group,ShareRows,Bars,SHead,Seg2} from './statsui';
function Tabbed({tabs}){const [t,setT]=React.useState(tabs[0][0]);return <View><Seg2 items={tabs.map(x=>x[0])} v={t} set={setT}/>{tabs.map(x=>x[0]===t?<View key={x[0]}>{x[1]}</View>:null)}</View>}
import {lastDays,streaks,fmtS,fmtMin,hourLbl,ago,top,sum,avg,period,PERIODS,today} from './statlib';
const P='#bf5af2';
export function MusicStats({s,Cover}){
  const tr=s.tracks||[];const ms=s.mstat||{days:{},hours:{}};const pl=s.plog||[];
  const plays=sum(tr,t=>t.plays||0),listen=sum(tr,t=>t.sec||0),played=tr.filter(t=>t.plays).length;
  const done=sum(tr,t=>t.done||0),skips=sum(tr,t=>t.skips||0);
  const days=ms.days||{};const dkeys=Object.keys(days).filter(k=>days[k]>0);const st=streaks(dkeys);
  const l7=lastDays(7),l30=lastDays(30);const tdy=today();
  const wk=sum(l7,d=>days[d.k]||0),mo=sum(lastDays(30),d=>days[d.k]||0);
  const hours=[...Array(24)].map((_,h)=>(ms.hours||{})[h]||0);
  const wd=[0,0,0,0,0,0,0];dkeys.forEach(k=>{const x=(new Date(k+'T00:00:00').getDay()+6)%7;wd[x]+=days[k]});
  const per={};PERIODS.forEach(p=>per[p[0]]=0);hours.forEach((v,h)=>{per[period(h)]+=v});const pt=sum(Object.values(per))||1;
  const peak=hours.indexOf(Math.max(...hours));const bestDay=top(days,1)[0];
  const durs=tr.map(t=>t.dur||0).filter(x=>x>0);const libMs=sum(durs);
  const byArt={},artSec={},artPl={},prod={},kind={};
  tr.forEach(t=>{String(t.artist||'Unknown').split(/,|&/).map(x=>x.trim()).filter(Boolean).forEach(a=>{byArt[a]=(byArt[a]||0)+1;artSec[a]=(artSec[a]||0)+(t.sec||0);artPl[a]=(artPl[a]||0)+(t.plays||0)});
    (t.producers||[]).filter(Boolean).forEach(p=>prod[p]=(prod[p]||0)+1);const k=(t.kind||'single');kind[k]=(kind[k]||0)+1});
  const byPl=[...tr].sort((a,b)=>(b.plays||0)-(a.plays||0)),bySec=[...tr].sort((a,b)=>(b.sec||0)-(a.sec||0));
  const mxp=Math.max(1,...tr.map(t=>t.plays||0)),mxs=Math.max(1,...tr.map(t=>t.sec||0));
  const longest=[...tr].filter(t=>t.dur).sort((a,b)=>b.dur-a.dur)[0],shortest=[...tr].filter(t=>t.dur).sort((a,b)=>a.dur-b.dur)[0];
  const fm=ms=>fmtS(ms/1000);const nev=tr.filter(t=>!t.plays);
  const mostSk=[...tr].sort((a,b)=>(b.skips||0)-(a.skips||0))[0],mostDone=[...tr].sort((a,b)=>(b.done||0)-(a.done||0))[0];
  const reps=tr.filter(t=>(t.plays||0)>1).length;const lyr=tr.filter(t=>(t.lyrics||'').trim()).length;
  const rate=(a,b)=>b?Math.round(a/b*100)+'%':'—';const recent=[...pl].reverse().slice(0,8);
  const row=(t,v,f,c)=>[t.title,v,f];
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label="Total listening" value={fmtS(listen)} pct={tr.length?played/tr.length*100:0} color={P} left={played+' of '+tr.length+' tracks played'} right={plays+' plays'}/>
    <Tiles items={[['Plays',plays,P],['Completed',done,P],['Skipped',skips,P]]}/>
    <Tiles items={[['Today',fmtS(days[tdy]||0),'#0a84ff'],['7 days',fmtS(wk),'#0a84ff'],['30 days',fmtS(mo),'#0a84ff']]}/>
    <Bars title="Listening · last 7 days" color={P} data={l7.map(d=>({l:d.l,v:days[d.k]||0}))}/>
</View>],
['Trends',<View>
    <Bars title="Listening · last 30 days" color={P} h={56} data={l30.map(d=>({l:d.l,v:days[d.k]||0}))} labels={l30.map((d,i)=>i%10===0?String(d.d.getDate()):'')}/>
    <Bars title="By hour of day" color={P} data={hours.map((v,h)=>({l:h,v}))} labels={['12A','','','','','','6A','','','','','','12P','','','','','','6P','','','','','']}/>
    <Bars title="By weekday" color={P} data={wd.map((v,i)=>({l:['M','T','W','T','F','S','S'][i],v}))}/>
    <ShareRows title="Time of day" color={P} rows={PERIODS.map(p=>[p[0]+' · '+p[1],Math.round(per[p[0]]/pt*100)+'%',per[p[0]]/pt])}/>
</View>],
['Habits',<View>
    <Group title="Listening habits" rows={[
      ['Active days',st.days],['Current streak',st.cur+' days'],['Longest streak',st.best+' days'],
      ['Avg per active day',fmtS(st.days?sum(Object.values(days))/st.days:0)],['Best day',bestDay?fmtS(bestDay[1])+' · '+bestDay[0].slice(5):'—'],
      ['Peak hour',hours.some(x=>x)?hourLbl(peak):'—'],['Avg song listened',plays?fmtS(listen/plays):'—'],
      ['Completion rate',rate(done,plays)],['Skip rate',rate(skips,plays)],['Songs replayed',reps],['Repeat plays',sum(tr,t=>t.rep||0)]]}/>
    <Group title="Library" rows={[
      ['Tracks',tr.length],['Artists',Object.keys(byArt).length],...Object.entries(kind).map(([k,v])=>[(k[0].toUpperCase()+k.slice(1))+'s',v]),
      ['Library length',fm(libMs)],['Avg track length',durs.length?fm(libMs/durs.length):'—'],['Longest',longest?longest.title+' · '+fm(longest.dur):'—'],['Shortest',shortest?shortest.title+' · '+fm(shortest.dur):'—'],
      ['With lyrics',lyr+' of '+tr.length],['With audio file',tr.filter(t=>t.fid||t.file).length],['With cover photo',tr.filter(t=>t.photoFid||t.photo).length],['Producers',Object.keys(prod).length],['In queue',(s.queue||[]).length],['Never played',nev.length]]}/>
</View>],
['Top',<View>
    <ShareRows title="Top songs · plays" color={P} rows={byPl.filter(t=>t.plays).slice(0,6).map(t=>[t.title,t.plays+'×',t.plays/mxp])}/>
    <ShareRows title="Top songs · listening time" color="#0a84ff" rows={bySec.filter(t=>t.sec).slice(0,6).map(t=>[t.title,fmtS(t.sec),t.sec/mxs])}/>
    <ShareRows title="Top artists · plays" color={P} rows={top(artPl,6).filter(x=>x[1]).map(([a,v])=>[a,v+'×',v/Math.max(1,...Object.values(artPl))])}/>
    <ShareRows title="Top artists · time" color="#0a84ff" rows={top(artSec,6).filter(x=>x[1]).map(([a,v])=>[a,fmtS(v),v/Math.max(1,...Object.values(artSec))])}/>
    <ShareRows title="Tracks per artist" color="#ff9f0a" rows={top(byArt,6).map(([a,v])=>[a,v,v/Math.max(1,...Object.values(byArt))])}/>
    <ShareRows title="Top producers" color="#30d158" rows={top(prod,6).map(([a,v])=>[a,v+' tracks',v/Math.max(1,...Object.values(prod))])}/>
    <Group title="Highlights" rows={[['Most played',byPl[0]&&byPl[0].plays?byPl[0].title:'—'],['Most listened',bySec[0]&&bySec[0].sec?bySec[0].title:'—'],['Most completed',mostDone&&mostDone.done?mostDone.title:'—'],['Most skipped',mostSk&&mostSk.skips?mostSk.title:'—'],['Top artist',top(artPl,1)[0]&&top(artPl,1)[0][1]?top(artPl,1)[0][0]:'—'],['Latest added',tr.length?tr[tr.length-1].title:'—']]}/>
</View>],
['Recent',<View>
    <SHead>Recently played</SHead>
    <View style={{...pbd(),borderRadius:14,paddingHorizontal:14}}>{recent.length?recent.map((x,i)=>{const t=tr.find(q=>q.id===x.id);if(!t)return null;return <View key={i} style={{flexDirection:'row',alignItems:'center',paddingVertical:9,borderTopWidth:i?1:0,borderColor:T.light?'rgba(0,0,0,.08)':'rgba(255,255,255,.07)'}}>
      {Cover?<Cover c={t.c} size={32} t={t}/>:null}<View style={{flex:1,marginLeft:10}}><Text numberOfLines={1} style={{color:T.tx,fontWeight:'600',fontSize:15,textTransform:'none'}}>{t.title}</Text><Text numberOfLines={1} style={{color:T.mu,fontSize:12,textTransform:'none'}}>{t.artist}</Text></View><Text style={{color:T.mu,fontSize:12,fontWeight:'600',textTransform:'none'}}>{ago(x.ts)}</Text></View>}):<Text style={{color:T.mu,fontSize:15,paddingVertical:12,textTransform:'none'}}>Nothing played yet</Text>}</View>
    <ShareRows title="Never played" color="#8e8e93" rows={nev.slice(0,6).map(t=>[t.title,t.artist,0.05])}/>
</View>]
]}/>}
