// North Carolina Boundary
var nc = ee.FeatureCollection('TIGER/2018/States')
           .filter(ee.Filter.eq('NAME', 'North Carolina'));

// Sentinel-2 Before and After Hurricane Helene 
var before = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(nc)
              .filterDate('2025-01-01', '2025-01-08')
              .median()
              .clip(nc); 

var after = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(nc)
             .filterDate('2025-02-01', '2025-02-08') 
             .median()
             .clip(nc); 

// Define Visualization Parameters
var visParams = {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000};

// Add Before and After Images of North Carolina
Map.centerObject(nc, 7);
Map.addLayer(before, visParams, 'Before Hurricane (True Color)');
Map.addLayer(after, visParams, 'After Hurricane (True Color)');

// Calculating the normalized difference vegetation index NDVI Before & After Hurricane
var ndviBefore = before.normalizedDifference(['B8', 'B4']).rename('NDVI_Before').clip(nc);
var ndviAfter = after.normalizedDifference(['B8', 'B4']).rename('NDVI_After').clip(nc);

// Define Visualization Parameters for NDVI
var ndviVis = {min: -1, max: 1, palette: ['blue', 'white', 'green']};
// Blue = Low vegetation
// White = Moderate vegetation
// Green = High vegetation

// Add NDVI Before and After to Map
Map.addLayer(ndviBefore, ndviVis, 'NDVI Before Hurricane');
Map.addLayer(ndviAfter, ndviVis, 'NDVI After Hurricane');

// Calculate NDWI Before & After Hurricane
var ndwiBefore = before.normalizedDifference(['B3', 'B8']).rename('NDWI_Before').clip(nc);
var ndwiAfter = after.normalizedDifference(['B3', 'B8']).rename('NDWI_After').clip(nc);

// Define Visualization Parameters for NDWI
var ndwiVis = {min: -1, max: 1, palette: ['brown', 'white', 'blue']};
// Brown = Low water content
// White = Moderate water content
// Blue = High water content

// Add NDWI Before and After to Map
Map.addLayer(ndwiBefore, ndwiVis, 'NDWI Before Hurricane');
Map.addLayer(ndwiAfter, ndwiVis, 'NDWI After Hurricane');

// Calculate NDVI Change (vegetation loss)
var ndviChange = ndviAfter.subtract(ndviBefore).rename('NDVI_Change').clip(nc);

// Visualization for NDVI Change
var ndviChangeVis = {min: -0.5, max: 0.5, palette: ['red', 'yellow', 'green']};
// Red = High vegetation loss
// Yellow = Moderate vegetation loss
// Green = No damage or regrowth

// Add NDVI Change to Map
Map.addLayer(ndviChange, ndviChangeVis, 'NDVI Change');

// Calculated NDWI Change (flood water index)
var ndwiChange = ndwiAfter.subtract(ndwiBefore).rename('NDWI_Change').clip(nc);

// Visualization for NDWI Change
var ndwiChangeVis = {min: -0.5, max: 0.5, palette: ['blue', 'white', 'brown']};
// Blue = Areas with significant water increase (flooding)
// White = No significant change
// Brown = Areas with water loss (drying out)

// Add NDWI Change to Map
Map.addLayer(ndwiChange, ndwiChangeVis, 'NDWI Change');
