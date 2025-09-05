// McDowell County Boundary
var mcdowell = ee.FeatureCollection('TIGER/2018/Counties')
                 .filter(ee.Filter.eq('NAME', 'McDowell'))
                 .filter(ee.Filter.eq('STATEFP', '37'));  // 37 = North Carolina

// Sentinel-2 Before and After Hurricane
var before = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(mcdowell)
              .filterDate('2024-08-01', '2024-09-01') // Before Hurricane Milton
              .median()
              .clip(mcdowell); 

var after = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(mcdowell)
             .filterDate('2024-09-15', '2024-10-15') // After Hurricane Milton
             .median()
             .clip(mcdowell); 

// Define Visualization Parameters for True Color (RGB)
var visParams = {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000};

// Add Before and After Images to Map
Map.centerObject(mcdowell, 9);
Map.addLayer(before, visParams, 'Before Hurricane (True Color)');
Map.addLayer(after, visParams, 'After Hurricane (True Color)');

// ✅ **NDVI (Vegetation Index)**
var ndviBefore = before.normalizedDifference(['B8', 'B4']).rename('NDVI_Before').clip(mcdowell);
var ndviAfter = after.normalizedDifference(['B8', 'B4']).rename('NDVI_After').clip(mcdowell);
var ndviChange = ndviAfter.subtract(ndviBefore).rename('NDVI_Change').clip(mcdowell);

// NDVI Visualization (Vegetation Health)
var ndviVis = {min: -1, max: 1, palette: ['red', 'yellow', 'green']}; 
// Red = Vegetation Loss, Yellow = Moderate, Green = Healthy Vegetation

// Add NDVI Layers to Map
Map.addLayer(ndviBefore, ndviVis, 'NDVI Before Hurricane');
Map.addLayer(ndviAfter, ndviVis, 'NDVI After Hurricane');
Map.addLayer(ndviChange, ndviVis, 'NDVI Change');

// ✅ **NDWI (Water/Flooding Index)**
var ndwiBefore = before.normalizedDifference(['B3', 'B8']).rename('NDWI_Before').clip(mcdowell);
var ndwiAfter = after.normalizedDifference(['B3', 'B8']).rename('NDWI_After').clip(mcdowell);
var ndwiChange = ndwiAfter.subtract(ndwiBefore).rename('NDWI_Change').clip(mcdowell);

// NDWI Visualization (Water Content)
var ndwiVis = {min: -1, max: 1, palette: ['brown', 'white', 'blue']};
// Brown = Dry Areas, White = No Change, Blue = Increased Water (Flooding)

// Add NDWI Layers to Map
Map.addLayer(ndwiBefore, ndwiVis, 'NDWI Before Hurricane');
Map.addLayer(ndwiAfter, ndwiVis, 'NDWI After Hurricane');
Map.addLayer(ndwiChange, ndwiVis, 'NDWI Change');

// ✅ **NDBI (Built-Up Index)**
var ndbiBefore = before.normalizedDifference(['B11', 'B8']).rename('NDBI_Before').clip(mcdowell);
var ndbiAfter = after.normalizedDifference(['B11', 'B8']).rename('NDBI_After').clip(mcdowell);
var ndbiChange = ndbiAfter.subtract(ndbiBefore).rename('NDBI_Change').clip(mcdowell);

// NDBI Visualization (Urban Expansion)
var ndbiVis = {min: -1, max: 1, palette: ['yellow', 'orange', 'red']}; 
// Yellow = Low Built-Up, Orange = Moderate, Red = High Built-Up Area

// Add NDBI Layers to Map
Map.addLayer(ndbiBefore, ndbiVis, 'NDBI Before Hurricane');
Map.addLayer(ndbiAfter, ndbiVis, 'NDBI After Hurricane');
Map.addLayer(ndbiChange, {min: -0.5, max: 0.5, palette: ['purple', 'white', 'yellow']}, 'NDBI Change');
// Purple = Decreased Urban, White = No Change, Yellow = Increased Built-Up Areas

// ✅ **Function to Export Images with Visualization**
function exportImage(image, visParams, fileName) {
  var rgbImage = image.visualize(visParams); // Apply color visualization
  
  Export.image.toDrive({
    image: rgbImage,
    description: fileName,
    fileNamePrefix: fileName,
    region: mcdowell,
    scale: 10,
    maxPixels: 1e13
  });
}

// ✅ **Exporting TIFFs to Google Drive for QGIS**
// 1️⃣ True Color (RGB)
exportImage(before, visParams, 'McDowell_TrueColor_Before');
exportImage(after, visParams, 'McDowell_TrueColor_After');

// 2️⃣ NDVI (Vegetation Index)
exportImage(ndviBefore, ndviVis, 'McDowell_NDVI_Before');
exportImage(ndviAfter, ndviVis, 'McDowell_NDVI_After');
exportImage(ndviChange, ndviVis, 'McDowell_NDVI_Change');

// 3️⃣ NDWI (Water/Flooding Index)
exportImage(ndwiBefore, ndwiVis, 'McDowell_NDWI_Before');
exportImage(ndwiAfter, ndwiVis, 'McDowell_NDWI_After');
exportImage(ndwiChange, ndwiVis, 'McDowell_NDWI_Change');

// 4️⃣ NDBI (Built-Up Index)
exportImage(ndbiBefore, ndbiVis, 'McDowell_NDBI_Before');
exportImage(ndbiAfter, ndbiVis, 'McDowell_NDBI_After');
exportImage(ndbiChange, {min: -0.5, max: 0.5, palette: ['purple', 'white', 'yellow']}, 'McDowell_NDBI_Change');
