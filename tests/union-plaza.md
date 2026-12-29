# Union South west gallery

[Wendt Commons](https://odysa.github.io/madverse/?start=uw-489&mode=walk)
faces the raised west gallery across a planted bed. Go down the short
stair in front of Wendt. Turn right and follow the lower walk along the
curving glass wall toward Dayton. Or turn left, take the long flight up
by Randall and come back down on the other side of the bicycle parking.

## Evidence and limits

* [Dane County imagery](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer)
  for spring 2026 and the corresponding 2024 flight show the two flights,
  the edge over the cycle stands, the bend and the planted strip. Compare
  [the west stair](https://www.openstreetmap.org/way/432707862),
  [gallery](https://www.openstreetmap.org/way/432707873),
  [east stair](https://www.openstreetmap.org/way/432707856) and
  [covered parking](https://www.openstreetmap.org/node/4044884388).
* [2017 Dane County 3DEP](https://usgs-lidar-public.s3.amazonaws.com/WI_DaneCo_2017/ept.json)
  returns at the west landing cluster about 9.49 m above the game's lake
  datum. The public path below and to its south is around 6.7–7.1 m.
  Interpolating those two levels as one hill buried the first storey.
  Sample along and across the curve to recover the lower walk. Use
  separate geometry for the deck, its underside and two flights.
* [Randall approach](https://api.panoramax.xyz/#focus=pic&pic=0de67d37-c139-4ebd-ae9a-baf571f30903)
  by hobbesvsboyle on 2025-10-27 ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
  The [UW gallery detail](https://news.wisc.edu/content/uploads/2014/04/Union_South_extr11_7619.jpg)
  shows slender silver cable rails and square paving. The
  [2025 UW photo](https://news.wisc.edu/content/uploads/2025/08/Badger-football-vs.-Miami-2025-08-28TW-3246.jpg)
  shows the relative height facing Wendt. No photography is included.
* The two flight lengths are about 4.9 m and 5.3 m. The 17 and 15 rises,
  exact rail and post positions, slab thickness, facade details,
  rack spacing and parked bicycles are estimates. Recessed upper trim
  leaves clearance for the jumping camera. The game supports one walk
  surface at a given horizontal position. Players can use the deck or
  the through path beside it. The covered parking is scenery.

## Regression checks

Run `node tests/union-plaza.mjs` with `tests/porter-union-south.mjs` and
`tests/wendt.mjs`. The first test samples the middle and both sides of
[the through path](https://www.openstreetmap.org/way/295320003), checks
both edges of each stair, traces rays to the actual rendered treads,
checks headroom and verifies that the parked bicycles cast ground
contact shadows at the lower level. It drives all three land modes on
27 segments in both directions. The continuous movement surface stays
within half a rise of the visible treads. Cycling here tests geometry
in the game. The mapped path calls for dismounting in real life.
