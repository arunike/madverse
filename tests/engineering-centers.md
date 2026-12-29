# Engineering Centers Building, UW 376

Open `?start=uw-376&mode=walk` for the north entrance. Walk under the projecting canopy to the glass, or turn right to the divided flight up to the west plaza. The second entrance is at the far end of the loading court on Engineering Drive. Both entrances are exterior models. The directory has a single stop for UW 376.

## Evidence and interpretation

- [UW campus map](https://map.wisc.edu/api/v1/map_objects/376.geojson), [campus photograph](https://mapcdn.wisc.cloud/rails/active_storage/blobs/proxy/eyJfcmFpbHMiOnsiZGF0YSI6MjA3MSwicHVyIjoiYmxvYl9pZCJ9fQ==--70f763a807e009e780dee2e90700d6cdf12a9673/engineering-centers-building.jpg) and [UW Facilities](https://accessibility.fpm.wisc.edu/campus-building-locations-entrances/) identify building 0481 at 1550 Engineering Drive and its north and east entrances. The campus photo shows the tall southeast glazing. The in-game directory continues to face the curved University Avenue side.
- Panoramax street photos from [October 2025](https://panoramax.xyz/#pic=fe974b8b-9dd3-4eb3-adf5-95ec0a3098ca) and [April 2026](https://panoramax.xyz/#pic=248cf623-b040-4791-a8ff-29045e5ce2a1) show the north bay rhythm, stair rails, planter, inset entry and canopy. The [service elevation](https://panoramax.xyz/#pic=9ad5cfd2-ede6-46f5-a741-86a4e9ffb6d5), [overhead crossing](https://panoramax.xyz/#pic=9540448b-7ded-48f9-a8c8-633fe9f06043) and [east vestibule](https://panoramax.xyz/#pic=649443f7-b7c1-4801-9b05-1959ed392e91) were checked against October 2025 views. Photographs are references only.
- [2026 Dane County aerials](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) and [2017 USGS Dane County LiDAR](https://usgs-lidar-public.s3.amazonaws.com/WI_DaneCo_2017/ept.json) inform the rounded vaults, diagonal gables, open upper wells, the raised walk and the low court. The mechanical equipment, bays on the rear elevations, mullions, sign placement, colors and precise threshold positions are visual estimates.
- The [mapped footprint](https://www.openstreetmap.org/way/56997836) includes eaves. The door planes are inset beneath them, at roughly (−1073.3, 429.3) and (−1070.5, 514.8) in game metres. The landing falls from about 11.23 to 9.13 m over 5 m. Thirteen model risers fit this drop and the visible stair proportions. The [mapped stair count](https://www.openstreetmap.org/way/1010834109) differs.
- The [mapped skywalk](https://www.openstreetmap.org/way/295278461) begins two floors above grade. The model keeps one enclosed level between 16.4 and 20.68 m, above road grade around 9.05 m. Its underside is estimated from the exposed sides. These figures describe game geometry only and cannot be used for clearance or accessibility guidance. Map geometry © OpenStreetMap contributors, ODbL.

## Verification

After changes to the roof or building registry, regenerate the tables and run the focused checks.

```sh
node scripts/drone-roofs.mjs --write
node scripts/campus-buildings.mjs --write
node tests/engineering-centers.mjs
node tests/district-geometry.mjs
node tests/roof-coverage.mjs --all
```

The test checks both doors against the actual mesh and collision outline, support above the treads, the railings, a jump landing, the guide, the approach in all three travel modes, the shadow proxy and the worker's empty ground ring. To inspect both directions under the link in the game, face south from (−1057, 429.6) and north from (−1057.4, 467.6).
