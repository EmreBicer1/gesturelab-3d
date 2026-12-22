import { drawHandDiagram } from "./tech-diagram.js";
const $ = id => document.getElementById(id);
export function setupLecture({openLab}){
    const slides=[...document.querySelectorAll(".lecture-slide")];
    let index=0;
    function show(n){
        index=Math.max(0,Math.min(slides.length-1,n));
        slides.forEach((slide,i)=>slide.hidden=i!==index);
        $("lecture-prev").disabled=index===0;
        $("lecture-next").disabled=index===slides.length-1;
        $("lecture-count").textContent=String(index+1).padStart(2,"0")+" / "+slides.length;
        $("lecture-progress").style.width=((index+1)/slides.length*100)+"%";
        $("lecture-jump").value=String(index);
        $("tech-workspace").scrollTop=0;
        $("lecture-stage").scrollTop=0;
        if(index===0)drawHandDiagram($("tech-cover-canvas"));
        if(index===6)drawHandDiagram($("tech-hand-canvas"));
    }
    $("lecture-prev").onclick=()=>show(index-1);
    $("lecture-next").onclick=()=>show(index+1);
    $("lecture-jump").onchange=e=>show(Number(e.target.value));
    $("lecture-start").onclick=()=>$("start-camera").click();
    $("lecture-stop").onclick=()=>$("stop-camera").click();
    $("lecture-calibrate").onclick=()=>$("calibrate").click();
    $("lecture-demo-lab").onclick=async()=>{
        if(document.fullscreenElement===$("tech-workspace"))await document.exitFullscreen().catch(()=>{});
        openLab();
    };
    document.addEventListener("keydown",e=>{
        if($("tech-workspace").hidden||e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
        const next={ArrowRight:index+1,PageDown:index+1,ArrowLeft:index-1,PageUp:index-1,Home:0,End:slides.length-1}[e.key];
        if(next!==undefined){e.preventDefault();show(next);}
    });
    show(0);
    return {open(){show(0);}};
}
export function updateLectureLive(data,frameURL){
    const active=Boolean(data.active), state=data.camera_state, live=state==="running"&&Boolean(frameURL);
    const img=$("lecture-camera");
    if(live){if(img.getAttribute("src")!==frameURL)img.src=frameURL;}
    else img.removeAttribute("src");
    img.hidden=!live;
    $("lecture-camera-placeholder").hidden=live;
    $("lecture-camera-placeholder").textContent=state==="running"?"Kamera görüntüsü bekleniyor":state==="starting"?"Kamera başlatılıyor…":"Kamera kapalı veya görüntü bekleniyor";
    $("lecture-fps").textContent=state==="running"?(data.fps??"—")+" FPS":"— FPS";
    for(const axis of ["x","y","z"])$("lecture-"+axis).textContent=active?Number(data[axis]).toFixed(3):"—";
    $("lecture-ratio").textContent=active&&data.ratio!=null?Number(data.ratio).toFixed(3):"—";
    $("lecture-hand").textContent=active?((data.hand==="Right"?"Sağ":data.hand==="Left"?"Sol":"El")+" / "+(data.hands??0)*21):"—";
    $("lecture-grip").textContent=active?(data.grip?"KAVRA":"BIRAK"):"DUR";
    for(const [a,b] of [["lecture-start","start-camera"],["lecture-stop","stop-camera"],["lecture-calibrate","calibrate"]])$(a).disabled=$(b).disabled;
    $("lecture-status").textContent=data.camera_error||$("camera-error").textContent||(active?"El algılandı · Canlı değerler":"Kamera seçimi ana panelde yapılır; elinizi gösterin.");
}
