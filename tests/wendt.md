# Wendt Commons

The [campus map](https://map.wisc.edu/api/v1/map_objects/489.geojson)
identifies 215 N. Randall Ave. as building 0404. The [UW front view](https://mapcdn.wisc.cloud/rails/active_storage/blobs/proxy/eyJfcmFpbHMiOnsiZGF0YSI6MjA3NywicHVyIjoiYmxvYl9pZCJ9fQ==--71cf3049c3cb763c01e2c20233d15c7358a49699/wendt-commons.jpg)
shows the recessed lobby, the sign below the tall glazing, the narrow
return by the west corner and the lower roof of the gallery.
[The north door](https://www.openstreetmap.org/node/3624536531) sits at
roughly (−708.69, 588.39). The directory approach faces the entrance
from the foot of the east stair. A separate flight goes **down** to
a second pair of doors from Randall.

Along Randall, compare the [corner](https://api.panoramax.xyz/#focus=pic&pic=0de67d37-c139-4ebd-ae9a-baf571f30903),
[lower approach](https://api.panoramax.xyz/#focus=pic&pic=854d955d-6c58-4cca-8c5b-d0927c818cd7)
and [four west bays](https://api.panoramax.xyz/#focus=pic&pic=58fd9a04-9ac0-413a-a36f-3db706ec035c).
Those October 27, 2025 Panoramax views are by hobbesvsboyle
([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
The [2019](https://news.wisc.edu/content/uploads/2019/09/02_Band_BadgerBash_JM19_0449.jpg)
and [2025](https://news.wisc.edu/content/uploads/2025/08/Badger-football-vs.-Miami-2025-08-28TW-3246.jpg)
UW photos show the wider brick end wall and deep concrete window
bands facing Union South. Event signs, crowds, temporary fencing and
equipment are excluded.

Use the [2026 county orthophoto](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer)
for the stair runs, planters and roof outlines. Heights below are local
metres, estimated from [2017 USGS 3DEP](https://usgs-lidar-public.s3.amazonaws.com/WI_DaneCo_2017/ept.json)
with 259.04 m subtracted. The lower landing is about 4.04, the upper
landing 7.79, the west gallery roof 16.43 and the main roof 20.21.
The tallest equipment room reaches about 23.92. The 16 roof samples
include an edge at (−702, 603) that falls between two levels. Check it
with the separate tolerance in the test. Door offsets, riser count,
rail profiles and areas hidden by trees are approximations. All
geometry is built locally. No reference photo ships with the scene.

Run `node tests/wendt.mjs` for both stair profiles, the walk from the
directory pin, independent wheel and foot crossings, collision at the
return wall, the window setbacks and drone clearances. Run
`node tests/directory.mjs` to check the rest of the directory. For a
visual pass, approach from Randall at eye height and turn back from
the plaza to see how the gallery and the parapet meet the east face.
