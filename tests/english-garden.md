# English Garden at Allen Centennial Garden

From the [garden entrance](https://odysa.github.io/madverse/?start=garden&mode=walk) follow the upper walk west of the Agricultural Dean’s Residence. Climb the east steps by the sunken bed and turn left. The central bay frames the summerhouse on the far side of the lawn.

## Survey and photos

- UW’s [overhead view](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/04/aerial-shot-e1610142394830-1024x443.png) places the sunken flower bed, pergola and northern summerhouse relative to the [house footprint](https://www.openstreetmap.org/way/37965202). The [lawn](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/04/EnglishGarden_Ben-1024x574.png), [pergola](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/01/Pergola-scaled.jpg), [bench](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/05/bench-scaled.jpg) and [autumn garden](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/01/Allen_Gardens_autumn10_8354-scaled.jpg) inform the rail pattern, trim and planting.
- [Dane County’s 2024 spring orthophoto](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer) shows the slats, north hedge, white crossing rail, paths and east stair. Use the long axis at 0.095 radians towards the south from east. The local origin is at (−1109.21, −0.78) in game coordinates.
- [USGS 3DEP](https://apps.nationalmap.gov/downloader/), project WI_5County_B24, tile 16TCN303772. In game metres the upper returns on the wings are near 10.58 and the centre reaches about 11.60. The brick surface underneath is near 7.43. The north summerhouse is offset about 0.58 east along the pergola and 25.23 north. The lower path by the steps is near 6.57.
- The return clusters and photos constrain the outlines and grades. The five rises, amount of flare at the eaves, post thicknesses, bench slats, plants, wood finish and colors are estimates. The measurements are rounded. No source photos or scan tiles ship with the game.

## Checks

Run `node tests/english-garden.mjs` to compare the main and worker geometry at each level, verify the air gaps, check the surface under the paving, and traverse the paths both ways on foot, by bike and by recumbent. The height checks use a smooth rolling surface over the five individual steps.

| Approach | x | z | Yaw | Look for |
| --- | ---: | ---: | ---: | --- |
| East end | −1095 | 1.14 | 276° | Open entrance and white beams |
| Brick walk | −1103 | 0.53 | 276° | White seat on the right, cross rail on left |
| Lower walk | −1109.9 | 10.05 | 5° | Raised centre, open wings and flower bed |
| East steps | −1102.78 | 13.68 | 5° | Separate treads and upper landing |
| North lawn | −1106.37 | −18.08 | 1° | Opening and lattice at the summerhouse |
