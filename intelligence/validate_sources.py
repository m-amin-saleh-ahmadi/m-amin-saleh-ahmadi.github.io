#!/usr/bin/env python3
"""Low-impact health telemetry for selected public scientific APIs.

This checks endpoint availability only. HTTP success does not establish scientific
validity, completeness, freshness, licensing or suitability for analysis.
No credentials are used or written.
"""
import json, time
from datetime import datetime, timezone
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "data/source-registry.json"
OUT = ROOT / "data/source-health.json"
TIMEOUT = 15
HEADERS = {"User-Agent": "MASA-SourceHealth/1.0 (GitHub Actions; GitHub Pages)"}
CHECKS = [
    ("OpenAlex", "https://api.openalex.org/works", {"search":"flood risk","per-page":1,"select":"id"}),
    ("Crossref", "https://api.crossref.org/works", {"query":"flood risk","rows":1}),
    ("PubMed", "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi", {"db":"pubmed","term":"flood risk","retmax":1,"retmode":"json"}),
    ("Europe PMC", "https://www.ebi.ac.uk/europepmc/webservices/rest/search", {"query":"flood risk","format":"json","pageSize":1}),
    ("arXiv", "https://export.arxiv.org/api/query", {"search_query":"all:flood","start":0,"max_results":1}),
    ("Zenodo", "https://zenodo.org/api/records/", {"q":"flood risk","size":1}),
    ("DataCite", "https://api.datacite.org/dois", {"page[size]":1}),
    ("USGS Earthquake Hazards", "https://earthquake.usgs.gov/fdsnws/event/1/query", {"format":"geojson","limit":1}),
    ("World Bank Open Data", "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL", {"format":"json","per_page":1}),
    ("Open-Meteo", "https://api.open-meteo.com/v1/forecast", {"latitude":0,"longitude":0,"current":"temperature_2m"}),
    ("FEMA OpenFEMA", "https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries", {"$top":1}),
]
def main():
    registry=json.loads(REGISTRY.read_text(encoding="utf-8"))
    known={x["name"] for x in registry.get("sources",[])}
    records=[]
    for name,url,params in CHECKS:
        started=time.monotonic()
        item={"source":name,"endpoint":url,"checked_at":datetime.now(timezone.utc).isoformat()}
        try:
            response=requests.get(url,params=params,headers=HEADERS,timeout=TIMEOUT)
            item["http_status"]=response.status_code
            item["latency_ms"]=round((time.monotonic()-started)*1000)
            item["state"]="healthy" if response.ok else ("degraded" if response.status_code==429 or response.status_code>=500 else "unavailable")
            if response.ok:
                item["content_type"]=response.headers.get("content-type","").split(";")[0][:80]
                item["response_bytes"]=len(response.content)
        except requests.RequestException as exc:
            item["latency_ms"]=round((time.monotonic()-started)*1000)
            item["state"]="unavailable"
            item["error_type"]=type(exc).__name__
        records.append(item)
        print(name,item["state"],item.get("http_status",""))
    payload={
        "schema_version":"1.0.0",
        "generated_at":datetime.now(timezone.utc).isoformat(),
        "check_scope":"availability_only",
        "quality_note":"HTTP availability is not a measure of scientific validity, data quality, freshness, completeness, license compliance or operational SLA. Endpoints are sampled with low-volume public requests. No credentials are used.",
        "total":len(records),
        "healthy":sum(x["state"]=="healthy" for x in records),
        "degraded":sum(x["state"]=="degraded" for x in records),
        "unavailable":sum(x["state"]=="unavailable" for x in records),
        "checks":records
    }
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding="utf-8")
    print("Wrote",OUT)
if __name__=="__main__": main()
