(()=>{'use strict';
const ROOT='https://m-amin-saleh-ahmadi.github.io/';
const NS=window.MASA=window.MASA||{};
if(NS.FederatedSite&&NS.FederatedSite.version)return;
const PATHS=[['/MHRP/sde/','sde'],['/R-D/','rd'],['/Risk/','risk'],['/MHRP/','mhrp'],['/QC/','qc'],['/CEE/','cee'],['/Fractal/','fractal']];
const siteId=PATHS.find(([prefix])=>location.pathname.startsWith(prefix))?.[1]||'main';
const emit=(type,detail)=>window.dispatchEvent(new CustomEvent('masa:federated-site:'+type,{detail}));
let statusPromise=null;
async function getStatus(options={}){
 if(options.refresh)statusPromise=null;
 if(!statusPromise)statusPromise=(async()=>{
  const [cognitive,learning,siteRecord]=await Promise.all([
   NS.Cognitive?.getStatus?NS.Cognitive.getStatus():Promise.reject(new Error('Cognitive registry client unavailable')),
   NS.Learning?.status?NS.Learning.status():Promise.reject(new Error('Learning profile client unavailable')),
   NS.Cognitive?.findSite?NS.Cognitive.findSite(siteId):Promise.resolve(null)
  ]);
  const federation=NS.Federation?.status?NS.Federation.status():{persistent:false,recordCount:0,storage:'unavailable'};
  const result={
   version:'1.0.0',site_id:siteId,
   registered_site:cognitive.sites,
   registered_modules:cognitive.modules,
   knowledge_nodes:cognitive.knowledge_nodes,
   knowledge_edges:cognitive.knowledge_edges,
   site_modules:Array.isArray(siteRecord?.modules)?siteRecord.modules.length:learning.module_count,
   learning_profile_modules:learning.module_count,
   learning_profile_site_id:learning.profile_site_id||siteId,
   statistical_methods:(learning.statistical_methods||[]).length,
   physics_plugins:(learning.physics_plugins||[]).length,
   physics_plugin_ids:learning.physics_plugins||[],
   statistical_method_ids:learning.statistical_methods||[],
   local_exchange:{persistent:federation.persistent===true,record_count:federation.recordCount||0,storage:federation.storage||'unavailable',scope:'same-origin path sites in this browser profile; not cross-device or server persistence'},
   server_api_configured:cognitive.persistent_api_configured===true,
   trained_weights:learning.trained_weights===true,
   field_validated:learning.field_validated===true,
   training_status:learning.training_status||'framework-and-tests-only',
   runtime_mode:cognitive.runtime_mode
  };
  emit('ready',result);return result;
 })().catch(error=>{statusPromise=null;emit('error',{message:error.message,site_id:siteId});throw error;});
 return statusPromise;
}
async function publishResult(input){
 if(!NS.Learning?.createRunEnvelope||!NS.Federation?.publishResult)throw new Error('Federation or learning client is unavailable');
 const envelope=input?.schema_version?input:await NS.Learning.createRunEnvelope(input||{});
 if(envelope.source_site!==siteId)throw new Error('Result source_site must match the active specialist site');
 if(envelope.validation_status!=='pending')throw new Error('Federated browser submissions must remain pending review');
 return NS.Federation.publishResult(envelope);
}
function listSharedRecords(options={}){if(!NS.Federation?.list)throw new Error('Federation bridge is unavailable');return NS.Federation.list(options);}
const api={version:'1.0.0',siteId,root:ROOT,getStatus,publishResult,listSharedRecords};
NS.FederatedSite=api;
getStatus().catch(()=>{});
})();