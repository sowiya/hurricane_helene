// county boundaries dataset
var counties = ee.FeatureCollection('TIGER/2018/Counties');

// List of FIPS codes for all selected counties in Western North Carolina
var countyFIPS = [
  "37039", "37075", "37113", "37173", "37099", "37175", "37089", "37087", 
  "37115", "37021", "37149", "37161", "37111", "37199", "37121", "37011", 
  "37023", "37045", "37071", "37109", "37035", "37003", "37193", "37005", 
  "37171", "37197", "37097", "37119", "37179" , "37043" , "37027" , "37189" ,"37009"
];

// Filter for selected counties
var selectedCounties = counties.filter(ee.Filter.inList('GEOID', countyFIPS));

// Center the map on the affected area
Map.centerObject(selectedCounties, 8);
Map.addLayer(selectedCounties, {color: 'blue'}, 'Selected Counties Boundary');
// Blue  - Low Moisture 
// green  - Moderate Moisture
// Yellow  - High Moisture
// Function to get SMAP soil moisture for a given date range
function getSoilMoisture(startDate, endDate, label) {
  var smapData = ee.ImageCollection('NASA/SMAP/SPL4SMGP/007')
                      .filterDate(startDate, endDate)
                      .filterBounds(selectedCounties)
                      .select('sm_surface')
                      .mean()
                      .clip(selectedCounties);
                  
var stats = ee.ImageCollection('NASA/SMAP/SPL4SMGP/007')
  .filterDate('2024-08-01', '2024-08-30') // Adjust to your desired time period
  .filterBounds(selectedCounties)
  .select('sm_surface')
  .reduce(ee.Reducer.minMax())
  .reduceRegion({
    reducer: ee.Reducer.minMax(),
    geometry: selectedCounties.geometry(),
    scale: 1000,
    bestEffort: true
  });

print('Soil Moisture Min/Max:', stats);

print('Soil Moisture Min/Max:', stats);
var smSurfaceVis = {
  min: 0.06,  // Adjusted to the minimum soil moisture
  max: 0.49,  // Adjusted to the maximum soil moisture
  palette: ['ff0303', 'efff07', '0300ff', '0300ff'] 
  // Red (Dry), Yellow (Low Moisture), Dark Blue (High Moisture)
};

  Map.addLayer(smapData, smSurfaceVis, label);
}

// Generate Before-Hurricane Maps (5-day intervals)
getSoilMoisture('2024-08-01', '2024-08-05', 'Soil Moisture: Aug 1-5');
getSoilMoisture('2024-08-06', '2024-08-10', 'Soil Moisture: Aug 6-10');
getSoilMoisture('2024-08-11', '2024-08-15', 'Soil Moisture: Aug 11-15');
getSoilMoisture('2024-08-16', '2024-08-20', 'Soil Moisture: Aug 16-20');
getSoilMoisture('2024-08-21', '2024-08-25', 'Soil Moisture: Aug 21-25');
getSoilMoisture('2024-08-26', '2024-08-30', 'Soil Moisture: Aug 26-30');

// Generate After-Hurricane Maps (5-day intervals)
getSoilMoisture('2024-09-28', '2024-10-02', 'Soil Moisture: Sep 28 - Oct 2');
getSoilMoisture('2024-10-03', '2024-10-07', 'Soil Moisture: Oct 3-7');
getSoilMoisture('2024-10-08', '2024-10-12', 'Soil Moisture: Oct 8-12');
getSoilMoisture('2024-10-13', '2024-10-17', 'Soil Moisture: Oct 13-17');
getSoilMoisture('2024-10-18', '2024-10-22', 'Soil Moisture: Oct 18-22');
function getSoilMoisture(startDate, endDate, label) {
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

  // Print statistics to the console
  print(label + ' Soil Moisture Stats:', stats);

  // Visualization settings
  var smSurfaceVis = {
    min: 0.06,
    max: 0.49,
    palette: ['red', 'yellow', 'blue'] // Red=Dry, Yellow=Moderate, Blue=High
  };

  // Add the layer to the map
  Map.addLayer(smapData, smSurfaceVis, label);
}