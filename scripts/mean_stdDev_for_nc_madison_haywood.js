// Load the TIGER dataset for US Counties
var counties = ee.FeatureCollection('TIGER/2018/Counties');

// Define the 29 western NC counties (example FIPS codes; complete the list)
var westernNC = counties.filter(ee.Filter.inList('GEOID', [
  '37115', // Madison
  '37087', // Haywood
  '37111', // McDowell
  // Add remaining 26 FIPS codes (e.g., 37023 for Buncombe, 37149 for Rutherford)
]));

// Filter individual counties
var madison = counties.filter(ee.Filter.eq('GEOID', '37115')); // Madison
var haywood = counties.filter(ee.Filter.eq('GEOID', '37087')); // Haywood
var mcdowell = counties.filter(ee.Filter.eq('GEOID', '37111')); // McDowell

// Sentinel-2 Before and After Hurricane
var beforeCollection = ee.ImageCollection('COPERNICUS/S2')
              .filterBounds(westernNC)
              .filterDate('2024-08-01', '2024-09-15') // Pre-hurricane, before September 26
              .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)); // Stricter cloud filter

var afterCollection = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(westernNC)
             .filterDate('2024-09-28', '2024-10-20') // Post-hurricane, after landfall
             .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10));

var before = beforeCollection.median().clip(westernNC);
var after = afterCollection.median().clip(westernNC);

// Cloud Masking for Sentinel-2 Level-1C using MSK_CLASSI bands
var maskS2Clouds = function(image) {
  // Select cloud and cirrus mask bands
  var opaqueClouds = image.select('MSK_CLASSI_OPAQUE'); // Opaque clouds
  var cirrusClouds = image.select('MSK_CLASSI_CIRRUS');  // Cirrus clouds
  var snowIce = image.select('MSK_CLASSI_SNOW_ICE');     // Snow/ice (optional)

  // Create a mask where pixels are not clouds, cirrus, or snow/ice
  // MSK_CLASSI bands are 0 (no) or 1 (yes) for the respective class
  var cloudMask = opaqueClouds.eq(0).and(cirrusClouds.eq(0)).and(snowIce.eq(0));
  return image.updateMask(cloudMask);
};

before = maskS2Clouds(before);
after = maskS2Clouds(after);

// Calculate NDVI Before & After
var ndviBefore = before.normalizedDifference(['B8', 'B4']).rename('NDVI_Before').clip(westernNC);
var ndviAfter = after.normalizedDifference(['B8', 'B4']).rename('NDVI_After').clip(westernNC);

// Mask non-vegetated areas (NDVI < 0.1)
var vegetationMask = ndviBefore.gte(0.1);
ndviBefore = ndviBefore.updateMask(vegetationMask);
ndviAfter = ndviAfter.updateMask(vegetationMask);

// Calculate rdNDVI with safe division
var ndviChange = ndviAfter.subtract(ndviBefore)
                        .divide(ndviBefore.where(ndviBefore.eq(0), 0.01)) // Avoid division by zero
                        .rename('rdNDVI')
                        .clip(westernNC);

// NDVI Visualization
var ndviVis = {min: -1, max: 1, palette: ['blue', 'white', 'green']};
var ndviChangeVis = {min: -0.5, max: 0.5, palette: ['red', 'yellow', 'green']};

Map.addLayer(ndviBefore, ndviVis, 'NDVI Before Hurricane');
Map.addLayer(ndviAfter, ndviVis, 'NDVI After Hurricane');
Map.addLayer(ndviChange, ndviChangeVis, 'NDVI Change (rdNDVI)');
Map.centerObject(westernNC, 7);

// Extract Statistics
var statsWesternNC = ndviChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: westernNC.geometry(),
  scale: 10,
  maxPixels: 1e9
});

var statsMadison = ndviChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: madison.geometry(),
  scale: 10,
  maxPixels: 1e9
});

var statsHaywood = ndviChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: haywood.geometry(),
  scale: 10,
  maxPixels: 1e9
});

var statsMcDowell = ndviChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: mcdowell.geometry(),
  scale: 10,
  maxPixels: 1e9
});

// Print Statistics
print('Western NC rdNDVI Stats:', statsWesternNC);
print('Madison rdNDVI Stats:', statsMadison);
print('Haywood rdNDVI Stats:', statsHaywood);
print('McDowell rdNDVI Stats:', statsMcDowell);

// Export Statistics
Export.table.toDrive({
  collection: ee.FeatureCollection([
    ee.Feature(null, statsWesternNC),
    ee.Feature(null, statsMadison),
    ee.Feature(null, statsHaywood),
    ee.Feature(null, statsMcDowell)
  ]),
  description: 'rdNDVI_Stats_Corrected',
  fileFormat: 'CSV'
});
