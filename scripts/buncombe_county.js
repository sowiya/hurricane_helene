// Buncombe County Boundary
var buncombe = ee.FeatureCollection('TIGER/2018/Counties')
                   .filter(ee.Filter.eq('NAME', 'Buncombe'))
                   .filter(ee.Filter.eq('STATEFP', '37'));  // 37 = North Carolina

// Sentinel-2 Before and After Hurricane
var before = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(buncombe)
              .filterDate('2024-08-01', '2024-09-01') // Before hurricane
              .median()
              .clip(buncombe); 

var after = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(buncombe)
             .filterDate('2024-09-15', '2024-10-15') // After Hurricane
             .median()
             .clip(buncombe); 

// Define Visualization Parameters for True Color (RGB)
var visParams = {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000};

// Add Before and After Images to Map
Map.centerObject(buncombe, 9);
Map.addLayer(before, visParams, 'Before Hurricane (True Color)');
Map.addLayer(after, visParams, 'After Hurricane (True Color)');

// NDVI (Vegetation Index)
var ndviBefore = before.normalizedDifference(['B8', 'B4']).rename('NDVI_Before').clip(buncombe);
var ndviAfter = after.normalizedDifference(['B8', 'B4']).rename('NDVI_After').clip(buncombe);
var ndviChange = ndviAfter.subtract(ndviBefore).rename('NDVI_Change').clip(buncombe);

// NDVI Visualization (Vegetation Health)
var ndviVis = {min: -1, max: 1, palette: ['red', 'yellow', 'green']}; 
Map.addLayer(ndviBefore, ndviVis, 'NDVI Before Hurricane');
Map.addLayer(ndviAfter, ndviVis, 'NDVI After Hurricane');
Map.addLayer(ndviChange, ndviVis, 'NDVI Change');

// NDWI (Water/Flooding Index)
var ndwiBefore = before.normalizedDifference(['B3', 'B8']).rename('NDWI_Before').clip(buncombe);
var ndwiAfter = after.normalizedDifference(['B3', 'B8']).rename('NDWI_After').clip(buncombe);
var ndwiChange = ndwiAfter.subtract(ndwiBefore).rename('NDWI_Change').clip(buncombe);

// NDWI Visualization (Water Content)
var ndwiVis = {min: -1, max: 1, palette: ['brown', 'white', 'blue']};
Map.addLayer(ndwiBefore, ndwiVis, 'NDWI Before Hurricane');
Map.addLayer(ndwiAfter, ndwiVis, 'NDWI After Hurricane');
Map.addLayer(ndwiChange, ndwiVis, 'NDWI Change');

// NDBI (Built-Up Index)
var ndbiBefore = before.normalizedDifference(['B11', 'B8']).rename('NDBI_Before').clip(buncombe);
var ndbiAfter = after.normalizedDifference(['B11', 'B8']).rename('NDBI_After').clip(buncombe);
var ndbiChange = ndbiAfter.subtract(ndbiBefore).rename('NDBI_Change').clip(buncombe);

// NDBI Visualization (Urban Expansion)
var ndbiVis = {min: -1, max: 1, palette: ['yellow', 'orange', 'red']}; 
Map.addLayer(ndbiBefore, ndbiVis, 'NDBI Before Hurricane');
Map.addLayer(ndbiAfter, ndbiVis, 'NDBI After Hurricane');
Map.addLayer(ndbiChange, {min: -0.5, max: 0.5, palette: ['purple', 'white', 'yellow']}, 'NDBI Change');

// Outline Buncombe County
Map.addLayer(buncombe.style({color: 'red', width: 2}), {}, 'Buncombe County Boundary');
