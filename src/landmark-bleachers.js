// U counts seat widths in the bay, V counts courses starting at the
// front rail. Both facade shaders must agree as the viewer approaches.
// Resolve a bright metal nosing, shadow underneath and the space between
// benches. When the full pitch becomes too fine, retain the paired rows
// a little longer. Both waves average to zero at the horizon.
export const BLEACHERS=-55;
export const benchShader=`
float benches(vec2 st){
  vec2 px=fwidth(st);
  float fine=1.-smoothstep(.16,.59,px.y);
  float pair=1.-smoothstep(.37,1.02,px.y);
  float join=1.-smoothstep(.09,.41,px.x);
  float course=.328*cos(st.y*6.2831853)*fine;
  float band=.206*cos(st.y*3.14159265)*pair*(1.-fine);
  float seam=1.-smoothstep(.01,.04+px.x,abs(fract(st.x)-.5));
  return .786+course+band-.135*join*seam;
}`;
