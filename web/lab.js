import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createPickPlaceTask } from "./task.js";
export function createLab(renderer) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x17222b);
    scene.fog = new THREE.Fog(0x17222b, 13, 30);

    const camera = new THREE.PerspectiveCamera(
        50,
        1,
        0.1,
        100
    );

    camera.position.set(2.65, 3.4, 6.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.25, 0.7);
    controls.update();
    controls.enableDamping = true;
    controls.minDistance = 3;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * .49;

    // IŞIKLANDIRMA

    const ambient = new THREE.HemisphereLight(
        0xdbeafe, 0x263449, 2
    );

    scene.add(ambient);

    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(4, 7, 5);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.camera.left = -5; light.shadow.camera.right = 5;
    light.shadow.camera.top = 5; light.shadow.camera.bottom = -5;
    light.shadow.normalBias = .025;
    scene.add(light);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    fillLight.position.set(-4, 3, -4);
    scene.add(fillLight);

    // MATERYALLER

    const orange = new THREE.MeshStandardMaterial({
        color: 0xf4a531,
        metalness: 0.45,
        roughness: 0.35
    });

    const steel = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.75,
        roughness: 0.3
    });

    const dark = new THREE.MeshStandardMaterial({
        color: 0x263449,
        metalness: 0.4,
        roughness: 0.45
    });

    const blue = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.7
    });

    function mesh(geometry, material, parent, x=0, y=0, z=0) {
        const object = new THREE.Mesh(geometry, material);
        object.position.set(x, y, z);
        object.castShadow = true;
        object.receiveShadow = true;
        parent.add(object);
        return object;
    }

    // ZEMİN

    const floor = mesh(
        new THREE.PlaneGeometry(60, 60),
        dark,
        scene
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;

    const grid = new THREE.GridHelper(
        40, 40, 0x1674a0, 0x263449
    );

    scene.add(grid);
    // Industrial test-cell environment; all meshes are procedural.
    const accent = new THREE.MeshStandardMaterial({color:0x2c9ca8, emissive:0x14535a, emissiveIntensity:.6});
    const wall = new THREE.MeshStandardMaterial({color:0x27333e, roughness:.88});
    const panel = new THREE.MeshStandardMaterial({color:0x42505c, roughness:.72, metalness:.2});
    const white = new THREE.MeshStandardMaterial({color:0xc6dce5, emissive:0x7eb7c9, emissiveIntensity:1.4});
    mesh(new THREE.BoxGeometry(13, 4.6, .18), wall, scene, 0, 2.3, -3.8);
    for (let x=-6; x<=6; x+=2) {
        mesh(new THREE.BoxGeometry(.07,4.6,.15), panel,scene,x,2.3,-3.65);
        mesh(new THREE.BoxGeometry(1.6,.07,.12),white,scene,x,3.7,-3.55);
    }
    mesh(new THREE.BoxGeometry(12,.12,.12),accent,scene,0,.65,-3.55);
    for (const x of [-3.8,3.8]) {
        mesh(new THREE.BoxGeometry(.14,.025,6.3),accent,scene,x,.018,.4);
        for (let z=-2; z<3; z+=.6) {
            mesh(new THREE.BoxGeometry(.22,.028,.12),panel,scene,x,.02,z);
        }
    }
    const banner = document.createElement("canvas"); banner.width=1024; banner.height=256;
    const bc=banner.getContext("2d"); bc.fillStyle="#26343e"; bc.fillRect(0,0,1024,256);
    bc.font="bold 70px Arial"; bc.fillStyle="#a4d8e4"; bc.fillText("GESTURE LAB",60,110);
    bc.font="34px Arial"; bc.fillStyle="#91a7b5"; bc.fillText("ROBOTICS  /  TEST CELL 01",60,180);
    const bt = new THREE.CanvasTexture(banner); bt.colorSpace = THREE.SRGBColorSpace;
    mesh(new THREE.PlaneGeometry(3.6,.9),new THREE.MeshBasicMaterial({map:bt}),scene,0,2.85,-3.59);


    // Layered side equipment cabinets and workstation status panels.
    for(const sign of [-1,1]){
        mesh(new THREE.BoxGeometry(.82,1.15,.66),dark,scene,sign*4.15,.575,-2.15);
        mesh(new THREE.BoxGeometry(.72,.08,.72),panel,scene,sign*4.15,1.19,-2.15);
        for(let yy=.3;yy<1.05;yy+=.29){
            mesh(new THREE.BoxGeometry(.65,.20,.035),panel,scene,sign*4.15,yy,-1.8);
            mesh(new THREE.BoxGeometry(.19,.025,.05),steel,scene,sign*4.15,yy,-1.77);
        }
        mesh(new THREE.BoxGeometry(.22,.07,.045),accent,scene,sign*4.15,1.25,-1.79);
    }
    // ROBOT TABANI

    mesh(
        new THREE.CylinderGeometry(0.67, 0.8, 0.25, 48),
        dark, scene, 0, 0.125, 0
    );

    const base = new THREE.Group();
    scene.add(base);

    mesh(
        new THREE.CylinderGeometry(0.46, 0.52, 0.3, 40),
        steel, base, 0, 0.4, 0
    );

    mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.12, 40),
        blue, base, 0, 0.29, 0
    );

    for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        mesh(new THREE.CylinderGeometry(.045,.045,.035,12),steel,scene,Math.cos(a)*.65,.265,Math.sin(a)*.65);
    }
    // ROBOT KOLU - OMUZ

    const L1 = 1.65;
    const L2 = 1.45;

    const shoulder = new THREE.Group();
    shoulder.position.y = 0.65;
    base.add(shoulder);

    function joint(parent, radius, length) {
        const part = mesh(
            new THREE.CylinderGeometry(radius, radius, length, 32),
            steel,
            parent
        );

        part.rotation.z = Math.PI / 2;
        for(const side of [-1,1]){
            const cap=mesh(new THREE.CylinderGeometry(radius*.67,radius*.67,.055,32),dark,parent,side*(length/2+.023),0,0);
            cap.rotation.z=Math.PI/2;
            const hub=mesh(new THREE.CylinderGeometry(radius*.27,radius*.27,.065,24),blue,parent,side*(length/2+.05),0,0);
            hub.rotation.z=Math.PI/2;
        }
        return part;
    }

    joint(shoulder, 0.27, 0.65);

    mesh(
        new THREE.BoxGeometry(0.35, L1, 0.38),
        orange, shoulder, 0, L1 / 2, 0
    );

    mesh(
        new THREE.BoxGeometry(0.19, L1 * 0.72, 0.06),
        dark, shoulder, 0, L1 / 2, 0.21
    );

    // DİRSEK EKLEMİ

    const elbow = new THREE.Group();
    elbow.position.y = L1;
    shoulder.add(elbow);

    joint(elbow, 0.22, 0.48);

    mesh(
        new THREE.BoxGeometry(0.27, L2, 0.30),
        orange, elbow, 0, L2 / 2, 0
    );

    // BİLEK

    const wrist = new THREE.Group();
    wrist.position.y = L2;
    elbow.add(wrist);

    joint(wrist, 0.15, 0.34);

    mesh(
        new THREE.BoxGeometry(0.52, 0.18, 0.32),
        dark, wrist, 0, 0.15, 0
    );

    // HAREKETLİ KISKAÇ

    const leftFinger = new THREE.Group();
    const rightFinger = new THREE.Group();

    wrist.add(leftFinger, rightFinger);

    for (const finger of [leftFinger, rightFinger]) {
        mesh(
            new THREE.BoxGeometry(0.10, 0.34, 0.15),
            steel, finger, 0, 0.38, 0
        );

        mesh(
            new THREE.BoxGeometry(0.12, 0.10, 0.18),
            dark, finger, 0, 0.57, 0
        );
    }

    // HEDEF NOKTASI

    const marker = mesh(
        new THREE.SphereGeometry(0.07, 20, 20),
        blue, scene
    );

    const target = new THREE.Vector3(0, 1.6, 1.45);
    const currentTarget = target.clone();

    let gripClosed = false;
    let spread = 0.27;
    const task = createPickPlaceTask(scene, wrist);

    let controlActive = false;
    let lastFrame = performance.now();

    // TERS KİNEMATİK

    function moveRobot(position) {

        const horizontal = Math.hypot(position.x, position.z);
        const height = position.y - 0.65;

        base.rotation.y = Math.atan2(position.x, position.z);

        // Kosinüs teoremi
        const cosine = THREE.MathUtils.clamp(
            (
                horizontal * horizontal +
                height * height -
                L1 * L1 -
                L2 * L2
            ) / (2 * L1 * L2),
            -1, 1
        );

        const q2 = -Math.acos(cosine);

        const q1 =
            Math.atan2(height, horizontal) -
            Math.atan2(
                L2 * Math.sin(q2),
                L1 + L2 * Math.cos(q2)
            );

        shoulder.rotation.x = Math.PI / 2 - q1;
        elbow.rotation.x = -q2;

        // Kıskacın aşağı bakmasını sağla
        wrist.rotation.x =
            Math.PI - shoulder.rotation.x - elbow.rotation.x;
    }


    function update(dt, data) {
        controlActive = Boolean(data.active);
        if (controlActive) {
            gripClosed = Boolean(data.grip);
            target.set(data.x * 1.25, Math.max(1.18, 1.6 + data.y * 0.7), 1.45 + data.z * 0.45);
        } else {
            target.copy(currentTarget);
        }
        currentTarget.lerp(target, 1-Math.pow(.88,dt*60));
        moveRobot(currentTarget);
        task.update(controlActive, gripClosed, dt);
        const desiredSpread=gripClosed ? (task.holding ? .16 : .08) : .27;
        spread=THREE.MathUtils.lerp(spread,desiredSpread,1-Math.pow(.85,dt*60));
        leftFinger.position.x=-spread; rightFinger.position.x=spread;
        marker.position.copy(task.graspPoint);
        marker.visible=controlActive && !task.holding && !task.near;
        controls.update();
        renderer.render(scene,camera);
    }
    function view(preset) {
        if(preset==="front") camera.position.set(0,3.15,6.8);
        else if(preset==="top") camera.position.set(.01,7.4,2.9);
        else if(preset==="side") camera.position.set(5.8,3.2,3.6);
        controls.target.set(0,1.25,.7); controls.update();
    }
    return {scene,camera,update,view,unlock:task.unlock,configure:task.configure,reset:task.reset,setTask(n){task.reset(n);},dispose(){controls.dispose();task.dispose();}};
}
