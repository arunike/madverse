# Hamel Music Center, UW 701

Visit `?start=uw-701` or search for Hamel Music Center. Stand on University Avenue facing the four pairs of doors. Walk east to N Lake Street for the clerestory and west to the glass corner of the rehearsal room. The lobby behind the glass is a view from the street. The building has no playable interior.

## Exterior references

* The [UW map](https://map.wisc.edu/api/v1/map_objects/701.geojson) and [Mead Witter School of Music](https://music.wisc.edu/facilities/) identify facility 0585 at 740 University Avenue. [UW's opening photos](https://news.wisc.edu/stay-tuned-hamel-music-center-gets-ready-for-opening/) show why the 2017 campus survey misses the present center.
* [Strang](https://strang-inc.com/projects/hamel-music-center/) and [Steinberg Hart](https://www.steinberghart.com/design/projects/university-of-wisconsin-madison-hamel-music-center/) show the three halls, smooth and ribbed pleats, zigzag coping, overhanging recital roof, glass rehearsal corner and mullions. The [architect’s entrance photo](https://www.steinberghart.com/wp-content/uploads/2021/01/Steinberg-Hart_Univ-of-Wisconsin-Hamel-Music_Kessler-18_website-aspect-ratio-5-3-768x461.jpg) shows the bronze vestibule, channel letters, street number and benches. The lobby ceiling, red columns and curved mezzanine are a simplified perspective effect based on the interior views.
* [OpenStreetMap contributors](https://www.openstreetmap.org/way/484383229) supply the footprint, [south door](https://www.openstreetmap.org/node/13148477597), west vestibule, service openings, four benches and [north](https://www.openstreetmap.org/way/1293112229) and [west](https://www.openstreetmap.org/way/1430415607) exit walks. The western path narrows beside the [mapped planting](https://www.openstreetmap.org/way/1368581576). The teaching stop moves 1.36 m south along the same approach to frame both ends of the sign in landscape. The two eastern seats sit 18 cm out from their map points to clear the rounded footprint.
* Compare the [2026 Dane County orthophoto](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) with Panoramax views by hobbesvsboyle on [University Avenue](https://panoramax.xyz/#pic=64ab5f89-17e1-46ef-a0cc-1c57c079d582) and [from the north](https://panoramax.xyz/#pic=98e0213c-09a7-41b1-aeab-3162edee1892) in April 2026 and by slinky309 [on Lake Street](https://panoramax.xyz/#pic=16e94734-95a7-40d6-8967-560d6ec89537) in November 2025. These views informed the service side, placements and colors. The game ships no photos.

## Elevations and limits

The [USGS 3DEP 2024 tile 16TCN304771](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/metadata/USGS_LPC_WI_5County_B24_16TCN304771.xml) covers the newer building. Transform NAD83(2011) UTM 16N to WGS84, then use the game projection, x = (longitude + 89.4) × 81,440 and z = (43.077 − latitude) × 111,100. Subtract 259.04 m from NAVD88 elevations. The local frame starts at (138.9, 338.9) with x along the north wall and v towards University Avenue. The cloud and footprint differ by roughly 0.57 m along x and 0.83 m along v. The street-level walls follow the map.

| Roof | Approximate height in game metres |
| --- | --- |
| Rear service roof | 14.89, parapet 15.54 |
| Rehearsal room | 15.38 |
| Recital hall | 18.43 |
| Lobby | 14.47 to 14.86 |
| Concert hall | 20.67 + 0.1076 v, side roofs 23.85 + 0.0204 v |
| Two steps above the lobby | 19.8 and 17.4 |

These heights fit representative patches of class 1 returns. The cloud includes walls, equipment and multiple echoes. A fit to the same returns cannot establish independent accuracy. The panel folds, small fittings, service-side window positions, tread counts, curb and rail heights, colors and shallow projections are estimates. Two rear exit walks meet the measured landings at 5.67 m and 4.87 m. Their lower ends transition to the existing game terrain. A separate loading-bay approach to the northwest retains its existing grade where the survey has insufficient returns. The model makes no assertion about public access to service doors.

Run `node tests/hamel.mjs` after regenerating the roof table with `node scripts/drone-roofs.mjs --write`. The test checks multiple views of the roof, exterior detail, arrival block, all eight door approaches in three modes, the shadow proxy, seating and the raised paths in both directions.
