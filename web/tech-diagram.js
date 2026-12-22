// A representative, fixed diagram of MediaPipe's landmark numbering.
export function drawHandDiagram(canvas){
    if(!canvas)return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const p=[[144,241],[108,212],[83,182],[62,151],[47,121],[111,149],[105,106],[100,66],[96,30],[147,139],[145,89],[144,48],[143,17],[179,148],[187,105],[193,69],[198,42],[205,169],[224,139],[236,113],[246,91]];
    const links=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]];
    ctx.clearRect(0,0,300,270);
    ctx.lineWidth=3;ctx.lineJoin="round";ctx.strokeStyle="#4c8790";
    for(const line of links){ctx.beginPath();for(const [i,n] of line.entries())i?ctx.lineTo(...p[n]):ctx.moveTo(...p[n]);ctx.stroke();}
    ctx.setLineDash([5,5]);ctx.strokeStyle="#f9bd68";ctx.beginPath();ctx.moveTo(...p[4]);ctx.lineTo(...p[8]);ctx.stroke();
    ctx.strokeStyle="#74e6ab";ctx.beginPath();ctx.moveTo(...p[0]);ctx.lineTo(...p[9]);ctx.stroke();ctx.setLineDash([]);
    for(const [i,[x,y]] of p.entries()){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=[4,8].includes(i)?"#f9bd68":[0,9].includes(i)?"#74e6ab":"#62d3da";ctx.fill();
        ctx.fillStyle="#dce9ed";ctx.font="12px sans-serif";ctx.fillText(String(i),x+8,y-5);}
}
