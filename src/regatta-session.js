import './regatta.css';
import {icon} from './interface.js';
import {bearing,deg} from './sailing-rules.js';
import {COURSES,Regatta} from './regatta.js';
import {RegattaMarks} from './regatta-marks.js';
import {personalBest,recordFinish,timeLabel,deltaLabel} from './regatta-log.js';

const put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const label=(el,value)=>{if(el.title!==value)el.title=value};
const path=course=>course.gates.length+' gates · '+Math.round(course.distance)+' m';
const headingError=(degA,degB)=>(degA-degB+900)%360-180;
const command=(key,verb,symbol,primary=false)=>`<button data-do="${key}" class="${primary?'primary':'pause-item'}">${icon(symbol,18)}${verb}</button>`;

// A paused trial preserves the dinghy's actual momentum and sail setting.
// Never restore held keys or a joystick value after the overlay closes.
const capture=(object,keys)=>Object.fromEntries(keys.map(key=>[key,object[key]]));

export class RegattaSession{
  constructor({game,atlas,hud,toast,isTouch,show}){
    Object.assign(this,{game,atlas,hud,toast,isTouch,show});
    this.nav=hud.querySelector('#nav');
    const b=this.button=document.createElement('button');
    b.id='race-status';b.hidden=true;b.dataset.do='regatta';
    b.setAttribute('aria-haspopup','dialog');
    b.innerHTML=`<i>${icon('ArrowUp',22,2.5)}</i>
       <span class="race-leg"><b></b><small></small></span>
       <span class="race-clock"><small></small><b></b></span>
       ${icon('ChevronRight',16)}`;
    this.arrow=b.querySelector('i svg');
    this.leg=b.querySelector('.race-leg b');this.hint=b.querySelector('.race-leg small');
    this.name=b.querySelector('.race-clock small');this.clock=b.querySelector('.race-clock b');
    this.nav.append(b)
  }
  start(course){
    const {game,atlas}=this,{state,player}=game;
    if(state.mode!=='sail'||Math.hypot(state.x-course.start.x,state.z-course.start.z)>.005){
      this.toast('The start line is unavailable. Try again from Activities.');
      return
    }
    const s=player.sail;
    this.savedView=s.chase;
    s.chase=true;
    s.look=-32*s.chaseSide;
    state.pitch=-14;
    const run=this.run=game.regatta=atlas.regatta=new Regatta(course);
    this.best=personalBest(run);
    this.result=null;
    this.splitUntil=0;
    this.marks=game.regattaMarks=new RegattaMarks(game,run);
    this.nav.classList.add('racing');
    this.button.hidden=this.nav.hidden=false;
    this.update()
  }
  stop(){
    if(!this.run)return;
    const {game,atlas}=this,{sail:s}=game.player;
    this.marks.dispose();
    this.marks=game.regattaMarks=this.run=game.regatta=atlas.regatta=this.paused=null;
    this.button.hidden=this.nav.hidden=true;
    this.nav.classList.remove('racing');
    game.force=true;
    if(s.chase!==this.savedView){
      s.chase=this.savedView;s.look=0;
      if(game.state.mode==='sail')game.state.pitch=s.chase?-8:-9;
      game.optics.temporal.reset();game.optics.rays.reset()
    }
  }
  suspend(){
    if(!this.run||this.run.finished||this.paused)return;
    const p=this.game.player;
    this.paused={
      player:capture(p,['forward','side','speed','turn','tilt','bob','goal']),
      sail:capture(p.sail,['engaged','hold','irons','rudder','shiftRate','halted']),
      speed:p.state.speed
    }
  }
  resume(){
    if(!this.paused)return;
    const p=this.game.player;
    Object.assign(p,this.paused.player);Object.assign(p.sail,this.paused.sail);
    p.state.speed=this.paused.speed;
    this.paused=null
  }
  tick(dt){
    const {run,game}=this;
    if(!run||run.finished||this.paused)return;
    const gate=run.step(game.state,dt);
    if(run.invalid){
      this.stop();this.toast('Course ended · Free sailing',2600,'Sailboat');return
    }
    if(gate){
      this.splitUntil=run.elapsed+3.2;
      if(run.finished){
        this.result=recordFinish(run);
        this.update();
        this.show()
      }
    }
  }
  update(){
    const {run,button}=this;
    if(!run)return;
    const {state,player}=this.game;
    const {course,index,elapsed,next,finished,missed}=run;
    this.nav.hidden=false;
    button.classList.toggle('missed',missed);
    button.classList.toggle('finished',finished);
    put(this.clock,timeLabel(elapsed,finished));
    put(this.name,course.name);
    if(finished){
      put(this.leg,'Finish');put(this.hint,'View splits');
      label(button,'View results');return
    }
    // Looking behind the boat should rotate the indicator around the
    // viewer, but a steering instruction is always relative to the bow.
    const along=(state.x-next.x)*next.u+(state.z-next.z)*next.v;
    const offset=missed?-14:along< -7?0:4;
    const dx=next.x-state.x,dz=next.z-state.z;
    const steer=deg(bearing(dx+next.u*offset,dz+next.v*offset));
    const d=Math.round(Math.hypot(dx,dz));
    const distance=d<1000?d+' m':(d*.001).toFixed(1)+' km';
    const angle=headingError(steer,state.yaw);
    this.arrow.style.transform='rotate('+headingError(steer,player.sail.viewYaw).toFixed(1)+'deg)';
    const progress=next.number+'/'+course.gates.length;
    put(this.leg,(missed?'Missed ':'Gate ')+progress+(missed?'':' · '+distance));
    const delta=this.best&&index?run.splits[index-1]-this.best[index-1]:null;
    const split=elapsed<this.splitUntil&&index;
    let tip='Hold course';
    if(missed)tip='Circle back';
    else if(!player.sail.engaged)tip=this.isTouch?'Tap Set sail':run.started?'Press W to sail':'Press W to start';
    else if(Math.abs(angle)>6)tip=(angle<0?'Left ':'Right ')+Math.round(Math.abs(angle))+'°';
    else if(split)tip=delta==null?'Split '+timeLabel(run.splits[index-1]):deltaLabel(delta);
    else if(index===course.gates.length-1)tip='Finish line';
    put(this.hint,tip);
    button.classList.toggle('split',!!split&&!missed);
    label(button,course.name+' · '+path(course)+' · Course options')
  }
  info(){
    const {run,best,result}=this;
    const {course,elapsed,finished,splits}=run;
    const tally=splits.length;
    const title=finished?'Finish time':run.started?'Elapsed':'Ready to sail';
    const prev=finished?result.previous:best;
    const bestLabel=prev?'Best '+timeLabel(prev.at(-1),true):'';
    const caption=finished?
      !result.saved?'Time could not be saved':!prev?'First finish on this device':result.faster?'New personal best · '+deltaLabel(elapsed-prev.at(-1)):bestLabel:
      bestLabel||'Your best time stays on this device';
    const row=(t,i)=>{
      const d=prev?t-prev[i]:null;
      return `<li><span>${i+1===course.gates.length?'Finish':'Gate '+(i+1)}</span>
        <b>${timeLabel(t,true)}</b><span class="${d<0?'faster':''}">${d==null?'':deltaLabel(d)}</span></li>`
    };
    const other=COURSES.find(c=>c!==course);
    return `<section class="race-sheet">
      <div class="race-score">
        <div>${icon(finished?'Trophy':'Sailboat',23)} ${title}</div>
        <strong>${timeLabel(elapsed,true)}</strong><small>${caption}</small>
      </div>
      <p>${path(course)} · Lake Mendota</p>
      ${finished?'':`<p>${run.missed?
        'Sail back around to the approach side, then turn between the flags.':
        'Tap Set sail or press W. Steer with the stick or A and D. Pass between the numbered flags in order. You can also tap the water between the flags.'}
        The clock pauses in menus, the map and photo mode. Switching travel mode or setting a route ends the trial.</p>`}
      ${tally?`<details ${finished?'open':''}><summary>Splits${prev?' vs. previous best':''}</summary><ol>${splits.map(row).join('')}</ol></details>`:''}
      ${finished?command('race-retry','Race again','RotateCcw',true):
        command('dismiss','Back to the helm','Play',true)+command('race-retry','Restart course','RotateCcw')}
      ${command('race-other','Try '+other.name,'Sailboat')}
      ${command('race-leave','Free sail from here','Waves')}
    </section>`
  }
}
