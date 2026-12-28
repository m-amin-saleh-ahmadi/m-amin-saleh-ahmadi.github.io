const PERSIAN_MAP=/[\u064B-\u065F\u0670\u0640]/g;
const SYNONYMS={
  "سیلاب":["flood","flooding","hydrology","runoff"],"flood":["سیلاب","flooding","hydrology"],
  "زلزله":["earthquake","seismic","ground motion"],"earthquake":["زلزله","seismic"],
  "ریسک":["risk","hazard","vulnerability","exposure"],"مخاطره":["hazard","peril"],
  "تاب‌آوری":["resilience","robustness","recovery"],"resilience":["تاب آوری","recovery"],
  "سنجش":["assessment","evaluation"],"کاهش خطر":["drr","disaster risk reduction"],
  "پوشش":["coating","paint","corrosion"],"رنگ":["paint","coating"],"بازرسی":["inspection","qc"],
  "سندبلاست":["abrasive blasting","surface preparation"],"ضخامت":["dft","wft","thickness"],
  "نقشه":["map","gis","geospatial"],"پژوهش":["research","paper","publication"],
  "مقاله":["article","paper","doi"],"محاسبات":["design","calculation"],"نظارت":["supervision"],"اجرا":["execution","construction"]
};
export function normalizeSearchText(value=""){
 return String(value??"").normalize("NFKC").toLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(PERSIAN_MAP,"").replace(/[\u200c\u200d\u200e\u200f]/g," ").replace(/[ـ]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ");
}
export function tokenizeSearchText(value=""){return normalizeSearchText(value).split(" ").filter(t=>t.length>1);}
function editDistance(a,b){if(Math.abs(a.length-b.length)>2)return 3;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}return prev[b.length];}
function expandTerms(tokens){const out=new Set(tokens);for(const token of tokens){for(const [key,values] of Object.entries(SYNONYMS)){const nk=normalizeSearchText(key);if(nk===token||normalizeSearchText(values.join(" ")).split(" ").includes(token)){out.add(nk);values.forEach(v=>tokenizeSearchText(v).forEach(t=>out.add(t)));}}}return [...out];}
export function scoreSearchDocument(query,doc={}){
 const q=normalizeSearchText(query),tokens=tokenizeSearchText(q);if(!tokens.length)return 0;
 const title=normalizeSearchText(doc.title),label=normalizeSearchText(doc.label),site=normalizeSearchText(doc.site),section=normalizeSearchText(doc.section),tags=normalizeSearchText((doc.tags||[]).join(" ")),content=normalizeSearchText(doc.content||doc.summary||doc.description||"");
 const fields=[{text:title,w:8},{text:label,w:6},{text:tags,w:5},{text:section,w:3},{text:site,w:2},{text:content,w:1}];
 let score=0,matched=0;
 if(title.includes(q))score+=18;if(label.includes(q))score+=12;if(content.includes(q))score+=4;
 const expanded=expandTerms(tokens);
 for(const token of expanded){let best=0;for(const f of fields){if(!f.text)continue;const words=f.text.split(" ");if(words.includes(token))best=Math.max(best,f.w);else if(token.length>=5&&words.some(w=>editDistance(token,w)===1))best=Math.max(best,f.w*.45);else if(token.length>=4&&words.some(w=>w.startsWith(token)))best=Math.max(best,f.w*.65);}if(best){score+=best;matched++;}}
 if(matched===0)return 0;
 return score*(matched/Math.max(1,tokens.length))+(doc.kind==="page"?0.25:0);
}
export function searchDocuments(query,documents=[],limit=50){
 return documents.map(doc=>({...doc,score:scoreSearchDocument(query,doc)})).filter(doc=>doc.score>0).sort((a,b)=>b.score-a.score||String(a.title).localeCompare(String(b.title))).slice(0,limit);
}

export function sanitizeSearchUrl(value,baseUrl="https://m-amin-saleh-ahmadi.github.io/"){
 if(typeof value!=="string"||!value.trim())return "";
 try{
  const url=new URL(value.trim(),baseUrl);
  if(!["http:","https:"].includes(url.protocol)||url.username||url.password)return "";
  return url.href;
 }catch{return "";}
}
