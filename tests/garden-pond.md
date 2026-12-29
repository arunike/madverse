# Japanese garden at Allen Centennial Garden

[Start at the garden](https://odysa.github.io/madverse/?start=garden&mode=walk). Take the path just south of the Dean’s Residence. Where it forks near the old hedge, turn south across the red footbridge. Look west from either of the wider bays to see the white pavilion across the pond. The lower loop leads to the old stone wall below it.

## Survey

- UW’s [aerial view](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/04/aerial-shot-e1610142394830-1024x443.png), [people crossing the bridge](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/01/People-on-Bridge-scaled.jpg) and [view across the pond](https://allencentennialgarden.wisc.edu/wp-content/uploads/sites/293/2020/01/Japanese-Garden-Pond-scaled.jpg) show the timber deck, cross-braced red panels, round finials, pavilion, benches, colored maple, reeds and low stone edges.
- [Dane County 2024](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer) and [2026](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer) spring imagery. Compare shorelines at about 43.07675° N, 89.41365° W, especially the north projection, east channel and southwest bend.
- [USGS 3DEP](https://apps.nationalmap.gov/downloader/) WI_5County_B24 tile 16TCN303772. The bridge centre is near (−1100.48, 29.47) in game metres. Across the span, the deck rises from about 6.36 to 6.49 before dropping back to 6.40. Two metre terrain cells previously averaged the arch with the basin. The new surface separates the deck from the bed below it. The pavilion sits near (−1124.39, 29.05), with paving at 7.06 and a roof peak around 11.44. The lower gravel walk is just under 6 m above the game datum.
- The handrail section, board width, individual rocks, plants and furniture are estimates. The shoreline follows the exposed edges in aerial views. Water elevation and colour vary with weather. The game uses one level for this ornamental pond. The reflections reuse the campus glazing pass. No photos or scan tiles are included.

## Reproduce

Run `node tests/garden-pond.mjs` and `node tests/english-garden.mjs`. Check the three mesh levels in both the main world and the district worker, planting clearance, the two bridge bays, the two separate paths beside the west wall, both directions in all three modes and routes through the garden.

| View | x | z | Yaw |
| --- | ---: | ---: | ---: |
| North landing | −1103 | 21.53 | 161° |
| Bridge deck | −1101.54 | 25.79 | 163° |
| West from bridge | −1100.52 | 29.45 | 272° |
| Lower west path | −1122 | 31.2 | 78° |
| Upper path through the pavilion | −1124.1 | 23.07 | 177° |
| Rock garden | −1112 | 37.84 | 346° |
