// Pure helpers used by content script, worker and panel. No network access.
const Reliability=(()=>{
 const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 const self=new Set(['me','you','alok regent','alok poddar baishya']);
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
 function direction({id='',out=false,incoming=false,sender=''}){if(out||/^true_/.test(id))return 'out';if(self.has(norm(sender)))return 'out';if(incoming||/^false_/.test(id))return 'in';return 'unknown';}
 const provisional=id=>typeof id==='string'&&id.startsWith('title:')&&id.length>6;
 const stable=id=>typeof id==='string'&&/@(?:g\.us|c\.us|s\.whatsapp\.net|lid)$/.test(id);
 const readable=id=>stable(id)||provisional(id);
 function scrub(s){const raw=String(s||'');const redact=t=>t.replace(/\bsk-[A-Za-z0-9_-]{12,}\b/g,'[credential hidden]').replace(/(?:password|passcode|secret(?: key)?|api key)\s*[:=]\s*[^\s,;]+/gi,'[credential hidden]').replace(/[A-Za-z0-9$^&!#%*+_=~?@-]{18,80}/g,v=>{if(v.includes('@')&&/^[\w.+-]+@[\w.-]+$/.test(v))return v;return /[A-Za-z]/.test(v)&&/\d/.test(v)&&/[$^&!#%*+=~?]/.test(v)?'[possible credential hidden]':v;});try{const v=JSON.parse(raw);const walk=x=>typeof x==='string'?redact(x):Array.isArray(x)?x.map(walk):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,walk(v)])):x;return JSON.stringify(walk(v));}catch{return redact(raw);}}
 function evidence(q,context){const s=norm(q);return s.length>=6&&(context||[]).some(x=>norm(x.text).includes(s));}
 function repair(r){const context=(r.context||[]).map(x=>({...x,dir:self.has(norm(x.sender))?'out':x.dir==='out'?'out':x.dir==='in'&&x.sender&&x.sender!=='Unknown sender'?'in':'unknown'}));const last=context.at(-1);return {...r,context,dir:last?.dir||'unknown',latest:last?.text||r.latest||'',pending:last?.dir==='in'&&!!r.pending,ai:null,attempted:false};}
 function recover(records){const chats=[],messages=[];for(const old of records||[]){if(!old?.id||!old.name||!readable(old.id))continue;const r=repair(old);chats.push({id:r.id,name:r.name,kind:r.kind||'unknown',updated:new Date(r.observedAt||Date.now()).toISOString(),provisional:provisional(r.id),recovered:true});const seen=new Map();for(const x of r.context){const h=hash([x.sender,x.stamp,x.text].join('|')),n=(seen.get(h)||0)+1;seen.set(h,n);messages.push({key:r.id+'|recovered-'+h+'-'+n,chat:r.id,sender:x.sender||'Unknown sender',stamp:x.stamp||'',dir:x.dir,text:x.text||'',media:[],mediaSeen:0,captured:new Date(r.observedAt||Date.now()).toISOString(),recovered:true});}}return {chats,messages};}
 return {norm,self,hash,direction,stable,provisional,readable,scrub,evidence,repair,recover};
})();if(typeof module!=='undefined')module.exports=Reliability;
