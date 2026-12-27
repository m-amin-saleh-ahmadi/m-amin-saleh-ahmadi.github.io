/* M.A.S.A. federated Apify intelligence feed — static-site client.
 * Public, allowlisted metadata only. No API credentials are used in the browser.
 */
(() => {
  "use strict";
  const script = document.querySelector("script[data-apify-feed]");
  if (!script || document.getElementById("masa-apify-widget")) return;
  const site = (script.dataset.site || "portal").toLowerCase();
  const feedUrl = "https://m-amin-saleh-ahmadi.github.io/apify/data/latest.json";
  const profiles = {
    portal: /./i,
    qc: /coating|paint|corrosion|abrasive|blasting|surface preparation|inspection|thickness|steel|tank|pipeline|industrial|protective/i,
    cee: /civil engineering|structural|concrete|steel design|building code|seismic|geotechnical|construction|bridge|exam|engineering/i,
    rd: /research|paper|journal|scientific|hazard|risk|resilience|flood|earthquake|climate|geospatial|funded|scholarship|phd|doctoral|university/i,
    risk: /hazard|risk|disaster|flood|earthquake|wildfire|drought|climate|exposure|vulnerability|resilience|early warning/i,
    mhrp: /hazard|risk|disaster|flood|earthquake|wildfire|drought|climate|resilience|recovery|humanitarian|early warning|natech/i
  };
  const labels = {portal:"Network intelligence",qc:"Coatings & inspection",cee:"Civil engineering",rd:"Research & opportunities",risk:"Risk intelligence",mhrp:"Multi-hazard intelligence"};
  const css = document.createElement("style");
  css.textContent = `
  #masa-apify-widget{position:fixed;right:18px;bottom:88px;z-index:10020;font:13px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;color:#eaf2f8}
  #masa-apify-widget *{box-sizing:border-box}
  #masa-apify-widget .maf-toggle{border:1px solid #4d9eaa;background:#102b40;color:#eafcff;border-radius:999px;padding:11px 15px;font-weight:800;box-shadow:0 8px 26px #0005;cursor:pointer}
  #masa-apify-widget .maf-panel{display:none;position:absolute;right:0;bottom:52px;width:min(390px,calc(100vw - 28px));max-height:min(70vh,620px);overflow:hidden;background:#0d1b2a;border:1px solid #35566d;border-radius:14px;box-shadow:0 18px 55px #0009}
  #masa-apify-widget.open .maf-panel{display:flex;flex-direction:column}
  #masa-apify-widget .maf-head{padding:14px 15px;background:#132d42;border-bottom:1px solid #29465b}
  #masa-apify-widget .maf-head strong{display:block;font-size:13px}
  #masa-apify-widget .maf-head small{color:#a7bdcb;font-size:10px}
  #masa-apify-widget .maf-tools{padding:10px 12px;border-bottom:1px solid #263f52}
  #masa-apify-widget input{width:100%;padding:9px 10px;border:1px solid #35566d;border-radius:8px;background:#081522;color:#eaf2f8;outline:none}
  #masa-apify-widget .maf-list{overflow:auto;padding:10px;display:grid;gap:8px}
  #masa-apify-widget .maf-item{padding:11px;border:1px solid #29465b;border-radius:9px;background:#112438}
  #masa-apify-widget .maf-item a{color:#8edce2;font-weight:750;text-decoration:none}
  #masa-apify-widget .maf-item p{margin:5px 0;color:#b5c5d1;font-size:11px}
  #masa-apify-widget .maf-meta{color:#7897aa;font-size:9px;letter-spacing:.04em}
  #masa-apify-widget .maf-empty{padding:18px;color:#b4c5d0;font-size:12px}
  #masa-apify-widget .maf-foot{padding:9px 12px;border-top:1px solid #263f52;color:#829caf;font-size:9px}
  @media(max-width:520px){#masa-apify-widget{right:10px;bottom:78px}#masa-apify-widget .maf-panel{right:-2px}}
  `;
  document.head.appendChild(css);
  const root = document.createElement("div");
  root.id = "masa-apify-widget";
  root.innerHTML = '<div class="maf-panel" role="dialog" aria-label="M.A.S.A. intelligence feed"><div class="maf-head"><strong>M.A.S.A. · ' + (labels[site] || labels.portal) + '</strong><small>Federated public intelligence · refreshed by GitHub Actions</small></div><div class="maf-tools"><input type="search" aria-label="Search intelligence feed" placeholder="Search titles, sources and topics…"></div><div class="maf-list" aria-live="polite"><div class="maf-empty">Loading verified feed…</div></div><div class="maf-foot">Metadata-only publication · Verify source and date before relying on any item.</div></div><button class="maf-toggle" type="button" aria-expanded="false">◉ Intelligence feed</button>';
  document.body.appendChild(root);
  const toggle = root.querySelector(".maf-toggle");
  const list = root.querySelector(".maf-list");
  const search = root.querySelector("input");
  let records = [];
  toggle.addEventListener("click", () => {
    const open = root.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render() {
    const q = search.value.trim().toLowerCase();
    const profile = profiles[site] || profiles.portal;
    const filtered = records.filter(r => {
      const text = [r.title,r.description,r.url,r.source,r.actor_id,r.category].join(" ").toLowerCase();
      return (!q || text.includes(q)) && (site === "portal" || profile.test(text));
    }).slice(0,40);
    if (!filtered.length) {
      list.innerHTML = '<div class="maf-empty">' + (records.length ? "No matching items for this site yet." : "No public records have been published yet. Add the APIFY_TOKEN secret, configure approved Actor inputs, then run the scheduled workflow.") + '</div>';
      return;
    }
    list.innerHTML = filtered.map(r => {
      const href = /^https?:\/\//i.test(r.url || "") ? r.url : "";
      const title = esc(r.title || r.name || r.url || "Untitled intelligence item");
      const desc = esc(r.description || r.snippet || "");
      const date = esc(r.publishedAt || r.date || r.generated_at || "");
      const actor = esc((r.actor_id || r.source || "Apify").replace(/^.*\//,""));
      return '<article class="maf-item"><div class="maf-meta">' + actor + (date ? " · " + date : "") + '</div>' +
        (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + title + ' ↗</a>' : '<strong>' + title + '</strong>') +
        (desc ? '<p>' + desc + '</p>' : '') + '</article>';
    }).join("");
  }
  search.addEventListener("input", render);
  fetch(feedUrl, {cache:"no-store"})
    .then(r => { if (!r.ok) throw new Error("Feed unavailable"); return r.json(); })
    .then(data => { records = Array.isArray(data.records) ? data.records : []; render(); })
    .catch(() => { list.innerHTML = '<div class="maf-empty">The central feed is temporarily unavailable. The site remains fully usable.</div>'; });
})();
