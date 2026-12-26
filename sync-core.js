'use strict';
const SyncCore=(()=>{
 const clip=(v,n=1500)=>typeof v==='string'?v.trim().slice(0,n):'';
 const day=(date=new Date(),zone='Asia/Kathmandu')=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const get=k=>p.find(x=>x.type===k).value;return `${get('year')}-${get('month')}-${get('day')}`;};
 const hour=(date=new Date())=>+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kathmandu',hour:'2-digit',hourCycle:'h23'}).format(date);
 function defaults(){return {notes:[],previews:[],lastHeartbeat:0,net:null,archive:true,archiveError:'',archiveAt:0,archiveWrites:0,autoNotes:true,hydration:{enabled:true,goal:4000,interval:60,start:8,end:21,day:'',entries:[],lastNotice:0},cloudRetryAt:0,cloudFailures:0};}
 function noteList(record,raw){const results=[];for(const n of Array.isArray(raw)?raw.slice(0,8):[]){if(!n||!clip(n.title)||!clip(n.evidence)||!clip(n.detail)||!Reliability.evidence(n.evidence,record.context))continue;if([n.evidence,n.detail,n.title].some(x=>Reliability.scrub(x)!==x))continue;results.push({title:clip(n.title,150),detail:clip(n.detail,1600),evidence:clip(n.evidence,600),category:['Decision','Commitment','Deadline','Contact','Requirement','Important update'].includes(n.category)?n.category:'Important update',origin:'AI candidate'});}return results.map((n,i)=>({...n,id:record.id+'|'+record.fingerprint+'|ai'+i,chatId:record.id,chat:record.name,created:Date.now(),status:'review'}));}
 function mergeNotes(old,items){const norm=s=>clip(s,1600).toLowerCase().replace(/\s+/g,' ');const out=[...(old||[])];for(const n of items)if(!out.some(x=>x.id===n.id||(x.chatId===n.chatId&&norm(x.evidence)===norm(n.evidence)&&norm(x.detail)===norm(n.detail))))out.unshift(n);return out.slice(0,2000);}
 function localNotes(record){return (record.tasks||[]).filter(t=>t.origin!=='AI candidate'&&t.status==='review'&&Reliability.scrub(t.source)===t.source).map((t,i)=>({id:record.id+'|'+record.fingerprint+'|local'+i,chatId:record.id,chat:record.name,title:t.label,detail:t.source,evidence:t.source,category:'Requirement',origin:'Local rule',created:Date.now(),status:'review'}));}
 function hydration(h,now=new Date()){const d=day(now);return {...defaults().hydration,...h,day:d,entries:h?.day===d&&Array.isArray(h.entries)?h.entries:[],lastNotice:h?.day===d?Number(h.lastNotice)||0:0};}
 function total(h){return h.entries.reduce((s,x)=>s+Math.max(0,Number(x.ml)||0),0);}
 function due(h,now=new Date()){const hr=hour(now);return h.enabled&&hr>=h.start&&hr<h.end&&total(h)<h.goal&&+now-Math.max(h.lastNotice,...h.entries.map(x=>x.at||0))>=h.interval*60000;}
 return {clip,day,hour,defaults,noteList,mergeNotes,localNotes,hydration,total,due};
})();if(typeof module!=='undefined')module.exports=SyncCore;
