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
              .filterDate('2024-08-01', '2024-09-15') 
              .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10));

var afterCollection = ee.ImageCollection('COPERNICUS/S2')
             .filterBounds(westernNC)
             .filterDate('2024-09-28', '2024-10-20') 
             .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10));

var before = beforeCollection.median().clip(westernNC);
var after = afterCollection.median().clip(westernNC);

// Compute NDBI Before & After
var ndbiBefore = before.normalizedDifference(['B11', 'B8']).rename('NDBI_Before').clip(westernNC);
var ndbiAfter = after.normalizedDifference(['B11', 'B8']).rename('NDBI_After').clip(westernNC);

// Mask non-built-up areas (NDBI < 0)
var builtUpMask = ndbiBefore.gte(0);
ndbiBefore = ndbiBefore.updateMask(builtUpMask);
ndbiAfter = ndbiAfter.updateMask(builtUpMask);

// Calculate ΔNDBI (Change in NDBI)
var ndbiChange = ndbiAfter.subtract(ndbiBefore).rename('Delta_NDBI').clip(westernNC);

// NDBI Visualization
var ndbiVis = {min: -1, max: 1, palette: ['green', 'white', 'red']};
var ndbiChangeVis = {min: -0.5, max: 0.5, palette: ['blue', 'white', 'red']};

Map.addLayer(ndbiBefore, ndbiVis, 'NDBI Before Hurricane');
Map.addLayer(ndbiAfter, ndbiVis, 'NDBI After Hurricane');
Map.addLayer(ndbiChange, ndbiChangeVis, 'NDBI Change (Delta_NDBI)');
Map.centerObject(westernNC, 7);

// Extract Statistics
var statsWesternNC = ndbiChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: westernNC.geometry(),
  scale: 10,
  maxPixels: 1e9
});

var statsMadison = ndbiChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: madison.geometry(),
  scale: 10,
  maxPixels: 1e9
});

var statsHaywood = ndbiChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: haywood.geometry(),
  scale: 10,
  maxPixels: 1e9
});

var statsMcDowell = ndbiChange.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: mcdowell.geometry(),
  scale: 10,
  maxPixels: 1e9
});

// Print Statistics
print('Western NC Delta_NDBI Stats:', statsWesternNC);
print('Madison Delta_NDBI Stats:', statsMadison);
print('Haywood Delta_NDBI Stats:', statsHaywood);
print('McDowell Delta_NDBI Stats:', statsMcDowell);

// Export Statistics
Export.table.toDrive({
  collection: ee.FeatureCollection([
    ee.Feature(null, statsWesternNC),
    ee.Feature(null, statsMadison),
    ee.Feature(null, statsHaywood),
    ee.Feature(null, statsMcDowell)
  ]),
  description: 'Delta_NDBI_Stats_Final',
  fileFormat: 'CSV'
});