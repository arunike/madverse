import {SEASONS} from './seasons.js';
import {TIMES,WEATHERS} from './climate.js';
import {clockText,dateText} from './madison-time.js';

const select=(label,id,options,value)=>`
  <label class="quality">${label}
    <select aria-label="${label}" id="${id}">${Object.entries({auto:{label:'Auto (Madison now)'},...options}).map(([key,o])=>
      `<option value="${key}" ${key===value?'selected':''}>${o.label}</option>`).join('')}</select>
  </label>`;
export function climateOptions({season,weather,time}){
  return `<div class="climate">${select('Season','season',SEASONS,season)}
    ${select('Weather','weather',WEATHERS,weather)}
    ${select('Time of day','sunlight',TIMES,time)}
    <small id="climate-note"></small></div>`
}
const outside=report=>[WEATHERS[report.weather].label.toLowerCase(),
  report.temperature==null?'':Math.round(report.temperature)+'°F'].filter(Boolean).join(', ');
export function climateNote({live,follows},now=new Date()){
  const time=`It’s ${clockText(now)} on ${dateText(now)} in Madison`;
  if(!follows)return time+'.';
  if(live.report)return `${time}: ${outside(live.report)}. Live weather by Open-Meteo.`;
  return time+(live.failed?'. Live weather isn’t available right now.':'. Checking the weather…')
}
export function clockLabel({live,follows},now=new Date()){
  return clockText(now)+' in Madison'+(follows&&live.report?' · '+outside(live.report):'')
}
// What a shared link says about the scene. Without a choice it stays on auto.
export function sceneryLink({season,weather,time}){
  return {light:time,...(season!=='auto'&&{season}),...(weather!=='auto'&&{weather})}
}
