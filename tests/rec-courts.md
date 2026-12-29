# Cole and Witte courts

Stand on the north walk of Observatory Drive opposite Steenbock. The four sand nets are nearest the road. Follow the concrete walk east of the sand to the three other tennis courts. Their gates are at the ends of the fence along the walk. Beyond the cross fence, the basketball sideline opens onto the walk. Walk around the west end of the ball stop and turn right past the red benches. The concrete spur on the Walnut side enters the tennis courts through a break in the fence. At Witte, enter from the hall side of the lawn.

## Evidence

- [Rec Well locations](https://recwell.wisc.edu/locations/) lists the courts on Observatory Drive. The sand areas sit beside [Cole](https://www.housing.wisc.edu/undergraduate/residence-halls/cole/) and [Witte](https://www.housing.wisc.edu/undergraduate/residence-halls/witte/). See the OpenStreetMap outlines for [Cole](https://www.openstreetmap.org/way/295182958) and [Witte](https://www.openstreetmap.org/way/475163796).
- Dane County’s [2024](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer) and [2026](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) spring orthophotos show the court sizes, gaps, paths, windscreen and lighting. [Observatory Drive in October 2025](https://api.panoramax.xyz/#focus=pic&pic=03d3378e-0bbd-4084-af19-a570bfd9cbf7) shows the nets, white tape and seats. The [Witte view](https://api.panoramax.xyz/#focus=pic&pic=2e5ba983-4541-474b-82c0-83881a163640) confirms the two sand nets and low ironwork.
- [UW’s Cole basketball photo](https://recwell.wisc.edu/wp-content/uploads/sites/659/2019/06/cole_featured_content.jpg) shows two blacktops, painted double arcs, clear boards, pines on the north side and an open sideline. [West corner](https://api.panoramax.xyz/#focus=pic&pic=60bea835-b11c-4f35-8067-4f61a8499379) and [south fence](https://api.panoramax.xyz/#focus=pic&pic=0fab46c3-bd8f-43f7-ab3b-4ab27e0b18a3) in October 2025. The orthophotos show the three blue courts immediately to their south. Court centres, painted offsets, entrances and fence hardware are estimates. The four hoops use the same board and net dimensions as Sellery.
- [USGS 3DEP](https://apps.nationalmap.gov/downloader/) project WI_5County_B24, tiles 16TCN303772 and 16TCN304771. On tile 16TCN303772, ground returns suggest a southward fall of about 0.5% on both eastern pads. The elevated returns include all four boards. The Cole poles reach 14.9–15.4 m above grade. The earlier [2017 survey](https://usgs-lidar-public.s3.amazonaws.com/WI_DaneCo_2017/ept.json) also picked up the lamps as canopy peaks. The game keeps every later tree ID unchanged. Grade under the Witte sand uses the newer ground returns, including the formerly uneven strip along West Johnson Street.
- The model estimates fence heights, pole feet, lamp counts, net tension and mesh sizes, colors, bench slats, tree heights, and the transition back to the sidewalk. Nets and lighting depict the outdoor season. Source photos and point clouds are for comparison only.

## Checks

Run `node tests/rec-courts.mjs`, `node tests/lakeshore-fields.mjs`, `node tests/lawn-ground.mjs`, `node tests/guide.mjs` and `node tests/atlas.mjs` (the last needs Vite). Check the same cameras on Performance and Balanced.

| Approach | x | z | Yaw | Look for |
| --- | ---: | ---: | ---: | --- |
| Observatory | −1259.60 | 52.15 | 50° | View through the ball stop, no trees in the lamps |
| Walnut walk | −1284.98 | 20.11 | 66° | Open gate and concrete threshold |
| Baseline | −1243.36 | 16.23 | 7° | Blue paint and six nets, no cars |
| Basketball | −1177 | −8 | 87° | Open sideline and two continuous dark surfaces |
| Court centre | −1167 | 1 | 355° | Corner arcs, north rim and clear backboard |
| East tennis | −1148 | 32 | 306° | Three nets, no grass between the sidelines |
| Southeast walk | −1157 | 52.9 | 3° | See the linework through the fence |
| Witte walk | 307.66 | 669.31 | 353° | Low continuous fence following grade |
| Sand | 291.02 | 645.75 | 126° | Two rigs, shadows and fine square mesh |
