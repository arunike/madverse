# Food carts on Library Mall

Start at [Library Mall](https://odysa.github.io/madverse/?start=library&mode=walk).
Head southeast, then east on State Street toward North Lake Street.
The first red cart faces the open plaza. Pass between the yellow and
orange carts and look left for Memorial Library. Continue east past the
University Book Store or return along either outside walk.

## What the model uses

The [street photograph in #121](https://github.com/odysa/madverse/issues/121)
shows the view east on the 700 block. The red trim, cans, yellow
trailer, rows of service hatches and staggered roofs are visible
against the library. [UW's view west](https://news.wisc.edu/content/uploads/2017/06/Food_Carts_LibMall17_0901.jpg)
and [the City's September 2024 view](https://www.cityofmadison.com/sites/default/files/dpced/economic-development/images/2024-09-06-State-Street-Mall-0183.jpg)
show both flat and peaked roofs, small single-axle trailers, flues,
exposed tongues, tank cradles and folding canopies.

The October 10, 2025 Panoramax survey (CC BY-SA 4.0) helps place the carts
relative to the trees and lamps. See [the plaza](https://panoramax.openstreetmap.fr/#focus=pic&pic=87b07fed-a6c3-40a0-abd2-e76ee7a1e913),
[the yellow short-end hatch](https://panoramax.openstreetmap.fr/#focus=pic&pic=b315dd1b-723e-4f16-a995-622988519112),
[the orange counter over a wheel](https://panoramax.openstreetmap.fr/#focus=pic&pic=831fc868-d814-48d1-8e8d-23625977596b),
[the bookstore side](https://panoramax.openstreetmap.fr/#focus=pic&pic=5421b35d-8fe0-4151-a5e1-140dd900d01d)
and [the east end](https://panoramax.openstreetmap.fr/#focus=pic&pic=668da730-5617-4488-8930-a2ac3e48eb0d).
The nine representative placements, angles, colours, window sizes
and equipment are estimates for a fall lunch scene. The light green
cart uses the next clear bay east of a low tree crown.

[Dane County 2024](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2024Web/ImageServer)
and [2026 orthophotos](https://dcimapapps.danecounty.gov/arcgisimg/rest/services/ColorOrtho3Inch2026Web/ImageServer)
show carts at different angles in the two paved furniture strips,
with a through route down the middle and parallel walks by the
buildings. They also show concrete on the plaza by the west lamp
and along the south strip east of the bookstore alley. The west
patch follows the tree bed (x 94.2–107.6, z 217–227.7 m). The
south patch joins the alley to the North Lake Street footpath
(x 146.5–206, z 230.3–240.6 m), leaving a hole for the 5.94 m²
planted island. Road widths, grades, stairs and crossings are
unchanged.

## Limits and checks

The [City of Madison](https://www.cityofmadison.com/dpced/economic-development/street-vending/vending-areas/mall-concourse)
assigns sites. Occupancy varies. All illustrations are original.
The small printed notices are graphic details. There are no vendor
names, orders, prices or purchases at the carts.

Run `node tests/food-carts.mjs`. It compares the meshes with the
[City's cart size limits](https://www.cityofmadison.com/dpced/economic-development/documents/vending/FoodCartSizeRequirementsMallConcourseandSEC.pdf)
of 56 square feet for the body, 10 feet high including roof equipment
and 10 by 12 feet including the deployed hardware. It checks the
hatches, glass, ground contact, collision and path clearance. It
also drives the player both ways along the walkways, the bike route
and across the block in all three land modes.
