# American Family Children’s Hospital and Lot 63

Start at [UW 644](https://odysa.github.io/madverse/?start=uw-644&mode=walk) and turn around under the canopy. The service loop circles a low planter. Follow it west, then north along the upper drive to see the high barrier. For the lower opening, approach on Highland from the north and turn east at the crossing. Both vehicle gates remain closed. The game models public approaches only.

## Reference points

- The [UW campus map photo](https://map.wisc.edu/api/v1/map_objects/644.geojson) shows the brick and stone wings, the continuous glass above the entrance, the raised lettering, the pale radial canopy, its central support and the red guards. The [southwest photo](https://map.wisc.edu/api/v1/map_objects/364.geojson) is a cross-check on the older building next door. [UW Health](https://www.uwhealth.org/locations/american-family-childrens-hospital-169) lists the address at 1675 Highland Avenue.
- [Dane County 2026 aerial imagery](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) establishes the fan plan, island, separate canopy posts, planting strips and relation to the garages. [Loop](https://www.openstreetmap.org/way/666662597), [entrance walk](https://www.openstreetmap.org/way/666664234), [lower opening](https://www.openstreetmap.org/node/2410229793), [upper opening](https://www.openstreetmap.org/node/8109848265) and [retaining wall](https://www.openstreetmap.org/way/1124884205) use OpenStreetMap geometry.
- Compare the 2017 USGS 3DEP samples in `scripts/campus-buildings.json` with each rendered level. The hospital has 46 samples and Lot 63 has 21. The mean absolute differences were 6.69 m and 1.56 m for single-height extrusions. The stepped models measure 0.25 m and 0.07 m. Roof samples do not measure facade accuracy. The largest hospital difference is 2.06 m near the roof plant.
- The survey drops through the upper driveway. The local grade replacement and retaining walls keep that lane distinct from the lower crossing. Wall thicknesses, the extent of the raised drive, hidden sides, rail and sign details, glazing, fixtures and planting are estimates. The small bronze forms are original approximations. No reference photos are shipped.

## Checks

Run `node tests/district-geometry.mjs` to verify roof returns, flight clearance, both edges of the fan, glass sightlines, supports and ten routes on both levels. The test reuses the district world and batches. `node tests/drone.mjs` checks the generated roof inventory. The flyable volume is conservative around canopy edges.
