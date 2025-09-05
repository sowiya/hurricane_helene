// Load the TIGER dataset for US Counties
var counties = ee.FeatureCollection('TIGER/2018/Counties');

// Filter to get only Avery County in North Carolina
var avery = counties.filter(ee.Filter.and(
  ee.Filter.eq('NAME', 'Avery'),
  ee.Filter.eq('STATEFP', '37') // State FIPS code for North Carolina
));

// Sentinel-2 Before and After Hurricane
var before = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(avery)
              .filterDate('2024-08-01', '2024-09-01') // Before the hurricane
              .median()
              .clip(avery); 

var after = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(avery)
             .filterDate('2024-09-15', '2024-10-15') // After the hurricane
             .median()
             .clip(avery); 

// Define Visualization Parameters
var visParams = {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000};

// Center map on Avery County and add images
Map.centerObject(avery, 9);
Map.addLayer(before, visParams, 'Before Hurricane (True Color)');
Map.addLayer(after, visParams, 'After Hurricane (True Color)');

// Calculate NDVI Before & After Hurricane
var ndviBefore = before.normalizedDifference(['B8', 'B4']).rename('NDVI_Before').clip(avery);
var ndviAfter = after.normalizedDifference(['B8', 'B4']).rename('NDVI_After').clip(avery);

// NDVI Visualization
var ndviVis = {min: -1, max: 1, palette: ['blue', 'white', 'green']};
Map.addLayer(ndviBefore, ndviVis, 'NDVI Before Hurricane');
Map.addLayer(ndviAfter, ndviVis, 'NDVI After Hurricane');

// Calculate NDWI Before & After Hurricane
var ndwiBefore = before.normalizedDifference(['B3', 'B8']).rename('NDWI_Before').clip(avery);
var ndwiAfter = after.normalizedDifference(['B3', 'B8']).rename('NDWI_After').clip(avery);

// NDWI Visualization
var ndwiVis = {min: -1, max: 1, palette: ['brown', 'white', 'blue']};
Map.addLayer(ndwiBefore, ndwiVis, 'NDWI Before Hurricane');
Map.addLayer(ndwiAfter, ndwiVis, 'NDWI After Hurricane');

// Calculate NDVI Change (Vegetation Loss)
var ndviChange = ndviAfter.subtract(ndviBefore).rename('NDVI_Change').clip(avery);
var ndviChangeVis = {min: -0.5, max: 0.5, palette: ['red', 'yellow', 'green']};
Map.addLayer(ndviChange, ndviChangeVis, 'NDVI Change');

// Calculate NDWI Change (Flood Impact)
var ndwiChange = ndwiAfter.subtract(ndwiBefore).rename('NDWI_Change').clip(avery);
var ndwiChangeVis = {min: -0.5, max: 0.5, palette: ['blue', 'white', 'brown']};
Map.addLayer(ndwiChange, ndwiChangeVis, 'NDWI Change');

// Outline Avery County
Map.addLayer(avery.style({color: 'red', width: 2}), {}, 'Avery County Boundary');
