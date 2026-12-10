// Web file store. Uses the SAME IndexedDB as the old HTML app ("kzstore", stores blobs/imgs, values {blob,type}),
// so songs/photos that are already in this browser keep working and sync files line up by id.
const DB='kzstore';
let dbp=null;const urls={};
const open=()=>dbp||(dbp=new Promise((res,rej)=>{try{const r=indexedDB.open(DB,2);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('blobs'))d.createObjectStore('blobs');if(!d.objectStoreNames.contains('imgs'))d.createObjectStore('imgs')};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'));setTimeout(()=>rej(new Error('timeout')),8000)}catch(e){rej(e)}}).catch(e=>{dbp=null;throw e}));
export const norm=v=>v&&v.blob?v:(typeof Blob!=='undefined'&&v instanceof Blob?{blob:v,type:v.type}:(v&&v.buf?{blob:new Blob([v.buf],{type:v.type||''}),type:v.type||''}:null));
const each=(d,store,fn)=>new Promise(res=>{try{const q=d.transaction(store,'readonly').objectStore(store).openCursor();q.onsuccess=()=>{const c=q.result;if(c){fn(c.key,c.value);c.continue()}else res()};q.onerror=()=>res()}catch(e){res()}});
export async function preload(){try{const d=await open();for(const st of ['imgs','blobs'])await each(d,st,(k,v)=>{const n=norm(v);if(n&&n.blob)urls[k]=URL.createObjectURL(n.blob)})}catch(e){}}
export const url=fid=>urls[fid]||null;
export const has=fid=>!!urls[fid];
export async function put(fid,blob){const d=await open();await new Promise((res,rej)=>{const t=d.transaction('blobs','readwrite');t.objectStore('blobs').put({blob,type:blob.type||''},fid);t.oncomplete=()=>res();t.onerror=t.onabort=()=>rej(t.error||new Error('Not enough storage space'))});
  if(urls[fid])try{URL.revokeObjectURL(urls[fid])}catch(e){}urls[fid]=URL.createObjectURL(blob)}
export async function del(fid){try{const d=await open();await new Promise(res=>{const t=d.transaction(['blobs','imgs'],'readwrite');t.objectStore('blobs').delete(fid);t.objectStore('imgs').delete(fid);t.oncomplete=()=>res();t.onerror=t.onabort=()=>res()});if(urls[fid]){try{URL.revokeObjectURL(urls[fid])}catch(e){}delete urls[fid]}}catch(e){}}
export async function get(fid){try{const d=await open();return await new Promise(res=>{const q=d.transaction('blobs','readonly').objectStore('blobs').get(fid);q.onsuccess=()=>res(q.result?(norm(q.result)||{}).blob||null:null);q.onerror=()=>res(null)})}catch(e){return null}}
export async function sizes(){const o={};try{const d=await open();await each(d,'blobs',(k,v)=>{const n=norm(v);o[k]=n&&n.blob?n.blob.size:0})}catch(e){}return o}
