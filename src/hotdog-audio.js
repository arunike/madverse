// Spatial street-vendor music for the hidden Hot Dog Truck.
// Synthesizes a seamless 8-second looping calliope/chime jingle into the
// existing Web Audio Outdoors mixer, audible up to 50 m away.
import {clamp} from './geo.js';

export const HOTDOG_AUDIO_RANGE=50;
// Default spawn behind Fugu Asian Fusion (411 W. Gilman St., rear alley).
export const HOTDOG_SPAWN=Object.freeze({x:526.74,z:301.53,yaw:136});

const {PI,sin,cos,exp,pow,hypot,max,min}=Math;
const RAD=PI/180;

// Pure spatial mix model so distance rolloff, directional panning and indoor
// muffling are deterministic and unit-testable without a browser AudioContext.
export function hotdogMix(px,pz,yawDeg=0,indoor=false,source=HOTDOG_SPAWN,inCab=false){
  if(!source||!Number.isFinite(source.x)||!Number.isFinite(source.z)){
    return {distance:Infinity,gain:0,pan:0,cutoff:1200};
  }
  const d=hypot(px-source.x,pz-source.z);
  if(!Number.isFinite(d)||d>=HOTDOG_AUDIO_RANGE){
    return {distance:d,gain:0,pan:0,cutoff:1200};
  }
  const t=max(0,1-d/HOTDOG_AUDIO_RANGE);
  let gain=.24*(.12*t+.88*pow(t,1.8));
  let cutoff=1300+4900*pow(t,1.1);
  if(indoor){
    gain*=.18;
    cutoff=min(cutoff,680);
  }else if(inCab){
    // Slightly warmer inside the driver cab while keeping the jingle lively.
    gain*=.82;
    cutoff=min(cutoff,3400);
  }
  let pan=0;
  if(d>=1.5){
    const r=yawDeg*RAD;
    const rightX=cos(r),rightZ=sin(r);
    pan=clamp((((source.x-px)*rightX+(source.z-pz)*rightZ)/d)*.75,-.75,.75);
  }
  return {distance:d,gain,pan,cutoff};
}

// MIDI note number to Hz.
const hz=n=>440*pow(2,(n-69)/12);

// Catchy 16-beat (8.0 s at 120 BPM) carnival / hot-dog-truck melody in C major.
const LEAD=[
  [0,.5,72],[.5,.5,76],[1,.5,79],[1.5,.5,84],
  [2,.75,81],[2.75,.25,79],[3,1,76],
  [4,.5,77],[4.5,.5,81],[5,.5,84],[5.5,.5,81],
  [6,.75,79],[6.75,.25,76],[7,1,74],
  [8,.5,72],[8.5,.5,76],[9,.5,79],[9.5,.5,84],
  [10,.5,86],[10.5,.5,84],[11,.5,81],[11.5,.5,79],
  [12,.5,77],[12.5,.5,76],[13,.5,74],[13.5,.5,79],
  [14,.5,81],[14.5,.5,79],[15,1,72],
];

const BASS=[
  [0,.5,48],[1,.5,55],[2,.5,53],[3,.5,48],
  [4,.5,53],[5,.5,60],[6,.5,55],[7,.5,50],
  [8,.5,48],[9,.5,55],[10,.5,53],[11,.5,57],
  [12,.5,53],[13,.5,55],[14,.5,55],[15,.5,48],
];

const CHIMES=[
  [.5,.5,88],[2.5,.5,93],[4.5,.5,89],[6.5,.5,91],
  [8.5,.5,88],[10.5,.5,96],[12.5,.5,89],[14.5,.5,91],
];

export function synthesizeJingle(ctx){
  const rate=24000,bpm=120,beatSec=60/bpm,beats=16;
  const duration=beats*beatSec;
  const total=Math.round(rate*duration);
  const buffer=ctx.createBuffer(1,total,rate);
  const data=buffer.getChannelData(0);

  function addNote(startBeat,durBeats,midi,voice){
    const f=hz(midi);
    const start=Math.floor(startBeat*beatSec*rate);
    const len=Math.floor((durBeats*beatSec+.12)*rate);
    const noteSec=durBeats*beatSec;
    for(let i=0;i<len;i++){
      const idx=(start+i)%total;
      const t=i/rate;
      let sample=0;
      if(voice==='lead'){
        const atk=1-exp(-t*95);
        const rel=t<noteSec?1:exp(-(t-noteSec)*18);
        const env=atk*rel*(.72+.28*exp(-t*3.2));
        const vib=1+.0035*sin(2*PI*5.6*t);
        const w=2*PI*f*vib*t;
        sample=.42*env*(sin(w)+.44*sin(2*w)+.22*sin(3*w)+.09*sin(4*w));
      }else if(voice==='bass'){
        const env=(1-exp(-t*70))*exp(-t*7.5);
        const w=2*PI*f*t;
        sample=.34*env*(sin(w)+.35*sin(2*w)+.1*sin(3*w));
      }else{
        const env=(1-exp(-t*220))*exp(-t*9.5);
        const w=2*PI*f*t;
        sample=.2*env*(sin(w)+.28*sin(2.76*w));
      }
      data[idx]+=sample;
    }
  }

  for(const [b,d,m] of LEAD)addNote(b,d,m,'lead');
  for(const [b,d,m] of BASS)addNote(b,d,m,'bass');
  for(const [b,d,m] of CHIMES)addNote(b,d,m,'chime');

  let peak=1e-6;
  for(let i=0;i<total;i++)peak=max(peak,Math.abs(data[i]));
  const scale=.86/peak;
  for(let i=0;i<total;i++)data[i]*=scale;
  return buffer;
}

// Formant-synthesized novelty horn matching the iconic 5-syllable cadence
// ("ni-gan-ma~ ai-yo~") with zero external copyrighted audio files.
export function synthesizeHorn(ctx){
  const rate=24000,duration=1.34;
  const total=Math.round(rate*duration);
  const buffer=ctx.createBuffer(1,total,rate);
  const data=buffer.getChannelData(0);

  // [startSec, durSec, f0Start, f0Mid, f0End, F1a, F2a, F1b, F2b, F3, vibHz, vibDepth]
  const syllables=[
    [0.00, 0.16, 315, 245, 285,  310, 2250,  310, 2250, 3050, 5.0, 0.008], // ni
    [0.17, 0.16, 390, 330, 280,  760, 1240,  740, 1200, 2600, 5.5, 0.006], // gan
    [0.34, 0.32, 310, 485, 415,  790, 1320,  760, 1280, 2700, 6.8, 0.022], // ma~
    [0.74, 0.22, 465, 535, 435,  740, 1320,  340, 2150, 2850, 6.4, 0.018], // hai~
    [0.97, 0.35, 495, 365, 250,  510,  940,  460,  860, 2500, 6.2, 0.024], // yo~
  ];

  // Two-pole resonant formant filter helper per syllable.
  function renderSyllable([t0,dur,f0a,f0m,f0b,F1a,F2a,F1b,F2b,F3,vibHz,vibDepth]){
    const start=Math.floor(t0*rate);
    const len=Math.min(total-start,Math.floor((dur+.04)*rate));
    let phase=0;
    // Resonator states for 3 formants (y1, y2 each)
    let a1=0,a2=0,b1=0,b2=0,c1=0,c2=0;
    const stepRes=(x,fc,bw,s1,s2)=>{
      const r=exp(-PI*bw/rate);
      const c=-2*r*cos(2*PI*fc/rate);
      const g=(1-r*r)*sin(2*PI*fc/rate);
      const y=g*x-c*s1-(r*r)*s2;
      return [y,s1];
    };
    for(let i=0;i<len;i++){
      const t=i/rate;
      const u=clamp(t/dur);
      // Piecewise quadratic pitch contour for expressive cartoon intonation.
      const baseF0=u<.5
        ? f0a+(f0m-f0a)*(u*2)
        : f0m+(f0b-f0m)*((u-.5)*2);
      const f0=baseF0*(1+vibDepth*sin(2*PI*vibHz*t));
      phase=(phase+f0/rate)%1;
      // Rich glottal saw/pulse wave + subtle nasal horn buzz.
      const glottal=(2*phase-1)+.35*sin(2*PI*phase)+.22*sin(4*PI*phase);
      const env=(1-exp(-t*140))*(t<dur?1:exp(-(t-dur)*45))*(.82+.18*sin(PI*u));
      const F1=F1a+(F1b-F1a)*u;
      const F2=F2a+(F2b-F2a)*u;
      let y1,y2,y3;
      [y1,a2]=stepRes(glottal,F1,95,a1,a2);a1=y1;
      [y2,b2]=stepRes(glottal,F2,135,b1,b2);b1=y2;
      [y3,c2]=stepRes(glottal,F3,200,c1,c2);c1=y3;
      data[start+i]+=env*(.56*y1+.34*y2+.14*y3);
    }
  }

  for(const syl of syllables)renderSyllable(syl);

  let peak=1e-6;
  for(let i=0;i<total;i++)peak=max(peak,Math.abs(data[i]));
  const scale=.92/peak;
  for(let i=0;i<total;i++)data[i]*=scale;
  return buffer;
}

export class HotdogAudio{
  constructor(outdoors){
    this.outdoors=outdoors;
    this.sourcePos=HOTDOG_SPAWN;
    this.inCab=false;
    this.buffer=null;
    this.hornBuffer=null;
    this.lastHonk=0;
    this.source=null;
    this.filter=null;
    this.panner=null;
    this.gain=null;
    this.timer=0;
  }
  setSource(pos,inCab=false){
    if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z))this.sourcePos=pos;
    this.inCab=!!inCab;
  }
  honk(){
    const o=this.outdoors,a=o.ctx;
    if(!a||!o.enabled||o.zone!=='game')return false;
    const now=performance.now();
    if(now-this.lastHonk<900)return false;
    this.lastHonk=now;
    if(!this.hornBuffer)this.hornBuffer=synthesizeHorn(a);
    const src=a.createBufferSource(),amp=a.createGain();
    src.buffer=this.hornBuffer;
    amp.gain.value=.48;
    src.connect(amp);amp.connect(o.mix);
    src.onended=()=>{src.disconnect();amp.disconnect()};
    src.start();
    return true;
  }
  stop(){
    const a=this.outdoors.ctx;
    if(!this.source||!a)return;
    if(this.timer)return;
    this.gain.gain.setTargetAtTime(0,a.currentTime,.09);
    this.timer=setTimeout(()=>{
      this.timer=0;
      if(!this.source)return;
      try{this.source.stop()}catch{}
      this.source.disconnect();
      this.filter.disconnect();
      this.panner?.disconnect();
      this.gain.disconnect();
      this.source=this.filter=this.panner=this.gain=null;
    },600);
  }
  update(s,indoor){
    const o=this.outdoors,a=o.ctx;
    if(!a||!o.enabled||o.zone!=='game'||(typeof document!=='undefined'&&document.hidden)){
      this.stop();
      return;
    }
    const origin=s.mode==='hotdog'?{x:s.x,z:s.z}:this.sourcePos;
    const {gain,pan,cutoff}=hotdogMix(s.x,s.z,s.yaw||0,!!indoor,origin,s.mode==='hotdog'&&this.inCab);
    if(gain<=.0005){
      this.stop();
      return;
    }
    if(this.timer){clearTimeout(this.timer);this.timer=0}
    if(!this.buffer)this.buffer=synthesizeJingle(a);
    const now=a.currentTime;
    if(!this.source){
      const source=this.source=a.createBufferSource();
      const filter=this.filter=a.createBiquadFilter();
      const gainNode=this.gain=a.createGain();
      source.buffer=this.buffer;
      source.loop=true;
      filter.type='lowpass';
      filter.frequency.value=cutoff;
      filter.Q.value=.7;
      gainNode.gain.value=0;
      source.connect(filter);
      if(typeof a.createStereoPanner==='function'){
        const panner=this.panner=a.createStereoPanner();
        panner.pan.value=pan;
        filter.connect(panner);
        panner.connect(gainNode);
      }else{
        filter.connect(gainNode);
      }
      gainNode.connect(o.mix);
      source.start(0,now%this.buffer.duration);
    }
    this.gain.gain.setTargetAtTime(gain,now,.14);
    this.filter.frequency.setTargetAtTime(cutoff,now,.18);
    this.panner?.pan.setTargetAtTime(pan,now,.12);
  }
}
