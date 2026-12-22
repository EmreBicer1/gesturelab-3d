// Entirely arbitrary arcade rules, unrelated to actual devices or wiring.
export const LEVELS={
    easy:{label:"Kolay",duration:60,goal:1,description:"Kırmızı bağlantı",guide:"4 ile kırmızı oyun bağlantısını seç."},
    medium:{label:"Orta",duration:45,goal:3,description:"B → D → A",guide:"4: Etiketli oyun bağlantılarını gösterilen sırada ayır."},
    hard:{label:"Zor",duration:30,goal:5,description:"C → F → B · ◇ → △",guide:"4 ile oyun bağlantılarını, ardından 1 ile sembolleri sırayla seç."}
};
export const SYMBOLS=["◇","○","△","★"];
const SEQUENCES={easy:["Kırmızı"],medium:["B","D","A"],hard:["C","F","B","diamond","triangle"]};
const toolFor=id=>["diamond","circle","triangle","star"].includes(id)?1:4;
export function createPuzzle(level="easy"){
    let done=0,ended=false;
    return {
        get done(){return done;},
        get next(){return SEQUENCES[level][done];},
        get requiredTool(){return toolFor(this.next);},
        choose(id,tool){
            if(ended)return "ignored";
            const target=this.next;
            if(tool!==toolFor(target))return "tool";
            if(id!==target){ended=true;return "wrong";}
            done++;if(done===LEVELS[level].goal){ended=true;return "won";}return "step";
        }
    };
}
