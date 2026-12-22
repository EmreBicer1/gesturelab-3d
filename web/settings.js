// Browser-local settings; no server or camera data is stored here.
const KEY="gesturelab.settings.v1";
export const DEFAULT_SETTINGS=Object.freeze({sensitivity:1,smoothing:0,sound:true,volume:.38});
function storageOrNull(){try{return globalThis.localStorage;}catch{return null;}}
const clamp=(v,min,max,fallback)=>typeof v==="number"&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
export function normalizeSettings(raw={}){
    raw=raw&&typeof raw==="object"?raw:{};
    return {sensitivity:clamp(raw.sensitivity,.75,1.4,1),smoothing:clamp(raw.smoothing,0,.85,0),
        sound:typeof raw.sound==="boolean"?raw.sound:true,volume:clamp(raw.volume,0,1,.38)};
}
export function loadSettings(storage=storageOrNull()){
    try{return normalizeSettings(JSON.parse(storage?.getItem(KEY)??"{}"));}catch{return {...DEFAULT_SETTINGS};}
}
export function saveSettings(raw,storage=storageOrNull()){
    const settings=normalizeSettings(raw);
    try{storage?.setItem(KEY,JSON.stringify(settings));}catch{}
    return settings;
}
