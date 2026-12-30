## Rennebohm Hall · 777 Highland Avenue

[UW campus map 452](https://map.wisc.edu/api/v1/map_objects/452.geojson) identifies building 0034. The [School of Pharmacy](https://pharmacy.wisc.edu/about-us/rennebohm-hall/) and [OSM way 107463313](https://www.openstreetmap.org/way/107463313) place its teaching tower behind the basin. This exterior uses the existing campus coordinates and the mapped approach on the south side. The adjoining Highland connector and the basin are separate sites.

### What the references show

- The [front view](https://pharmacy.wisc.edu/wp-content/uploads/Rennebohm-Hall_019.jpg) shows four rows of 24 square windows and broad uninterrupted bands of light clay masonry. The [gallery close-up](https://pharmacy.wisc.edu/wp-content/uploads/Rennebohm-Hall-horiz-fc.jpg) shows pale mullions, a smaller bottom light, punched windows below, a round support and two lines of metal lettering by the dark lobby. The [view from the southwest](https://pharmacy.wisc.edu/wp-content/uploads/Rennebohm-Hall_007.jpg) shows a small door, paved connection and low planting. The [2025 view from Highland Avenue](https://panoramax.openstreetmap.fr/#focus=pic&pic=afbbd14f-d650-40d2-be0e-f6a53667c17c) confirms the broad proportions.
- The [north-east view](https://pharmacy.wisc.edu/wp-content/uploads/Rennebohm_Hall20_5439_840x475.jpg) shows the glazed stair enclosure, tall expanse of dark glazing behind it, narrow end-wall slot and two ribbons of windows at street level. The [2025 street view](https://panoramax.openstreetmap.fr/#focus=pic&pic=6f519244-d992-4132-91c1-358ccee3ba13) shows the change back to square windows along the low wing. At the [service end](https://panoramax.openstreetmap.fr/#focus=pic&pic=725ca81c-b9dc-4b67-88ec-f42a0eae5f31) a metal stair sits under a projecting white roof.
- The [Dane County 2026 orthophoto](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) shows the roof outlines, mechanical screens, broad south landing and path to the circular [Healing Garden](https://pharmacy.wisc.edu/wp-content/uploads/Rennebohm-Healing-Garden_Donor-Bricks-07.jpg). Its planting and concentric border are simplified. The game includes no donor inscriptions or photographs.

### Survey and estimates

[USGS 3DEP 2024, 16TCN302772](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/LAZ/USGS_LPC_WI_5County_B24_16TCN302772.laz) places the main flat roof near 36.84 m above the game lake datum and the west parapet near 37.2 m. The upper pond-side wall spans about 76.7 m, beginning around 16.2 m over the lake. The lower gallery roof is near 12.12 m, with returns around 7.0, 8.2, 9.4 and 10.6 m along its outer face. The two low east roof planes are about 11.9 and 13.0 m. The vents and ducts on the teaching tower reach about 41.7 m. The tile stops just short of the northernmost roof edge.

Wall setbacks, glass and shade colours, supports, interior stair silhouettes, stairs and handrail dimensions, recessed details, door designs and service-screen layout are estimates from those sources. The existing directory viewpoint and main doorway remain aligned to the south walk. Openings are scenery. The model makes no claim about public access through any entrance.

### Checks

After a geometry change, refresh the flight clearance with `node scripts/drone-roofs.mjs --write`, then run `node tests/district-geometry.mjs`. It checks all three meshes against 72 archived 2017 roof probes, plus the camera envelope, cached exterior shadow, gallery projection, bridge interface, doors, stairs and approaches.

The mean absolute error at those probes fell from 1.60 m to 0.13 m close up and 0.23 m at both lower levels of detail. Those errors describe only the sampled roof heights.
