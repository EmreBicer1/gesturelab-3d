import * as THREE from "three";
import { createGameAudio } from "./sound.js";
import { LEVELS, createPuzzle } from "./puzzles.js";
import { saveRecord } from "./records.js";
import { createVirtualHand } from "./virtual-hand.js";

// A fictional color-matching game. The abstract console has no real circuitry.
export function createSecurity(renderer) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x172028);
    scene.fog = new THREE.Fog(0x172028, 8, 22);
    const camera = new THREE.PerspectiveCamera(47, 1, .1, 40);
    camera.position.set(0, 1.65, 3.8);
    camera.rotation.order = "YXZ";
    scene.add(camera);
    const canvas = renderer.domElement;
    const audio=createGameAudio();
    const byId = id => document.getElementById(id);
    const msg=byId("security-message"), score=byId("security-score"), timer=byId("timer"), reticle=byId("hand-reticle"), hint=byId("security-hint");
    const mat = (color,metalness=.15,roughness=.5,emissive=0) => new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive ? .65 : 0});
    const rubber=mat(0x11191e,.12,.82), alloy=mat(0x889aa1,.7,.3), ink=mat(0x475b60,.15,.72);
    const wall=mat(0x26343c), floor=mat(0x36424a,.2,.8), frame=mat(0x4c616b,.55,.35), dark=mat(0x151f28,.3,.5), light=mat(0xb6eff1,.15,.5,0x65b5bd), orange=mat(0xe8ae4c,.2,.45);
    function mesh(geo,material,parent,x=0,y=0,z=0) {
        const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
    }
    const box=(w,h,d,m,p,x=0,y=0,z=0)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z);
    const hemi=new THREE.HemisphereLight(0xcbe7f5,0x24313a,2.0);scene.add(hemi);
    const key=new THREE.DirectionalLight(0xffe4ba,3.1);key.position.set(2.5,5,4);key.castShadow=true;
    key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.normalBias=.025;scene.add(key);
    const fill=new THREE.PointLight(0x61bfcf,14,10,2);fill.position.set(-2,2,2);scene.add(fill);
    box(16,.12,14,floor,scene,0,-.06,0);
    scene.add(new THREE.GridHelper(16,16,0x56656b,0x384852));
    box(13,4.5,.2,wall,scene,0,2.25,-2.4);
    box(.2,4.5,8,wall,scene,-5.5,2.25,1.4);
    box(.2,4.5,8,wall,scene,5.5,2.25,1.4);
    for(let x=-5;x<=5;x+=1.25) {
        box(.075,4.5,.12,frame,scene,x,2.25,-2.23);
        box(.86,.07,.1,light,scene,x,3.55,-2.22);
    }
    for(const side of [-1,1]){
        box(.1,.1,7,orange,scene,side*3.3,.02,.9);
        for(let j=0;j<5;j++) box(.75,.42,.7,dark,scene,side*4.65,.24,j*.74-1);
    }
    // Fictional game prop: armored case, abstract decorative signal tiles and isolated color arcs.
    // No real circuitry, components, wiring schema or actual device behavior.
    const warning=mat(0xf19c43,.2,.4,0x693b14);
    const cool=mat(0x1f6165,.38,.42,0x123033);
    // Decorative shoulder lights and industrial floor details.
    for(const side of [-1,1]){
        const strip=box(.12,.06,5.5,light,scene,side*2.2,.025,.0);
        box(.8,2.8,.18,frame,scene,side*3.9,1.4,-2.0);
        for(let i=0;i<5;i++)box(.45,.08,.25,dark,scene,side*3.9,.38+i*.35,-1.85);
    }
    box(3.45,.15,1.45,frame,scene,0,.69,.15);
    for(const x of [-1.52,1.52]) for(const z of [-.4,.7]) box(.16,.63,.16,dark,scene,x,.315,z);
    box(2.9,.14,.92,dark,scene,0,.82,.22);
    const originalStart=scene.children.length;
    // Layered protective enclosure with decorative bezels, rails and carry grip.
    box(2.88,1.59,.47,rubber,scene,0,1.61,-.07);
    box(2.69,1.44,.44,frame,scene,0,1.61,.02);
    box(2.72,.12,.56,rubber,scene,0,.91,.01);
    box(2.72,.12,.56,rubber,scene,0,2.31,.01);
    for(const side of [-1,1]){
        box(.13,1.5,.54,rubber,scene,side*1.39,1.62,.0);
        for(const yy of [1.00,2.25]){
            box(.29,.19,.57,alloy,scene,side*1.31,yy,.04);
            box(.14,.07,.045,warning,scene,side*1.31,yy,.35);
        }
        for(let i=0;i<4;i++)box(.055,.10,.035,ink,scene,side*1.27,1.23+i*.19,.31);
    }
    for(const x of [-.35,.35])box(.115,.18,.18,alloy,scene,x,2.43,-.04);
    box(.78,.12,.19,rubber,scene,0,2.51,-.04);
    box(2.44,1.26,.05,dark,scene,0,1.61,.225);
    box(2.54,.07,.06,orange,scene,0,2.31,.24);
    // Abstract surface graphics: disconnected geometric traces, no real component mapping.
    const boardTexCanvas=document.createElement("canvas");boardTexCanvas.width=1024;boardTexCanvas.height=512;
    const boardCtx=boardTexCanvas.getContext("2d");
    boardCtx.fillStyle="#183a3a";boardCtx.fillRect(0,0,1024,512);
    for(let i=0;i<12;i++){
        const xx=25+(i%4)*250,yy=20+Math.floor(i/4)*166;
        boardCtx.fillStyle=i%2?"#245256":"#234748";boardCtx.fillRect(xx,yy,218,141);
        boardCtx.fillStyle="#467e7b";boardCtx.fillRect(xx+12,yy+18,68,4);boardCtx.fillRect(xx+116,yy+42,78,4);
        boardCtx.fillRect(xx+80,yy+65,4,48);boardCtx.fillRect(xx+20,yy+121,61,4);
        boardCtx.fillStyle="#8faf9b";for(let j=0;j<4;j++)boardCtx.fillRect(xx+22+j*11,yy+45,5,5);
        boardCtx.fillStyle="#102b30";boardCtx.fillRect(xx+98,yy+80,45,26);
    }
    const boardTex=new THREE.CanvasTexture(boardTexCanvas);boardTex.colorSpace=THREE.SRGBColorSpace;
    mesh(new THREE.PlaneGeometry(2.32,.90),new THREE.MeshStandardMaterial({map:boardTex,roughness:.75}),scene,0,1.50,.255);
    for(const x of [-1.06,1.06]){
        for(let j=0;j<4;j++)box(.085,.045,.036,cool,scene,x,1.16+j*.19,.285);
    }
    // Clearly fictional indicator lamps; color and timing are gameplay-only.
    const lampIdle=mat(0x815329,.15,.45,0x3a2715),lampOn=mat(0xffae57,.1,.35,0xff7127);
    const lamps=[];
    for(let i=0;i<3;i++) lamps.push(box(.075,.045,.055,lampIdle,scene,1.05+i*.10,2.03,.32));
    const warningLight=new THREE.PointLight(0xff5a2e,0,4,2);warningLight.position.set(0,2.2,.8);scene.add(warningLight);
    for(const x of [-1.21,1.21]) for(const y of [1.01,2.21]) {
        const bolt=mesh(new THREE.CylinderGeometry(.045,.045,.045,12),frame,scene,x,y,.265);
        bolt.rotation.x=Math.PI/2;
    }
    const originalParts=scene.children.slice(originalStart);
    const easyGroup=new THREE.Group();easyGroup.name="console-easy";scene.add(easyGroup);originalParts.forEach(o=>easyGroup.add(o));
    const titleCanvas=document.createElement("canvas"); titleCanvas.width=1024;titleCanvas.height=256;
    const ctx=titleCanvas.getContext("2d");
    const tex=new THREE.CanvasTexture(titleCanvas);tex.colorSpace=THREE.SRGBColorSpace;
    const display=mesh(new THREE.PlaneGeometry(1.9,.475),new THREE.MeshBasicMaterial({map:tex}),scene,0,2.065,.265);
    const drawDisplay=(remaining,state)=>{
        ctx.fillStyle="#101f28";ctx.fillRect(0,0,1024,256);
        ctx.fillStyle="#86abb8";ctx.font="bold 42px Arial";ctx.fillText("İMHA GÖREVİ  /  "+LEVELS[level].label.toUpperCase(),50,62);
        ctx.fillStyle=state==="won"?"#71e6b0":state==="failed"?"#ff897a":"#f7cb82";
        ctx.font="bold 106px monospace";
        ctx.fillText(state==="won"?"BAŞARILI":state==="failed"?"SONLANDI":format(remaining),50,184);
        ctx.fillStyle="#597985";ctx.fillRect(50,218,924,3);tex.needsUpdate=true;
    };
    const cables=[];
    const cableStart=scene.children.length;
    const definitions=[["Mavi",0x299cec,-.73],["Kırmızı",0xf15b56,0],["Sarı",0xf2c353,.73]];
    for(const [name,color,x] of definitions) {
        const cableMat=mat(color,.12,.38,color);
        const cableRoot=new THREE.Group();scene.add(cableRoot);
        const curve=new THREE.CatmullRomCurve3([
            new THREE.Vector3(x,1.13,.31),new THREE.Vector3(x-.16,1.26,.46),
            new THREE.Vector3(x,1.49,.56),new THREE.Vector3(x+.16,1.69,.46),new THREE.Vector3(x,1.83,.31)]);
        const full=mesh(new THREE.TubeGeometry(curve,48,.042,12,false),cableMat,cableRoot);
        const cutParts=new THREE.Group();cableRoot.add(cutParts);cutParts.visible=false;
        for(const [a,b] of [[0,.41],[.59,1]]) {
            const pts=[];for(let i=0;i<=22;i++)pts.push(curve.getPoint(a+(b-a)*i/22));
            mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.042,12,false),cableMat,cutParts);
        }
        for(const y of [1.13,1.83]) box(.16,.16,.09,frame,scene,x,y,.3);
        const location=curve.getPoint(.5);
        const ringMaterial=new THREE.MeshBasicMaterial({color:0xe2fff2});
        const ring=mesh(new THREE.TorusGeometry(.125,.009,8,40),ringMaterial,scene,location.x,location.y,location.z+.06);ring.visible=false;
        cables.push({id:name,name,full,cutParts,cableMat,location,ring});
    }
    scene.children.slice(cableStart).forEach(o=>easyGroup.add(o));
    // Industrial-style arcade props: independent, nonfunctional decorative ribbons.
    // The letter sequence is a game convention, never a real wiring procedure.
    const altGroups={},altTargets={};
    const alphabet="ABCDEF";
    const palettes=[0x56b9ee,0xe77269,0xe8bc57,0x8bca8b,0xb78de2,0xf5a774];
    function labelTile(parent,text,x,y,z,w=.16,h=.10){
        const c=document.createElement("canvas");c.width=128;c.height=80;
        const g=c.getContext("2d");g.fillStyle="#13232b";g.fillRect(0,0,128,80);
        g.fillStyle="#c4e6e9";g.font="bold 60px Arial";g.textAlign="center";g.textBaseline="middle";g.fillText(text,64,43);
        const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
        return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),parent,x,y,z);
    }
    function createArcade(levelName){
        const hard=levelName==="hard",g=new THREE.Group();g.name="console-"+levelName;scene.add(g);altGroups[levelName]=g;
        const primary=mat(hard?0x414553:0x405960,.35,.55);
        const panel=mat(0x17282d,.2,.68);
        const trim=mat(hard?0xb7a078:0x80c4c5,.3,.45);
        box(2.88,1.59,.47,rubber,g,0,1.61,-.07);
        box(2.69,1.44,.44,primary,g,0,1.61,.02);
        box(2.44,1.26,.055,panel,g,0,1.61,.225);
        for(const yy of [.91,2.31])box(2.72,.12,.56,rubber,g,0,yy,.01);
        for(const sign of [-1,1]){
            box(.13,1.5,.54,rubber,g,sign*1.39,1.62,0);
            for(const yy of [1,2.25]){
                box(.29,.19,.57,alloy,g,sign*1.31,yy,.04);
                box(.14,.065,.045,trim,g,sign*1.31,yy,.35);
            }
            for(let i=0;i<4;i++)box(.055,.10,.035,ink,g,sign*1.27,1.23+i*.19,.31);
        }
        box(.78,.12,.19,rubber,g,0,2.51,-.04);
        for(const x of [-.35,.35])box(.115,.18,.18,alloy,g,x,2.43,-.04);
        // A textured abstract backplate, completely decorative.
        mesh(new THREE.PlaneGeometry(2.32,.90),new THREE.MeshStandardMaterial({map:boardTex,roughness:.86}),g,0,1.50,.255);
        box(2.40,.035,.045,trim,g,0,1.89,.31);
        const targets=[], count=hard?6:5;
        for(let i=0;i<count;i++){
            const id=alphabet[i],x=(i-(count-1)/2)*(hard?.373:.45);
            const upper=1.82,lower=hard?1.22:1.10,mid=(upper+lower)/2;
            const lane=(i%2?-1:1),bend=hard?.115:.145;
            const yAt=t=>lower+(upper-lower)*t;
            const points=[new THREE.Vector3(x,lower,.32),new THREE.Vector3(x+lane*bend,yAt(.15),.40),
                new THREE.Vector3(x-lane*bend*.85,yAt(.34),.50),new THREE.Vector3(x,mid,.56),
                new THREE.Vector3(x+lane*bend,yAt(.68),.51),new THREE.Vector3(x-lane*bend*.7,yAt(.88),.40),new THREE.Vector3(x,upper,.32)];
            const curve=new THREE.CatmullRomCurve3(points);
            const cableMat=mat(palettes[i],.12,.43,palettes[i]);
            const full=mesh(new THREE.TubeGeometry(curve,56,.031,10,false),cableMat,g);
            const cutParts=new THREE.Group();g.add(cutParts);cutParts.visible=false;
            for(const [a,b] of [[0,.40],[.60,1]]){
                const pts=[];for(let j=0;j<=25;j++)pts.push(curve.getPoint(a+(b-a)*j/25));
                mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.031,10,false),cableMat,cutParts);
            }
            for(const y of [lower,upper])box(.115,.105,.07,frame,g,x,y,.30);
            labelTile(g,id,x,hard?1.135:1.00,.36,.16,hard?.056:.10);
            const location=curve.getPoint(.5);
            const ring=mesh(new THREE.TorusGeometry(.090,.007,8,32),new THREE.MeshBasicMaterial({color:0xe2fff2}),g,location.x,location.y,location.z+.04);
            ring.name="target-"+levelName+"-"+id;ring.visible=false;
            targets.push({id,name:id+" bağlantısı",kind:"ribbon",full,cutParts,cableMat,location,ring});
        }
        if(hard){
            // Separate compact symbol game keys under the ribbons, not device components.
            const layout=[["diamond","Elmas","◇"],["circle","Daire","○"],["triangle","Üçgen","△"],["star","Yıldız","★"]];
            box(1.46,.19,.09,dark,g,0,1.015,.32);
            layout.forEach(([id,name,glyph],i)=>{
                const x=(i-1.5)*.34,y=1.015;
                const full=new THREE.Group();g.add(full);
                const cableMat=mat(0x497b82,.1,.65,0x22545b);
                box(.275,.155,.055,cableMat,full,x,y,.375);
                labelTile(full,glyph,x,y,.411,.20,.135);
                const ring=mesh(new THREE.TorusGeometry(.10,.006,8,32),new THREE.MeshBasicMaterial({color:0xe2fff2}),g,x,y,.43);
                ring.visible=false;ring.name="target-"+levelName+"-"+id;
                const cutParts=new THREE.Group();g.add(cutParts);cutParts.visible=false;
                box(.275,.155,.055,mat(0x287954,.1,.65),cutParts,x,y,.375);
                labelTile(cutParts,"✓",x,y,.411,.20,.135);
                targets.push({id,name,kind:"symbol",full,cutParts,cableMat,location:new THREE.Vector3(x,y,.411),ring});
            });
        }
        altTargets[levelName]=targets;
    }
    createArcade("medium");createArcade("hard");
    // Camera-relative game tools. The tool tips follow the normalized hand coordinates.
    const tool=new THREE.Group();tool.name="virtual-tool";camera.add(tool);tool.position.set(.35,-.28,-1.1);
    const gripMat=mat(0x203640,.12,.82), gripStripe=mat(0xdd9a42,.12,.6), chrome=mat(0xb8c7cb,.7,.25);
    const inspect=new THREE.Group(), cutter=new THREE.Group(), flashlight=new THREE.Group();
    inspect.name="magnifier";cutter.name="cutter";flashlight.name="flashlight";tool.add(inspect,cutter,flashlight);
    const radial=(radius,depth,material,parent,x=0,y=0,z=0)=>{
        const m=mesh(new THREE.CylinderGeometry(radius,radius,depth,32),material,parent,x,y,z);m.rotation.x=Math.PI/2;return m;
    };
    // Magnifier: lens centered at the cursor, glass tint plus a real local magnified render.
    const lensRadius=.125;
    mesh(new THREE.TorusGeometry(lensRadius,.019,12,48),chrome,inspect,0,0,0);
    const lensGlass=new THREE.MeshBasicMaterial({color:0x9edff1,transparent:true,opacity:.21,depthWrite:false});
    const glass=mesh(new THREE.CircleGeometry(lensRadius-.013,48),lensGlass,inspect,0,0,.005);
    glass.castShadow=false;glass.receiveShadow=false;
    let lensTarget=null,lensCamera=null;
    if(typeof renderer.setRenderTarget==="function"){
        lensTarget=new THREE.WebGLRenderTarget(256,256,{depthBuffer:true,stencilBuffer:false});
        lensTarget.texture.colorSpace=THREE.LinearSRGBColorSpace;
        lensCamera=new THREE.PerspectiveCamera(47,1,.1,40);
    }
    const lensImageMat=new THREE.MeshBasicMaterial({map:lensTarget?.texture??null,transparent:true,opacity:.96,toneMapped:true,depthWrite:false});
    const lensImage=mesh(new THREE.CircleGeometry(lensRadius-.014,48),lensImageMat,inspect,0,0,.002);
    lensImage.visible=false;lensImage.castShadow=false;lensImage.receiveShadow=false;
    const lensHandle=mesh(new THREE.CylinderGeometry(.024,.036,.24,16),gripMat,inspect,0,-.24,0);
    mesh(new THREE.CylinderGeometry(.038,.038,.045,20),chrome,inspect,0,-.145,0);
    const glint=mesh(new THREE.TorusGeometry(.097,.004,6,25,Math.PI*.65),new THREE.MeshBasicMaterial({color:0xceeef7,transparent:true,opacity:.65}),inspect,0,0,.012);
    glint.rotation.z=.4;glint.castShadow=false;
    // Compact, tapered diagonal-cutter game model. Jaw tips stay near the cursor.
    const pivot=new THREE.Group();cutter.add(pivot);pivot.position.set(0,-.072,0);
    radial(.034,.031,chrome,cutter,0,-.072,.018);
    radial(.012,.036,gripMat,cutter,0,-.072,.026);
    const jaws=[new THREE.Group(),new THREE.Group()];
    const edgeMat=mat(0xd5dfe1,.74,.22);
    function polygon(points,material,parent,depth=.025,bevel=.003){
        const shape=new THREE.Shape();shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
        return mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,steps:1}),material,parent,0,0,-depth*.5);
    }
    jaws.forEach((j,i)=>{
        const side=i?1:-1;pivot.add(j);
        // Narrow upper jaw with a slanted cutting edge and pointed nose.
        polygon([[0,-.022],[side*.033,-.016],[side*.040,.023],[side*.023,.060],[side*.006,.086],[0,.040]],chrome,j,.025);
        polygon([[0,.036],[side*.006,.086],[side*.013,.070],[side*.009,.039]],edgeMat,j,.029,.001);
        const h=-side;
        polygon([[0,-.009],[h*.030,-.035],[h*.052,-.116],[h*.048,-.176],[h*.025,-.178],[h*.017,-.116],[h*.009,-.053]],chrome,j,.023);
        polygon([[h*.025,-.062],[h*.048,-.073],[h*.073,-.169],[h*.064,-.192],[h*.036,-.189],[h*.020,-.135],[h*.014,-.080]],gripMat,j,.036,.007);
        polygon([[h*.041,-.105],[h*.060,-.157],[h*.060,-.173],[h*.046,-.172],[h*.031,-.122]],gripStripe,j,.038,.002);
        j.name="cutter-arm-"+i;
    });
    // A purely visual game flashlight: the beam moves with the hand and illuminates the fictional scene.
    const flashlightBody=new THREE.Group();flashlight.add(flashlightBody);
    flashlightBody.position.set(0,-.17,0);flashlightBody.rotation.x=-.23;flashlightBody.rotation.z=-.19;
    mesh(new THREE.CylinderGeometry(.045,.047,.23,24),gripMat,flashlightBody,0,0,0);
    for(const yy of [-.08,-.04,0,.04])mesh(new THREE.CylinderGeometry(.049,.049,.013,24),rubber,flashlightBody,0,yy,0);
    mesh(new THREE.CylinderGeometry(.075,.047,.08,24),chrome,flashlightBody,0,.145,0);
    mesh(new THREE.CylinderGeometry(.078,.078,.025,32),gripMat,flashlightBody,0,.19,0);
    const flashlightGlow=new THREE.MeshStandardMaterial({color:0xe1f4ff,emissive:0xd3ecff,emissiveIntensity:0,roughness:.2});
    mesh(new THREE.CylinderGeometry(.062,.062,.007,32),flashlightGlow,flashlightBody,0,.206,0);
    const buttonBase=radial(.026,.015,rubber,flashlightBody,0,.055,.042);
    const flashlightButton=radial(.018,.018,gripStripe,flashlightBody,0,.055,.055);flashlightButton.name="flashlight-button";
    const virtualHand=createVirtualHand(tool);
    const flashlightBeam=new THREE.SpotLight(0xe1f3ff,0,8,.22,.68,1.2);
    flashlightBeam.name="game-flashlight";flashlightBeam.castShadow=false;
    scene.add(flashlightBeam,flashlightBeam.target);
    const flashlightRay=new THREE.Vector3(),flashlightOrigin=new THREE.Vector3();
    let beamOn=false;
    let level="easy",puzzle=createPuzzle(level),activeTargets=cables,lastHand=null;
    let selected=1, yaw=0,pitch=-.045,drag=false, pointerHeld=false;
    let status="ready",ends=0,previousGrip=true,lastShown="",hover=null,finalRemaining=60,zoom=1;
    let settings={sound:true,volume:.38};
    const format=t=>`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`;
    function select(n){if(n<1||n>4)return;if(selected!==n)previousGrip=true;selected=n;inspect.visible=n===2;cutter.visible=n===4;flashlight.visible=n===3;document.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("selected",Number(b.dataset.tool)===n));}
    function reset(){
        byId("mission-effect").dataset.state="";byId("security-result").dataset.outcome="";
        audio.stop();zoom=1;status="ready";ends=0;finalRemaining=LEVELS[level].duration;previousGrip=true;lastShown="";lastHand=null;
        puzzle=createPuzzle(level);score.textContent="0 / "+LEVELS[level].goal;
        easyGroup.visible=level==="easy";for(const [k,g] of Object.entries(altGroups))g.visible=k===level;
        activeTargets=level==="easy"?cables:altTargets[level];
        byId("security-level").value=level;byId("security-level").disabled=false;
        byId("security-target").textContent=LEVELS[level].description;
        byId("security-target").className=level==="easy"?"target-red":"";
        byId("level-guide").textContent=LEVELS[level].guide;
        msg.textContent="Görevi başlat ve hedefi tamamla.";msg.style.color="";
        [...cables,...Object.values(altTargets).flat()].forEach(c=>{c.full.visible=true;c.cutParts.visible=false;c.ring.visible=false;});
        timer.textContent=format(finalRemaining);timer.classList.remove("urgent");drawDisplay(finalRemaining,status);
        select(1);resetView();beamOn=false;flashlightBeam.intensity=0;flashlightGlow.emissiveIntensity=0;
        byId("start-task").disabled=false;byId("security-points").textContent="0";byId("flashlight-status").textContent="Kapalı";byId("timer-progress").style.width="100%";byId("security-result").hidden=true;
    }
    function resetView(){yaw=0;pitch=-.045;camera.rotation.set(pitch,yaw,0);camera.updateMatrixWorld();}
    function start(){reset();status="running";audio.configure(settings.sound,settings.volume);audio.start();ends=performance.now()+LEVELS[level].duration*1000;byId("start-task").disabled=true;byId("security-level").disabled=true;msg.textContent=LEVELS[level].guide;}
    function finish(success,reason){
        finalRemaining=Math.max(0,Math.ceil((ends-performance.now())/1000));status=success?"won":"failed";byId("mission-effect").dataset.state=success?"success":"";byId("security-result").dataset.outcome=success?"success":"failed";msg.textContent=reason;msg.style.color=success?"#64dba4":"#ff9588";
        score.textContent=puzzle.done+" / "+LEVELS[level].goal;byId("start-task").disabled=false;byId("security-level").disabled=false;
        const points=success?LEVELS[level].goal*100+finalRemaining*2:0;
        if(success)saveRecord(level,points,LEVELS[level].duration-finalRemaining);
        byId("security-points").textContent=String(points);audio.finish(success);
        byId("security-result-title").textContent=success?"Görev tamamlandı":"Görev sonlandırıldı";
        byId("security-result-description").textContent=LEVELS[level].label+" · "+reason;
        byId("security-result-points").textContent=points+" puan";
        byId("security-result").hidden=false;
        if(document.pointerLockElement===canvas)document.exitPointerLock();
    }
    function motion(e){
        if(document.pointerLockElement===canvas || drag){
            yaw=THREE.MathUtils.clamp(yaw-e.movementX*.0025,-.68,.68);
            pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0025,-.40,.40);
        }
    }
    function down(e){
        if(e.button!==0)return;
        drag=true;pointerHeld=true;
        try {
            const promise=canvas.requestPointerLock?.();
            if(promise?.catch)promise.catch(()=>{});
        } catch {}
    }
    function up(){drag=false;pointerHeld=false;}
    function lockChange(){if(document.pointerLockElement!==canvas)drag=false;else drag=false;}
    function keyDown(e){
        if(e.target instanceof HTMLInputElement||e.target?.tagName==="SELECT"||e.target instanceof HTMLButtonElement&&e.key===" ")return;
        if(["1","2","3","4"].includes(e.key))select(Number(e.key));
        if(e.key==="Escape")drag=false;
        if(e.key.toLowerCase()==="r")resetView();
    }
    function buttonTool(e){select(Number(e.currentTarget.dataset.tool));}
    canvas.addEventListener("mousedown",down);document.addEventListener("mouseup",up);
    document.addEventListener("mousemove",motion);document.addEventListener("pointerlockchange",lockChange);document.addEventListener("keydown",keyDown);
    document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",buttonTool));
    function update(dt,data){
        camera.rotation.set(pitch,yaw,0);camera.updateMatrixWorld();
        const remaining=status==="ready"?LEVELS[level].duration:status==="running"?Math.max(0,Math.ceil((ends-performance.now())/1000)):finalRemaining;
        if(status==="running"&&remaining===0) finish(false,"Süre doldu. Yeniden dene.");
        audio.update(remaining,performance.now());
        const pulse=status==="running" ? (Math.sin(performance.now()*.007)+1)*.5:0;
        warningLight.intensity=status==="failed"?7:status==="running"&&remaining<=12?pulse*4:0;
        warningLight.color.setHex(status==="won"?0x5bd49f:0xff5a2e);
        lamps.forEach((lamp,i)=>lamp.material=(status==="running"&&pulse>i*.24+.2)||status==="won"?lampOn:lampIdle);
        const timerKey=status+remaining;
        if(lastShown!==timerKey){
            if(status==="running")byId("mission-effect").dataset.state=remaining<=10?"urgent":"";
            timer.textContent=format(remaining);timer.classList.toggle("urgent",remaining<=10&&status==="running");
            drawDisplay(remaining,status);lastShown=timerKey;
            const progress=byId("timer-progress");progress.style.width=(remaining/LEVELS[level].duration*100)+"%";progress.style.background=remaining<=10?"#ff746d":remaining<=25?"#efb76a":"#63d6d8";
        }
        const active=Boolean(data.active);
        reticle.hidden=!active;
        tool.visible=active;
        const hx=THREE.MathUtils.clamp(data.x??0,-1,1)*.82;
        const hy=THREE.MathUtils.clamp(data.y??0,-1,1)*.82;
        reticle.style.left=(50+hx*50)+"%";reticle.style.top=(50-hy*50)+"%";
        const depth=1.05-(data.z??0)*.12;
        const halfH=Math.tan(camera.fov*Math.PI/360)*depth;
        tool.position.set(hx*halfH*camera.aspect,hy*halfH,-depth);
        const hand=data.hand==="Left"?"Left":"Right";
        if(active&&lastHand!==hand){previousGrip=true;lastHand=hand;}
        const jawAngle=data.grip?.015:.27;
        jaws[0].rotation.z=THREE.MathUtils.lerp(jaws[0].rotation.z,jawAngle,1-Math.pow(.65,dt*60));
        jaws[1].rotation.z=-jaws[0].rotation.z;
        const isFlashlightOn=active&&selected===3&&data.grip&&status!=="won"&&status!=="failed";
        if(isFlashlightOn!==beamOn){
            beamOn=isFlashlightOn;byId("flashlight-status").textContent=beamOn?"Açık":"Kapalı";
            if(beamOn)audio.cue("light");
        }
        flashlightBeam.intensity=beamOn?46:0;
        flashlightGlow.emissiveIntensity=beamOn?2.5:0;
        flashlightButton.position.z=THREE.MathUtils.lerp(flashlightButton.position.z,beamOn?.044:.055,1-Math.pow(.65,dt*60));
        const sideSign=hand==="Left"?-1:1;
        flashlight.scale.x=sideSign;
        cutter.scale.x=sideSign;
        virtualHand.update(hand,selected,Boolean(data.grip),dt,tool.position,flashlightButton,flashlightBody,jaws[0].rotation.z);
        if(beamOn){
            camera.getWorldPosition(flashlightOrigin);
            flashlightRay.set(hx,hy,.5).unproject(camera).sub(flashlightOrigin).normalize();
            flashlightBeam.position.copy(flashlightOrigin).addScaledVector(flashlightRay,depth);
            flashlightBeam.target.position.copy(flashlightOrigin).addScaledVector(flashlightRay,4.7);
            flashlightBeam.target.updateMatrixWorld();
        }
        const magnifying=active&&selected===2&&data.grip&&status!=="won"&&status!=="failed";
        zoom=THREE.MathUtils.lerp(zoom,magnifying?1.65:1,1-Math.pow(.78,dt*60));
        lensImage.visible=Boolean(lensTarget&&active&&selected===2&&zoom>1.015);
        lensGlass.opacity=magnifying?.14:.21;
        if(lensImage.visible){
            // Render a square crop centered on the actual lens position. The rest of the view is unchanged.
            const h=1024,w=h*camera.aspect;
            const crop=(lensRadius-.014)/halfH*h/zoom;
            lensCamera.copy(camera,false);
            lensCamera.setViewOffset(w,h,(hx+1)*w/2-crop/2,(1-hy)*h/2-crop/2,crop,crop);
            tool.visible=false;
            const lastTarget=renderer.getRenderTarget();
            const lastShadow=renderer.shadowMap.autoUpdate;
            renderer.shadowMap.autoUpdate=false;
            renderer.setRenderTarget(lensTarget);renderer.render(scene,lensCamera);renderer.setRenderTarget(lastTarget);
            renderer.shadowMap.autoUpdate=lastShadow;
            tool.visible=true;
        }
        hover=null;let best=Infinity;
        for(const c of activeTargets){
            const pos=c.location.clone().project(camera);
            const dist=Math.hypot((pos.x-hx)*camera.aspect,pos.y-hy);
            if(active&&pos.z>=-1&&pos.z<=1&&c.full.visible&&dist<(level==="easy"?.20:c.kind==="symbol"?.085:.105)&&dist<best){best=dist;hover=c;}
        }
        activeTargets.forEach(c=>{
            c.ring.visible=c.full.visible&&c===hover&&selected!==3;
            c.cableMat.emissiveIntensity=c===hover&&selected!==3?1.65:.5;
        });
        reticle.classList.toggle("near",!!hover&&selected!==3);reticle.classList.toggle("closed",active&&data.grip);
        if(active&&data.grip&&!previousGrip&&hover&&status==="running"){
            if(selected===2){msg.textContent=hover.name+" incelendi.";audio.cue("inspect");}
            if((selected===1&&hover.kind==="symbol")||(selected===4&&hover.kind!=="symbol")){
                const result=puzzle.choose(hover.id,selected);
                if(result==="tool"){msg.textContent="Bu adım için "+(puzzle.requiredTool===4?"yan keskiyi":"boş eli")+" seç.";}
                else if(result==="wrong"){audio.cue("cut");finish(false,level==="easy"?"Yanlış renk. Görevi yeniden dene.":hover.kind==="symbol"?"Yanlış sembol. Görevi yeniden dene.":"Yanlış oyun bağlantısı. Görevi yeniden dene.");}
                else if(result==="step"||result==="won"){
                    hover.full.visible=false;hover.cutParts.visible=true;audio.cue(selected===4?"cut":"inspect");
                    score.textContent=puzzle.done+" / "+LEVELS[level].goal;
                    msg.textContent=puzzle.requiredTool===1?"1: El · işaret parmağıyla sıradaki sembole bas.":"Doğru seçim! Sıradaki bağlantıyı seç.";
                    if(result==="won")finish(true,"İmha görevi başarıyla tamamlandı!");
                }
            }
        }
        previousGrip=active?Boolean(data.grip):true;
        hint.textContent=status==="won"||status==="failed"?"Görev sona erdi.":!active?"Kamerayı başlat ve elini göster.":selected===3?(beamOn?"Fener açık · Elinle ışığı yönlendir":"Fener · Pinch basılı tut"):selected===2&&magnifying?"Büyüteç · "+zoom.toFixed(1)+"×":hover?`${hover.name}${level==="easy"?" bağlantı":""} · ${selected===4?"Pinch ile seç":selected===1?(hover.kind==="symbol"?"Pinch ile bas":"4: Yan keskiyi seç"):selected===2?"Pinch tut: büyüt":"Fener"}`:"El imlecini hedefe yaklaştır.";
        renderer.render(scene,camera);
    }
    reset();
    return {scene,camera,update,reset,start,resetView,setLevel(next){if(Object.hasOwn(LEVELS,next)&&status!=="running"){level=next;reset();}},configure(next){settings={...settings,...next};audio.configure(settings.sound,settings.volume);},dispose(){
        audio.dispose();lensTarget?.dispose();
        if(document.pointerLockElement===canvas)document.exitPointerLock();
        canvas.removeEventListener("mousedown",down);document.removeEventListener("mouseup",up);
        document.removeEventListener("mousemove",motion);document.removeEventListener("pointerlockchange",lockChange);document.removeEventListener("keydown",keyDown);
        document.querySelectorAll("[data-tool]").forEach(b=>b.removeEventListener("click",buttonTool));
        reticle.hidden=true;
    }};
}
