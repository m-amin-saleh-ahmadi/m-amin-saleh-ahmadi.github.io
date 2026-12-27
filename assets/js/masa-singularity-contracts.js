(()=>{'use strict';
const NS=window.MASA=window.MASA||{};
if(NS.Interoperability&&NS.Interoperability.schemaVersion)return;
const VERSION='2.0.0';
const SOURCES=new Set(['main','rd','risk','mhrp','qc','cee','fractal']);
const STATUSES=new Set(['pending','validated','rejected']);
const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const clone=v=>JSON.parse(JSON.stringify(v));
function validateEnvelope(value){
 const errors=[],warnings=[];
 if(!isObject(value))return{valid:false,errors:['Envelope must be a JSON object'],warnings};
 if(value.schema_version!==VERSION)errors.push('schema_version must equal '+VERSION);
 if(typeof value.record_id!=='string'||!value.record_id.trim())errors.push('record_id is required');
 if(!SOURCES.has(value.source_site))errors.push('source_site must be a registered specialist site');
 if(typeof value.created_at!=='string'||!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})$/.test(value.created_at)||!Number.isFinite(Date.parse(value.created_at)))errors.push('created_at must be a valid ISO-8601 timestamp');
 if(!isObject(value.units))errors.push('units must be an object');
 else for(const [key,unit] of Object.entries(value.units))if(typeof unit!=='string'||!unit.trim())errors.push('units.'+key+' must be a non-empty string');
 if(typeof value.method!=='string'||!value.method.trim())errors.push('method is required');
 if(!Array.isArray(value.assumptions))errors.push('assumptions must be an array');else value.assumptions.forEach((item,index)=>{if(typeof item!=='string')errors.push('assumptions['+index+'] must be a string');});
 if(!isObject(value.provenance)||!Array.isArray(value.provenance.sources))errors.push('provenance.sources must be an array');
 else value.provenance.sources.forEach((source,index)=>{if(!isObject(source)||!['uri','url','id'].some(k=>typeof source[k]==='string'&&source[k].trim()))errors.push('provenance.sources['+index+'] must contain uri, url or id');});
 if(!STATUSES.has(value.validation_status))errors.push('validation_status must be pending, validated or rejected');
 if(!Object.prototype.hasOwnProperty.call(value,'data')||value.data===undefined)errors.push('data is required');
 else try{const serialized=JSON.stringify(value.data);if(serialized===undefined)errors.push('data must be JSON-serializable');}catch(_){errors.push('data must be JSON-serializable');}
 if(value.uncertainty!==undefined&&!isObject(value.uncertainty))errors.push('uncertainty must be an object when supplied');
 if(value.validation_status==='validated'&&(!value.provenance||!Array.isArray(value.provenance.sources)||!value.provenance.sources.length))errors.push('validated records require at least one provenance source');
 if(value.validation_status==='pending')warnings.push('Record has not passed domain-specific validation');
 return{valid:errors.length===0,errors,warnings};
}
function createEnvelope(input){
 if(!isObject(input))throw new TypeError('Envelope input must be an object');
 const envelope={schema_version:VERSION,record_id:input.record_id,source_site:input.source_site,created_at:input.created_at||new Date().toISOString(),units:isObject(input.units)?clone(input.units):{},method:input.method,assumptions:Array.isArray(input.assumptions)?clone(input.assumptions):[],data:input.data,provenance:isObject(input.provenance)?clone(input.provenance):{sources:[]},validation_status:input.validation_status||'pending'};
 if(input.uncertainty!==undefined)envelope.uncertainty=clone(input.uncertainty);
 const result=validateEnvelope(envelope);
 if(!result.valid)throw new TypeError('Invalid M.A.S.A. result envelope: '+result.errors.join('; '));
 return envelope;
}
function toFeatureCollection(envelope){
 const result=validateEnvelope(envelope);
 if(!result.valid)throw new TypeError('Cannot adapt invalid envelope: '+result.errors.join('; '));
 const data=envelope.data;
 let features;
 if(isObject(data)&&data.type==='FeatureCollection'&&Array.isArray(data.features))features=clone(data.features);
 else if(isObject(data)&&data.type==='Feature')features=[clone(data)];
 else throw new TypeError('Envelope data must be a GeoJSON Feature or FeatureCollection');
 return{type:'FeatureCollection',features,masa_provenance:{schema_version:envelope.schema_version,record_id:envelope.record_id,source_site:envelope.source_site,created_at:envelope.created_at,units:clone(envelope.units),method:envelope.method,assumptions:clone(envelope.assumptions),provenance:clone(envelope.provenance),validation_status:envelope.validation_status,...(envelope.uncertainty?{uncertainty:clone(envelope.uncertainty)}:{})}};
}
function fromFeatureCollection(collection,metadata){
 if(!isObject(collection)||!['FeatureCollection','Feature'].includes(collection.type))throw new TypeError('Input must be a GeoJSON Feature or FeatureCollection');
 if(collection.type==='FeatureCollection'&&!Array.isArray(collection.features))throw new TypeError('GeoJSON FeatureCollection.features must be an array');
 const meta=isObject(metadata)?metadata:{};
 return createEnvelope({...meta,data:clone(collection)});
}
function serialize(envelope){
 const result=validateEnvelope(envelope);
 if(!result.valid)throw new TypeError('Cannot serialize invalid envelope: '+result.errors.join('; '));
 return JSON.stringify(envelope);
}
NS.Interoperability={schemaVersion:VERSION,validateEnvelope,createEnvelope,toFeatureCollection,fromFeatureCollection,serialize};
})();