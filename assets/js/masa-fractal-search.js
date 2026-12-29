import {searchDocuments,normalizeSearchText,sanitizeSearchUrl} from "./masa-search-core.mjs";
(()=>{"use strict";
const $=id=>document.getElementById(id),ROOT=location.origin+"/";
const routeUrl=(site,path)=>{if(/^https?:/i.test(path||""))return path;const base=String(site.base_path||"/").split("/").filter(Boolean).join("/");const leaf=String(path||"").split("/").filter(Boolean).join("/");return ROOT+(base?base+"/":"")+leaf;};
const safeUrl=value=>sanitizeSearchUrl(value,ROOT);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let docs=[],indexedPages=0,ready=false,indexing=false,timer=null;
async function json(path){const r=await fetch(path,{cache:"no-cache"});if(!r.ok)throw Error(path+" HTTP "+r.status);return r.json();}
function flatten(items,site,section=""){(items||[]).forEach(x=>{if(x.path)docs.push({kind:"page",title:x.label||x.path,label:x.label||x.path,path:x.path,url:routeUrl(site,x.path),site:site.label,siteId:site.id,section,tags:x.tags||[],content:[x.description,x.keywords,x.summary].filter(Boolean).join(" ")});if(x.children)flatten(x.children,site,x.label||section);});}
function sameOriginPage(url){try{const u=new URL(url,ROOT);return u.origin===location.origin&&(/\/$|\.html?$/i.test(u.pathname));}catch{return false;}}
async function enrichPage(url){try{const r=await fetch(url,{signal:AbortSignal.timeout(4500),credentials:"same-origin"});if(!r.ok)return null;const html=await r.text(),doc=new DOMParser().parseFromString(html,"text/html");doc.querySelectorAll("script,style,noscript,svg,nav,footer,header").forEach(n=>n.remove());const title=doc.querySelector("title")?.textContent?.trim()||doc.querySelector("h1")?.textContent?.trim()||new URL(url).pathname;const description=doc.querySelector('meta[name="description"]')?.content||"";const headings=[...doc.querySelectorAll("h1,h2,h3")].map(n=>n.textContent).join(" ");const content=(doc.body?.textContent||"").replace(/\s+/g," ").slice(0,9000);return {kind:"page",title,label:title,url,site:"M.A.S.A. page index",section:"Page content",description,tags:headings.split(" ").slice(0,40),content:(description+" "+headings+" "+content).slice(0,12000)};}catch{return null;}}
async function buildIndex(){
 const [nav,feed,sources,skills]=await Promise.all([
  json("../data/domain-navigation.json"),
  json("../intelligence/data/latest.json"),
  json("../data/source-registry.json"),
  json("../data/agent-skills.json")
 ]);
 docs=[];
 (nav.sites||[]).forEach(s=>(s.sections||[]).forEach(section=>flatten(section.children,s,section.label)));
 (feed.records||[]).forEach(x=>docs.push({kind:"research",title:x.title,label:x.title,site:x.source||"Research",section:x.category||"Research",url:x.url,content:[x.summary,x.doi,(x.authors||[]).join(" "),x.source].join(" "),tags:[x.category,x.doi].filter(Boolean)}));
 (sources.sources||[]).forEach(x=>docs.push({kind:"source",title:x.name,label:x.name,site:x.organization||"Data/API",section:x.category,url:x.url,content:[x.coverage,x.api,x.verification,x.access].join(" "),tags:[x.category,x.access].filter(Boolean)}));
 (skills.skills||[]).forEach(x=>docs.push({kind:"skill",title:x.title,label:x.title,site:"Agent Skills · "+x.owner,siteId:"skills",section:x.id,url:x.specialist_site,content:[x.intents,x.required_inputs,x.deliverables,x.verification,x.constraints].flat().join(" "),tags:[x.id,x.owner,x.version]}));
 const routeDocs=docs.filter(d=>d.kind==="page");
 const candidates=[...new Set(routeDocs.map(d=>d.url))].filter(sameOriginPage).slice(0,180);
 let cursor=0;
 ready=true;
 indexing=true;
 const status=$("search-status");
 if(status)status.textContent="فهرست اولیه آماده است · "+docs.length+" رکورد پایه؛ نمایه‌سازی "+candidates.length+" صفحه در پس‌زمینه";
 search();
 const updateProgress=()=>{const current=$("search-status");if(current)current.textContent="فهرست اولیه آماده است · "+indexedPages+" از "+candidates.length+" صفحه نمایه‌شده؛ جست‌وجو فعال است";};
 const workers=Array.from({length:5},async()=>{
  while(cursor<candidates.length){
   const url=candidates[cursor++];
   const page=await enrichPage(url);
   if(page){
    const existing=docs.find(x=>x.kind==="page"&&x.url===url);
    if(existing){existing.description=page.description;existing.tags=[...(existing.tags||[]),...(page.tags||[])];existing.content=page.content;existing.indexed=true;}
    else docs.push(page);
    indexedPages++;
    if(indexedPages%10===0){updateProgress();if($("global-query")?.value.trim())search();}
   }
  }
 });
 await Promise.all(workers);
 indexing=false;
 const finalStatus=$("search-status");
 if(finalStatus)finalStatus.textContent="فهرست هوشمند آماده است · "+indexedPages+" صفحه + "+docs.filter(d=>d.kind!=="page").length+" رکورد دانش";
 search();
}
function search(){const input=$("global-query"),host=$("global-results");if(!input||!host)return;const q=input.value.trim(),kind=$("global-kind")?.value||"",site=$("global-site")?.value||"";if(!q){host.innerHTML='<div class="empty">برای شروع، عبارت جست‌وجو را وارد کنید.</div>';const status=$("search-status");if(status){if(!ready)status.textContent="در حال ساخت فهرست محتوا…";else if(indexing)status.textContent="فهرست اولیه آماده است · "+docs.length+" رکورد پایه؛ نمایه‌سازی "+(Math.min(indexedPages,180))+" صفحه در پس‌زمینه";else status.textContent="فهرست هوشمند آماده است · "+indexedPages+" صفحه + "+docs.filter(d=>d.kind!=="page").length+" رکورد دانش؛ عبارت جست‌وجو را وارد کنید.";}return;}
 const kindMatch=d=>!kind||(kind==="route"?d.kind==="page":d.kind===kind);const filtered=docs.filter(d=>kindMatch(d)&&(!site||d.siteId===site||d.site===site));const hits=searchDocuments(q,filtered,80);if($("search-status"))$("search-status").textContent=hits.length+" نتیجه مرتبط · "+indexedPages+" صفحه نمایه‌شده"+(indexing?" · نمایه‌سازی در جریان است":"");host.innerHTML=hits.map(d=>{const url=safeUrl(d.url);const title=esc(d.title);return '<article class="result"><div class="row"><span class="tag">'+esc(d.kind==="page"?"صفحه":d.kind==="research"?"پژوهش":d.kind==="skill"?"مهارت تخصصی":"داده/API")+'</span><span class="status">'+esc(d.site||"M.A.S.A.")+'</span></div><h3>'+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+title+'</a>':title)+'</h3><p>'+esc((d.description||d.content||d.section||"").slice(0,260))+'</p></article>'}).join("")||'<div class="empty">نتیجه‌ای یافت نشد. واژهٔ جایگزین یا حوزهٔ تخصصی دیگری را امتحان کنید.</div>';
}
function schedule(){clearTimeout(timer);timer=setTimeout(search,120);}
const capture=(fn)=>(e)=>{e.stopImmediatePropagation();fn(e);};$("global-query")?.addEventListener("input",capture(schedule),true);$("global-kind")?.addEventListener("change",capture(search),true);$("global-site")?.addEventListener("change",capture(search),true);$("clear-search")?.addEventListener("click",capture(()=>{const q=$("global-query");if(q)q.value="";search();}),true);
buildIndex().catch(e=>{if($("search-status"))$("search-status").textContent="نمایه‌سازی محتوا ناموفق بود: "+e.message;});
})();