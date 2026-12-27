// Detailed stats for every section (new look)
import React from 'react';
import {View,Text} from 'react-native';
import {T} from './theme';
import {Hero,Tiles,Group,ShareRows,Bars,SHead,Seg2} from './statsui';
function Tabbed({tabs}){const [t,setT]=React.useState(tabs[0][0]);return <View><Seg2 items={tabs.map(x=>x[0])} v={t} set={setT}/>{tabs.map(x=>x[0]===t?<View key={x[0]}>{x[1]}</View>:null)}</View>}
import {lastDays,lastMonths,streaks,fmtS,fmtMin,clock,hourLbl,top,sum,avg,period,PERIODS,today,dk,pad} from './statlib';
import {parseEx} from './screens1';
const G='#30d158',B='#0a84ff',O='#ff9f0a',R='#ff453a',PU='#bf5af2',GR='#8e8e93';
const dur=t=>t.end==null?0:Math.max(0,t.end-t.start);
const mxv=o=>Math.max(1,...Object.values(o));
const share=(o,n,f)=>top(o,n).map(([a,v])=>[a,f?f(v):v,v/mxv(o)]);
// ---------- DAILY ----------
export function DailyStats({s}){
  const [tab,setTab]=React.useState('Overview');
  const all=s.tasks||[];const td=today();const nowMin=new Date().getHours()*60+new Date().getMinutes();
  const done=all.filter(t=>t.status==='done'),run=all.filter(t=>t.status==='running');
  const rest=all.filter(t=>t.status!=='done'&&t.status!=='running');
  const missed=rest.filter(t=>t.date<td||(t.date===td&&(t.end!=null?t.end:t.start)<nowMin));const pend=rest.length-missed.length;
  const pc=all.length?done.length/all.length*100:0;const planned=sum(all,dur);
  const act=t=>t.aStart&&t.aEnd?Math.max(0,Math.round((t.aEnd-t.aStart)/60000)):dur(t);const actual=sum(done,act);
  const dset=new Set(all.map(t=>t.date));const doneDays=[...new Set(done.map(t=>t.date))];const st=streaks(doneDays);
  const byDay={};all.forEach(t=>{(byDay[t.date]=byDay[t.date]||[]).push(t)});
  const perfect=Object.values(byDay).filter(a=>a.length&&a.every(t=>t.status==='done')).length;
  const l7=lastDays(7);const wdDone=[0,0,0,0,0,0,0],wdAll=[0,0,0,0,0,0,0];all.forEach(t=>{const i=(new Date(t.date+'T00:00:00').getDay()+6)%7;wdAll[i]++;if(t.status==='done')wdDone[i]++});
  const hrs=[...Array(24)].map(()=>0);all.forEach(t=>{hrs[Math.floor((t.start||0)/60)%24]++});
  const per={};PERIODS.forEach(p=>per[p[0]]=0);all.forEach(t=>{per[period(Math.floor((t.start||0)/60)%24)]++});const pt=all.length||1;
  const ttl={};all.forEach(t=>ttl[t.title]=(ttl[t.title]||0)+1);const ttd={};done.forEach(t=>ttd[t.title]=(ttd[t.title]||0)+1);
  const ttm={};all.forEach(t=>ttm[t.title]=(ttm[t.title]||0)+dur(t));
  const starts=all.map(t=>t.start).filter(x=>x!=null);const wa=all.filter(t=>t.aStart);
  const delay=wa.map(t=>{const d=new Date(t.aStart);return (d.getHours()*60+d.getMinutes())-t.start});const ontime=delay.filter(x=>Math.abs(x)<=5).length;
  const durs=all.map(dur).filter(x=>x>0);const peak=hrs.indexOf(Math.max(...hrs));const bestDay=top(Object.fromEntries(Object.entries(byDay).map(([k,a])=>[k,a.filter(t=>t.status==='done').length])),1)[0];
  const sv=s.saved||[];const used=sv.filter(x=>ttl[x.title]).length;const withNote=all.filter(t=>(t.note||'').trim()).length;
  return <View>
    <Seg2 items={['Overview','Time','Habits','Timing']} v={tab} set={setTab}/>
    {tab==='Overview'?<View>
    <Hero label="Tasks done" value={done.length} total={all.length} pct={pc} color={G} left={Math.round(pc)+'%'} right={fmtMin(planned)+' planned'}/>
    <Tiles items={[['Pending',pend,GR],['Running',run.length,B],['Missed',missed.length,R],['Done',done.length,G]]}/>
    <Bars title="Done · last 7 days" color={G} data={l7.map(d=>({l:d.l,v:(byDay[d.k]||[]).filter(t=>t.status==='done').length}))}/>
    <Bars title="Planned · last 7 days" color={B} data={l7.map(d=>({l:d.l,v:(byDay[d.k]||[]).length}))}/>
    <Bars title="Completion by weekday" color={G} data={wdAll.map((n,i)=>({l:['M','T','W','T','F','S','S'][i],v:n?Math.round(wdDone[i]/n*100):0}))}/>
    </View>:null}
    {tab==='Time'?<View>
    <Bars title="When tasks start" color={O} data={hrs.map((v,h)=>({l:h,v}))} labels={['12A','','','','','','6A','','','','','','12P','','','','','','6P','','','','','']}/>
    <ShareRows title="Time of day" color={O} rows={PERIODS.map(p=>[p[0]+' · '+p[1],per[p[0]]+' tasks',per[p[0]]/pt])}/>
    <Group title="Time" rows={[['Scheduled',fmtMin(planned)],['Actual time',fmtMin(actual)],['Done vs planned',planned?Math.round(actual/planned*100)+'%':'—'],['Avg task length',fmtMin(avg(durs))],['Longest task',fmtMin(Math.max(0,...durs))],['Shortest task',durs.length?fmtMin(Math.min(...durs)):'—']]}/>
    </View>:null}
    {tab==='Habits'?<View>
    <Group title="Habits" rows={[['Active days',dset.size],['Tasks per day',dset.size?(all.length/dset.size).toFixed(1):'0'],['Perfect days',perfect],['Current streak',st.cur+' days'],['Longest streak',st.best+' days'],['Best day',bestDay&&bestDay[1]?bestDay[1]+' done · '+bestDay[0].slice(5):'—']]}/>
    <ShareRows title="Most repeated tasks" color={G} rows={share(ttl,6,v=>v+'×')}/>
    <ShareRows title="Most completed tasks" color={G} rows={share(ttd,6,v=>v+'×')}/>
    <ShareRows title="Most time spent" color={B} rows={share(ttm,6,v=>fmtMin(v))}/>
    <Group title="Library" rows={[['Saved tasks',sv.length],['Saved & used',used+' of '+sv.length],['Unique tasks',Object.keys(ttl).length],['Tasks with notes',withNote],['Top task',top(ttl,1)[0]?top(ttl,1)[0][0]:'—']]}/>
    </View>:null}
    {tab==='Timing'?<View>
    <Group title="Timing" rows={[['Earliest start',starts.length?clock(Math.min(...starts)):'—'],['Latest start',starts.length?clock(Math.max(...starts)):'—'],['Avg start',starts.length?clock(avg(starts)):'—'],['Busiest hour',all.length?hourLbl(peak):'—'],['Started on time',wa.length?Math.round(ontime/wa.length*100)+'%':'—'],['Avg start delay',wa.length?Math.round(avg(delay))+' min':'—']]}/>
    </View>:null}
  </View>}
// ---------- FITNESS ----------
const exName=l=>String(l).includes(':')?String(l).split(':')[0].trim():String(l).replace(/\d.*/,'').trim()||'Exercise';
export function WorkoutStats({s}){
  const all=s.workouts||[];const pe=all.map(w=>parseEx(w.ex||[]));const sets=sum(pe,x=>x.sets),reps=sum(pe,x=>x.reps),v=sum(pe,x=>x.vol);
  const ad=[...new Set(all.map(w=>w.date))];const st=streaks(ad);const wp=Math.min(100,all.length*10);
  const l7=lastDays(7);const wd=[0,0,0,0,0,0,0];all.forEach(w=>{wd[(new Date(w.date+'T00:00:00').getDay()+6)%7]++});
  const weeks=[...Array(8)].map((_,i)=>{const end=new Date();end.setDate(end.getDate()-7*(7-i));const start=new Date(end);start.setDate(start.getDate()-6);return {l:'W'+(i+1),v:all.filter(w=>w.date>=dk(start)&&w.date<=dk(end)).length}});
  const exC={},exV={},exMax={},exSets={};all.forEach(w=>(w.ex||[]).forEach(l=>{const n=exName(l);exC[n]=(exC[n]||0)+1;const p=parseEx([l]);exV[n]=(exV[n]||0)+p.vol;exSets[n]=(exSets[n]||0)+p.sets;(String(l).match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)/gi)||[]).forEach(m=>{const w2=parseFloat(m.split(/[x×]/i)[1]);if(w2>(exMax[n]||0))exMax[n]=w2})}));
  const best=[...all].map((w,i)=>({w,vol:pe[i].vol})).sort((a,b)=>b.vol-a.vol)[0];const nEx=sum(all,w=>(w.ex||[]).length);
  const byDayV={};all.forEach((w,i)=>byDayV[w.date]=(byDayV[w.date]||0)+pe[i].vol);
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label="Workout sessions" value={all.length} pct={wp} color={O} left={Math.round(wp)+'%'} right={ad.length+' active days'}/>
    <Tiles items={[['Sets',sets,O],['Reps',reps,O],['Exercises',nEx,O]]}/>
    <Bars title="Sessions · last 7 days" color={O} data={l7.map(d=>({l:d.l,v:all.filter(w=>w.date===d.k).length}))}/>
</View>],
['Trends',<View>
    <Bars title="Sessions · last 8 weeks" color={O} data={weeks}/>
    <Bars title="By weekday" color={O} data={wd.map((x,i)=>({l:['M','T','W','T','F','S','S'][i],v:x}))}/>
    <Group title="Consistency" rows={[['Active days',ad.length],['Current streak',st.cur+' days'],['Longest streak',st.best+' days'],['Workouts / week',ad.length&&all.length?(all.length/Math.max(1,Math.ceil((Date.now()-new Date(ad.slice().sort()[0]+'T00:00:00'))/604800000))).toFixed(1):'0']]}/>
</View>],
['Volume',<View>
    <Group title="Volume" rows={[['Total volume',Math.round(v)+' kg'],['Average per session',(all.length?Math.round(v/all.length):0)+' kg'],['Best session',best&&best.vol?Math.round(best.vol)+' kg · '+best.w.date.slice(5):'—'],['Avg sets / session',all.length?(sets/all.length).toFixed(1):'0'],['Avg reps / set',sets?(reps/sets).toFixed(1):'0'],['Avg exercises / session',all.length?(nEx/all.length).toFixed(1):'0']]}/>
    <ShareRows title="Most volume by exercise" color={O} rows={share(exV,6,v=>Math.round(v)+' kg')}/>
    <ShareRows title="Heaviest weight" color={R} rows={share(exMax,6,v=>v+' kg')}/>
</View>],
['Highlights',<View>
    <ShareRows title="Most done exercises" color={O} rows={share(exC,6,v=>v+'×')}/>
    <Group title="Highlights" rows={[['Top exercise',top(exC,1)[0]?top(exC,1)[0][0]:'—'],['Heaviest lift',top(exMax,1)[0]?top(exMax,1)[0][0]+' · '+top(exMax,1)[0][1]+' kg':'—'],['Best volume day',top(byDayV,1)[0]?top(byDayV,1)[0][0].slice(5):'—']]}/>
</View>]
]}/>}
export function CalStats({s,date}){
  const fs=s.foods||[];const goal=s.goal||1;const byD={};fs.forEach(f=>{(byD[f.date]=byD[f.date]||[]).push(f)});
  const dayK=(k,x)=>sum(byD[k]||[],f=>f[x]||0);const cur=fs.filter(f=>f.date===date);const kc=sum(cur,f=>f.kcal||0);const pc=Math.min(100,kc/goal*100);
  const dks=Object.keys(byD);const tot=sum(fs,f=>f.kcal||0);const P=sum(fs,f=>f.p||0),C=sum(fs,f=>f.c||0),F=sum(fs,f=>f.f||0);const mk=P*4+C*4+F*9||1;
  const over=dks.filter(k=>dayK(k,'kcal')>goal).length;const l7=lastDays(7);const st=streaks(dks);
  const best=top(Object.fromEntries(dks.map(k=>[k,dayK(k,'kcal')])),1)[0];const low=[...dks].map(k=>[k,dayK(k,'kcal')]).sort((a,b)=>a[1]-b[1])[0];
  const fc={},fk={};fs.forEach(f=>{fc[f.name]=(fc[f.name]||0)+1;fk[f.name]=(fk[f.name]||0)+(f.kcal||0)});
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label="Eaten on this day" value={kc} pct={pc} color={G} left={Math.round(pc)+'% of goal'} right={Math.max(0,goal-kc)+' kcal left'}/>
    <Tiles items={[['Protein',sum(cur,f=>f.p||0)+'g',B],['Carbs',sum(cur,f=>f.c||0)+'g',O],['Fat',sum(cur,f=>f.f||0)+'g',R]]}/>
    <Bars title="Calories · last 7 days" color={G} data={l7.map(d=>({l:d.l,v:dayK(d.k,'kcal')}))}/>
</View>],
['Macros',<View>
    <ShareRows title="Macro split (all time)" color={B} rows={[['Protein',Math.round(P*4/mk*100)+'%',P*4/mk],['Carbs',Math.round(C*4/mk*100)+'%',C*4/mk],['Fat',Math.round(F*9/mk*100)+'%',F*9/mk]]}/>
    <Group title="Averages" rows={[['Daily goal',goal+' kcal'],['Average per day',(dks.length?Math.round(tot/dks.length):0)+' kcal'],['Avg protein / day',(dks.length?Math.round(P/dks.length):0)+'g'],['Avg carbs / day',(dks.length?Math.round(C/dks.length):0)+'g'],['Avg fat / day',(dks.length?Math.round(F/dks.length):0)+'g'],['Meals per day',dks.length?(fs.length/dks.length).toFixed(1):'0'],['Avg meal',(fs.length?Math.round(tot/fs.length):0)+' kcal']]}/>
</View>],
['Records',<View>
    <Group title="Records" rows={[['Days logged',dks.length],['Logging streak',st.cur+' days'],['Longest streak',st.best+' days'],['Days over goal',over],['Days under goal',dks.length-over],['Highest day',best?best[1]+' kcal · '+best[0].slice(5):'—'],['Lowest day',low?low[1]+' kcal · '+low[0].slice(5):'—'],['Foods logged',fs.length],['Saved foods',(s.foodLib||[]).length]]}/>
    <ShareRows title="Most eaten" color={G} rows={share(fc,6,v=>v+'×')}/>
    <ShareRows title="Most calories by food" color={O} rows={share(fk,6,v=>v+' kcal')}/>
</View>]
]}/>}
export function BodyStats({s}){
  return <View>{(s.metrics||[]).map(m=>{const r=m.recs||[];const vals=r.map(x=>+x.v).filter(x=>!isNaN(x));const l=vals.length?vals[vals.length-1]:null,f=vals.length?vals[0]:null;const ch=l!=null?Math.round((l-f)*10)/10:0;
    return <View key={m.id}><Hero style={{marginTop:14}} label={m.name+' ('+m.unit+')'} value={l==null?'—':l} left={r.length+' records'} right={l!=null?(ch>=0?'+':'')+ch+' since first':''}/>
      {vals.length>1?<Bars color={B} data={vals.slice(-14).map((v,i)=>({l:i+1,v}))}/>:null}
      <Group rows={[['First',f==null?'—':f],['Latest',l==null?'—':l],['Change',l==null?'—':(ch>=0?'+':'')+ch],['Lowest',vals.length?Math.min(...vals):'—'],['Highest',vals.length?Math.max(...vals):'—'],['Average',vals.length?(Math.round(avg(vals)*10)/10):'—'],['Records',r.length],['Days tracked',new Set(r.map(x=>x.date)).size]]}/></View>})}</View>}
export function FitnessStats({s,date}){
  return <View><WorkoutStats s={s}/><SHead>Calories</SHead><CalStats s={s} date={date||today()}/><SHead>Body metrics</SHead><BodyStats s={s}/></View>}
// ---------- MONEY ----------
export function MoneyStats({s,date}){
  const tx=s.tx||[];const f=n=>'₹'+Math.round(n).toLocaleString('en-IN');const mk=(date||today()).slice(0,7);
  const mo=tx.filter(t=>t.date.slice(0,7)===mk);const inc=sum(mo.filter(t=>t.type==='in'),t=>t.amt),out=sum(mo.filter(t=>t.type==='out'),t=>t.amt);
  const incA=sum(tx.filter(t=>t.type==='in'),t=>t.amt),outA=sum(tx.filter(t=>t.type==='out'),t=>t.amt);
  const spend=tx.filter(t=>t.type==='out'),earn=tx.filter(t=>t.type==='in');const sp=inc?out/inc*100:out?100:0;
  const dim=new Date(+mk.slice(0,4),+mk.slice(5),0).getDate();const dnow=mk===today().slice(0,7)?new Date().getDate():dim;
  const cat={},catIn={},wd=[0,0,0,0,0,0,0],byD={};spend.forEach(t=>{cat[t.cat||'Other']=(cat[t.cat||'Other']||0)+t.amt;wd[(new Date(t.date+'T00:00:00').getDay()+6)%7]+=t.amt;byD[t.date]=(byD[t.date]||0)+t.amt});
  earn.forEach(t=>catIn[t.cat||'Other']=(catIn[t.cat||'Other']||0)+t.amt);
  const mm=lastMonths(6);const l7=lastDays(7);const spDays=new Set(spend.map(t=>t.date));let noSpend=0;for(let d=1;d<=dnow;d++)if(!spDays.has(mk+'-'+pad(d)))noSpend++;
  const bigS=[...spend].sort((a,b)=>b.amt-a.amt)[0],bigI=[...earn].sort((a,b)=>b.amt-a.amt)[0];const bd=top(byD,1)[0];
  const sv=inc-out;const bal=incA-outA;
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label="Net balance" value={f(bal)} pct={sp} color={sp>100?R:G} left={Math.round(sp)+'% of this month income spent'} right={f(out)+' of '+f(inc)}/>
    <Tiles items={[['Income',f(inc),G],['Spent',f(out),R],['Saved',f(sv),sv<0?R:B]]}/>
    <Bars title="Spent · last 7 days" color={R} data={l7.map(d=>({l:d.l,v:sum(spend.filter(t=>t.date===d.k),t=>t.amt)}))}/>
</View>],
['Trends',<View>
    <Bars title="Spent · last 6 months" color={R} data={mm.map(m=>({l:m.l,v:sum(spend.filter(t=>t.date.slice(0,7)===m.k),t=>t.amt)}))}/>
    <Bars title="Income · last 6 months" color={G} data={mm.map(m=>({l:m.l,v:sum(earn.filter(t=>t.date.slice(0,7)===m.k),t=>t.amt)}))}/>
    <Bars title="Spent by weekday" color={O} data={wd.map((v,i)=>({l:['M','T','W','T','F','S','S'][i],v}))}/>
</View>],
['Totals',<View>
    <Group title="This month" rows={[['Income',f(inc)],['Spent',f(out)],['Saved',f(sv)],['Savings rate',inc?Math.round(sv/inc*100)+'%':'—'],['Avg daily spend',f(out/Math.max(1,dnow))],['Projected month spend',f(out/Math.max(1,dnow)*dim)],['No-spend days',noSpend+' of '+dnow],['Transactions',mo.length]]}/>
    <Group title="All time" rows={[['Total income',f(incA)],['Total spent',f(outA)],['Transactions',tx.length],['Avg expense',f(spend.length?outA/spend.length:0)],['Avg income entry',f(earn.length?incA/earn.length:0)],['Biggest spend',bigS?f(bigS.amt)+' · '+(bigS.cat||'Other'):'—'],['Biggest income',bigI?f(bigI.amt)+' · '+(bigI.cat||'Other'):'—'],['Costliest day',bd?f(bd[1])+' · '+bd[0].slice(5):'—'],['Spending days',spDays.size]]}/>
</View>],
['Categories',<View>
    <ShareRows title="Spent by category" color={R} rows={share(cat,8,f)}/>
    <ShareRows title="Income by category" color={G} rows={share(catIn,8,f)}/>
</View>]
]}/>}
// ---------- DISCO ----------
const STOP=new Set('the and you for are with this that your from have what when will they them then than just like not but all can her his she was were has had out our one too yaar hai hain main mai tu tera meri mera ke ki ka ko se par aur'.split(' '));
export function NotesStats({s,kind}){
  const list=s[kind]||[];const name=kind==='songs'?'Songs':'Song ideas';const wc=t=>{t=(t||'').trim();return t?t.split(/\s+/).length:0};
  const words=sum(list,x=>wc(x.text)),lines=sum(list,x=>(x.text||'').split('\n').filter(l=>l.trim()).length),chars=sum(list,x=>(x.text||'').length);
  const wl=list.filter(x=>wc(x.text));const lg=[...wl].sort((a,b)=>wc(b.text)-wc(a.text))[0],sh=[...wl].sort((a,b)=>wc(a.text)-wc(b.text))[0];
  const freq={};list.forEach(x=>(x.text||'').toLowerCase().match(/[a-zA-Zऀ-ॿ']{3,}/g)?.forEach(w=>{if(!STOP.has(w))freq[w]=(freq[w]||0)+1}));
  const uniq=Object.keys(freq).length;const sec={};list.forEach(x=>((x.text||'').match(/^\[.+\]$|^(verse|chorus|hook|bridge|intro|outro)[^\n]*$/gim)||[]).forEach(h=>{const k=h.replace(/[\[\]:0-9]/g,'').trim().toLowerCase();sec[k]=(sec[k]||0)+1}));
  const bars=list.slice(-12).map((x,i)=>({l:i+1,v:wc(x.text)}));
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label={name} value={list.length} pct={list.length?wl.length/list.length*100:0} color={PU} left={wl.length+' with lyrics'} right={(list.length-wl.length)+' empty'}/>
    <Tiles items={[['Words',words,PU],['Lines',lines,PU],['Avg words',list.length?Math.round(words/list.length):0,PU]]}/>
    {bars.length>1?<Bars title="Words · latest 12" color={PU} data={bars}/>:null}
</View>],
['Writing',<View>
    <Group title="Writing" rows={[['Total characters',chars],['Avg lines / '+(kind==='songs'?'song':'idea'),list.length?(lines/list.length).toFixed(1):'0'],['Unique words',uniq],['Longest',lg?lg.title+' · '+wc(lg.text)+' words':'—'],['Shortest',sh?sh.title+' · '+wc(sh.text)+' words':'—'],['Latest',list.length?list[list.length-1].title:'—']]}/>
    <ShareRows title="Most used words" color={PU} rows={share(freq,10,v=>v+'×')}/>
    <ShareRows title="Sections found" color={O} rows={share(sec,6,v=>v+'×')}/>
</View>]
]}/>}
export function VoiceStats({s}){
  const v=s.voice||[];const tot=sum(v,x=>x.sec||0);const lg=[...v].sort((a,b)=>(b.sec||0)-(a.sec||0))[0],sh=[...v].sort((a,b)=>(a.sec||0)-(b.sec||0))[0];
  const wd=[0,0,0,0,0,0,0];v.forEach(x=>{if(x.date)wd[(new Date(x.date).getDay()+6)%7]++});const l7=lastDays(7);const hrs=[...Array(24)].map(()=>0);v.forEach(x=>{if(x.date)hrs[new Date(x.date).getHours()]++});
  const mm=lastMonths(6);const dts=v.filter(x=>x.date).map(x=>dk(new Date(x.date)));const st=streaks(dts);
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label="Voice notes" value={v.length} left={fmtS(tot)+' recorded'}/>
    <Tiles items={[['Average',v.length?fmtS(tot/v.length):'0s',PU],['Longest',lg?fmtS(lg.sec||0):'0s',PU],['Shortest',sh?fmtS(sh.sec||0):'0s',PU]]}/>
    <Bars title="Recorded · last 7 days" color={PU} data={l7.map(d=>({l:d.l,v:v.filter(x=>x.date&&dk(new Date(x.date))===d.k).length}))}/>
</View>],
['Trends',<View>
    <Bars title="Recorded · last 6 months" color={PU} data={mm.map(m=>({l:m.l,v:v.filter(x=>x.date&&dk(new Date(x.date)).slice(0,7)===m.k).length}))}/>
    <Bars title="By weekday" color={PU} data={wd.map((x,i)=>({l:['M','T','W','T','F','S','S'][i],v:x}))}/>
    <Bars title="By hour" color={PU} data={hrs.map((x,h)=>({l:h,v:x}))} labels={['12A','','','','','','6A','','','','','','12P','','','','','','6P','','','','','']}/>
</View>],
['Details',<View>
    <Group title="Details" rows={[['Total time',fmtS(tot)],['Recording days',st.days],['Current streak',st.cur+' days'],['Longest streak',st.best+' days'],['Longest',lg?lg.title+' · '+fmtS(lg.sec||0):'—'],['Latest',v.length?v[v.length-1].title:'—']]}/>
</View>]
]}/>}
// ---------- APP ----------
export function AppStats({s}){
  const u=s.usage||{};const days=Object.keys(u.days||{});const fl=x=>fmtS(x);const st=streaks(days);const l7=lastDays(7);const tdy=today();
  const hrs=[...Array(24)].map((_,h)=>(u.hours||{})[h]||0);const wd=[0,0,0,0,0,0,0];days.forEach(d=>{wd[(new Date(d+'T00:00:00').getDay()+6)%7]+=u.days[d]});
  const secs=Object.entries(u.sections||{}).sort((a,b)=>b[1]-a[1]);const totS=sum(secs,x=>x[1])||1;const peak=hrs.indexOf(Math.max(...hrs));
  const per={};PERIODS.forEach(p=>per[p[0]]=0);hrs.forEach((v,h)=>{per[period(h)]+=v});const pt=sum(Object.values(per))||1;
  const vis=Object.entries(u.visits||{}).sort((a,b)=>b[1]-a[1]);const best=Math.max(0,...Object.values(u.days||{}));const sinceD=Math.max(1,Math.ceil((Date.now()-(u.since||Date.now()))/86400000));
  return <Tabbed tabs={[
['Overview',<View>
    <Hero label="Total time in app" value={fl(u.secs||0)} color={B} left={'Since '+new Date(u.since||Date.now()).toDateString()} right={sinceD+' days ago'}/>
    <Tiles items={[['Sessions',u.sessions||0,B],['Opens',u.opens||0,B],['Active days',days.length,B],['Taps',u.taps||0,B]]}/>
    <Tiles items={[['Today',fl((u.days||{})[tdy]||0),G],['7 days',fl(sum(l7,d=>(u.days||{})[d.k]||0)),G],['Streak',st.cur+'d',G]]}/>
    <Bars title="Time · last 7 days" color={B} data={l7.map(d=>({l:d.l,v:(u.days||{})[d.k]||0}))}/>
</View>],
['Activity',<View>
    <Bars title="Activity by hour" color={B} data={hrs.map((v,i)=>({l:i,v}))} labels={['12A','','','','','','6A','','','','','','12P','','','','','','6P','','','','','']}/>
    <Bars title="Busiest weekday" color={B} data={wd.map((v,i)=>({l:['M','T','W','T','F','S','S'][i],v}))}/>
    <ShareRows title="Time of day" color={O} rows={PERIODS.map(p=>[p[0]+' · '+p[1],Math.round(per[p[0]]/pt*100)+'%',per[p[0]]/pt])}/>
</View>],
['Details',<View>
    <Group title="Details" rows={[['Avg session',fl(u.sessions?u.secs/u.sessions:0)],['Avg / active day',fl(days.length?u.secs/days.length:0)],['Peak hour',hrs.some(x=>x)?hourLbl(peak):'—'],['Best day',fl(best)],['Longest streak',st.best+' days'],['Taps / session',u.sessions?Math.round(u.taps/u.sessions):0],['Taps / minute',u.secs?(u.taps/(u.secs/60)).toFixed(1):'0'],['Opens / day',(u.opens/sinceD).toFixed(1)],['Section visits',sum(vis,x=>x[1])]]}/>
    <ShareRows title="Where your time goes" color={B} rows={secs.map(([k,v])=>[k,fl(v)+' · '+Math.round(v/totS*100)+'%',v/totS])}/>
    <ShareRows title="Most visited" color={G} rows={vis.slice(0,6).map(([k,v])=>[k,v+'×',v/Math.max(1,vis[0][1])])}/>
</View>]
]}/>}
