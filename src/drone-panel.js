import './drone.css';
import {FEET} from './drone.js';
import {icon} from './interface.js';

const MPH=2.23694;
const liftButton=(code,name,symbol)=>
  `<button class="glass" data-lift="${code}" aria-label="${name}" title="${name}">${icon(symbol,22)}</button>`;

export class DronePanel{
  constructor({hud,player,activity}){
    this.hud=hud;
    this.button=hud.querySelector('#drone-button');
    const readout=this.readout=document.createElement('div');
    readout.id='drone-readout';readout.className='glass';readout.hidden=true;
    readout.innerHTML='<span><b data-value="height">0</b> ft</span><span><b data-value="speed">0</b> <span data-value="unit">mph</span></span>';
    this.height=readout.querySelector('[data-value=height]');
    this.speed=readout.querySelector('[data-value=speed]');
    this.unit=readout.querySelector('[data-value=unit]');
    const lift=document.createElement('div');
    lift.id='drone-lift';
    lift.innerHTML=liftButton('KeyE','Fly higher','ArrowUp')+liftButton('KeyQ','Fly lower','ArrowDown');
    for(const button of lift.children)this.hold(button,player,activity);
    hud.append(readout,lift)
  }
  hold(button,player,activity){
    const code=button.dataset.lift;
    button.addEventListener('pointerdown',e=>{
      e.preventDefault();button.setPointerCapture(e.pointerId);
      player.keys.add(code);activity()
    });
    button.addEventListener('contextmenu',e=>e.preventDefault());
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      button.addEventListener(type,()=>player.keys.delete(code))
  }
  returning(on){
    const label=on?'Finish landing now (U)':'Land the drone (U)';
    this.button.title=label;this.button.setAttribute('aria-label',label);
    this.button.querySelector('span').textContent=on?'Skip':'Land'
  }
  show(flying){
    this.hud.classList.toggle('flying',flying);
    this.readout.hidden=!flying;
    this.button.setAttribute('aria-pressed',String(flying));
    this.button.title=flying?'Land the drone (U)':'Launch a drone (U)';
    this.button.setAttribute('aria-label',this.button.title);
    this.button.querySelector('span').textContent=flying?'Land':'Drone'
  }
  update(drone){
    this.height.textContent=Math.round(drone.height*FEET);
    // The trip home is sped up, so its speed would mean nothing.
    const {homing}=drone;
    this.unit.textContent=homing?'ft to go':'mph';
    this.speed.textContent=Math.round(homing?homing.remaining(drone)*FEET:drone.speed*MPH)
  }
}
