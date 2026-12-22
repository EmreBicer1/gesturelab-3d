import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const base=new URL('../web/',import.meta.url);
registerHooks({resolve(specifier,ctx,next){
  if(specifier==='three')return {url:new URL('vendor/three/module/three.module.js',base).href,shortCircuit:true};
  if(specifier.startsWith('three/addons/'))return {url:new URL('vendor/three/examples/jsm/'+specifier.slice(13),base).href,shortCircuit:true};
  return next(specifier,ctx);
}});
const listeners=new Map();
class E {
 constructor(id=''){this.id=id;this.style={};this.dataset={};this.textContent='';this.hidden=false;this.classList={toggle(){},remove(){}};this.clientHeight=600;this.clientWidth=1100;this.ownerDocument=globalThis.document;}
 addEventListener(k,v){listeners.set(this.id+':'+k,v)}
 removeEventListener(k,v){if(listeners.get(this.id+':'+k)===v)listeners.delete(this.id+':'+k)}
 getRootNode(){return document} 
 getContext(){return {fillRect(){},fillText(){}}}
}
globalThis.HTMLInputElement=class{};globalThis.HTMLButtonElement=class{};
const els=new Map(),tools=[1,2,3,4].map(n=>{const e=new E('tool'+n);e.dataset.tool=n;return e;});
globalThis.document=new E('document');
document.getElementById=id=>{if(!els.has(id))els.set(id,new E(id));return els.get(id)};
document.querySelectorAll=()=>tools;
document.createElement=()=>new E();
let saved={};
globalThis.localStorage={getItem(k){return saved[k]??null},setItem(k,v){saved[k]=v}};
const {createLab}=await import(new URL('lab.js',base));
const {createSecurity}=await import(new URL('security.js',base));
const renderer={domElement:new E('render'),render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)}};
let lab=createLab(renderer);lab.camera.aspect=1100/600;lab.camera.updateProjectionMatrix();
const data={x:-.56,y:-1,z:0,grip:false,active:true};
function steps(o,data,n=120){for(let i=0;i<n;i++)o.update(1/60,data)}
steps(lab,data);
assert.equal(document.getElementById('task-message').textContent,'KAVRAYABİLİRSİN');
steps(lab,{...data,grip:true},4);
assert.equal(document.getElementById('task-message').textContent,'Yeşil alana taşı');
steps(lab,{...data,y:.6,grip:true});
steps(lab,{...data,x:.56,y:.6,grip:true});
steps(lab,{...data,x:.56,grip:true});
steps(lab,{...data,x:.56,grip:false});
assert.equal(document.getElementById('task-score').textContent,'1 / 1');
lab.reset();assert.equal(document.getElementById('task-score').textContent,'0 / 1');
lab.view('front');lab.view('top');lab.view('side');
steps(lab,{...data,active:false},5);
assert.equal(document.getElementById('task-message').textContent,'El bekleniyor');
lab.setTask(3);
assert.equal(document.getElementById('task-score').textContent,'0 / 3');
for(const z of [1.04,1.45,1.86]){
  const dz=(z-1.45)/.45;
  const start={x:-.56,y:-1,z:dz,active:true,grip:false};
  steps(lab,start);
  assert.equal(document.getElementById('task-message').textContent,'KAVRAYABİLİRSİN');
  steps(lab,{...start,grip:true},4);
  steps(lab,{...start,y:.6,grip:true});
  steps(lab,{...start,x:.56,y:.6,grip:true});
  steps(lab,{...start,x:.56,grip:true});
  steps(lab,{...start,x:.56,grip:false});
}
assert.equal(document.getElementById('task-score').textContent,'3 / 3');
assert.equal(document.getElementById('lab-result').hidden,false);
lab.reset();assert.equal(document.getElementById('task-score').textContent,'0 / 3');
console.log('PASS lab: three independent color-matched objects, score and result');
lab.dispose();console.log('PASS lab: pick, carry, drop, reset, tracking loss, view presets');
let sec=createSecurity(renderer);sec.camera.aspect=1100/600;sec.camera.updateProjectionMatrix();
sec.start();
let d={x:0,y:0,z:0,grip:false,active:true};
steps(sec,d,3);
console.log('hover:',document.getElementById('security-hint').textContent);
assert.match(document.getElementById('security-hint').textContent,/Kırmızı bağlantı/);
assert.equal(sec.scene.getObjectByName('magnifier').visible,false);
assert.equal(sec.scene.getObjectByName('cutter').visible,false);
listeners.get('document:keydown')({key:'2',target:new E()});
steps(sec,d,3);
steps(sec,{...d,grip:true},30);
assert.match(document.getElementById('security-hint').textContent,/Büyüteç · 1.6×|Büyüteç · 1.7×/);
steps(sec,d,5);
listeners.get('document:keydown')({key:'3',target:new E()});
steps(sec,d,3);
const beam=sec.scene.getObjectByName('game-flashlight');
assert.equal(beam.intensity,0);
steps(sec,{...d,grip:true},3);
assert.ok(beam.intensity>0);
assert.equal(document.getElementById('flashlight-status').textContent,'Açık');
const beamBefore=beam.target.position.clone();
steps(sec,{...d,x:.28,grip:true},3);
assert.ok(beam.target.position.distanceTo(beamBefore)>.1);
steps(sec,d,3);
assert.equal(beam.intensity,0);
assert.equal(document.getElementById('flashlight-status').textContent,'Kapalı');
steps(sec,{...d,grip:true},3);
steps(sec,{...d,active:false},3);
assert.equal(beam.intensity,0);
steps(sec,d,3);
sec.camera.rotation.x=.3;sec.resetView();assert.ok(Math.abs(sec.camera.rotation.x+.045)<.001);
listeners.get('document:keydown')({key:'4',target:new E()});
steps(sec,d,3);
console.log('PASS game: magnifier, hand-driven flashlight, tracking loss, view reset');
steps(sec,{...d,grip:true},3);
assert.equal(document.getElementById('security-score').textContent,'1 / 1');
assert.equal(document.getElementById('security-result').hidden,false);
assert.ok(Number(document.getElementById('security-points').textContent)>100);
sec.start();listeners.get('document:keydown')({key:'4',target:new E()});
d={...d,x:-.34,grip:false};
steps(sec,d,3);
console.log('hover:',document.getElementById('security-hint').textContent);
assert.match(document.getElementById('security-hint').textContent,/Mavi bağlantı/);
steps(sec,{...d,grip:true},3);
assert.match(document.getElementById('security-message').textContent,/Yanlış renk/);
sec.reset();assert.equal(document.getElementById('security-score').textContent,'0 / 1');
sec.dispose();assert.equal(listeners.has('document:keydown'),false);
console.log('PASS signal: color targets, successful/wrong selection, reset, listener cleanup');

const {beepInterval}=await import(new URL('sound.js',base));
assert.deepEqual([60,40,25,12,5].map(beepInterval),[2,1.5,1,.5,.3]);
console.log('PASS countdown beep intervals');

// Check render-to-texture magnifier flow without a real GPU.
let activeTarget=null, renderedInLens=0, lensView=null;
const lr={
  domElement:new E('lens-render'),shadowMap:{autoUpdate:true},
  getRenderTarget(){return activeTarget},setRenderTarget(target){activeTarget=target},
  render(scene,camera){
    if(activeTarget){renderedInLens++;lensView={...camera.view};}
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  }
};
const lens=createSecurity(lr);
lens.camera.aspect=1.7;lens.camera.updateProjectionMatrix();
listeners.get("document:keydown")({key:"2",target:new E()});
steps(lens,{x:.15,y:.1,z:0,active:true,grip:false},3);
assert.equal(renderedInLens,0);
steps(lens,{x:.15,y:.1,z:0,active:true,grip:true},20);
assert.ok(renderedInLens>0);assert.equal(lensView.width,lensView.height);
assert.equal(activeTarget,null);assert.equal(lr.shadowMap.autoUpdate,true);
lens.dispose();console.log('PASS local magnifier render target and restoration');

// Deadline uses monotonic time rather than frame count.
const realPerformance=globalThis.performance;
let clock=100;
globalThis.performance={now:()=>clock};
const timed=createSecurity(renderer);
timed.start();clock+=51000;steps(timed,{...d,active:false},1);
assert.equal(document.getElementById("mission-effect").dataset.state,"urgent");
clock+=9001;steps(timed,{...d,active:false},1);
assert.match(document.getElementById("security-message").textContent,/Süre doldu/);
assert.equal(document.getElementById("security-result").hidden,false);
assert.equal(document.getElementById("timer-progress").style.width,"0%");
assert.equal(document.getElementById("mission-effect").dataset.state,"");
timed.dispose();globalThis.performance=realPerformance;
console.log('PASS timer expiry and result overlay');

// v1.0: actual projected target positions, scene changes, gestures and records.
const {createPuzzle,LEVELS}=await import(new URL('puzzles.js',base));
const {saveRecord,readRecords}=await import(new URL('records.js',base));
assert.equal(readRecords()["lab-1"].count,1);
assert.equal(readRecords()["lab-3"].count,1);
assert.equal(readRecords().easy.count,1);
saved={};
saveRecord("lab-1",180,10);saveRecord("lab-1",170,12);
assert.deepEqual(readRecords()["lab-1"],{best:180,fastest:10,count:2});
assert.equal(saveRecord("invalid",100,1),null);
const blocked={getItem(){throw Error("blocked")},setItem(){throw Error("blocked")}};
assert.doesNotThrow(()=>saveRecord("easy",100,5,blocked));
assert.deepEqual(Object.values(LEVELS).map(l=>l.duration),[60,45,30]);
const rule=createPuzzle("hard");
assert.equal(rule.choose("C",1),"tool");
for(const id of ["C","F","B"])assert.equal(rule.choose(id,4),"step");
assert.equal(rule.choose("diamond",4),"tool");
assert.equal(rule.choose("diamond",1),"step");
assert.equal(rule.choose("triangle",1),"won");
assert.equal(rule.choose("triangle",1),"ignored");

const v1=createSecurity(renderer);v1.camera.aspect=1100/600;v1.camera.updateProjectionMatrix();
const key=n=>listeners.get('document:keydown')({key:String(n),target:new E()});
let handData={active:true,x:0,y:0,z:0,grip:false,hand:"Right"};
steps(v1,handData,5);
const glove=v1.scene.getObjectByName("virtual-hand");
assert.equal(glove.scale.x,1);
const snapshot=name=>Array.from(v1.scene.getObjectByName(name).geometry.attributes.position.array);
const openFinger=snapshot("finger-1"),openIndex=snapshot("finger-0");
steps(v1,{...handData,grip:true},20);
assert.notDeepEqual(snapshot("finger-1"),openFinger);
assert.notDeepEqual(snapshot("finger-0"),openIndex);
steps(v1,handData,20);key(2);steps(v1,handData,3);
const lensGrip=snapshot("finger-0"),lensThumb=snapshot("thumb");
steps(v1,{...handData,grip:true},20);
assert.deepEqual(snapshot("finger-0"),lensGrip);assert.deepEqual(snapshot("thumb"),lensThumb);
steps(v1,handData,3);
steps(v1,{...handData,hand:"Left"},5);assert.equal(glove.scale.x,-1);
steps(v1,{...handData,active:false},1);assert.equal(v1.scene.getObjectByName("virtual-tool").visible,false);
key(4);steps(v1,handData,20);
const j=v1.scene.getObjectByName("cutter-arm-0");
const openAngle=j.rotation.z;
steps(v1,{...handData,grip:true},20);
assert.ok(openAngle>.24&&j.rotation.z<.04);
key(3);steps(v1,handData,20);
const button=v1.scene.getObjectByName("flashlight-button"),buttonOpen=button.position.z;
const torchFingers=[0,1,2,3].map(i=>snapshot("finger-"+i)),torchThumb=snapshot("thumb");
steps(v1,{...handData,grip:true},20);
assert.ok(button.position.z<buttonOpen-.007);
for(let i=0;i<4;i++)assert.deepEqual(snapshot("finger-"+i),torchFingers[i]);
assert.notDeepEqual(snapshot("thumb"),torchThumb);
steps(v1,{...handData,hand:"Left",grip:true},3);
assert.equal(glove.scale.x,-1);
console.log("PASS unchanged magnifier grip and fixed flashlight fingers, animated thumb");
console.log("PASS right/left glove, tracking loss, crossed pliers and flashlight button");

function aim(level,id){
    // Ring positions are tied to scene meshes, not hard-coded screen pixels.
    const target=v1.scene.getObjectByName("target-"+level+"-"+id);
    const point=target.position.clone();point.z-=.04;
    point.project(v1.camera);
    const d={...handData,x:point.x/.82,y:point.y/.82};
    steps(v1,d,4);steps(v1,{...d,grip:true},4);steps(v1,d,2);
}
v1.setLevel("medium");
assert.equal(v1.scene.getObjectByName("console-easy").visible,false);
assert.equal(v1.scene.getObjectByName("console-medium").visible,true);
assert.equal(document.getElementById("timer").textContent,"00:45");
assert.equal(v1.scene.getObjectByName("magnifier").visible,false);
v1.start();key(4);for(const id of ["B","D","A"])aim("medium",id);
assert.equal(document.getElementById("security-score").textContent,"3 / 3");
assert.equal(document.getElementById("security-result").hidden,false);
assert.equal(readRecords().medium.count,1);
v1.setLevel("hard");assert.equal(document.getElementById("timer").textContent,"00:30");
assert.equal(v1.scene.getObjectByName("console-hard").visible,true);
v1.start();key(4);for(const id of ["C","F","B"])aim("hard",id);
assert.equal(document.getElementById("security-score").textContent,"3 / 5");
key(1);for(const id of ["diamond","triangle"])aim("hard",id);
assert.equal(document.getElementById("security-score").textContent,"5 / 5");
assert.equal(document.getElementById("mission-effect").dataset.state,"success");
assert.equal(document.getElementById("security-result").dataset.outcome,"success");
assert.equal(readRecords().hard.count,1);
v1.start();key(4);for(const id of ["C","F","B"])aim("hard",id);key(1);aim("hard","circle");
assert.match(document.getElementById("security-message").textContent,/Yanlış sembol/);
assert.equal(readRecords().hard.count,1);
v1.setLevel("easy");assert.equal(document.getElementById("mission-effect").dataset.state,"");assert.equal(v1.scene.getObjectByName("magnifier").visible,false);
assert.equal(v1.scene.getObjectByName("console-easy").visible,true);
v1.dispose();
console.log("PASS medium and hard projected gestures, wrong selection, level reset and local records");

// Local preferences: defaults, roundtrip, validation, and blocked storage.
const {loadSettings,saveSettings,DEFAULT_SETTINGS}=await import(new URL('settings.js',base));
let storageValue=null;
const prefs={getItem(){return storageValue},setItem(k,v){storageValue=v}};
assert.deepEqual(loadSettings(prefs),DEFAULT_SETTINGS);
const custom={sensitivity:1.4,smoothing:.85,sound:false,volume:.75};
saveSettings(custom,prefs);assert.deepEqual(loadSettings(prefs),custom);
storageValue='{bad-json';assert.deepEqual(loadSettings(prefs),DEFAULT_SETTINGS);
storageValue='{"sensitivity":99,"smoothing":-5,"sound":"false","volume":7}';
assert.deepEqual(loadSettings(prefs),{sensitivity:1.4,smoothing:0,sound:true,volume:1});
assert.deepEqual(loadSettings(blocked),DEFAULT_SETTINGS);
assert.doesNotThrow(()=>saveSettings(custom,blocked));
saveSettings(DEFAULT_SETTINGS,prefs);assert.deepEqual(loadSettings(prefs),DEFAULT_SETTINGS);
console.log("PASS settings persistence, validation, defaults, storage failure");
