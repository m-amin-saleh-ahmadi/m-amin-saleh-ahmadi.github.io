#!/usr/bin/env python3
"""Public-source research intelligence collector for GitHub Pages."""
import json,re,hashlib,html
from datetime import datetime,timezone,timedelta
from pathlib import Path
from urllib.parse import quote_plus
import requests,feedparser
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"intelligence/data/latest.json"
NOW=datetime.now(timezone.utc)
SINCE=(NOW-timedelta(days=45)).strftime("%Y-%m-%d")
HEADERS={"User-Agent":"MASA-Research-Intelligence/1.0 (GitHub Pages)"}
TIMEOUT=25
MAX=25
QUERIES=[
("research","multi-hazard risk"),("research","disaster risk reduction"),
("research","flood modelling"),("research","remote sensing flood"),
("research","climate resilience infrastructure"),("research","geospatial artificial intelligence"),
("research","protective coatings corrosion"),("research","surface preparation abrasive blasting"),
("research","coating inspection NDT"),("research","civil engineering structural design"),
("research","concrete durability inspection")]
NEWS=[
("news",'"multi-hazard" OR "disaster risk reduction" OR flood resilience'),
("news",'"remote sensing" flood OR "climate resilience" infrastructure'),
("news",'"protective coatings" OR corrosion inspection OR abrasive blasting'),
("news",'"civil engineering" structural inspection OR construction materials'),
("opportunity",'("funded PhD" OR "fully funded PhD" OR doctoral scholarship) (USA OR Australia OR "New Zealand")'),
("opportunity",'("PhD scholarship" OR "graduate research scholarship") (USA OR Australia OR "New Zealand")'),
("career",'("research scientist" OR "postdoctoral researcher" OR "research engineer") (geospatial OR hydrology OR resilience OR coatings) (USA OR Australia OR "New Zealand")')]
def clean(s):
 return re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",str(s or "")))).strip()
def rec(title,url,cat,source,pub="",summary="",status="metadata-indexed"):
 if not title or not url or not str(url).startswith("http"): return None
 return {"id":hashlib.sha256(str(url).encode()).hexdigest()[:16],"title":clean(title)[:500],"url":url,"category":cat,"source":source,"published":pub,"summary":clean(summary)[:1000],"verification_status":status,"collected_at":NOW.isoformat()}
def get(url,params=None):
 try:
  r=requests.get(url,params=params,headers=HEADERS,timeout=TIMEOUT);r.raise_for_status();return r
 except Exception as e:
  print("WARN",url,str(e)[:160]);return None
def openalex(q):
 out=[];r=get("https://api.openalex.org/works",{"search":q,"filter":f"from_publication_date:{SINCE},type:article|preprint|review","sort":"publication_date:desc","per-page":MAX,"select":"doi,title,publication_date,authorships,primary_location,abstract_inverted_index"})
 if not r:return out
 for x in r.json().get("results",[]):
  loc=(x.get("primary_location") or {}).get("landing_page_url") or ("https://doi.org/"+x["doi"].replace("https://doi.org/","") if x.get("doi") else x.get("id"))
  authors=", ".join((a.get("author") or {}).get("display_name","") for a in x.get("authorships",[])[:5])
  inv=x.get("abstract_inverted_index") or {}; words={}
  for w,ps in inv.items():
   for p in ps:words[p]=w
  abstract=" ".join(words[k] for k in sorted(words)) if words else ""
  z=rec(x.get("title"),loc,"article","OpenAlex",x.get("publication_date",""),(authors+". " if authors else "")+abstract[:850])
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
  z=rec((x.get("title") or [""])[0],url,"article","Crossref",pub,authors)
  if z:out.append(z)
 return out
def arxiv(q):
 out=[];r=get("https://export.arxiv.org/api/query",{"search_query":(q if q.startswith("cat:") else "all:"+q),"start":0,"max_results":15,"sortBy":"submittedDate","sortOrder":"descending"})
 if not r:return out
 for e in feedparser.parse(r.content).entries:
  z=rec(e.get("title"),e.get("link"),"preprint","arXiv",e.get("published",""),e.get("summary",""))
  if z:out.append(z)
 return out
def news(q,cat):
 url="https://news.google.com/rss/search?q="+quote_plus(q)+"&hl=en-US&gl=US&ceid=US:en";r=get(url)
 if not r:return []
 out=[]
 region_terms=["united states"," u.s."," usa"," america"," australia","new zealand","university of california","stanford","mit ","cornell","harvard","purdue","georgia tech","university of michigan","university of texas","university of washington","university of florida","university of arizona","university of queensland","monash","university of melbourne","university of sydney","australian national university","unsw","university of canterbury","university of auckland","university of otago","victoria university of wellington"]
 for e in feedparser.parse(r.content).entries[:MAX]:
  source=clean(getattr(e,"source",{}).get("title","Google News discovery"))
  title=clean(e.get("title",""));summary=clean(e.get("summary",""))
  if cat in ("opportunity","career") and not any(t in (title+" "+summary+" "+source).lower() for t in region_terms):
   continue
  z=rec(title,e.get("link"),cat,source,e.get("published",""),summary,"unverified-lead")
  if z:out.append(z)
 return out
def main():
 rows=[]
 for _,q in QUERIES:rows+=openalex(q)+crossref(q)
 for q in ["cat:cs.CV OR cat:cs.LG OR cat:physics.geo-ph","all:flood inundation","all:remote sensing disaster"]:rows+=arxiv(q)
 for cat,q in NEWS:rows+=news(q,cat)
 unique={x["id"]:x for x in rows if x}
 result=list(unique.values());result.sort(key=lambda x:x.get("published") or x["collected_at"],reverse=True)
 payload={"schema_version":"1.0.0","generated_at":NOW.isoformat(),"refresh_interval_hours":12,"coverage_window_days":45,"total":len(result),"records":result,"quality_note":"Discovery is not endorsement. Verify publisher or employer page, funding, international eligibility, tuition, deadline and status before applying or citing."}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding="utf-8")
 print("Wrote",len(result),"unique records")
if __name__=="__main__":main()
