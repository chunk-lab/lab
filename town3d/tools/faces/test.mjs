import assert from 'node:assert/strict'
import {createReader,questionVoice,createDialogueVoice,timeline,language} from '../../src/game/faceSpeech.js'
const vowels=t=>timeline(t).frames.map(f=>f.vowel)
assert.deepEqual(vowels('あいうえおっん'),[0,1,2,3,4,-1,-1])
assert.deepEqual(vowels('キョウ'),[4,2])
assert.deepEqual(vowels('Hello! How are you today?'),[3,4,-1,0,2,0,2,2,3,1,-1])
assert.equal(language('こんにちは！'),'ja-JP')
assert.equal(language('What time is it?'),'en-US')
let time=0,cancelled=0,utterances=[],msg
const env={SpeechSynthesisUtterance:class {constructor(text){this.text=text}},
 speechSynthesis:{getVoices:()=>[{localService:true,lang:'ja-JP'}],speak:u=>utterances.push(u),cancel:()=>cancelled++}}
const reader=createReader(env,s=>msg=s,()=>time)
reader.play('あいうえお。元気ですか？','',1)
let u=utterances.at(-1)
assert.equal(u.text,'あいうえお。')
assert.equal(u.voice.lang,'ja-JP')
assert.equal(reader.sample().vowel,-1)
time=781;u.onstart()
time+=65*.75;assert.equal(reader.sample().vowel,0);assert.equal(reader.sample().opening,1)
u.onboundary({name:'word',charIndex:4});assert.equal(reader.sample().vowel,4)
u.onboundary({name:'word',charIndex:1});assert.equal(reader.sample().vowel,4)
u.onend()
assert.equal(utterances.at(-1).text,'元気ですか？')
assert.equal(reader.playing,false)
assert.equal(reader.active,true)
u.onerror({error:'interrupted'});assert.equal(reader.active,true)
utterances.at(-1).onstart();reader.stop()
assert.equal(reader.active,false);assert.equal(cancelled,1)
const late=utterances.at(-1)
reader.play('Hello! How are you today?','',.8)
u=utterances.at(-1)
assert.equal(u.lang,'en-US');assert.equal(u.rate,.8)
late.onstart();late.onend();assert.equal(reader.playing,false)
u.onstart();time+=250;assert.equal(reader.sample().vowel,4)
u.onend();assert.equal(utterances.at(-1).text,'How are you today?')
utterances.at(-1).onboundary({charIndex:8,name:'word'});assert.equal(reader.sample().vowel,2)
utterances.at(-1).onend();assert.equal(reader.active,false);assert.equal(reader.sample().opening,0)
reader.play('test','ja-JP',1)
assert.equal(utterances.at(-1).lang,'ja-JP')
utterances.at(-1).onerror({error:'not-allowed'});assert.match(msg,/許可/);assert.equal(reader.active,false)
reader.play(' ','',1);assert.match(msg,/入力/)
createReader({},s=>msg=s).play('Hi','',1);assert.match(msg,/利用できません/)
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as THREE from 'three'
import {bindFace} from '../../src/world/face.js'
let callback, sample
const actor={faceVoice:fn=>sample=fn}
const q=questionVoice({speak:(t,h)=>callback=h},actor)
q.read('hello');assert(!sample);callback.onstart();assert.equal(sample(performance.now()).vowel,3)
const stale=callback
q.read('you');callback.onstart();stale.onend();assert.equal(sample(performance.now()).vowel,2)
q.release();callback.onstart();assert(!sample)
const host={appendChild(b){this.button=b}}
const dom={...env,addEventListener(){},removeEventListener(){}}
dom.document={...dom,createElement(){return {setAttribute(){},remove(){}}}}
const talk=createDialogueVoice({list:[{def:{name:'そら',id:'sora'},ch:actor}]},{},assert.fail,dom)
assert.equal(talk.button(host,'narr','narration'),undefined)
const close=talk.button(host,'そら','あいう')
host.button.onclick({stopPropagation(){}})
assert.equal(sample().opening,0)
const voice=utterances.at(-1);voice.onstart();assert.equal(sample().vowel,0)
close();voice.onstart();assert(!sample);talk.dispose()
const dir=new URL('../../assets/faces/',import.meta.url)
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.bin'))
assert.equal(files.length,15)
let loads=0
globalThis.fetch=async url=>{loads++;return new Response(fs.readFileSync(url))}
globalThis.createImageBitmap=async img=>{assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');return {}}
for(const f of files){
 const b=fs.readFileSync(new URL(f,dir)),start=b.indexOf(10)+1,h=JSON.parse(b.subarray(0,start))
 const mask=f==='luna.bin'
 assert.equal(gunzipSync(b.subarray(start,start+h.length)).length,h.n*(mask?28:12))
 const mesh=new THREE.SkinnedMesh(new THREE.BufferGeometry(),new THREE.MeshToonMaterial({map:new THREE.Texture()}))
 mesh.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(h.n*3),3))
 const ch={root:mesh},mat=mesh.material,cam=new THREE.PerspectiveCamera()
 const n=loads, render=()=>mesh.onBeforeRender(null,null,cam)
 bindFace(ch,mesh,f.slice(0,-4),url=>new URL('../'+url,dir))
 cam.position.z=80;render();assert.equal(loads,n)
 cam.position.z=2;render()
 for(let i=0;mesh.material===mat&&i<100;i++)await new Promise(r=>setTimeout(r,5))
 assert.notEqual(mesh.material,mat,f)
 const shader={...THREE.ShaderLib.toon,uniforms:{}}
 mesh.material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('transformed += faceRest'))
 assert(shader.fragmentShader.includes('diffuseColor.rgb=drawFace'))
 const frame=shader.uniforms.faceFrame.value
 ch.faceVoice(()=>({vowel:4,opening:1}));render();assert.equal(frame.y,4)
 ch.faceVoice(null);render();assert.equal(frame.y,-1)
 assert.equal(loads,n+1)
 ch.releaseFace();assert.equal(mesh.material,mat)
}
console.log('PASS 15 face assets, Three.js, lazy loading, dialogue, boundary, cancel, repeat, quiz and cleanup')
