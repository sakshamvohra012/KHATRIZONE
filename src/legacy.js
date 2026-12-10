// Brings data of the old HTML app (localStorage "svd-life" + "kzdb:kzsongs/*", or the same keys from Supabase) into this app.
const PAL=[['#d0176b','#3a0d5a'],['#2a8ae0','#0b2f6b'],['#f08a2c','#a2234a'],['#2fbf71','#0b4f3a']];
const mins=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?(+m[1])*60+(+m[2]):null};
const js=v=>{try{return JSON.parse(v)}catch(e){return null}};
const H=s=>{let h=0;for(let i=0;i<String(s).length;i++)h=(h*31+String(s).charCodeAt(i))|0;return Math.abs(h)};
const arr=a=>Array.isArray(a)?a:[];
const txt=x=>x==null?'':String(x);
// get(key)->string|null, keys: all keys that exist
export function convert(get,keys){
  const out={tasks:[],workouts:[],tx:[],songs:[],ideas:[],tracks:[]};let any=false;
  const life=js(get('svd-life'));
  if(life&&typeof life==='object'){any=true;
    arr(life.plan).forEach(p=>{if(!p||!p.t||!p.d)return;const st=mins(p.s);out.tasks.push({id:p.id||'L'+H(p.t+p.d+p.s),title:txt(p.t),date:p.d,start:st==null?540:st,end:mins(p.e),note:txt(p.nt),cat:txt(p.c),prio:p.pr||'medium',status:p.st==='done'?'done':'pending'})});
    arr(life.work).forEach(w=>{if(!w||!w.d)return;out.workouts.push({id:w.id||'L'+H(w.n+w.d),date:w.d,name:txt(w.n)||'Workout',muscle:txt(w.g),ex:arr(w.ex).map(e=>e&&e.n?txt(e.n)+': '+arr(e.s).map(x=>(+x[0]||0)+'x'+(+x[1]||0)).join(', '):'').filter(Boolean)})});
    arr(life.money).forEach(m=>{if(!m||!(+m.amt>0)||!m.d)return;out.tx.push({id:m.id||'L'+H(m.cat+m.d+m.amt),date:m.d,type:m.type==='in'?'in':'out',amt:+m.amt,cat:txt(m.cat),note:txt(m.note)})});
    const dg=life.dg||{};
    arr(dg.songs).forEach(x=>{if(x)out.songs.push({id:x.id||'L'+H(x.t||x.title),title:txt(x.t||x.title||x.n),text:txt(x.l||x.text||x.lyrics)})});
    arr(dg.ideas).forEach(x=>{if(x)out.ideas.push({id:x.id||'L'+H(x.t||x.title),title:txt(x.t||x.title||x.n),text:txt(x.l||x.text||x.lyrics)})})}
  keys.forEach(k=>{if(k.indexOf('kzdb:kzsongs/')!==0)return;const d=js(get(k));if(!d||!d.id||!d.title)return;any=true;
    out.tracks.push({id:d.id,title:txt(d.title),artist:txt(d.artist)||'Unknown',kind:'single',producers:d.prod?txt(d.prod).split(/[,&]/).map(x=>x.trim()).filter(Boolean):[],fid:d.id,photoFid:d.sbg||null,c:PAL[H(d.id)%4],plays:0,sec:0,ts:d.ts||0})});
  out.tracks.sort((a,b)=>a.ts-b.ts);
  return any?out:null}
export function fromLocal(){try{if(typeof localStorage==='undefined')return null;const keys=[];for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i));return convert(k=>localStorage.getItem(k),keys)}catch(e){return null}}
export function fromRows(rows){const m={};(rows||[]).forEach(r=>{if(r&&!r.d&&r.v!=null)m[r.k]=r.v});return convert(k=>m[k]==null?null:m[k],Object.keys(m))}
// pure: returns a state patch with only the items this app does not have yet (and did not already import once)
export function merge(s,add){if(!add)return {};const seen={...(s.imported||{})};const patch={};let n=0;
  ['tasks','workouts','tx','songs','ideas','tracks'].forEach(k=>{const cur=s[k]||[];const ids=new Set(cur.map(x=>x.id));const fresh=add[k].filter(x=>!ids.has(x.id)&&!seen[x.id]);
    if(fresh.length){patch[k]=[...cur,...fresh];fresh.forEach(x=>seen[x.id]=1);n+=fresh.length}});
  if(patch.tracks&&patch.tracks.some(t=>!/^t[123]$/.test(t.id)))patch.tracks=patch.tracks.filter(t=>!(/^t[123]$/.test(t.id)&&!t.fid&&!t.uri));
  if(!n)return {};patch.imported=seen;return patch}
export const count=p=>['tasks','workouts','tx','songs','ideas','tracks'].reduce((a,k)=>a+(p[k]?0:0),0);
