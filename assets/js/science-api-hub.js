/* M.A.S.A. Scientific API Lab
 * Public, keyless demonstration clients. Fetches only after an explicit user action.
 * Data are observational/near-real-time feeds, not forecasts or validated risk estimates.
 */
(() => {
  "use strict";
  if (window.__masaScienceApiHubLoaded) return;
  window.__masaScienceApiHubLoaded = true;

  const $ = (root, selector) => root.querySelector(selector);
  const isoDay = d => d.toISOString().slice(0, 10);
  const ymd = d => isoDay(d).replaceAll("-", "");
  const dateWindow = days => {
    const end = new Date();
    const start = new Date(end.getTime() - days * 86400000);
    return { start, end };
  };
  const setOutput = (button, value, isError = false) => {
    const card = button.closest("[data-api-card]");
    const out = card && $(card, "[data-api-output]");
    if (!out) return;
    out.textContent = value;
    out.dataset.state = isError ? "error" : "ready";
  };
  const fmt = n => Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const fetchJson = async (url, timeout = 25000, extraHeaders = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json", ...extraHeaders } });
      if (!response.ok) throw new Error(`HTTP ${response.status} — ${response.statusText}`);
      return await response.json();
    } finally { clearTimeout(timer); }
  };

  const actions = {
    nasa: async button => {
      setOutput(button, `NASA/JPL request guidance — direct browser retrieval is intentionally not run here. The JPL service asks clients to identify themselves with an application-specific User-Agent; browsers do not permit JavaScript to set the User-Agent header. Use a server-side route or Python client, one request at a time, with an identifiable application name and contact address.\n\nReproducible Python example:\nfrom datetime import date, timedelta\nimport requests\nurl = "https://ssd-api.jpl.nasa.gov/cad.api"\ntoday = date.today()\nparams = {"date-min": today.isoformat(), "date-max": (today + timedelta(days=30)).isoformat(), "dist-max": "0.05", "body": "Earth", "neo": "true"}\nheaders = {"User-Agent": "MASA-Scientific-API/1.0 (contact: YOUR_EMAIL)"}\nr = requests.get(url, params=params, headers=headers, timeout=90)\nr.raise_for_status()\ndata = r.json()\n\nDo not treat close-approach distance as impact probability. Consult the official API documentation before operational use.`);
    },
    usgs: async button => {
      const { start, end } = dateWindow(30);
      const q = new URLSearchParams({
        format: "geojson", starttime: isoDay(start), endtime: isoDay(end),
        minmagnitude: "4.5", orderby: "time"
      });
      const data = await fetchJson("https://earthquake.usgs.gov/fdsnws/event/1/query?" + q);
      const features = data.features || [];
      const mags = features.map(f => Number(f.properties?.mag)).filter(Number.isFinite);
      const max = mags.length ? Math.max(...mags) : null;
      const sample = features.slice(0, 8).map(f => {
        const p = f.properties || {}, c = f.geometry?.coordinates || [];
        return `M${p.mag ?? "?"} | depth ${c[2] ?? "?"} km | ${p.place || "location n/a"} | ${p.time ? new Date(p.time).toISOString() : ""}`;
      }).join("\n");
      setOutput(button, `USGS Earthquake Catalog · ${features.length} events, M≥4.5, last 30 days.\nLargest returned magnitude: ${max ?? "n/a"}\n\n${sample || "No events returned."}\n\nDepth classes used in the supplied article: shallow <70 km; intermediate 70–<300 km; deep ≥300 km. Catalog completeness varies by region/time; this is not an earthquake prediction.`);
    },
    gbif: async button => {
      const country = (button.dataset.country || "IR").toUpperCase();
      const q = new URLSearchParams({
        country, hasCoordinate: "true", occurrenceStatus: "PRESENT",
        limit: "0", facet: "month", facetLimit: "12"
      });
      const data = await fetchJson("https://api.gbif.org/v1/occurrence/search?" + q);
      const monthFacet = (data.facets || []).flatMap(f => f.counts || []);
      const lines = monthFacet.map(x => `Month ${x.name}: ${fmt(x.count)} records`).join("\n");
      setOutput(button, `GBIF occurrence records · country ${country}\nMatching georeferenced occurrence records: ${fmt(data.count || 0)}\n\nMonthly facet:\n${lines || "No monthly facet returned."}\n\nThese are occurrence records, not population estimates. Sampling effort, observer activity, taxonomic identification and spatial bias affect interpretation. For bulk analysis, use GBIF download service and cite the dataset DOI.`);
    },
    wikimedia: async button => {
      const { start, end } = dateWindow(30);
      const startKey = ymd(start), endKey = ymd(end);
      const topics = ["Earthquake", "Flood", "Climate_change"];
      const rows = await Promise.all(topics.map(async title => {
        const encoded = encodeURIComponent(title);
        const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia.org/all-access/user/${encoded}/daily/${startKey}/${endKey}`;
        const data = await fetchJson(url, 25000, { "Api-User-Agent": "MASA-Scientific-API/1.0 (https://m-amin-saleh-ahmadi.github.io/)" });
        const items = data.items || [];
        return { title, total: items.reduce((sum, item) => sum + (Number(item.views) || 0), 0), days: items.length };
      }));
      setOutput(button, `Wikimedia Pageviews · daily views over the last 30 days\n${rows.map(x => `${x.title}: ${fmt(x.total)} views across ${x.days} returned days`).join("\n")}\n\nPage views are a proxy for attention to encyclopedia articles, not hazard occurrence, exposure, risk, public opinion or preparedness.`);
    }
  };

  document.addEventListener("click", async event => {
    const button = event.target.closest("[data-api-run]");
    if (!button || button.disabled) return;
    const action = actions[button.dataset.apiRun];
    if (!action) return;
    button.disabled = true;
    const original = button.textContent;
    button.textContent = "Retrieving…";
    setOutput(button, "Connecting to the public API…");
    try { await action(button); }
    catch (error) {
      setOutput(button, `Request failed: ${error?.message || error}\nCheck your connection, browser CORS policy and the provider's service status. No credentials are embedded in this page.`, true);
    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  });
})();