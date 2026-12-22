import * as THREE from "three";

// Original procedural glove. Each digit has a smooth, tapered, curved surface;
// tool-specific grasp poses keep the fingers wrapped around the actual handle.
export function createVirtualHand(tool){
    const root=new THREE.Group();root.name="virtual-hand";tool.add(root);
    const pose=new THREE.Group();pose.name="grasp-pose";root.add(pose);
    const leather=new THREE.MeshStandardMaterial({color:0x30353a,roughness:.78,metalness:.02});
    const seam=new THREE.MeshStandardMaterial({color:0x20262b,roughness:.92});
    const cuffMat=new THREE.MeshStandardMaterial({color:0x242e36,roughness:.92});
    const sleeve=new THREE.MeshStandardMaterial({color:0x34424b,roughness:.96});
    const sphere=new THREE.SphereGeometry(1,28,20);
    function mesh(geo,mat,parent){const m=new THREE.Mesh(geo,mat);parent.add(m);return m;}
    function oval(parent,x,y,z,a,b,c,mat=leather){
        const m=mesh(sphere,mat,parent);m.position.set(x,y,z);m.scale.set(a,b,c);return m;
    }
    // The palm is long across the hand, with a softly rounded heel and thenar pad.
    const palm=oval(pose,.079,-.003,.006,.051,.071,.035);palm.rotation.z=-.21;
    const thenar=oval(pose,.065,.039,-.012,.031,.034,.023);
    const heel=oval(pose,.104,-.041,.008,.037,.038,.029);heel.rotation.z=-.31;
    // Subtle dark knuckle stitching, rather than disconnected metallic spheres.
    const knuckles=[];
    for(let i=0;i<4;i++)knuckles.push(oval(pose,.052,.043-i*.030,.034,.015,.010,.004,seam));
    const ROWS=20,SIDES=12;
    function finger(name){
        const geo=new THREE.BufferGeometry();
        geo.setAttribute("position",new THREE.BufferAttribute(new Float32Array((ROWS+1)*(SIDES+1)*3),3).setUsage(THREE.DynamicDrawUsage));
        const indices=[];
        for(let i=0;i<ROWS;i++)for(let j=0;j<SIDES;j++){
            const a=i*(SIDES+1)+j,b=a+SIDES+1;indices.push(a,a+1,b,b,a+1,b+1);
        }
        geo.setIndex(indices);
        const m=mesh(geo,leather,pose);m.name=name;m.frustumCulled=false;return m;
    }
    const digits=Array.from({length:4},(_,i)=>finger("finger-"+i));
    const thumb=finger("thumb");
    const cuff=mesh(new THREE.CylinderGeometry(.038,.045,.066,24),cuffMat,root);
    const arm=mesh(new THREE.CylinderGeometry(.036,.084,1,24),sleeve,root);
    const armTrim=mesh(new THREE.CylinderGeometry(.041,.041,.012,24),seam,root);
    const axis=new THREE.Vector3(0,1,0);
    const v=(x,y,z)=>new THREE.Vector3(x,y,z);
    let prevKey="",press=0;
    function shapeDigit(m,coords,radius){
        const curve=new THREE.CatmullRomCurve3(coords.map(p=>v(...p)));
        const attr=m.geometry.attributes.position;
        for(let i=0;i<=ROWS;i++){
            const t=i/ROWS,p=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
            const normal=new THREE.Vector3().crossVectors(tangent,Math.abs(tangent.y)>.91?v(1,0,0):axis).normalize();
            const binormal=new THREE.Vector3().crossVectors(tangent,normal).normalize();
            const taper=t>.82?Math.sqrt(Math.max(.003,1-((t-.82)/.18)**2)):(1-.19*t);
            const rad=radius*taper;
            for(let j=0;j<=SIDES;j++){
                const a=j/SIDES*Math.PI*2;
                const pt=p.clone().addScaledVector(normal,Math.cos(a)*rad).addScaledVector(binormal,Math.sin(a)*rad);
                attr.setXYZ(i*(SIDES+1)+j,pt.x,pt.y,pt.z);
            }
        }
        attr.needsUpdate=true;m.geometry.computeVertexNormals();
    }
    function setPalm(open){
        palm.position.set(open?0:.079,open?0:-.003,open?0:.006);
        palm.scale.set(open?.050:.051,open?.067:.071,open?.026:.035);
        palm.rotation.z=open?0:-.21;
        thenar.position.set(open?-.036:.065,open?-.014:.039,open?.005:-.012);
        thenar.scale.set(open?.025:.031,open?.044:.034,open?.022:.023);
        heel.position.set(open?.006:.104,open?-.051:-.041,open?0:.008);
        heel.scale.set(open?.039:.037,open?.027:.038,open?.025:.029);
        heel.rotation.z=open?0:-.31;
        knuckles.forEach((k,i)=>{
            k.visible=!open;
        });
    }
    function setPose(selected,closed,angle,buttonZ){
        const open=selected===1,flashlight=selected===3,cut=selected===4;
        setPalm(open);
        if(open){
            // Open palm, four individually proportioned upright fingers and an opposed thumb.
            // Pinch blends to a pointing gesture; index tip ends at the cursor.
            const xs=[-.035,-.010,.016,.040],lengths=[.100,.116,.104,.078];
            for(let i=0;i<4;i++){
                const x=xs[i],l=lengths[i],s=(i-1.4)*.006;
                const normal=[[x,.043,0],[x+s*.4,.074,.001],[x+s*.75,.045+l*.72,.003],[x+s,.045+l,.001]];
                const pointing=i===0?[[x,.043,0],[x-.001,.080,-.009],[-.035,.119,-.026],[-.035,.145,-.042]]:
                    [[x,.043,0],[x,.071,.017],[x,.050,.041],[x,.020,.032]];
                const coords=normal.map((p,j)=>p.map((value,k)=>THREE.MathUtils.lerp(value,pointing[j][k],press)));
                shapeDigit(digits[i],coords,[.012,.013,.012,.0105][i]);
            }
            const normal=[[-.040,-.013,.002],[-.061,.009,.002],[-.079,.030,.004],[-.092,.043,.001]];
            const pointing=[[-.040,-.013,.002],[-.056,.013,.017],[-.038,.039,.035],[-.012,.035,.030]];
            shapeDigit(thumb,normal.map((p,j)=>p.map((value,k)=>THREE.MathUtils.lerp(value,pointing[j][k],press))),.016);
            return;
        }
        const radius=flashlight?.046:cut?.035:.030;
        const spread=cut?Math.sin(angle)*.12:0;
        const xReach=cut?-.035-spread*.55:-radius*.28;
        // Four fingers wrap around the viewer-facing surface and curl behind the handle.
        // Their relative pose stays unchanged on the magnifier and flashlight.
        for(let i=0;i<4;i++){
            const y=.043-i*.030,short=i===3?.008:i===0?.003:0;
            const r=[.015,.016,.015,.013][i];
            const outer=radius+r*.68;
            shapeDigit(digits[i],[
                [.070,y,.014],[.047,y+.003,outer*.82],[.013,y+.001,outer],
                [xReach+short+.004,y-.005,outer*.91],[xReach+short,y-.009,.010]
            ],r);
        }
        if(flashlight){
            // The grip frame is the flashlight body; only the thumb moves to the button.
            const z=buttonZ+.012+.019*(1-press);
            shapeDigit(thumb,[[.094,.039,.002],[.069,.069,.020],[.035,.085,.052],[.006,.096,z],[0,.083,z]],.018);
        }else if(cut){
            shapeDigit(thumb,[[.098,.040,.001],[.076,.075,.015],[.040+spread,.068,.041],[.019+spread,.040,.040]],.018);
        }else{
            shapeDigit(thumb,[[.096,.038,.001],[.068,.076,.017],[.026,.080,.039],[.003,.064,.036]],.018);
        }
    }
    function link(m,a,b){
        const d=a.clone().sub(b);m.position.copy(a).add(b).multiplyScalar(.5);
        m.scale.y=d.length();m.quaternion.setFromUnitVectors(axis,d.normalize());
    }
    return {root,update(side,selected,closed,dt,position,buttonPoint,body,jawAngle){
        const sign=side==="Left"?-1:1;
        root.scale.x=sign;
        pose.rotation.set(0,0,0);
        if(selected===3){
            pose.position.copy(body.position);pose.quaternion.copy(body.quaternion);
            pose.translateY(-.028);
        }else if(selected===4){pose.position.set(0,-.198,0);}
        else if(selected===1){pose.position.set(.035,-.145,0);}
        else {pose.position.set(0,-.245,0);}
        press=selected===3||selected===1?THREE.MathUtils.lerp(press,closed?1:0,1-Math.pow(.68,dt*60)):0;
        const angle=selected===4?jawAngle:0,buttonZ=selected===3?buttonPoint.position.z:0;
        // Geometry stays exactly static during magnifier pinch.
        const key=selected+"|"+angle.toFixed(3)+"|"+press.toFixed(3)+"|"+buttonZ.toFixed(3);
        if(key!==prevKey){setPose(selected,closed,angle,buttonZ);prevKey=key;}
        pose.updateMatrix();
        const wrist=(selected===1?v(.008,-.066,.006):v(.120,-.050,.010)).applyMatrix4(pose.matrix);
        const cuffEnd=(selected===1?v(.021,-.124,.018):v(.152,-.099,.021)).applyMatrix4(pose.matrix);
        const dir=wrist.clone().sub(cuffEnd).normalize();
        cuff.position.copy(wrist).add(cuffEnd).multiplyScalar(.5);cuff.quaternion.setFromUnitVectors(axis,dir);
        armTrim.position.copy(cuffEnd);armTrim.quaternion.copy(cuff.quaternion);
        const end=v(.48-sign*position.x,-.88-position.y,.44);
        link(arm,cuffEnd,end);
    }};
}
