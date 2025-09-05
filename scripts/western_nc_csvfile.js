// Import county boundaries dataset
var counties = ee.FeatureCollection('TIGER/2018/Counties');

// List of FIPS codes for selected counties in Western North Carolina
var countyFIPS = [
  "37039", "37075", "37113", "37173", "37099", "37175", "37089", "37087", 
  "37115", "37021", "37149", "37161", "37111", "37199", "37121", "37011", 
  "37023", "37045", "37071", "37109", "37035", "37003", "37193", "37005", 
  "37171", "37197", "37097", "37119", "37179", "37043", "37027", "37189", "37009"
];

// Filter for selected counties
var selectedCounties = counties.filter(ee.Filter.inList('GEOID', countyFIPS));

// Function to get SMAP soil moisture for a given date range
function getSoilMoisture(startDate, endDate) {
  var smapData = ee.ImageCollection('NASA/SMAP/SPL4SMGP/007')
    .filterDate(startDate, endDate)
    .filterBounds(selectedCounties)
    .select('sm_surface')
    .mean()
    .clip(selectedCounties);

  // Compute statistics for the region
  var stats = smapData.reduceRegion({
    reducer: ee.Reducer.mean()
      .combine({reducer2: ee.Reducer.minMax(), sharedInputs: true})
      .combine({reducer2: ee.Reducer.stdDev(), sharedInputs: true}),
    geometry: selectedCounties.geometry(),
    scale: 1000,
    bestEffort: true
  });

  return ee.Feature(null, {
    'Start Date': startDate,
    'End Date': endDate,
    'Mean Soil Moisture': stats.get('sm_surface_mean'),
    'Min Soil Moisture': stats.get('sm_surface_min'),
    'Max Soil Moisture': stats.get('sm_surface_max'),
    'Std Dev Soil Moisture': stats.get('sm_surface_stdDev')
  });
}

// Define date ranges (Before and After Hurricane)
var dateRanges = [
  ['2024-08-01', '2024-08-05'],
  ['2024-08-06', '2024-08-10'],
  ['2024-08-11', '2024-08-15'],
  ['2024-08-16', '2024-08-20'],
  ['2024-08-21', '2024-08-25'],
  ['2024-08-26', '2024-08-30'],
  ['2024-09-28', '2024-10-02'],
  ['2024-10-03', '2024-10-07'],
  ['2024-10-08', '2024-10-12'],
  ['2024-10-13', '2024-10-17'],
  ['2024-10-18', '2024-10-22']
];

// Create a FeatureCollection of soil moisture data
var soilMoistureData = ee.FeatureCollection(dateRanges.map(function(range) {
  return getSoilMoisture(range[0], range[1]);
}));

// Export the FeatureCollection to Google Drive as a CSV file
Export.table.toDrive({
  collection: soilMoistureData,
  description: 'SoilMoisture_WNC_Hurricanehelene',
  fileFormat: 'CSV'
});

// Print data to Console for preview
print(soilMoistureData);

