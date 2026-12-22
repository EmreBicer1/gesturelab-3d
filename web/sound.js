// Original synthesized game audio, no external recordings or assets.
export function beepInterval(remaining) {
    return remaining>40?2:remaining>25?1.5:remaining>12?1:remaining>5?.5:.3;
}
export function createGameAudio() {
    let ctx=null, master=null, bed=null, voices=[], nextBeep=0, nextMusic=0, musicStep=0, enabled=true, level=.38, playing=false;
    function ensure(){
        if(!enabled)return false;
        try{
            const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
            if(!Audio)return false;
            if(!ctx){
                ctx=new Audio();master=ctx.createGain();master.gain.value=level;
                master.connect(ctx.destination);
            }
            if(ctx.state==="suspended")ctx.resume().catch(()=>{});
            return true;
        }catch{return false;}
    }
    function tone(freq,seconds,volume,type="sine",delay=0){
        if(!ctx||!master||!enabled)return;
        const t=ctx.currentTime+delay;
        const oscillator=ctx.createOscillator(),gain=ctx.createGain();
        oscillator.type=type;oscillator.frequency.value=freq;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
        oscillator.connect(gain);gain.connect(master);
        oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
        oscillator.start(t);oscillator.stop(t+seconds+.02);
    }
    function stopBed(){
        if(bed){try{bed.gain.cancelScheduledValues(ctx.currentTime);bed.gain.setTargetAtTime(0,ctx.currentTime,.035);}catch{}}
        for(const osc of voices){try{osc.stop(ctx.currentTime+.15);}catch{}}
        voices=[];bed=null;
    }
    function beginBed(){
        if(!ensure()||bed)return;
        bed=ctx.createGain();bed.gain.value=.06;bed.connect(master);
        const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=420;filter.Q.value=.7;filter.connect(bed);
        for(const f of [55,82.41,110.6]){
            const o=ctx.createOscillator();o.type="triangle";o.frequency.value=f;
            const g=ctx.createGain();g.gain.value=.22;o.connect(g);g.connect(filter);o.start();voices.push(o);
        }
        const lfo=ctx.createOscillator(),lfoGain=ctx.createGain();
        lfo.frequency.value=.38;lfoGain.gain.value=.017;lfo.connect(lfoGain);lfoGain.connect(bed.gain);lfo.start();voices.push(lfo);
    }
    return {
        unlock(){ensure();},
        start(){playing=true;nextBeep=0;nextMusic=0;musicStep=0;beginBed();},
        update(remaining,now){
            if(!playing||!enabled||!ctx||ctx.state!=="running")return;
            if(remaining<=0)return;
            if(now>=nextBeep){
                tone(remaining<=12?950:760,.085,.16,"sine");
                nextBeep=now+beepInterval(remaining)*1000;
            }
            if(now>=nextMusic){
                const bass=[55,65.41,61.74,49][musicStep++%4];
                tone(bass,.72,.055,"triangle");tone(bass*2,.29,.024,"sine",.32);
                nextMusic=now+1200;
            }
            if(bed)bed.gain.value=.06+(60-remaining)*.00035;
        },
        cue(type){
            if(!enabled||!ensure())return;
            if(type==="light")tone(520,.08,.08,"sine");
            if(type==="inspect")tone(410,.12,.09,"triangle");
            if(type==="cut")tone(180,.09,.10,"triangle");
            if(type==="grab"){tone(290,.10,.09,"triangle");tone(440,.09,.07,"sine",.06);}
            if(type==="drop")tone(200,.11,.08,"triangle");
            if(type==="place"){tone(523,.12,.08,"sine");tone(659,.15,.08,"sine",.10);}
            if(type==="complete"){[392,494,587,784].forEach((f,i)=>tone(f,.25,.09,"triangle",i*.12));}
        },
        finish(success){
            playing=false;stopBed();
            if(enabled&&ctx){
                const notes=success?[392,494,587]:[220,165,110];
                notes.forEach((n,i)=>tone(n,.25,.11,"triangle",i*.14));
            }
        },
        stop(){playing=false;stopBed();},
        configure(on,volume=level){
            const wasEnabled=enabled;enabled=Boolean(on);level=Math.min(1,Math.max(0,volume));
            if(master)master.gain.setTargetAtTime(enabled?level:0,ctx.currentTime,.04);
            if(!enabled)stopBed();
            else if(playing&&!wasEnabled){beginBed();nextBeep=0;nextMusic=0;}
        },
        dispose(){playing=false;stopBed();if(ctx)ctx.close().catch(()=>{});}
    };
}
