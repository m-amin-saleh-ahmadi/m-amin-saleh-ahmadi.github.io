#!/usr/bin/env python3
"""Public-source discovery collector with temporal and academic-country guardrails."""
import json,re,hashlib,html
from datetime import datetime,timezone,timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import quote_plus
import requests,feedparser
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"intelligence/data/latest.json"
NOW=datetime.now(timezone.utc)
SINCE_DT=NOW-timedelta(days=45)
SINCE=SINCE_DT.strftime("%Y-%m-%d")
HEADERS={"User-Agent":"MASA-Research-Intelligence/1.1 (GitHub Pages)"}
TIMEOUT=25
MAX=25
ALLOWED_SOURCE_ENDPOINTS=('https://api.openalex.org/works','https://api.crossref.org/works','https://export.arxiv.org/api/query','https://news.google.com/rss/search')
ALLOWED_INSTITUTIONS={
 "monash university":"Australia","university of queensland":"Australia","griffith university":"Australia",
 "university of technology sydney":"Australia","university of melbourne":"Australia","deakin university":"Australia",
 "australian national university":"Australia","university of sydney":"Australia","university of western australia":"Australia",
 "university of the sunshine coast":"Australia","unsw":"Australia","university of canterbury":"New Zealand",
 "university of auckland":"New Zealand","university of otago":"New Zealand","victoria university of wellington":"New Zealand",
 "texas tech university":"United States","texas a&m":"United States","marquette university":"United States",
 "george mason university":"United States","university of notre dame":"United States","university of miami":"United States",
 "university of alabama":"United States","university of oklahoma":"United States","university of colorado boulder":"United States",
 "university of hawaii":"United States","university of wisconsin":"United States","purdue university":"United States",
 "stanford university":"United States","massachusetts institute of technology":"United States","harvard university":"United States",
 "cornell university":"United States","university of michigan":"United States","university of texas":"United States",
 "university of washington":"United States","university of florida":"United States","georgia tech":"United States",
 "university of california":"United States","south dakota state university":"United States","henry ford college":"United States",
 "university of adelaide":"Australia","queensland university of technology":"Australia","rmit university":"Australia",
 "macquarie university":"Australia","curtin university":"Australia","flinders university":"Australia","la trobe university":"Australia",
 "university of newcastle":"Australia","university of wollongong":"Australia","university of tasmania":"Australia",
 "james cook university":"Australia","edith cowan university":"Australia","swinburne university":"Australia",
 "charles sturt university":"Australia","bond university":"Australia","university of notre dame australia":"Australia",
 "university of waikato":"New Zealand","massey university":"New Zealand","lincoln university":"New Zealand",
 "auckland university of technology":"New Zealand","aut university":"New Zealand",
 "university of california berkeley":"United States","uc berkeley":"United States","ucla":"United States",
 "uc san diego":"United States","uc davis":"United States","uc irvine":"United States","uc santa barbara":"United States",
 "uc santa cruz":"United States","uc riverside":"United States","johns hopkins university":"United States",
 "columbia university":"United States","princeton university":"United States","yale university":"United States",
 "duke university":"United States","ohio state university":"United States","pennsylvania state university":"United States",
 "virginia tech":"United States","north carolina state university":"United States","university of illinois":"United States",
 "northwestern university":"United States","carnegie mellon university":"United States","rice university":"United States",
 "arizona state university":"United States","university of arizona":"United States","colorado state university":"United States",
 "iowa state university":"United States","rutgers university":"United States","boston university":"United States",
 "new york university":"United States","university of georgia":"United States","university of virginia":"United States",
 "university of maryland":"United States","university of minnesota":"United States","university of pennsylvania":"United States",
 "university of southern california":"United States"
}
ACADEMIC=re.compile(r"\b(universit(?:y|ies)|college|faculty|campus|scholarship|phd|doctoral|postdoctoral|graduate|academic)\b",re.I)
QUERIES=[
 ("research","multi-hazard risk"),("research","disaster risk reduction"),("research","flood modelling"),
 ("research","remote sensing flood"),("research","climate resilience infrastructure"),("research","geospatial artificial intelligence"),
 ("research","protective coatings corrosion"),("research","surface preparation abrasive blasting"),
 ("research","coating inspection NDT"),("research","civil engineering structural design"),("research","concrete durability inspection")
]
NEWS=[
 ("news",'"multi-hazard" OR "disaster risk reduction" OR flood resilience'),
 ("news",'"remote sensing" flood OR "climate resilience" infrastructure'),
 ("news",'"protective coatings" OR corrosion inspection OR abrasive blasting'),
 ("news",'"civil engineering" structural inspection OR construction materials'),
 ("opportunity",'("funded PhD" OR "fully funded PhD" OR doctoral scholarship) (USA OR Australia OR "New Zealand")'),
 ("opportunity",'("PhD scholarship" OR "graduate research scholarship") (USA OR Australia OR "New Zealand")'),
 ("career",'("research scientist" OR "postdoctoral researcher" OR "research engineer") (geospatial OR hydrology OR resilience OR coatings) (USA OR Australia OR "New Zealand")')
]
def clean(s):
 return re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",str(s or "")))).strip()
def parse_date(value):
 value=str(value or "").strip()
 if not value:return None
 try:dt=datetime.fromisoformat(value.replace("Z","+00:00"))
 except ValueError:
  try:dt=parsedate_to_datetime(value)
  except Exception:return None
 if dt.tzinfo is None:dt=dt.replace(tzinfo=timezone.utc)
 return dt.astimezone(timezone.utc)
def in_window(value):
 d=parse_date(value)
 return bool(d and SINCE_DT<=d<=NOW)
def allowed_country(value):
 text=clean(value).lower()
 for name,country in ALLOWED_INSTITUTIONS.items():
  if name in text:return country
 return None
def rec(title,url,cat,source,pub="",summary="",status="metadata-indexed",country=None,publisher_url=None,doi=None,publisher=None,authors=None,publication_type=None,peer_review_status="not_assessed"):
 if not title or not url or not str(url).startswith("https://"):return None
 item={"id":hashlib.sha256(str(url).encode()).hexdigest()[:16],"title":clean(title)[:500],"url":url,
       "category":cat,"source":source,"published":pub,"summary":clean(summary)[:1000],
       "verification_status":status,"peer_review_status":peer_review_status,"collected_at":NOW.isoformat()}
 if country:item["country"]=country
 if doi:item["doi"]=str(doi).replace("https://doi.org/","").strip()
 if publisher:item["publisher"]=clean(publisher)[:250]
 if authors:item["authors"]=authors if isinstance(authors,list) else [clean(a) for a in str(authors).split(";") if clean(a)]
 if publication_type:item["publication_type"]=clean(publication_type)[:100]
 if publisher_url and str(publisher_url).startswith("https://"):item["publisher_url"]=publisher_url
 return item
def get(url,params=None):
 try:
  if url=="https://api.openalex.org/works":
   r=requests.get("https://api.openalex.org/works",params=params,headers=HEADERS,timeout=TIMEOUT,allow_redirects=False)
  elif url=="https://api.crossref.org/works":
   r=requests.get("https://api.crossref.org/works",params=params,headers=HEADERS,timeout=TIMEOUT,allow_redirects=False)
  elif url=="https://export.arxiv.org/api/query":
   r=requests.get("https://export.arxiv.org/api/query",params=params,headers=HEADERS,timeout=TIMEOUT,allow_redirects=False)
  elif url=="https://news.google.com/rss/search":
   r=requests.get("https://news.google.com/rss/search",params=params,headers=HEADERS,timeout=TIMEOUT,allow_redirects=False)
  else:
   raise ValueError("Source endpoint is not allowlisted")
  if 300<=r.status_code<400:
   raise ValueError("Redirects are disabled for source requests")
  r.raise_for_status();return r
 except Exception as e:
  print("WARN",url,str(e)[:160]);return None
def openalex(q):
 out=[];r=get("https://api.openalex.org/works",{"search":q,"filter":f"from_publication_date:{SINCE},type:article|preprint|review","sort":"publication_date:desc","per-page":MAX,"select":"doi,title,publication_date,type,authorships,primary_location,abstract_inverted_index"})
 if not r:return out
 for x in r.json().get("results",[]):
  loc=(x.get("primary_location") or {}).get("landing_page_url") or ("https://doi.org/"+x["doi"].replace("https://doi.org/","") if x.get("doi") else x.get("id"))
  authors=", ".join((a.get("author") or {}).get("display_name","") for a in x.get("authorships",[])[:5])
  inv=x.get("abstract_inverted_index") or {};words={}
  for w,ps in inv.items():
   for p in ps:words[p]=w
  abstract=" ".join(words[k] for k in sorted(words)) if words else ""
  work_type=x.get("type","article")
  category="preprint" if work_type=="preprint" else "article"
  source_obj=(x.get("primary_location") or {}).get("source") or {}
  author_list=[(a.get("author") or {}).get("display_name","") for a in x.get("authorships",[])[:12]]
  z=rec(x.get("title"),loc,category,"OpenAlex",x.get("publication_date",""),abstract[:850],
        doi=x.get("doi"),publisher=source_obj.get("display_name"),authors=author_list,
        publication_type=work_type,peer_review_status="not_assessed")
  if z:out.append(z)
 return out
def crossref(q):
 out=[];r=get("https://api.crossref.org/works",{"query":q,"filter":f"from-pub-date:{SINCE}","sort":"published","order":"desc","rows":15})
 if not r:return out
 for x in r.json().get("message",{}).get("items",[]):
  doi=x.get("DOI");url="https://doi.org/"+doi if doi else x.get("URL")
  d=x.get("published-print") or x.get("published-online") or {};parts=d.get("date-parts",[[]])[0]
  pub="-".join(str(v).zfill(2) for v in parts) if parts else ""
  authors=", ".join(" ".join(filter(None,[a.get("given"),a.get("family")])) for a in x.get("author",[])[:5])
  work_type=x.get("type","")
  category="preprint" if work_type in {"posted-content","preprint"} else "article"
  author_list=[" ".join(filter(None,[a.get("given"),a.get("family")])) for a in x.get("author",[])[:12]]
  z=rec((x.get("title") or [""])[0],url,category,"Crossref",pub,"",
        doi=doi,publisher=x.get("publisher"),authors=author_list,
        publication_type=work_type,peer_review_status="not_assessed")
  if z:out.append(z)
 return out
def arxiv(q):
 out=[];query=q if q.startswith(("cat:","all:")) else "all:"+q
 r=get("https://export.arxiv.org/api/query",{"search_query":query,"start":0,"max_results":15,"sortBy":"submittedDate","sortOrder":"descending"})
 if not r:return out
 for e in feedparser.parse(r.content).entries:
  z=rec(e.get("title"),e.get("link"),"preprint","arXiv",e.get("published",""),e.get("summary",""),
        publication_type="arXiv preprint",peer_review_status="not_assessed")
  if z:out.append(z)
 return out
def news(q,cat,locale="US"):
 url="https://news.google.com/rss/search";r=get(url,{"q":q,"hl":"en-US","gl":locale,"ceid":locale+":en"})
 if not r:return []
 out=[]
 for e in feedparser.parse(r.content).entries[:MAX]:
  source_obj=getattr(e,"source",{}) or {};source=clean(source_obj.get("title","Google News discovery"))
  title=clean(e.get("title",""));summary=clean(e.get("summary",""))
  country=allowed_country(" ".join([title,summary,source]))
  academic=bool(ACADEMIC.search(title+" "+source))
  if cat in ("opportunity","career") and not country:continue
  if cat=="news" and academic and not country:continue
  z=rec(title,e.get("link"),cat,source,e.get("published",""),summary,"unverified-lead",country,source_obj.get("href"),publisher=source,peer_review_status="not_applicable")
  if z:out.append(z)
 return out
def main():
 rows=[]
 for _,q in QUERIES:rows+=openalex(q)+crossref(q)
 for q in ["cat:cs.CV OR cat:cs.LG OR cat:physics.geo-ph","all:flood inundation","all:remote sensing disaster"]:rows+=arxiv(q)
 for cat,q in NEWS:rows+=news(q,cat,"US")
 for locale in ("US","AU","NZ"):
  rows+=news('"fully funded PhD" OR "doctoral scholarship" OR "graduate research scholarship"','opportunity',locale)
  rows+=news('"postdoctoral researcher" OR "research engineer" OR "research scientist" geospatial OR hydrology OR resilience OR coatings','career',locale)
 unique={x["id"]:x for x in rows if x};candidates=list(unique.values())
 recent=[x for x in candidates if in_window(x.get("published"))]
 filtered=[]
 for x in recent:
  if x["category"] in ("opportunity","career") and x.get("country") not in {"United States","Australia","New Zealand"}:continue
  if x["category"]=="news" and ACADEMIC.search(x["title"]+" "+x["source"]) and x.get("country") not in {"United States","Australia","New Zealand"}:continue
  filtered.append(x)
 filtered.sort(key=lambda x:parse_date(x.get("published")) or NOW,reverse=True)
 counts={}
 for x in filtered:counts[x["category"]]=counts.get(x["category"],0)+1
 payload={"schema_version":"1.2.0","generated_at":NOW.isoformat(),"refresh_interval_hours":12,
          "coverage_window_days":45,"stage":"discovery_only","publication_ready":False,
          "total":len(filtered),"category_counts":counts,"records":filtered,
          "methodology":{"lookback_days":45,"sources":["OpenAlex","Crossref","arXiv","Google News RSS"],"deduplication":"SHA-256 of record URL (first 16 hex characters)","ranking":"publication date descending","peer_review":"Never inferred from index inclusion; status remains not_assessed unless explicitly known."},
          "quality_note":"Discovery index only, not an editorially verified or publication-ready feed. Metadata-indexed papers require publisher/DOI verification before citation. Google News items are unverified leads. University-related news, academic jobs and postgraduate opportunities are retained only when a named institution is identified in the United States, Australia or New Zealand. Verify official university pages, funding, international eligibility, tuition and deadlines before any application or publication."}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding="utf-8")
 print("Wrote",len(filtered),"recent discovery records; excluded",len(candidates)-len(filtered),"future, undated or out-of-policy records")
if __name__=="__main__":main()
