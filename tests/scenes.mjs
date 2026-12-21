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
const els=new Map(),tools=[1,2,3].map(n=>{const e=new E('tool'+n);e.dataset.tool=n;return e;});
globalThis.document=new E('document');
document.getElementById=id=>{if(!els.has(id))els.set(id,new E(id));return els.get(id)};
document.querySelectorAll=()=>tools;
document.createElement=()=>new E();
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
listeners.get('document:keydown')({key:'2',target:new E()});
steps(sec,d,3);
console.log('PASS game: magnifier, hand-driven flashlight, tracking loss, view reset');
steps(sec,{...d,grip:true},3);
assert.equal(document.getElementById('security-score').textContent,'1 / 1');
assert.equal(document.getElementById('security-result').hidden,false);
assert.ok(Number(document.getElementById('security-points').textContent)>100);
sec.start();listeners.get('document:keydown')({key:'2',target:new E()});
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
timed.start();clock+=60001;steps(timed,{...d,active:false},1);
assert.match(document.getElementById("security-message").textContent,/Süre doldu/);
assert.equal(document.getElementById("security-result").hidden,false);
assert.equal(document.getElementById("timer-progress").style.width,"0%");
timed.dispose();globalThis.performance=realPerformance;
console.log('PASS timer expiry and result overlay');
