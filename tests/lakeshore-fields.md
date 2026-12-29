# Fields between Walnut Street and Willow Creek

Walk north from Observatory Drive along the path across from the Biotron Laboratory to see the brick gate at Bruce Family Recreation Fields. The Howard Temin Lakeshore Path passes the north retaining wall, the scoreboards and the red conductor's stand at the marching band's practice field. Both areas use the existing campus terrain. The open approach lanes depict one possible day in the game. Check [UW Recreation & Wellbeing](https://recwell.wisc.edu/locations/bruce-fields/) for real access, reservations and turf replacement dates.

## What the model represents

- The areas correspond to [the band field](https://www.openstreetmap.org/way/221651737) and [Bruce Fields](https://www.openstreetmap.org/way/1038072091) in the game's OpenStreetMap survey. The shoulder clearances refer to that survey, including its existing paths. Map data © OpenStreetMap contributors, ODbL.
- Dane County [2024](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer) and [2026](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) orthophotos show the arrangement before turf replacement. [Band field crop](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer/exportImage?bbox=-9954798.7729%2C5323794.0369%2C-9954563.6679%2C5324029.9831&bboxSR=3857&imageSR=3857&size=962%2C962&format=jpg&f=image) and [Bruce crop](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer/exportImage?bbox=-9954741.3635%2C5323570.4422%2C-9954383.2384%2C5323929.8424&bboxSR=3857&imageSR=3857&size=1041%2C1041&format=jpg&f=image).
- The darker band field spans about 91.1 × 48.9 m, with twenty five-yard intervals and two sets of short hash marks. Gravel wraps its north, east and south sides. The brighter Bruce turf has five white flag football grids, a yellow soccer pitch about 68 × 110 m, partial western lines and contrasting baseball and softball corners. UW identifies five permanent flag football fields, one permanent soccer field and some permanent diamond markings. Additional temporary lines vary by season.
- UW's [2019 overhead view](https://recwell.wisc.edu/wp-content/uploads/sites/659/2019/09/near-west-scaled.jpg) and [March 2026 gate photograph](https://recwell.wisc.edu/wp-content/uploads/sites/659/2026/03/2026.03.02_BruceFamilyFields_09-medium.jpg) show the floodlights, banded brick piers, pale caps and arched header. Compare the [conductor's stand](https://panoramax.xyz/#pic=fcdd2247-a47f-473a-8363-9a7b9ea4fadc), [north bank](https://panoramax.xyz/#pic=9c5c6531-1597-457b-a0e4-6118cb1d186f) and [east entrance](https://panoramax.xyz/#pic=080f0416-32c4-4588-a68e-e56beef682ef) from October 2025.
- Fifteen light masts and the conductor's stand correspond to peaks that had been interpreted as trees. A further mast is visible south of the first grid. The model uses the packed peak heights where available and estimates lamp arrangement, board details, goal sizes and storage positions, fence heights and openings, sign proportions, paint width, turf tone, small trees and the short concrete path connections. Poles near the two fields serve both sides. No external imagery is distributed with this change.

## Checks

Run `node tests/lakeshore-fields.mjs` for the six affected terrain tiles, four terrain detail levels, field clearances, lamp locations, street geometry and routes on foot and both cycles. Also check `node tests/roadside.mjs`, `node tests/lawn-ground.mjs` and `node tests/guide.mjs` for interactions with nearby walks. In the game, inspect these positions in campus metres, with x positive east and z positive south.

| View | x | z | Yaw | Expected in view |
|---|---:|---:|---:|---|
| Path from Observatory | −1846.4 | 12.9 | 0° | Open arch and gate leaves |
| Temin path | −1969.5 | −206.8 | 190° | Ladder, tower, gravel and narrow hash rows beyond |
| North bank | −1826 | −114.5 | 191° | Sloped approach, short wall and scoreboard |
| Walnut spur | −2036.3 | −44.25 | 90° | Unobstructed access through fence |
| Drone above Bruce | −1905 | −53 | 0° | Five grids and both darker corners, no seam at the tile boundary |
