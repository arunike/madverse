# Medical Sciences Center, 1300 University Ave

The [campus map, UW 429](https://map.wisc.edu/api/v1/map_objects/429.geojson)
and its [street photo](https://mapcdn.wisc.cloud/rails/active_storage/blobs/proxy/eyJfcmFpbHMiOnsiZGF0YSI6MTc5OCwicHVyIjoiYmxvYl9pZCJ9fQ==--8c8a57dd94ca6a04adc5b5e0b66b75d844d69385/medical-sciences-center.jpg)
show the double doors in a low stone wing, a five-bay pavilion behind
it and arched lights in the two south towers. The game keeps the surveyed
roof plates and the [mapped south door](https://www.openstreetmap.org/node/13709049037)
on the [hospital footprint](https://www.openstreetmap.org/relation/19566386).
The existing [Bardeen](https://av.fpm.wisc.edu/bardeen-140/) arrival shares
this door, in line with [UW's entrance directory](https://accessibility.fpm.wisc.edu/campus-building-locations-entrances/).
The Medical Sciences approach at 1215 Linden Drive is separate.

## Shape and grade

- The [street view](https://api.panoramax.xyz/#focus=pic&pic=4eb5de75-47e8-41fb-9bfd-2897bdaebe64)
  and [side view](https://api.panoramax.xyz/#focus=pic&pic=fe2fb243-23e7-4229-b499-fd961b858791)
  by hobbesvsboyle, 28 April 2026, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/),
  show pale risers, dark handrails, a central divider on each flight,
  stone cheeks and a broad upper terrace. The [OSM stair](https://www.openstreetmap.org/way/275761275)
  is marked bicycle=no. The game preserves existing movement modes.
  Follow uses the two divided stair lanes for pedestrians and the
  curving side walks for both kinds of bicycle.
- Dane County [2024](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer)
  and [2026](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer)
  three-inch orthophotos place two bowed flights around a wider landing.
  The model uses about 6 m between the long walls and about 11 m across
  the landing, with a 25 m wide terrace at the balustrade. The beds
  follow the stair walls to keep foliage off the bowed treads.
- USGS 3DEP WI 5County B24 tiles
  [16TCN303771](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/LAZ/USGS_LPC_WI_5County_B24_16TCN303771.laz)
  and [16TCN304771](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/LAZ/USGS_LPC_WI_5County_B24_16TCN304771.laz)
  give approximate levels of 10.15, 9.74, 9.23, 8.73 and 7.93 m in the
  game's local datum. The first nosings sit roughly 11.5, 14.8, 19.1
  and 24.2 m out from the door. The three, three, three and five risers
  are estimates from photographs and changes in grade. The continuous
  play surface follows the midpoint of each riser.
- The relief, inscriptions, sash divisions and rail profiles are simplified.
  The tower and pavilion faces fit the game's existing roof plates.
  The facade uses original procedural details. No source images are bundled.

## Check in game

Open `?start=uw-429&mode=walk`, turn around and walk between the middle
and either side rail to University Avenue. Look back from the sidewalk.
Return by a curving side path. Check `?start=uw-515` and `?start=uw-514`
for the two directory approaches. Run `node tests/district-geometry.mjs`
for both lanes, sill, roof, railing, sightline and geometry checks.
Run `node tests/guide.mjs` to verify Follow in both directions from
the sidewalk and stair foot on foot, bike and recumbent.
