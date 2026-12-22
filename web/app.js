import * as THREE from "three";
import { createLab } from "./lab.js";
import { createSecurity } from "./security.js";
import { renderRecords } from "./records.js";
import { loadSettings,saveSettings,DEFAULT_SETTINGS } from "./settings.js";
import { setupLecture, updateLectureLive } from "./lecture.js";
const $=id=>document.getElementById(id);
const inactive={x:0,y:0,z:0,active:false,grip:false,camera_state:"off",hands:0};
let data={...inactive}, mode="", current=null, socket, lastMessage=0,connected=false;
let settings=loadSettings(),filtered=null;
let previewBuilt=false,lastControlHand=null;
function controlData(dt){
    if(!data.active){filtered=null;lastControlHand=null;return data;}
    if(data.hand!==lastControlHand){filtered=null;lastControlHand=data.hand;}
    const next={...data};
    const a=1-Math.pow(settings.smoothing,Math.max(.001,dt)*60);
    if(!filtered)filtered={x:data.x,y:data.y,z:data.z};
    for(const axis of ["x","y","z"]){
        const target=THREE.MathUtils.clamp((Number(data[axis])||0)*settings.sensitivity,-1,1);
        filtered[axis]=THREE.MathUtils.lerp(filtered[axis],target,a);next[axis]=filtered[axis];
    }
    return next;
}
function updateSettings(){
    settings.sensitivity=Number($("sensitivity").value);
    settings.smoothing=Number($("smoothing").value);
    settings.sound=$("sound-enabled").checked;
    settings.volume=Number($("volume").value)/100;
    $("sensitivity-value").textContent=settings.sensitivity.toFixed(2)+"×";
    $("smoothing-value").textContent=settings.smoothing===0?"Kapalı":Math.round(settings.smoothing*100)+"%";
    $("volume-value").textContent=Math.round(settings.volume*100)+"%";
    settings=saveSettings(settings);
    current?.configure?.(settings);
}
for(const id of ["sensitivity","smoothing","sound-enabled","volume"])$(id).addEventListener("input",updateSettings);
function applySettings(values){
    $("sensitivity").value=values.sensitivity;
    $("smoothing").value=values.smoothing;
    $("sound-enabled").checked=values.sound;
    $("volume").value=Math.round(values.volume*100);
    updateSettings();
}
$("settings-reset").onclick=()=>applySettings(DEFAULT_SETTINGS);

let actionError="", actionErrorUntil=0;
let frameURL=null,frameBusy=false,frameGeneration=0,previewVisible=false,showFullCamera=true;
function updateFullCamera(){
    const full=document.fullscreenElement===$("viewport");
    const toggle=$("fullscreen-camera-toggle");
    toggle.hidden=!full;
    toggle.textContent=showFullCamera?"Kamerayı gizle":"Kamerayı göster";
    toggle.setAttribute("aria-pressed",String(showFullCamera));
    const visible=full&&showFullCamera&&previewVisible&&data.camera_state==="running"&&Boolean(frameURL);
    $("fullscreen-camera").hidden=!visible;
    if(visible){if($("fullscreen-camera-image").getAttribute("src")!==frameURL)$("fullscreen-camera-image").src=frameURL;}
    else if($("fullscreen-camera-image").hasAttribute("src"))$("fullscreen-camera-image").removeAttribute("src");
    $("fullscreen-camera-fps").textContent=(data.fps??"—")+" FPS";
}
$("fullscreen-camera-toggle").onclick=()=>{showFullCamera=!showFullCamera;updateFullCamera();};

const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.1;
renderer.outputColorSpace=THREE.SRGBColorSpace;
$("scene").appendChild(renderer.domElement);
function disposeScene(s){
    const geometries=new Set(),materials=new Set(),textures=new Set();
    s.traverse(o=>{
        if(o.geometry)geometries.add(o.geometry);
        for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){
            materials.add(m);for(const val of Object.values(m))if(val?.isTexture&&!val.isRenderTargetTexture)textures.add(val);
        }
        if(o.shadow?.map)o.shadow.map.dispose();
    });
    textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());
}
function resize(){
    if(!current)return;
    const el=$("scene"),w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);
    renderer.setSize(w,h,false);
    if(current){current.camera.aspect=w/h;current.camera.updateProjectionMatrix();}
}
function buildPreviews(){
    if(previewBuilt)return;previewBuilt=true;
    // Capture the actual 3-D scenes once, using the same renderer (no extra GPU context).
    const ratio=renderer.getPixelRatio();
    renderer.setPixelRatio(1);renderer.setSize(800,460,false);
    for(const [key,factory] of [["lab",createLab],["security",createSecurity]]){
        let demo=null;
        try{
            demo=factory(renderer);
            demo.camera.aspect=800/460;demo.camera.updateProjectionMatrix();
            demo.update(1/60,{...inactive});
            const img=$(key+"-preview");
            img.src=renderer.domElement.toDataURL("image/webp",.87);img.hidden=false;
        }catch(err){console.warn("Preview unavailable:",key,err);}
        finally{if(demo){demo.dispose();disposeScene(demo.scene);}}
    }
    renderer.setPixelRatio(ratio);
}
function switchMode(next){
    if(mode===next)return;
    if(document.fullscreenElement=== $("viewport") && (next==="home"||next==="tech"))document.exitFullscreen().catch(()=>{});
    if(current){current.dispose();disposeScene(current.scene);current=null;}
    $("mission-effect").dataset.state="";
    mode=next;filtered=null;
    for(const key of ["home","lab","security","tech"])$("nav-"+key).classList.toggle("active",key===next);
    $("home-workspace").hidden=next!=="home";$("tech-workspace").hidden=next!=="tech";$("game-workspace").hidden=next==="home"||next==="tech";
    if(next==="home"){buildPreviews();renderRecords($("records"));return;}
    if(next==="tech"){lecture.open();updateLectureLive(data,frameURL);return;}
    const lab=next==="lab";
    const level=$("security-level").value||"easy";
    for(const id of ["lab-views","lab-help","lab-mission"])$(id).hidden=!lab;
    for(const id of ["security-overlay","security-help","security-mission","reset-view"])$(id).hidden=lab;
    $("lab-result").hidden=true;$("security-result").hidden=true;
    $("mode-label").textContent=lab?"ROBOTİK KOL / 01":"İMHA GÖREVİ / 02";
    $("mode-title").textContent=lab?"Robotik laboratuvar":"İmha görevi";
    $("mode-desc").textContent=lab?"Nesneleri kavra ve doğru hedeflere taşı.":"Süre dolmadan üç farklı kurgusal bulmacayı tamamla.";
    $("scene-label").lastChild.textContent=lab?" TEST HÜCRESİ":" İMHA GÖREV ALANI";
    $("scene-tip").textContent=lab?"Sol fare: döndür · Tekerlek: yakınlaş":"Fare: görüş · R: görüşü sıfırla · Esc: imleci serbest bırak";
    current=lab?createLab(renderer):createSecurity(renderer);
    if(lab){current.setTask(Number($("lab-task-type").value));current.unlock?.();}else current.setLevel(level);
    current.configure?.(settings);resize();
}
const lecture=setupLecture({openLab:()=>switchMode("lab")});
$("nav-tech").onclick=()=>switchMode("tech");
$("nav-home").onclick=()=>switchMode("home");
$("nav-home-brand").onclick=()=>switchMode("home");
$("nav-lab").onclick=()=>switchMode("lab");$("nav-security").onclick=()=>switchMode("security");
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>current?.view?.(b.dataset.view));
$("lab-task-type").onchange=()=>current?.setTask?.(Number($("lab-task-type").value));
$("security-level").onchange=()=>current?.setLevel?.($("security-level").value);
$("reset-task").onclick=()=>{current?.unlock?.();current?.reset();};
$("start-task").onclick=()=>current?.start?.();$("restart-task").onclick=()=>current?.reset();
$("result-retry").onclick=()=>current?.start?.();
$("result-home").onclick=()=>switchMode("home");
$("lab-result-retry").onclick=()=>current?.reset();
$("lab-result-home").onclick=()=>switchMode("home");
$("reset-view").onclick=()=>current?.resetView?.();
$("fullscreen").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $("viewport").requestFullscreen();}catch{}};
new ResizeObserver(resize).observe($("scene"));
document.addEventListener("fullscreenchange",()=>{resize();updateFullCamera();$("tech-presentation").textContent=document.fullscreenElement===$("tech-workspace")?"Sunumdan çık":"Tam ekran sunum";});
$("tech-presentation").onclick=async()=>{try{
    if(document.fullscreenElement===$("tech-workspace"))await document.exitFullscreen();else await $("tech-workspace").requestFullscreen();
}catch{}};

function setConnection(online){
    connected=online;$("connection").classList.toggle("online",online);$("status").textContent=online?"Sunucu bağlı":"Bağlantı kesildi";
}
function connect(){
    const protocol=location.protocol==="https:"?"wss":"ws";
    socket=new WebSocket(`${protocol}://${location.host}/ws`);
    socket.onopen=()=>setConnection(true);
    socket.onmessage=e=>{try{data={...inactive,...JSON.parse(e.data)};lastMessage=performance.now();updateUI();}catch{}};
    socket.onclose=()=>{data={...inactive};setConnection(false);updateUI();setTimeout(connect,1200);};
    socket.onerror=()=>socket.close();
}
function updateUI(){
    const active=data.active, state=data.camera_state||"off",busy=state==="starting"||state==="stopping";
    for(const axis of ["x","y","z"]){
        const n=Number(data[axis])||0;$(axis).textContent=n.toFixed(3);
        const bar=$("bar-"+axis);bar.style.left=(50+Math.min(n,0)*50)+"%";bar.style.width=(Math.abs(n)*50)+"%";
    }
    $("tracking").textContent=active?"Aktif":state==="running"?"El bekleniyor":data.source==="HARİCİ KAMERA"?"Harici kamera":"Bekleniyor";
    $("tracking").style.color=active?"#64dba4":"#91a3b4";
    $("hand").textContent=data.hand==="Right"?"Sağ":data.hand==="Left"?"Sol":"—";
    $("hands").textContent=(data.hands??0)+" el";
    $("ratio").textContent=active&&data.ratio!=null?Number(data.ratio).toFixed(3):"—";
    $("landmarks").textContent=String((data.hands??0)*21);
    $("camera-index").disabled=state==="running"||busy;
    if(state==="running"&&data.camera_index!=null)$("camera-index").value=String(data.camera_index);
    $("grip").textContent=active?(data.grip?"KAVRA":"BIRAK"):"DUR";
    $("grip").className="state-badge "+(active?(data.grip?"closed":"open"):"");
    $("camera-fps").textContent=state==="running"?(data.fps??"—")+" FPS":"— FPS";
    $("start-camera").disabled=state==="running"||busy||!connected;
    $("start-camera").textContent=state==="starting"?"Başlatılıyor…":state==="running"?"Kamera açık":state==="stopping"?"Kapatılıyor…":"Kamerayı başlat";
    $("stop-camera").disabled=!["running","starting"].includes(state)||!connected;
    $("calibrate").disabled=state!=="running"||!connected;
    $("calibration-note").textContent=data.calibrating?"Elini göster, referans alınacak.":"Elini rahat konumda tutup kalibre et.";
    const error=data.camera_error||(performance.now()<actionErrorUntil?actionError:"");
    $("camera-error").hidden=!error;
    $("camera-error").textContent=error;
    if(state!=="running"){
        if(previewVisible||frameURL){frameGeneration++;previewVisible=false;if(frameURL)URL.revokeObjectURL(frameURL);frameURL=null;$("camera-image").removeAttribute("src");}
        $("camera-image").hidden=true;$("camera-live").hidden=true;$("camera-placeholder").hidden=false;
        $("camera-placeholder").querySelector("strong").textContent=state==="starting"?"Kamera başlatılıyor":state==="error"?"Kamera hatası":state==="stopping"?"Kamera kapatılıyor":"Kamera kapalı";
    }
    updateFullCamera();
    updateLectureLive(data,frameURL);
}
async function fetchFrame(){
    if(frameBusy||data.camera_state!=="running"||!connected)return;
    frameBusy=true;const generation=frameGeneration;
    try{
        const res=await fetch("/api/camera/frame",{cache:"no-store"});
        if(res.status===200){
            const blob=await res.blob();
            if(generation!==frameGeneration||data.camera_state!=="running")return;
            const url=URL.createObjectURL(blob);
            const old=frameURL;frameURL=url;
            $("camera-image").src=url;$("camera-image").hidden=false;$("camera-placeholder").hidden=true;$("camera-live").hidden=false;previewVisible=true;
            updateFullCamera();
            updateLectureLive(data,frameURL);
            if(old)URL.revokeObjectURL(old);
        }
    }catch{}finally{frameBusy=false;}
}
setInterval(fetchFrame,85);
async function post(path){
    try{
        const res=await fetch("/api/camera/"+path,{method:"POST"});
        const obj=await res.json();
        if(!res.ok)throw new Error(obj.error||"İşlem başarısız");
        actionError="";actionErrorUntil=0;return true;
    }catch(e){actionError=e.message;actionErrorUntil=performance.now()+6500;updateUI();return false;}
}
$("start-camera").onclick=async()=>{const ok=await post("start?index="+encodeURIComponent($("camera-index").value));if(ok){$("start-camera").disabled=true;}};
$("stop-camera").onclick=()=>post("stop");
$("calibrate").onclick=async()=>{if(await post("calibrate"))$("calibration-note").textContent="Referans güncelleniyor…";};
let last=performance.now(),frames=0,frameTime=last;
applySettings(settings);switchMode("home");connect();window.gestureSceneReady=true;$("scene-error").hidden=true;
renderer.setAnimationLoop(()=>{
    const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    if(now-lastMessage>700&&data.active){data={...data,active:false};updateUI();}
    current?.update(dt,controlData(dt));frames++;
    if(now-frameTime>=1000){$("render-fps").textContent=Math.round(frames*1000/(now-frameTime));frames=0;frameTime=now;}
});
