// helpers for the stats screens
export const pad=n=>String(n).padStart(2,'0');
export const dk=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const today=()=>dk(new Date());
export const lastDays=(n,end)=>[...Array(n)].map((_,i)=>{const d=new Date(end||new Date());d.setDate(d.getDate()-(n-1-i));return {k:dk(d),l:'SMTWTFS'[d.getDay()],d}});
export const lastMonths=n=>[...Array(n)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-(n-1-i));return {k:d.getFullYear()+'-'+pad(d.getMonth()+1),l:['J','F','M','A','M','J','J','A','S','O','N','D'][d.getMonth()]}});
// longest + current streak of consecutive days in a set/array of 'YYYY-MM-DD'
export function streaks(keys){const u=[...new Set(keys)].sort();let best=0,run=0,prev=null;
  u.forEach(k=>{const d=new Date(k+'T00:00:00');if(prev&&Math.round((d-prev)/86400000)===1)run++;else run=1;if(run>best)best=run;prev=d});
  const set=new Set(u);let cur=0;const d=new Date();if(!set.has(dk(d)))d.setDate(d.getDate()-1);while(set.has(dk(d))){cur++;d.setDate(d.getDate()-1)}
  return {best,cur,days:u.length}}
export const fmtS=sec=>{sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),r=sec%60;return h?h+'h '+m+'m':m?m+'m '+(r?r+'s':''):''+r+'s'};
export const fmtMin=m=>{m=Math.round(m||0);if(m<=0)return '0m';const h=Math.floor(m/60),r=m%60;return (h?h+'h':'')+(r?(h?' ':'')+r+'m':'')};
export const clock=min=>{min=Math.round(min);let h=Math.floor(min/60)%24;const m=min%60;const ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+pad(m)+' '+ap};
export const hourLbl=h=>((h%12)||12)+(h<12?'A':'P');
export const ago=ts=>{const s=(Date.now()-ts)/1000;if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';const d=Math.floor(s/86400);return d+'d ago'};
export const top=(obj,n=5)=>Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,n);
export const sum=(a,f)=>a.reduce((x,y)=>x+(f?f(y):y),0);
export const avg=a=>a.length?sum(a)/a.length:0;
export const PERIODS=[['Morning','5–12',5,12],['Afternoon','12–5',12,17],['Evening','5–9',17,21],['Night','9–5',21,29]];
export const period=h=>{const x=h<5?h+24:h;return PERIODS.find(p=>x>=p[2]&&x<p[3])[0]};
