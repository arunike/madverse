import assert from 'node:assert/strict';
import {personalBest,recordFinish,timeLabel,deltaLabel} from '../src/regatta-log.js';
import {COURSES,Regatta} from '../src/regatta.js';

const data=new Map();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:key=>data.get(key)??null,
  setItem:(key,value)=>data.set(key,String(value))
}});
const run=new Regatta(),long=new Regatta(COURSES[1]);
const finish=(run,t)=>{
  run.splits=run.course.gates.map(g=>g.number*t);
  run.elapsed=run.splits.at(-1);run.finished=true;
  return recordFinish(run)
};
assert.equal(recordFinish(run),undefined);
assert.equal(personalBest(run),null);
assert.deepEqual(finish(run,18),{previous:null,faster:true,saved:true});
const first=[...run.splits];
assert.deepEqual(personalBest(run),first);
assert.equal(personalBest(long),null);
assert.equal(finish(long,26).saved,true);
assert.deepEqual(finish(run,19),{previous:first,faster:false,saved:true});
assert.equal(finish(run,18).faster,false);
assert.deepEqual(personalBest(run),first);
assert.deepEqual(finish(run,17),{previous:first,faster:true,saved:true});
assert.deepEqual(personalBest(run),run.splits);
assert.deepEqual(personalBest(long),long.splits);
run.invalid=true;
assert.equal(finish(run,15),undefined);
assert.equal(personalBest(run).at(-1),85);
run.invalid=false;
for(const invalid of ['[','null','"5"','[1,2]','[1,1,2,3,4]','[1,2,3,4,"5"]','[-1,2,3,4,5]']){
  data.set('madverse.regatta.v1.terrace',invalid);
  assert.equal(personalBest(run),null)
}
localStorage.getItem=localStorage.setItem=()=>{throw Error('blocked')};
assert.equal(personalBest(run),null);
assert.deepEqual(finish(run,16),{previous:null,faster:true,saved:false});
assert.equal(timeLabel(59.998,true),'1:00.00');
assert.equal(timeLabel(59.98),'1:00.0');
assert.equal(timeLabel(600.05,true),'10:00.05');
assert.equal(deltaLabel(-.002),'±0.00 s');
assert.equal(deltaLabel(-.37),'−0.37 s');
assert.equal(deltaLabel(14.012),'+14.01 s');
console.log('Finish records, split comparisons and unavailable storage passed.');
