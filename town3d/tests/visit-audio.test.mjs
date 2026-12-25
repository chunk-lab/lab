import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudio} from '../src/core/audio.js';

test('Closing the town while a resume is pending never restarts its audio',async t=>{
  let created=0, attempts=0, closed=0;
  class Context {
    constructor(){this.state='running';this.pending=[];created++}
    createGain(){return {connect(){}}}
    async suspend(){this.state='suspended'}
    resume(){
      attempts++;
      return new Promise((resolve,reject)=>this.pending.push(reject));
    }
    async close(){
      closed++;
      this.state='closed';
      for(const reject of this.pending)reject(Error('Cannot resume a context that has been closed'));
    }
  }
  const original=globalThis.window;
  globalThis.window={AudioContext:Context};
  t.after(()=>{if(original===undefined)delete globalThis.window;else globalThis.window=original});
  const sound=createAudio();
  sound.unlock();sound.suspend();sound.resume();
  sound.dispose();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(attempts,1);
  sound.dispose();sound.unlock();
  assert.equal(created,1);assert.equal(closed,1);
});
