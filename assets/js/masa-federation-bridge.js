(()=>{'use strict';
const NS=window.MASA=window.MASA||{};
if(NS.Federation&&NS.Federation.schemaVersion)return;
const VERSION='2.0.0',KEY='masa:singularity:records:v2',MAX_RECORDS=50,MAX_BYTES=500000;
let memory=[],pending=null,subscribers=new Set(),persistent=true;
const clone=v=>JSON.parse(JSON.stringify(v));
function storage(){try{return window.localStorage;}catch(_){persistent=false;return null;}}
function read(){
 const s=storage();if(!s)return clone(memory);
 try{const value=JSON.parse(s.getItem(KEY)||'[]');return Array.isArray(value)?value:[];}catch(_){persistent=false;return clone(memory);}
}
function emit(name,detail){const event=new CustomEvent(name,{detail});window.dispatchEvent(event);subscribers.forEach(fn=>{try{fn(name,detail);}catch(e){setTimeout(()=>{throw e;},0);}});}
function list(options={}){
 let records=read();
 if(options.source_site)records=records.filter(x=>x.source_site===options.source_site);
 return clone(records.slice().reverse().slice(0,Math.max(1,Math.min(50,Number(options.limit)||20))));
}
function get(recordId){return clone(read().find(x=>x.record_id===recordId)||null);}
function persist(records){
 const trimmed=records.slice(-MAX_RECORDS),serialized=JSON.stringify(trimmed);
 if(serialized.length>MAX_BYTES)throw new RangeError('M.A.S.A. local exchange storage limit exceeded');
 const s=storage();
 if(s){try{s.setItem(KEY,serialized);persistent=true;}catch(_){persistent=false;memory=trimmed;}}
 else memory=trimmed;
}
function publishResult(input){
 const api=NS.Interoperability;
 if(!api||typeof api.createEnvelope!=='function')throw new Error('M.A.S.A. interoperability contract is not loaded');
 const envelope=input&&input.schema_version?input:api.createEnvelope(input);
 const check=api.validateEnvelope(envelope);
 if(!check.valid)throw new TypeError('Invalid M.A.S.A. result: '+check.errors.join('; '));
 const records=read().filter(x=>x.record_id!==envelope.record_id);
 records.push(clone(envelope));persist(records);
 emit('masa:federation:record-shared',{record:clone(envelope),storage:persistent?'localStorage':'memory'});
 return clone(envelope);
}
function subscribe(callback){
 if(typeof callback!=='function')throw new TypeError('Subscriber must be a function');
 subscribers.add(callback);return()=>subscribers.delete(callback);
}
function status(){const records=read();return{schemaVersion:VERSION,storage:persistent?'same-origin localStorage':'tab memory fallback',persistent,recordCount:records.length,scope:'Shared across M.A.S.A. path sites on this origin and browser profile; not cross-device or server persistence'};}
function prepare(detail){
 if(!detail||typeof detail!=='object')return;
 pending=clone(detail);
 render();
 emit('masa:federation:share-ready',{source_site:pending.source_site||'unknown',record_id:pending.record_id||''});
}
function el(tag,attrs={},textValue){
 const node=document.createElement(tag);
 Object.entries(attrs).forEach(([k,v])=>{if(k==='className')node.className=v;else node.setAttribute(k,v);});
 if(textValue!==undefined)node.textContent=String(textValue);
 return node;
}
function render(){
 if(!document.body)return;
 let dock=document.getElementById('masa-federation-dock');
 if(!dock){
  dock=el('aside',{id:'masa-federation-dock','aria-label':'M.A.S.A. local result exchange'});
  dock.style.cssText='position:fixed;right:16px;bottom:88px;z-index:10020;max-width:min(360px,calc(100vw - 32px));font:12px/1.5 system-ui,sans-serif;color:#eaf3f8';
  const panel=el('div');panel.style.cssText='background:#0d2030;border:1px solid #477187;border-radius:12px;padding:12px;box-shadow:0 12px 35px #0005';
  const head=el('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px';
  const title=el('strong',{},'M.A.S.A. · Shared Results');title.style.color='#66d5c6';
  const toggle=el('button',{type:'button'},'Open');toggle.style.cssText='background:#19465a;color:#fff;border:1px solid #4d899b;border-radius:7px;padding:6px 10px;cursor:pointer';
  const body=el('div',{id:'masa-federation-body'});body.hidden=true;body.style.marginTop='10px';
  toggle.addEventListener('click',()=>{body.hidden=!body.hidden;toggle.textContent=body.hidden?'Open':'Close';render();});
  head.append(title,toggle);panel.append(head,body);dock.append(panel);document.body.append(dock);
 }
 const body=dock.querySelector('#masa-federation-body');if(!body)return;
 const records=list({limit:4}),state=status();
 body.replaceChildren();
 const scope=el('p',{},state.recordCount+' record(s) · '+state.storage+'.');scope.style.cssText='color:#c1d1dc;margin:4px 0 8px';
 body.append(scope);
 const core=el('p',{id:'masa-federation-core-status'},'Central cognitive registry loading…');core.style.cssText='color:#9edfd4;margin:0 0 8px;font-size:11px';body.append(core);
 const note=el('p',{},'Shared across M.A.S.A. site paths in this browser profile. Not uploaded to a server or synced across devices.');note.style.cssText='color:#9db3c1;margin:0 0 8px;font-size:11px';body.append(note);
 if(pending){
  const box=el('div');box.style.cssText='border:1px solid #4d899b;border-radius:8px;padding:9px;margin:8px 0';
  const label=el('p',{},'A result is ready to share from '+(pending.source_site||'this module')+'.');label.style.margin='0 0 8px';
  const share=el('button',{type:'button'},'Confirm local sharing');share.style.cssText='background:#55c7b5;color:#09202a;border:0;border-radius:7px;padding:7px 10px;font-weight:800;cursor:pointer';
  share.addEventListener('click',()=>{try{const record=publishResult(pending);pending=null;render();emit('masa:federation:share-confirmed',{record});}catch(e){label.textContent=e.message;}});
  box.append(label,share);body.append(box);
 }
 if(records.length){
  const heading=el('b',{},'Recent shared records');heading.style.color='#66d5c6';body.append(heading);
  const ul=el('ul');ul.style.cssText='padding-left:18px;margin:5px 0';
  records.forEach(record=>{const li=el('li');li.textContent=[record.source_site,record.method,record.validation_status].filter(Boolean).join(' · ');ul.append(li);});body.append(ul);
 }else{
  const empty=el('p',{},'No results have been shared in this browser yet.');empty.style.color='#9db3c1';body.append(empty);
 }
}
function start(){
 NS.Federation={schemaVersion:VERSION,publishResult,list,get,subscribe,status,prepare};
 window.addEventListener('masa:federated-site:ready',event=>{const target=document.getElementById('masa-federation-core-status');if(target){const d=event.detail||{};target.textContent=(d.site_id||'site')+' · '+(d.site_modules||0)+' modules · '+(d.statistical_methods||0)+' statistical methods · '+(d.physics_plugins||0)+' physics plugins';}});
 window.addEventListener('storage',event=>{if(event.key===KEY){emit('masa:federation:records-updated',{records:list()});render();}});
 window.addEventListener('masa:result-ready',event=>prepare(event.detail));
 window.addEventListener('masa:federation:record-shared',()=>render());
 function mount(){if(document.body)render();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 emit('masa:federation:ready',status());
}
if(NS.Interoperability)start();
else{
 let script=document.querySelector('script[src*="masa-singularity-contracts.js"]');
 if(!script){script=document.createElement('script');script.src='https://m-amin-saleh-ahmadi.github.io/assets/js/masa-singularity-contracts.js';script.async=true;document.head.appendChild(script);}
 script.addEventListener('load',start,{once:true});
 script.addEventListener('error',()=>{NS.Federation={schemaVersion:VERSION,status:()=>({persistent:false,recordCount:0,storage:'contract unavailable'})};}, {once:true});
}
})();