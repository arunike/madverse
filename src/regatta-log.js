// Keep cumulative crossing times. The two courses use separate records.
// Neither pier layout reaches the course, so both use the same marks.
export const timeLabel=(t,precise=false)=>{
  const unit=precise?100:10;
  const ticks=Math.max(0,Math.round(t*unit));
  const seconds=String(Math.floor(ticks/unit)%60).padStart(2,'0');
  return Math.floor(ticks/(60*unit))+':'+seconds+'.'+String(ticks%unit).padStart(precise?2:1,'0')
};
export const deltaLabel=d=>(Math.abs(d)<.005?'±':d<0?'−':'+')+Math.abs(d).toFixed(2)+' s';
const name=run=>'madverse.regatta.v1.'+run.course.id;

export function personalBest(run){
  try{
    const record=JSON.parse(localStorage.getItem(name(run)));
    if(Array.isArray(record)&&record.length===run.course.gates.length&&record.every((t,i)=>
      Number.isFinite(t)&&t>(record[i-1]??0)))return record
  }catch{}
  return null
}

export function recordFinish(run){
  if(run.invalid||!run.finished)return;
  const previous=personalBest(run);
  const faster=!previous||run.elapsed<previous.at(-1);
  if(faster){
    try{localStorage.setItem(name(run),JSON.stringify(run.splits))}
    catch{return {previous,faster,saved:false}}
  }
  return {previous,faster,saved:true}
}
