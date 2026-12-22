// Local-only records. Storage errors must never interrupt a mission.
const KEY="gesturelab.records.v1";
export const recordLabels={"lab-1":"Robotik · Tek nesne","lab-3":"Robotik · Üç nesne","easy":"İmha · Kolay","medium":"İmha · Orta","hard":"İmha · Zor"};
function localStore(){try{return globalThis.localStorage;}catch{return null;}}
export function readRecords(storage=localStore()){
    try { const data=JSON.parse(storage?.getItem(KEY)||"{}");return data&&typeof data==="object"&&!Array.isArray(data)?data:{}; }catch{return {};}
}
export function saveRecord(mode,points,seconds,storage=localStore()){
    if(!Object.hasOwn(recordLabels,mode)||!Number.isFinite(points)||!Number.isFinite(seconds)||points<0||seconds<0)return null;
    const data=readRecords(storage),old=data[mode]||{};
    const row={count:(Number(old.count)||0)+1,best:Math.max(Number(old.best)||0,points),fastest:Number.isFinite(old.fastest)?Math.min(old.fastest,seconds):seconds};
    data[mode]=row;
    try{storage?.setItem(KEY,JSON.stringify(data));}catch{}
    return row;
}
export function renderRecords(container){
    if(!container)return;
    const data=readRecords();container.replaceChildren();
    for(const [mode,label] of Object.entries(recordLabels)){
        const row=document.createElement("div");row.className="record-row";
        const values=data[mode];for(const value of [label,values?String(values.best):"—",values?values.fastest+" sn":"—",values?String(values.count):"0"]){
            const cell=document.createElement("span");cell.textContent=value;row.appendChild(cell);
        }container.appendChild(row);
    }
}
