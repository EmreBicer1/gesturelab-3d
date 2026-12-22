import * as THREE from "three";
import { saveRecord } from "./records.js";
import { createGameAudio } from "./sound.js";

// Optional three-object task; original single-cube workspace remains unchanged.
export function createPickPlaceTask(scene, wrist) {
    const audio=createGameAudio();
    const TABLE_TOP=.55, CUBE_SIZE=.20, REST_Y=TABLE_TOP+CUBE_SIZE/2+.015;
    const graspPoint=new THREE.Vector3();
    let objects=[], count=1, held=null, previousClosed=true, near=false, started=0, elapsed=0, completed=false, done=0;
    const $=id=>document.getElementById(id);
    const message=$("task-message"),score=$("task-score"),distanceLabel=$("task-distance");
    const tableMaterial=new THREE.MeshStandardMaterial({color:0x334155,metalness:.35,roughness:.5});
    const legMaterial=new THREE.MeshStandardMaterial({color:0x94a3b8,metalness:.5,roughness:.4});
    const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,metalness:.2,roughness:.36,...extra});
    function makeBox(w,h,d,material,x,y,z,parent=scene){
        const object=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
        object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;
    }
    makeBox(2.8,.08,1.2,tableMaterial,0,TABLE_TOP-.04,1.45);
    for(const x of [-1.26,1.26])for(const z of [.95,1.95])makeBox(.10,TABLE_TOP-.08,.10,legMaterial,x,(TABLE_TOP-.08)/2,z);
    // Edge reinforcement and subtle surface trim, outside the pickup/drop area.
    const trim=mat(0x667d88,{metalness:.65});
    for(const x of [-1.39,1.39])makeBox(.035,.07,1.20,trim,x,.51,1.45);
    const layouts=[
        [{z:1.45,homeColor:0x0ea5e9,goalColor:0x22c55e,name:"Yeşil"}],
        [{z:1.04,homeColor:0x2da7e3,goalColor:0x2da7e3,name:"Mavi"},{z:1.45,homeColor:0xf3b64a,goalColor:0xf3b64a,name:"Sarı"},{z:1.86,homeColor:0xb28af2,goalColor:0xb28af2,name:"Mor"}]
    ];
    let group=new THREE.Group();scene.add(group);
    function cleanup(){
        const geometries=new Set(),materials=new Set();
        group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});
        geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());group.clear();
    }
    function initObjects(){
        cleanup();
        objects=layouts[count===3?1:0].map(cfg=>{
            const home=new THREE.Vector3(-.70,REST_Y,cfg.z),goal=new THREE.Vector3(.70,REST_Y,cfg.z);
            const goalWidth=count===1?.65:.55,goalDepth=count===1?.65:.34;
            const goalMat=mat(cfg.goalColor,{emissive:cfg.goalColor,emissiveIntensity:.20});
            makeBox(goalWidth,.012,goalDepth,goalMat,goal.x,TABLE_TOP+.01,goal.z,group);
            const lineMat=mat(cfg.goalColor,{emissive:cfg.goalColor,emissiveIntensity:.6});
            for(const dx of [-goalWidth*.51,goalWidth*.51])makeBox(.018,.018,goalDepth+.025,lineMat,goal.x+dx,TABLE_TOP+.014,goal.z,group);
            for(const dz of [-goalDepth*.51,goalDepth*.51])makeBox(goalWidth+.025,.018,.018,lineMat,goal.x,TABLE_TOP+.014,goal.z+dz,group);
            const edgeGeo=new THREE.BoxGeometry(.30,.015,.30);
            const edges=new THREE.LineSegments(new THREE.EdgesGeometry(edgeGeo),new THREE.LineBasicMaterial({color:cfg.homeColor}));edgeGeo.dispose();
            edges.position.set(home.x,TABLE_TOP+.02,home.z);group.add(edges);
            const material=mat(cfg.homeColor,{emissive:0,roughness:.3});
            const cube=makeBox(CUBE_SIZE,CUBE_SIZE,CUBE_SIZE,material,home.x,home.y,home.z,group);
            cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry),new THREE.LineBasicMaterial({color:0xe5f5f8})));
            return {cube,home,goal,material,name:cfg.name,color:cfg.homeColor,complete:false,falling:false,speed:0};
        });
    }
    function reset(nextCount=count){
        count=Number(nextCount)===3?3:1;held=null;previousClosed=true;near=false;started=0;elapsed=0;completed=false;done=0;
        initObjects();score.textContent="0 / "+count;message.textContent="Nesneye yaklaş";message.style.color="";
        $("task-time").textContent="00:00";$("task-points").textContent="0";
        $("lab-result").hidden=true;$("mission-effect").dataset.state="";
    }
    reset();
    function update(active,closed,dt){
        graspPoint.set(0,.50,0);wrist.localToWorld(graspPoint);
        let nearest=null,distance=Infinity;
        for(const object of objects){
            if(object.complete||object.falling)continue;
            const d=graspPoint.distanceTo(object.cube.position);
            if(d<distance){distance=d;nearest=object;}
        }
        near=Boolean(!held&&!completed&&nearest&&distance<.26);
        if(active&&closed&&!previousClosed&&near){
            held=nearest;audio.cue("grab");
            if(!started)started=performance.now();
        }
        if(held){
            if(active&&!closed){held.falling=true;held.speed=0;held=null;audio.cue("drop");}
            else {held.cube.position.copy(graspPoint);held.cube.rotation.y=Math.atan2(graspPoint.x,graspPoint.z);}
        }
        for(const o of objects){
            if(o.falling){
                o.speed+=9.81*dt;o.cube.position.y-=o.speed*dt;
                if(o.cube.position.y<=REST_Y){
                    o.cube.position.y=REST_Y;o.falling=false;o.speed=0;
                    const dx=Math.abs(o.cube.position.x-o.goal.x),dz=Math.abs(o.cube.position.z-o.goal.z);
                    if(dx<.21&&dz<(count===1?.21:.15)){
                        o.complete=true;o.material.color.setHex(count===1?0x22c55e:o.color);done++;audio.cue("place");
                        score.textContent=done+" / "+count;$("task-points").textContent=String(done*100);
                    }
                }
            }
            o.material.emissive.setHex(near&&active&&o===nearest?0x0369a1:0);
        }
        if(started&&!completed)elapsed=Math.max(0,Math.floor((performance.now()-started)/1000));
        const time=String(Math.floor(elapsed/60)).padStart(2,"0")+":"+String(elapsed%60).padStart(2,"0");
        $("task-time").textContent=time;
        if(done===count&&!completed){
            completed=true;$("mission-effect").dataset.state="success";
            const points=count*100+Math.max(0,90-elapsed);
            saveRecord("lab-"+count,points,elapsed);audio.cue("complete");
            $("task-points").textContent=String(points);
            $("lab-result-description").textContent=count+" nesne başarıyla hedefe taşındı · "+time;
            $("lab-result-points").textContent=points+" puan";$("lab-result").hidden=false;
        }
        distanceLabel.textContent=Number.isFinite(distance)?distance.toFixed(2):"—";
        if(completed){message.textContent="GÖREV BAŞARILI!";message.style.color="#22c55e";}
        else if(!active){message.textContent="El bekleniyor";message.style.color="#f59e0b";}
        else if(held){message.textContent=held.name+" alana taşı";message.style.color="#38bdf8";}
        else if(objects.some(o=>o.falling)){message.textContent="Nesne bırakılıyor";message.style.color="#94a3b8";}
        else if(near){message.textContent="KAVRAYABİLİRSİN";message.style.color="#22c55e";}
        else{message.textContent="Nesneye yaklaş";message.style.color="#e2e8f0";}
        previousClosed=active?closed:true;
    }
    return {update,reset,unlock:audio.unlock,configure(next){audio.configure(next.sound,next.volume);},dispose(){audio.dispose();cleanup();scene.remove(group);},graspPoint,
        get holding(){return Boolean(held);},get near(){return near;}};
}
