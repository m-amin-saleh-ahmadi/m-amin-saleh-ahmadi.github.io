// M.A.S.A. site investigation starter — Google Earth Engine JavaScript
// 1) Replace coordinates with your WGS84 study boundary.
// 2) Review cloud mask, date range, scale and dataset metadata before analysis.
var roi = ee.Geometry.Polygon([[[51.30,35.60],[51.50,35.60],[51.50,35.75],[51.30,35.75],[51.30,35.60]]]);
var start = '2023-01-01';
var end = '2024-12-31';
Map.centerObject(roi, 11);
Map.addLayer(roi, {color:'yellow'}, 'Study boundary');

function maskS2(image) {
  var qa = image.select('QA60');
  var cloud = 1 << 10;
  var cirrus = 1 << 11;
  var mask = qa.bitwiseAnd(cloud).eq(0).and(qa.bitwiseAnd(cirrus).eq(0));
  return image.updateMask(mask).divide(10000)
    .copyProperties(image, ['system:time_start']);
}
var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(roi).filterDate(start, end)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 30))
  .map(maskS2);
var composite = s2.median().clip(roi);
var ndvi = composite.normalizedDifference(['B8','B4']).rename('NDVI');
Map.addLayer(composite, {bands:['B4','B3','B2'], min:0.02, max:0.3}, 'Sentinel-2 median');
Map.addLayer(ndvi, {min:-0.2,max:0.8,palette:['brown','beige','green']}, 'NDVI');

// Terrain: inspect source projection/resolution before engineering use.
var dem = ee.Image('NASA/NASADEM_HGT/001').select('elevation').clip(roi);
var terrain = ee.Terrain.products(dem);
Map.addLayer(dem, {min:0,max:3000}, 'NASADEM elevation', false);
Map.addLayer(terrain.select('slope'), {min:0,max:45}, 'Slope degrees', false);

// Rainfall and surface-water context.
var rain = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
  .filterBounds(roi).filterDate(start,end).select('precipitation')
  .sum().clip(roi).rename('period_precipitation_mm');
Map.addLayer(rain, {min:0,max:1500,palette:['white','cyan','blue','purple']}, 'CHIRPS cumulative precipitation', false);
var water = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').clip(roi);
Map.addLayer(water, {min:0,max:100,palette:['white','lightblue','navy']}, 'Water occurrence', false);

// Example export: enable after checking scale, CRS, region and task quotas.
// Export.image.toDrive({image:ndvi,description:'MASA_NDVI',folder:'MASA_GEE',region:roi,scale:10,maxPixels:1e10});
print('Sentinel-2 scenes', s2.size());
print('Study area (m2)', roi.area());
print('NDVI image', ndvi);
