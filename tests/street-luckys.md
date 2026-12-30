# Lucky’s 1313 and Clover Commons

[Lucky’s](https://luckys1313.com/) identifies 1313 Regent Street as a
former Badger Bus depot and repair garage, with exposed brick and large
overhead doors. The pub lists its attached venue as 13thirteen.
[Clover Commons](https://www.madisonproperty.com/property?propid=2610)
at 1320 Bowen Court is the 2023 apartment building over and behind the
pub. Both fit inside [OSM way 323930568](https://www.openstreetmap.org/way/323930568).
[The pub node](https://www.openstreetmap.org/node/11337209069) is inside
the building. Its door faces the [Regent sidewalk](https://www.openstreetmap.org/way/383964524).

## Reference views

- Panoramax photographs by slinky309, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
  [Regent](https://api.panoramax.xyz/#focus=pic&pic=94c9be5e-8894-4008-8871-2155eeed0142)
  and [the west corner](https://api.panoramax.xyz/#focus=pic&pic=19372e48-5675-43d5-9045-ee2f66dd7e51),
  25 September 2025, show the two recessed entries, overhead door frames,
  raised red lettering and vertical signs. [The reverse view](https://api.panoramax.xyz/#focus=pic&pic=60e6769f-44ec-4ea3-bc70-68eae80ee22a)
  and [the east lot](https://api.panoramax.xyz/#focus=pic&pic=f57fdec9-f618-4af9-9e4b-b04614096b23),
  26 November 2025, show pairs of stacked balconies, pale metal panels
  and inset red siding.
- [S Randall Avenue](https://api.panoramax.xyz/#focus=pic&pic=e629c36c-4d54-4b51-9e91-1d59ca9f79c2),
  10 October 2025, hobbesvsboyle on Panoramax, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
  The open drive under the building connects [Regent](https://www.openstreetmap.org/way/1293500711)
  via [way 1293500710](https://www.openstreetmap.org/way/1293500710)
  to [the surface lot](https://www.openstreetmap.org/way/1293500712).
  The [lower garage](https://www.openstreetmap.org/way/692074819)
  is separate. Its entrance remains closed in the model and the terrain
  retains its existing grade. The survey places its low ramp about 3 m
  below the adjacent drive.
- Madison Property Management’s [rear aerial](https://www.madisonproperty.com/img/properties/p2610/tour_1_CloverCommons.jpg)
  and [roof terrace](https://www.madisonproperty.com/img/properties/p2610/tour_2_CloverCommons.jpg)
  show projecting brick bays, green roofs, a mechanical screen and red terrace
  furniture. The photo also shows tables in a corner of the west court.
  Several hundred low returns near (−673, 1066) agree with this open
  patch of the [surface lot](https://www.openstreetmap.org/way/1293500714),
  within the mapped outline. The model uses three metal patio sets, with
  estimated size, count and spacing. Two stacks of balconies return
  along the wall above the patio. The railings, bay widths and their
  depth behind the cladding are estimates. Compare the Dane County
  three-inch orthophotos for
  [2024](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer/exportImage?bbox=-9952920.6665%2C5322220.7572%2C-9952824.9843%2C5322316.7650&bboxSR=3857&imageSR=3857&size=864%2C864&format=jpg&f=image)
  and [2026](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer/exportImage?bbox=-9952930.2348%2C5322178.2398%2C-9952815.4160%2C5322293.4487&bboxSR=3857&imageSR=3857&size=916%2C916&format=jpg&f=image).
- Bowen Court has [six short approaches](https://www.openstreetmap.org/way/1565624119)
  (ways 1565624119, 1565624120, 1565624121, 1565624128, 1565624131 and
  1565624135) and a [switchback](https://www.openstreetmap.org/way/1565624130).
  The model aligns its stoops with those paths. Riser counts, railings,
  floor levels, glazing, individual door positions and the west vestibule
  arrangement are estimates. Signs use the game’s lettering and a simplified
  badge. These are exterior details. No photographs are used as textures.

## Heights and verification

The packed building height is 10.29 m. The 2024 USGS 3DEP survey
([16TCN303771](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/LAZ/USGS_LPC_WI_5County_B24_16TCN303771.laz)
and [16TCN304771](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/WI_5County_B24/WI_5County_2_B24/LAZ/USGS_LPC_WI_5County_B24_16TCN304771.laz))
resolves the old Regent roof near 6 m, Bowen returns near 9.5 m, two
setbacks near 13 m and main roofs at 16.5–16.8 m, all above the game’s
local building datum. The highest mechanical equipment is around 18 m.
The screen and rooftop equipment are approximations.

Run `node scripts/drone-roofs.mjs --write` when changing the geometry,
then `node tests/street-luckys.mjs`. The test compares vertical rays
at 17 interior roof samples with neighbourhood medians from the survey.
It checks all three detail levels, the distant shadow profile, portals,
roof clearance, the patio, stair and sidewalk continuity, and headroom in
the drive with street objects present.
