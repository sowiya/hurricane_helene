#  Data Sources for Hurricane Helene Project

This file lists all datasets used in the geospatial analysis of Hurricane Helene’s environmental and socioeconomic impacts in Western North Carolina.

---

##  Sentinel-2 Surface Reflectance

- **Dataset**: COPERNICUS/S2
- **Provider**: European Space Agency (ESA)
- **Use**: NDVI, NDWI, NDBI calculations for vegetation, flooding, and urban damage
- **Link**: [Sentinel-2 on Earth Engine](https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2)

---

##  NASA SMAP Soil Moisture

- **Dataset**: SPL4SMGP/007
- **Provider**: NASA
- **Use**: Pre- and post-hurricane soil moisture analysis
- **Link**: [SMAP on Earth Engine](https://developers.google.com/earth-engine/datasets/catalog/NASA_SPL4SMGP_007)

---

##  U.S. Census TIGER/Line Shapefiles

- **Dataset**: TIGER/2018/Counties
- **Provider**: U.S. Census Bureau
- **Use**: County boundaries for spatial overlays
- **Link**: [TIGER/Line Shapefiles](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html)

---

##  American Community Survey (ACS) 2023

- **Dataset**: ACS 5-Year Estimates
- **Provider**: U.S. Census Bureau
- **Use**: Income, rent, and demographic data for vulnerability analysis
- **Link**: [ACS Data](https://data.census.gov)

---

##  Hurricane Track Data

- **Dataset**: IBTrACS (International Best Track Archive for Climate Stewardship)
- **Provider**: NOAA
- **Use**: Hurricane Helene path and intensity
- **Link**: [IBTrACS](https://www.ncdc.noaa.gov/ibtracs/)

---

##  Notes

- All datasets were accessed and processed using Google Earth Engine.
- Preprocessing steps (e.g., cloud masking, clipping, index calculation) are documented in the `scripts/` folder.
- Socioeconomic data was joined with geospatial layers using QGIS and Python.
