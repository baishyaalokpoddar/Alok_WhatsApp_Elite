'use strict';
// Loaded by the existing service worker; all mutations share the assistant write queue.
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(!m.type?.startsWith('fast:'))return;const ui=fromPanel(s),wa=fromWhatsApp(s);if(!ui&&!(wa&&['fast:note','fast:view'].includes(m.type)))return;
 (async()=>{switch(m.type){
 case 'fast:view':{const a=await readAssist(),id=String(m.id||''),v=FastCore.lookup(a,id,String(m.fingerprint||''));const r=v.record;return {exact:v.exact,older:v.older,local:r?FastCore.local(r):null,record:r?{name:r.name,fingerprint:r.fingerprint,dir:r.dir,latest:r.latest,pending:r.pending,observedAt:r.observedAt,notes:a.notes.filter(n=>n.chatId===id&&n.status!=='archived').length,tasks:(r.tasks||[]).filter(t=>t.status!=='done').length}:null,cacheCount:(a.fastCache||[]).length,observed:a.records.length,reviewed:a.records.filter(x=>x.ai).length,queue:a.records.filter(x=>!x.ai&&(a.reviewAll||x.pending&&x.dir==='in')).length,lastHeartbeat:a.lastHeartbeat,archiveAt:a.archiveAt,archiveError:a.archiveError,enabled:a.enabled,net:a.net,cloud:a.cloud,cloudError:a.cloudError};}
 case 'fast:save':return mutateAssist(a=>{const v=FastCore.clean(m.entry);if(!v)throw Error('Cannot cache an unverified conversation');a.fastCache=FastCore.merge(a.fastCache,[v]);return v;});
 case 'fast:restore':return mutateAssist(a=>{a.fastCache=FastCore.merge(a.fastCache,(Array.isArray(m.entries)?m.entries:[]).slice(0,500));});
 case 'fast:note':return mutateAssist(a=>{const id=FastCore.clip(m.id,500),name=FastCore.clip(m.name,500),text=FastCore.clip(m.text,1600);if(!Reliability.readable(id)||!name||!text)throw Error('Open a verified chat and select nonempty text first.');const n={id:crypto.randomUUID(),chatId:id,chat:name,title:FastCore.clip(m.title,150)||'Saved chat message',detail:text,evidence:text.slice(0,600),category:'Important update',origin:'Saved by Alok',created:Date.now(),status:'saved'};a.notes=SyncCore.mergeNotes(a.notes,[n]);return n;});
 default:throw Error('Unknown fast action');}})().then(data=>reply({ok:true,data}),e=>reply({ok:false,error:e.message}));return true;
});
