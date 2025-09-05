// North Carolina Boundary
var nc = ee.FeatureCollection('TIGER/2018/States')
           .filter(ee.Filter.eq('NAME', 'North Carolina'));

// Sentinel-2 Before and After Hurricane Helene
var before = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(nc)
              .filterDate('2024-08-01', '2024-09-01') // Before the hurricane
              .median()
              .clip(nc); 

var after = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(nc)
             .filterDate('2024-09-15', '2024-10-15') // After the hurricane
             .median()
             .clip(nc); 

// Calculate NDWI Before & After Hurricane
var ndwiBefore = before.normalizedDifference(['B3', 'B8']).rename('NDWI_Before').clip(nc);
var ndwiAfter = after.normalizedDifference(['B3', 'B8']).rename('NDWI_After').clip(nc);

// Threshold to classify water (NDWI > 0.2 is water, based on literature)
var waterBefore = ndwiBefore.gt(0.2).selfMask(); // Water = 1, Else = 0
var waterAfter = ndwiAfter.gt(0.2).selfMask();

// Calculate total area of North Carolina
var totalArea = nc.geometry().area().divide(1e6); // Convert to km²

// Calculate water area before and after the hurricane
var waterAreaBefore = waterBefore.multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: nc.geometry(),
    scale: 30, 
    maxPixels: 1e13
  }).getNumber('NDWI_Before').divide(1e6); // Convert m² to km²

var waterAreaAfter = waterAfter.multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: nc.geometry(),
    scale: 30,
    maxPixels: 1e13
  }).getNumber('NDWI_After').divide(1e6); // Convert m² to km²

// Calculate percentage of water area before and after
var waterPercentBefore = waterAreaBefore.divide(totalArea).multiply(100);
var waterPercentAfter = waterAreaAfter.divide(totalArea).multiply(100);

// Calculate percentage increase in water area
var waterIncrease = waterPercentAfter.subtract(waterPercentBefore);

// Print results
print('Total Area of North Carolina (km²):', totalArea);
print('Water Area Before (km²):', waterAreaBefore);
print('Water Area After (km²):', waterAreaAfter);
print('Water Percentage Before Hurricane:', waterPercentBefore);
print('Water Percentage After Hurricane:', waterPercentAfter);
print('Water Increase (%):', waterIncrease);

// Visualization for NDWI Change
var ndwiChange = ndwiAfter.subtract(ndwiBefore).rename('NDWI_Change').clip(nc);
var ndwiChangeVis = {min: -0.5, max: 0.5, palette: ['blue', 'white', 'brown']};
// Blue = Areas with significant water increase (flooding)
// White = No significant change
// Brown = Areas with water loss (drying out)

// Add NDWI Change to Map
Map.addLayer(ndwiChange, ndwiChangeVis, 'NDWI Change');
