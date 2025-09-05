# Hurricane Helene: Geospatial Analysis of Environmental and Socioeconomic Impacts

##  Overview
This repository contains the code, data sources, and research outputs from the study titled  
**"Environmental and Socioeconomic Impacts of Hurricane Helene in Western North Carolina: A Geospatial Study of Resilience and Vulnerability"**  
by Sowmya Galanki and Asif Ahmed.

The project investigates how Hurricane Helene (September 2024) disproportionately affected low-income communities in western North Carolina, using geospatial tools to quantify environmental damage and socioeconomic vulnerability.

---

## Repository Structure
hurricane_helene/ ├── scripts/              # GEE scripts for NDVI, NDWI, NDBI, and SMAP analysis ├── paper/                # Research manuscript and supplementary notes ├── data_sources.md       # Description of datasets used ├── README.md             # Project overview and instructions

---

##  Methods & Tools

- **Google Earth Engine (JavaScript API)**: Satellite data processing and index calculations
- **Sentinel-2 imagery**: NDVI, NDWI, NDBI for vegetation, flooding, and urban damage
- **NASA SMAP**: Soil moisture analysis
- **U.S. Census ACS 2023**: Socioeconomic data (income, rent)
- **Python (Colab)**: Data preprocessing and statistical analysis
- **QGIS 3.34.14**: Map visualization and spatial overlays

---

##  Key Findings

- **Vegetation Loss**: Mean ANDVI = -0.1194 ± 0.1297 across 29 counties
- **Flooding**: Mean ANDWI = 0.12 ± 0.07, with peaks in Rutherford and Henderson
- **Soil Moisture**: 27.8% increase post-hurricane (from 0.2170 to 0.2776 m³/m³)
- **Socioeconomic Vulnerability**: Low-income counties showed greater vegetation loss and flooding impacts (t = 1.85, p = 0.08)

---

##  Data Sources

See [`data_sources.md`](./data_sources.md) for full dataset descriptions.

- Sentinel-2 (COPERNICUS/S2)
- SMAP (NASA SPL4SMGP/007)
- TIGER/Line shapefiles (U.S. Census)
- ACS 2023 socioeconomic data

---

##  Citation

If you use this repository or reference the study, please cite:

**Galanki, S., & Ahmed, A. (2025).**  
*Environmental and Socioeconomic Impacts of Hurricane Helene in Western North Carolina: A Geospatial Study of Resilience and Vulnerability.*

---

## Acknowledgements

This research was conducted at SUNY Polytechnic Institute.  
Special thanks to OpenAI's GPT-4 for editorial support in manuscript preparation.

---

## Contact

**Asif Ahmed**
Asif Ahmed, Ph.D., P.E.   
Assistant Professor   
College of Engineering  
State University of New York Polytechnic Institute  
100 Seymour Rd, Utica, NY 13502  
Email: asif.ahmed@sunypoly.edu 

**Sowmya Galanki**  
Graduate Research Assistant  
Department of Computer and Information Science  
SUNY Polytechnic Institute  
galanks@sunypoly.edu