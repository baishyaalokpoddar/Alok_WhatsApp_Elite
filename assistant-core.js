'use strict';
// Local inference only. No dates inferred as confirmed obligations.
const AssistantCore = (() => {
  const clip=(x,n=500)=>typeof x==='string'?x.slice(0,n):'';
  const day=(d=new Date())=>{const t=new Date(d);return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');};
  function infer(text,now=new Date()){
    const s=clip(text,3500).trim(); if(!s)return [];
    const patterns=[[/\b(?:send|share|submit|forward|provide|upload|attach)\b.{0,65}\b(?:cv|resume|document|passport|video|list|report|proposal|details|quotation|agreement|invoice|mou|form|photo|email|file|vacanc(?:y|ies))\b/i,'Review requested document or information'],[/\b(?:meet(?:ing)?|appointment|call|interview|orientation|schedule|reschedule)\b/i,'Review meeting / call request'],[/\b(?:follow[ -]?up|remind|update|check back|get back|confirm|let me know|waiting for)\b/i,'Review follow-up or confirmation'],[/\b(?:payment|deposit|installment|instalment|fee|deadline|due date)\b/i,'Review payment or deadline information']];
    let due=''; // Message timestamp may be unavailable; confirm dates manually.
    return patterns.filter(([r])=>r.test(s)).map(([,label])=>({label,due,source:s.slice(0,500),status:'review'}));
  }
  function observe(old,o,now=Date.now()){
    if(!o?.id||!o?.name||!o?.fingerprint||!['in','out','unknown'].includes(o.dir))return old;
    if(old?.fingerprint===o.fingerprint&&old.context?.length&&old.dir===o.dir&&JSON.stringify(old.context)===JSON.stringify((o.context||[]).slice(-30).map(x=>({dir:['in','out'].includes(x.dir)?x.dir:'unknown',sender:clip(x.sender,120),stamp:clip(x.stamp,80),text:clip(x.text,1000)}))))return {...old,name:clip(o.name),lastSeen:now};
    const incoming=o.dir==='in';const existing=(old?.tasks||[]).slice(-100);const newTasks=[];
    for(const x of (o.context||[]).slice(-30)){const t=String(x.text||'');if(x.dir==='unknown'||(x.dir==='out'&&!/\b(?:I|we)\s*(?:will|shall|need to|have to|must|'ll)\b/i.test(t)))continue;if(!/\b(?:please|could|can|would|need|must|should|will|waiting|remind|deadline|due|follow.?up|send|share|submit|confirm|schedule)\b/i.test(t))continue;for(const item of infer(t)){const id='local-'+Reliability.hash([x.stamp,t,item.label].join('|'));if(![...existing,...newTasks].some(z=>z.id===id||z.label===item.label&&z.source===item.source))newTasks.push({...item,id});}}
    return {id:clip(o.id),name:clip(o.name),kind:clip(o.kind,20),fingerprint:clip(o.fingerprint,100),dir:o.dir,latest:clip(o.text,3500),context:Array.isArray(o.context)?o.context.slice(-30).map(x=>({dir:['in','out'].includes(x.dir)?x.dir:'unknown',sender:clip(x.sender,120),stamp:clip(x.stamp,80),text:clip(x.text,1000)})):[],observedAt:now,lastSeen:now,pending:old?.fingerprint===o.fingerprint&&old.dir===o.dir?old.pending:incoming,snoozeUntil:old?.fingerprint===o.fingerprint?old.snoozeUntil||0:0,ai:null,attempted:false,tasks:[...existing,...newTasks].slice(-100)};
  }
  function unreadRows(rows){return (Array.isArray(rows)?rows:[]).filter(r=>r?.name&&r?.unread).slice(0,250).map(r=>({name:clip(r.name),unread:clip(r.unread,80)}));}
  return {clip,day,infer,observe,unreadRows};
})();
if(typeof module!=='undefined')module.exports=AssistantCore;
