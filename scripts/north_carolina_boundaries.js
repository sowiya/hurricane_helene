// North Carolina Boundary
var nc = ee.FeatureCollection('TIGER/2018/States')
           .filter(ee.Filter.eq('NAME', 'North Carolina'));

// Sentinel-2 Before and After Hurricane Helene
var before = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(nc)
              .filterDate('2024-08-01', '2024-09-01')
              .median()
              .clip(nc);

var after = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(nc)
             .filterDate('2024-09-15', '2024-10-15')
             .median()
             .clip(nc);

// Define Visualization Parameters
var visParams = {bands: ['B4', 'B3', 'B2'], min: 0, max: 3000};

// Added Before and After Images of North Carolina
Map.centerObject(nc, 7);
Map.addLayer(before, visParams, 'Before Hurricane (True Color)');
Map.addLayer(after, visParams, 'After Hurricane (True Color)');

// NDVI Calculation (Vegetation Index)
var ndviBefore = before.normalizedDifference(['B8', 'B4']).rename('NDVI_Before').clip(nc);
var ndviAfter = after.normalizedDifference(['B8', 'B4']).rename('NDVI_After').clip(nc);
var ndviChange = ndviAfter.subtract(ndviBefore).rename('NDVI_Change').clip(nc);

var ndviVis = {min: -1, max: 1, palette: ['blue', 'white', 'green']};
Map.addLayer(ndviBefore, ndviVis, 'NDVI Before Hurricane');
Map.addLayer(ndviAfter, ndviVis, 'NDVI After Hurricane');
Map.addLayer(ndviChange, {min: -0.5, max: 0.5, palette: ['red', 'yellow', 'green']}, 'NDVI Change');

// NDWI Calculation (Water Index)
var ndwiBefore = before.normalizedDifference(['B3', 'B8']).rename('NDWI_Before').clip(nc);
var ndwiAfter = after.normalizedDifference(['B3', 'B8']).rename('NDWI_After').clip(nc);
var ndwiChange = ndwiAfter.subtract(ndwiBefore).rename('NDWI_Change').clip(nc);

var ndwiVis = {min: -1, max: 1, palette: ['brown', 'white', 'blue']};
Map.addLayer(ndwiBefore, ndwiVis, 'NDWI Before Hurricane');
Map.addLayer(ndwiAfter, ndwiVis, 'NDWI After Hurricane');
Map.addLayer(ndwiChange, {min: -0.5, max: 0.5, palette: ['blue', 'white', 'brown']}, 'NDWI Change');

// Export Region (North Carolina)
var exportRegion = nc.geometry();

// Function to Export Images
function exportImage(image, description, fileName) {
  Export.image.toDrive({
    image: image,
    description: description,
    folder: 'Hurricane_Exports',
    fileNamePrefix: fileName,
    region: exportRegion,
    scale: 30, // Increased scale to reduce file size
    maxPixels: 1e12, // Reduced to prevent errors
    fileFormat: 'GeoTIFF',
    formatOptions: { cloudOptimized: true } // Enables compression
  });
}

// Export Before & After Images
exportImage(before, 'Before_Hurricane_TrueColor', 'Before_Hurricane_TrueColor');
exportImage(after, 'After_Hurricane_TrueColor', 'After_Hurricane_TrueColor');

// Export NDVI & NDWI Before & After
exportImage(ndviBefore, 'NDVI_Before_Hurricane', 'NDVI_Before_Hurricane');
exportImage(ndviAfter, 'NDVI_After_Hurricane', 'NDVI_After_Hurricane');
exportImage(ndviChange, 'NDVI_Change', 'NDVI_Change');

exportImage(ndwiBefore, 'NDWI_Before_Hurricane', 'NDWI_Before_Hurricane');
exportImage(ndwiAfter, 'NDWI_After_Hurricane', 'NDWI_After_Hurricane');
exportImage(ndwiChange, 'NDWI_Change', 'NDWI_Change');
