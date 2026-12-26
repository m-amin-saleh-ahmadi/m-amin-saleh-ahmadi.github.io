import assert from 'node:assert/strict';

const ua = 'MASA-Open-Data-API-Smoke-Test/1.0 (public research connectivity check)';
async function getJSON(name, url, check, headers = {}) {
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {headers: {'User-Agent': ua, 'Accept': 'application/json', ...headers}, signal: AbortSignal.timeout(30000)});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      check(data);
      console.log('PASS ' + name + ' · HTTP ' + response.status + ' · attempt ' + attempt);
      return;
    } catch (error) {
      last = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 1200 * attempt));
    }
  }
  console.error('FAIL ' + name + ' · ' + String(last));
  throw new Error(name + ' smoke test failed: ' + String(last));
}

const probes = [
  ['NASA/JPL CAD', 'https://ssd-api.jpl.nasa.gov/cad.api?date-min=2026-11-24&date-max=2026-12-24&dist-max=0.05&body=Earth&neo=true', j => {
    assert.equal(j.signature?.source, 'NASA/JPL SBDB Close Approach Data API');
    assert.ok(Array.isArray(j.fields) && j.fields.includes('dist'));
    assert.ok(Array.isArray(j.data));
  }],
  ['USGS Earthquake Catalog', 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2026-12-20&endtime=2026-12-24&minmagnitude=4.5', j => {
    assert.equal(j.type, 'FeatureCollection');
    assert.ok(Array.isArray(j.features));
  }],
  ['GBIF Occurrence API', 'https://api.gbif.org/v1/occurrence/search?country=IR&hasCoordinate=true&occurrenceStatus=PRESENT&limit=0&facet=month&facetLimit=12', j => {
    assert.ok(Number.isFinite(j.count) && j.count >= 0);
    assert.ok(Array.isArray(j.results));
    assert.ok(Array.isArray(j.facets));
  }],
  ['Wikimedia Pageviews', 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia.org/all-access/user/Flood/daily/20261201/20261223', j => {
    assert.ok(Array.isArray(j.items));
    for (const item of j.items) assert.ok(Number.isFinite(item.views));
  }],
  ['World Bank Indicators', 'https://api.worldbank.org/v2/country/IRN/indicator/NY.GDP.PCAP.KD?date=2024&format=json', j => {
    assert.ok(Array.isArray(j) && Array.isArray(j[1]));
  }],
  ['Open-Meteo Historical Weather', 'https://archive-api.open-meteo.com/v1/archive?latitude=35.6892&longitude=51.3890&start_date=2025-01-01&end_date=2025-01-07&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=Asia%2FTehran&models=era5', j => {
    assert.ok(Array.isArray(j.daily?.time) && j.daily.time.length > 0);
    assert.ok(Array.isArray(j.daily?.temperature_2m_min));
  }]
];
for (const [name,url,check] of probes) await getJSON(name,url,check);
console.log('All six public API endpoint smoke tests passed. These checks verify HTTP reachability and response shape, not scientific validity or browser CORS behavior.');
