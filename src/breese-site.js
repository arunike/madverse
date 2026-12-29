// At Breese Terrace the outline of the upper bowl crosses a public
// sidewalk. OSM 1542802021–31 runs at x about -1123.7, layer -1.
// Use the curb-side fences (1393169520, 939109246) at street level.
export const fence=[
  [-1121.79,664.87],[-1122.54,724.78],[-1121.72,854.67],[-1122,897.67]
];
export const northReturn=[
  [-1085.8,666],[-1087.61,661.12],[-1092.61,665.01],[-1095.95,661.01],
  [-1101.26,665.8],[-1105.16,661.58],[-1110.94,667.57],
  [-1118.11,661.62],[-1118.15,664.92],fence[0]
];
export const southReturn=[fence[3],[-1120.35,897.48],[-1116.3,897.48]];

export function breeseWalk(stadium,apron){
  // Join the fenced area to the Operations wall, then the NW fence
  // to the north stand. Keep the field hole, roof and survey intact.
  const [ring,...open]=stadium[6];
  const edge=[...northReturn,...fence.slice(1,3),...southReturn];
  // Skip only the west stretch of way 26745607. Its two neighbours
  // are the shared corners with the Operations and north returns.
  const end=ring.findIndex((x,i)=>i%2===0&&x===-1082.5&&ring[i+1]===891);
  const start=ring.findIndex((x,i)=>i%2===0&&x===-1085.8&&ring[i+1]===666);
  if(end>=0&&start>end)stadium.groundRings=[[
    ...ring.slice(0,end+2),-1087.8,886.7,-1101.7,893.1,-1116.3,893.1,
    ...edge.reverse().flat(),...ring.slice(start+2)
  ],...open];
  apron([-1129.55,656.88,-1121.76,656.88,-1121.02,664.86,
    -1103,664.86,-1095,680,-1095,697,-1102,718,-1108,738,
    -1108,827,-1094,852,-1092,875,-1102,893,
    -1120.35,897.48,-1120.35,919.3,-1130.34,919.3])
}
