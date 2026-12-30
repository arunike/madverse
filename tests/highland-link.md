# The Highland Avenue skywalk

Walk north along Highland from the east doors of the Health Sciences
Learning Center towards the School of Pharmacy. The old extruded outline
filled the road, the paths on both sides and the walk along the west wall
of Rennebohm. The glass link is overhead. Only two concrete supports
occupy ground between the buildings.

## Evidence

* The packed [OSM outline](https://www.openstreetmap.org/way/391316022)
  is the reference for the bearing. UW Campus Map places
  [HSLC](https://map.wisc.edu/api/v1/map_objects/397.geojson) west of
  the street and [Rennebohm](https://map.wisc.edu/api/v1/map_objects/452.geojson)
  on the other side. The end cuts are skewed to meet those buildings.
* [Dane County's 2026 aerial](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer/exportImage?bbox=-9955291.5366%2C5323782.3769%2C-9955128.8767%2C5323898.9773&bboxSR=3857&imageSR=3857&size=952%2C680&format=jpg&f=image)
  shows the road, pond, walks and the start of the turn above HSLC.
  Compare [November 2025 from the street](https://panoramax.openstreetmap.fr/derivates/d5/2f/b5/96/6731-4715-b3ad-91924d0a14c0/sd.jpg)
  and the [other side](https://panoramax.openstreetmap.fr/derivates/19/27/ba/0e/d6af-411c-aaa6-59c6a36009d3/sd.jpg)
  by hobbesvsboyle on Panoramax, CC BY-SA 4.0. The piers widen towards
  the deck. Two horizontal rails divide the glazing above a deep fascia.
* [USGS 3DEP, 2024, 16TCN302772](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/LAZ/USGS_LPC_WI_5County_B24_16TCN302772.laz)
  supplies the roof stations. In game metres, start at (−2406.85, −80.45)
  and advance along (64.25, −46.65) normalized. The centreline shifts
  from −0.16 to −0.28 m across that line. The roof falls about
  4.9% over the first 32 m and 4.5% thereafter. The median at 3 m is 14.08
  above the game datum and at 73 m is 10.91. In the interior roof strip,
  mean absolute residual on the 1,891 returns used for the fit fell from
  0.87 m with the flat 12.13 m roof to 0.05 m with the sloping roof.
  This is a fit to the sample. It does not measure absolute map accuracy.
  The two supports fall near 42.6 and 71.9 m.

The underside and parapet heights, transitions to the buildings, tinted
glass, panel widths and detailing are estimates. The short roof volumes
approximate the slope for district lighting. The floor under the road is
unchanged. The link is exterior scenery.

Run `node tests/highland-link.mjs` for direct and worker meshes, pier
contacts, the sampled stations and clearance over the game's street.
The player checks run each segment in both directions on foot and on
both cycles. Atlas checks cover each full path between endpoints.
