import os,json,re,base64,html,datetime,urllib.request,xml.etree.ElementTree as ET
OWNER="m-amin-saleh-ahmadi"; TOKEN=os.getenv("GITHUB_TOKEN","")
H={"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"MASA-One-RSS"}
if TOKEN:H["Authorization"]="Bearer "+TOKEN
def api(u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=25) as r:return json.loads(r.read().decode())
 except Exception as e:print("WARN",u,e);return None
def clean(s):return re.sub(r"\\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",s or ""))).strip()
def date(s):
 try:
  d=datetime.datetime.fromisoformat((s or "").replace("Z","+00:00"))
  if d.tzinfo is None:d=d.replace(tzinfo=datetime.timezone.utc)
  return d.astimezone(datetime.timezone.utc)
 except:return datetime.datetime.now(datetime.timezone.utc)
def readme(full):
 x=api("https://api.github.com/repos/"+full+"/readme")
 if not x or not x.get("content"):return ""
 try:
  lines=[]
  for l in base64.b64decode(x["content"]).decode("utf-8","replace").splitlines():
   l=clean(l.replace("#"," ").replace("`"," "))
   if l and not l.startswith(("http","![")):lines.append(l)
   if len(" ".join(lines))>700:break
  return " ".join(lines)[:700]
 except:return ""
repos=[]
for page in range(1,11):
 batch=api(f"https://api.github.com/users/{OWNER}/repos?type=owner&per_page=100&page={page}&sort=updated")
 if not batch:break
 repos += [r for r in batch if not r.get("private") and not r.get("fork") and not r.get("archived")]
 if len(batch)<100:break
items=[]
for r in repos:
 full=r["full_name"];name=r["name"]
 desc=clean(r.get("description") or "") or readme(full) or "Public M.A.S.A. engineering/research project."
 cs=api(f"https://api.github.com/repos/{full}/commits?per_page=1") or []
 rs=api(f"https://api.github.com/repos/{full}/releases?per_page=1") or []
 parts=[desc]
 if cs:
  m=clean(cs[0].get("commit",{}).get("message","")).split("\n")[0]
  if m:parts.append("Latest update: "+m[:200])
 if rs:
  t=clean(rs[0].get("name") or rs[0].get("tag_name") or "")
  if t:parts.append("Latest release: "+t[:140])
 pages=bool(r.get("has_pages")) or name.endswith(".github.io")
 home=(r.get("homepage") or "").strip()
 link=home if home.startswith("http") else (f"https://{OWNER}.github.io/{name}/" if pages and name!=OWNER+".github.io" else f"https://{OWNER}.github.io/" if pages else r.get("html_url",""))
 items.append(dict(title=name+" — "+("GitHub Pages website digest" if pages else "Repository digest"),link=link,guid="https://github.com/"+full+"#rss-digest",description=" ".join(parts)[:1400],date=date(r.get("pushed_at") or r.get("updated_at"))))
prof=api("https://api.github.com/users/"+OWNER) or {}
items.append(dict(title="M.A.S.A. — Unified GitHub ecosystem summary",link="https://github.com/"+OWNER,guid="https://github.com/"+OWNER+"#unified-feed",description=clean(prof.get("bio") or "Summary of public M.A.S.A. websites and repositories.")+f" Repositories indexed: {len(repos)}. One feed contains repo/site synopsis, newest commit subject and latest release.",date=date(prof.get("updated_at"))))
items.sort(key=lambda x:x["date"],reverse=True)
root=ET.Element("rss",version="2.0");ch=ET.SubElement(root,"channel")
for tag,val in [("title","M.A.S.A. — One Unified GitHub Websites & Projects RSS"),("link","https://github.com/"+OWNER),("description","Single digest feed covering all public GitHub repositories and Pages sites."),("language","en"),("lastBuildDate",datetime.datetime.now(datetime.timezone.utc).strftime("%a, %d %b %Y %H:%M:%S +0000"))]:ET.SubElement(ch,tag).text=val
for x in items:
 it=ET.SubElement(ch,"item")
 for tag,val in [("title",x["title"]),("link",x["link"]),("guid",x["guid"]),("description",x["description"]),("pubDate",x["date"].strftime("%a, %d %b %Y %H:%M:%S +0000"))]:
  el=ET.SubElement(it,tag)
  if tag=="guid":el.set("isPermaLink","false")
  el.text=val
ET.indent(root,space="  ");ET.ElementTree(root).write("feed.xml",encoding="utf-8",xml_declaration=True)
print(f"Generated one feed with {len(items)} entries covering {len(repos)} public repos.")
