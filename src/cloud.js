import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import * as FS from 'expo-file-system';
import * as W from './webfs';
const WEB=Platform.OS==='web';
export const DIR=WEB?null:FS.documentDirectory;
export const WEBFS=W;
export const SQL=`create table if not exists public.kz_kv (ns text not null, k text not null, v text, t bigint not null default 0, d boolean not null default false, primary key (ns, k));
alter table public.kz_kv enable row level security;
create policy "kz_kv_all" on public.kz_kv for all to anon using (true) with check (true);
grant all on public.kz_kv to anon;
insert into storage.buckets (id, name, public) values ('kz', 'kz', false) on conflict (id) do nothing;
create policy "kz_files_all" on storage.objects for all to anon using (bucket_id = 'kz') with check (bucket_id = 'kz');`;
const CFG='kzsync:cfg',META='kzsync:m';
const SKIP=new Set(['usage','pin']);
export const hash=e=>{e=String(e??'');let o=5381;for(let n=0;n<e.length;n++)o=(o<<5)+o+e.charCodeAt(n)|0;return o+':'+e.length};
export const loadCfg=async()=>{try{return JSON.parse(await AsyncStorage.getItem(CFG))||{}}catch(e){return {}}};
export const saveCfg=c=>AsyncStorage.setItem(CFG,JSON.stringify(c)).catch(()=>{});
const loadMeta=async()=>{try{return JSON.parse(await AsyncStorage.getItem(META))||{}}catch(e){return {}}};
const saveMeta=m=>AsyncStorage.setItem(META,JSON.stringify(m)).catch(()=>{});
export const setupCode=c=>global.btoa?global.btoa(JSON.stringify({u:c.url,k:c.key,n:c.ns})):'';
export const parseSetupCode=t=>{try{const o=JSON.parse(global.atob(String(t).trim().replace(/-/g,'+').replace(/_/g,'/')));return {url:o.u,key:o.k,ns:o.n}}catch(e){return null}};
function hdr(cfg,extra){const h={apikey:cfg.key,...(extra||{})};if(/^eyJ/.test(cfg.key||''))h.Authorization='Bearer '+cfg.key;return h}
export async function api(cfg,path,o={}){
  let r;try{r=await fetch(String(cfg.url||'').replace(/\/+$/,'')+path,{method:o.method||'GET',headers:hdr(cfg,o.headers),body:o.body})}catch(e){throw new Error('Could not reach Supabase. Check internet and the URL.')}
  if(!r.ok){const t=await r.text().catch(()=> '');throw new Error('Cloud error '+r.status+': '+t.slice(0,160))}return r}
export const ready=c=>!!(c.url&&c.key&&c.ns);
export async function testConn(cfg){await api(cfg,'/rest/v1/kz_kv?ns=eq.'+encodeURIComponent(cfg.ns)+'&select=k&limit=1');await api(cfg,'/storage/v1/object/list/kz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefix:cfg.ns,limit:1})});return true}
async function kvGet(cfg){let all=[],n=0;for(;;){const r=await api(cfg,'/rest/v1/kz_kv?ns=eq.'+encodeURIComponent(cfg.ns)+'&select=k,v,t,d&order=k.asc&limit=1000&offset='+n);const j=await r.json();all=all.concat(j);if(j.length<1000)return all;n+=1000}}
async function kvPut(cfg,rows){let chunk=[],size=0;const out=[];rows.forEach(x=>{const a=(x.v?x.v.length:0)+100;if(chunk.length&&(size+a>7e5||chunk.length>=25)){out.push(chunk);chunk=[];size=0}chunk.push(x);size+=a});if(chunk.length)out.push(chunk);
  for(const c of out)await api(cfg,'/rest/v1/kz_kv?on_conflict=ns,k',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(c)})}
export async function listRemoteFiles(cfg){const out={};let n=0;for(;;){const r=await api(cfg,'/storage/v1/object/list/kz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefix:cfg.ns,limit:1000,offset:n,sortBy:{column:'name',order:'asc'}})});const j=await r.json();j.forEach(x=>{if(x&&x.name&&x.id)out[x.name]=(x.metadata&&+x.metadata.size)||0});if(j.length<1000)return out;n+=1000}}
// every file the app knows about: [{fid, owner}]
export const filesOf=s=>{const f=new Set();(s.tracks||[]).forEach(t=>{t.fid&&f.add(t.fid);t.photoFid&&f.add(t.photoFid)});(s.voice||[]).forEach(v=>v.fid&&f.add(v.fid));return [...f]};
export async function syncFiles(cfg,s,dir){
  const res={up:0,down:0,fail:0};if(!DIR&&!WEB)return res;
  const remote=await listRemoteFiles(cfg);const ids=filesOf(s);const base=String(cfg.url).replace(/\/+$/,'')+'/storage/v1/object/';
  for(const fid of ids){
    try{
      const here=WEB?W.has(fid):(await FS.getInfoAsync(DIR+fid).catch(()=>({exists:false}))).exists;
      if(here&&remote[fid]==null&&dir!=='down'){
        if(WEB){const b=await W.get(fid);if(!b)continue;const r=await fetch(base+'kz/'+cfg.ns+'/'+fid,{method:'POST',headers:hdr(cfg,{'x-upsert':'true','Content-Type':b.type||'application/octet-stream'}),body:b});if(!r.ok)throw new Error('upload '+r.status)}
        else await FS.uploadAsync(base+'kz/'+cfg.ns+'/'+fid,DIR+fid,{httpMethod:'POST',uploadType:FS.FileSystemUploadType.BINARY_CONTENT,headers:hdr(cfg,{'x-upsert':'true','Content-Type':'application/octet-stream'})}).then(r=>{if(r.status>=300)throw new Error('upload '+r.status)});
        res.up++}
      else if(!here&&remote[fid]!=null&&dir!=='up'){
        if(WEB){const r=await fetch(base+'authenticated/kz/'+cfg.ns+'/'+fid,{headers:hdr(cfg)});if(!r.ok)throw new Error('download '+r.status);await W.put(fid,await r.blob())}
        else{const r=await FS.downloadAsync(base+'authenticated/kz/'+cfg.ns+'/'+fid,DIR+fid,{headers:hdr(cfg)});if(r.status>=300){await FS.deleteAsync(DIR+fid,{idempotent:true});throw new Error('download '+r.status)}}
        res.down++}
    }catch(e){res.fail++}}
  return res}
// mode: 'sync' | 'up' | 'down'. Returns {patch, pushed, pulled, files}
export async function runSync(cfg,state,mode){
  const meta=await loadMeta();const now=Date.now();const local={};
  Object.keys(state).forEach(k=>{if(!SKIP.has(k))local[k]=JSON.stringify(state[k])});
  const rows=await kvGet(cfg);const rem={};rows.forEach(r=>{rem[r.k]=r});
  const patch={};let pulled=0;const push=[];
  if(mode==='down'){for(const k in rem){const r=rem[k];if(r.d||SKIP.has(k))continue;try{patch[k]=JSON.parse(r.v)}catch(e){continue}meta[k]={t:r.t,h:hash(r.v)};pulled++}}
  else{
    if(mode==='up'){for(const k in local)meta[k]={t:now,h:hash(local[k])}}
    else{for(const k in local){const h=hash(local[k]);const m=meta[k];if(!(m&&m.h===h))meta[k]={t:now,h}}
      for(const k in rem){const r=rem[k],m=meta[k];if(SKIP.has(k)||r.d)continue;if(!m||r.t>m.t){try{patch[k]=JSON.parse(r.v)}catch(e){continue}meta[k]={t:r.t,h:hash(r.v)};pulled++}}}
    for(const k in local){const m=meta[k],r=rem[k];if(patch[k]!==undefined)continue;if(!r||m.t>r.t||(mode==='up'))push.push({ns:cfg.ns,k,v:local[k],t:m.t,d:false})}}
  if(push.length)await kvPut(cfg,push);
  await saveMeta(meta);
  return {patch,pushed:push.length,pulled,rows:rows.filter(r=>r.k==='svd-life'||r.k.indexOf('kzdb:kzsongs/')===0)}}
export async function storageInfo(s){
  const out={json:JSON.stringify(s).length,files:0,fileBytes:0,free:null,total:null};
  try{if(WEB){const z=await W.sizes();for(const k in z){out.files++;out.fileBytes+=z[k]||0}
      if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();out.total=e.quota||null;out.free=e.quota?e.quota-(e.usage||0):null}}
    else if(DIR){const names=await FS.readDirectoryAsync(DIR);for(const n of names){const i=await FS.getInfoAsync(DIR+n);if(i.exists&&!i.isDirectory){out.files++;out.fileBytes+=i.size||0}}
    out.free=await FS.getFreeDiskStorageAsync();out.total=await FS.getTotalDiskCapacityAsync()}}catch(e){}
  return out}
export const fmtBytes=b=>b==null?'—':b<1024?b+' B':b<1048576?(b/1024).toFixed(0)+' KB':b<1073741824?(b/1048576).toFixed(1)+' MB':(b/1073741824).toFixed(2)+' GB';
export async function dropFile(fid){try{if(!fid)return;if(WEB)await W.del(fid);else if(DIR)await FS.deleteAsync(DIR+fid,{idempotent:true})}catch(e){}}
const guessType=n=>/\.mp3$/i.test(n)?'audio/mpeg':/\.(m4a|aac|mp4)$/i.test(n)?'audio/mp4':/\.wav$/i.test(n)?'audio/wav':/\.(ogg|opus)$/i.test(n)?'audio/ogg':/\.(jpe?g)$/i.test(n)?'image/jpeg':/\.png$/i.test(n)?'image/png':'';
export async function keepFile(uri,name){try{const fid=Math.random().toString(36).slice(2,9)+'-'+(name||'file').replace(/[^\w.\-]/g,'_');
  if(WEB){const r=await fetch(uri);let b=await r.blob();if(!b.type&&guessType(name))b=new Blob([b],{type:guessType(name)});await W.put(fid,b);return {fid}}
  if(!DIR)return {uri};await FS.copyAsync({from:uri,to:DIR+fid});return {fid}}catch(e){return {uri}}}
export const fileUri=x=>x?(x.fid?(WEB?W.url(x.fid):(DIR?DIR+x.fid:x.uri)):x.uri):null;
export const photoUri=t=>t?fileUri({fid:t.photoFid,uri:t.photo}):null;
export async function orphanBytes(s){try{const used=new Set(filesOf(s));
  if(WEB){const z=await W.sizes();let b=0;const o=[];for(const k in z){if(used.has(k)||legacyKeep(s,k))continue;b+=z[k]||0;o.push(k)}return {n:o.length,b,names:o}}
  if(!DIR)return {n:0,b:0,names:[]};const names=await FS.readDirectoryAsync(DIR);let b=0;const o=[];for(const n of names){if(used.has(n)||n.startsWith('RCT')||n==='ExponentExperienceData')continue;const i=await FS.getInfoAsync(DIR+n);if(i.exists&&!i.isDirectory){b+=i.size||0;o.push(n)}}return {n:o.length,b,names:o}}catch(e){return {n:0,b:0,names:[]}}}
// files of the old HTML app (singer photos, backgrounds, lock video...) are not "unused": never offer to delete them
const legacyKeep=(s,k)=>true;
