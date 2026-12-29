# North Allen and West Dayton stop signs

Use `node tests/stops.mjs` to check the curb positions, then check the STOP lettering at eye heights of 1.12 m and 1.71 m. Each of the five approaches is sampled at the centre and edges of the word against both near and middle tree meshes. Triangles with alpha-cut leaves are treated as fully opaque. An open sightline in this test is conservative.

| Street | Camera x, z | Facing |
| --- | --- | --- |
| North Allen at Van Hise | −1933.79, 851.08 | 355° |
| North Allen, farther south | −1933.00, 861.98 | 357° |
| West Dayton at Bassett | 614.00, 580.00 | 225° |
| West Dayton, farther east | 619.00, 575.35 | 225° |

The 2024 USGS 3DEP WI 5County survey, tiles 16TCN302771 and 16TCN305771, places a second crown about 10 m south of the young tree on Allen. The high, narrow return by Dayton lines up with a wooden utility pole. Compare the [October 2025 Allen view](https://api.panoramax.xyz/#focus=pic&pic=c03a2620-ebf9-41fb-9f3d-a74157cf5c1d) and two [April 2026](https://api.panoramax.xyz/#focus=pic&pic=eb7dd9f9-6f0f-4015-a901-682ddacce388) [Dayton views](https://api.panoramax.xyz/#focus=pic&pic=c1919b32-3b35-4f48-a11a-419ade387536). The fall tree heights and crown spreads, insulators and fittings are estimates. No wires or imagery are included.

The two false conifers previously hid all 180 views through the sign faces. Keep the signs at the measured curbs. Changing their heading or moving them into the road can make them pass a distant screenshot while creating a problem on a bicycle.

## Face geometry

The curb sign uses the 30-inch single-lane size from [FHWA MUTCD Table 2B-1 and Section 2B.05](https://mutcd.fhwa.dot.gov/htm/2009/part2/part2b.htm#section2B05). The octagonal face, red field, white edging and STOP legend use a common filtered 256 × 256 image generated once in the browser. The pole and back are metal. The silhouette stays octagonal even when the letters are smaller than a pixel.

The same size and drawing apply to the street batch at all three distances. Individual signs around the city may use other widths, heights, supplemental plaques and typefaces. The sign size, ink and spacing are estimates. The separate Park and Langdon wayfinding boards retain their own artwork.

Also check from (−1932.7, 841.5) at 357° for white strokes and (−1932.2, 832.2) at 182° for the back. No mirrored red printing should appear on the back, including with the sun behind the sign.
