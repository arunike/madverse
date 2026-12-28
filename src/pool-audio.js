// Mechanical impacts. Use the existing context and mute setting and
// limit the number of simultaneous hits during a tight break.
export class PoolAudio{
  constructor(audio){
    this.audio=audio;
    this.buffers=new Map();
    this.last={}
  }
  get enabled(){return this.audio.enabled}
  note(type){
    const a=this.audio.ctx;
    if(this.buffers.has(type))return this.buffers.get(type);
    const [f,decay]=({hit:[725,.025],ball:[2430,.009],rail:[228,.033],pocket:[169,.062]})[type];
    const sound=a.createBuffer(1,Math.ceil(a.sampleRate*(type==='pocket'?.39:.13)),a.sampleRate);
    const data=sound.getChannelData(0);
    let prev=0;
    for(let i=0;i<data.length;i++){
      const t=i/a.sampleRate,phase=2*Math.PI*f*t;
      const noise=Math.random()*2-1;
      const click=(noise-.68*prev)*.34*Math.exp(-t/.0024);
      prev=noise;
      const vibrations=Math.sin(phase)*.3+Math.sin(phase*1.84)*.18+Math.sin(phase*2.42)*.1;
      let y=click+vibrations*Math.exp(-t/decay);
      if(type==='pocket')for(const start of [.061,.116,.18]){
        const d=t-start;
        if(d>=0)y+=(Math.sin((175+590*start)*6.28*d)+.66*noise)*.22*Math.exp(-d/.025)
      }
      data[i]=y*Math.min(1,t*13500)
    }
    this.buffers.set(type,sound);
    return sound
  }
  play({type,speed},x){
    const {enabled,ctx:a}=this.audio;
    if(!enabled||document.hidden||!a||a.state!=='running'||speed<.066)return;
    const t=a.currentTime;
    if(t-this.last[type]<(type==='ball'?.012:.022))return;
    this.last[type]=t;
    const src=a.createBufferSource(),gain=a.createGain();
    src.buffer=this.note(type);
    src.playbackRate.value=.95+Math.random()*.08+Math.min(.12,speed*.028);
    gain.gain.value=type==='pocket'?.34:Math.min(.48,.28*Math.sqrt(speed));
    src.connect(gain);
    if(a.createStereoPanner){
      const pan=a.createStereoPanner();
      pan.pan.value=Math.max(-.72,Math.min(.72,x*.65));
      gain.connect(pan);pan.connect(a.destination)
    }else gain.connect(a.destination);
    src.start()
  }
}
