// Run with Node.js 20 or later. No packages or browser needed.
const fs = require('node:fs');
const source = fs.readFileSync(__dirname+'/src/race.js','utf8');
const tests = function() {
const assert=require('node:assert/strict');
function sound(){}function endRun(){}
for(vehicle of [0,1])for(let turn of [1,-1]){
 scene='race';newRun();game.v=37;game.s=turn>0?62:244;game.x=0;cars=[];rocks=[];game.nitro=.2;
 let g=game;
 const tick=(n,steer,hand,gas=true,brake=false)=>{for(let i=0;i<n;i++)sim(1/120,{steer,hand,gas,brake})};
 tick(19,turn,true);assert(g.turn===turn);tick(60,0,false);
 console.log(modelName(),turn,'slide',g.slip*57.296,'speed',g.v*3.6,'offset',g.x,'drift pts',g.chain);
 assert(g.slip*turn>.22&&g.combo>0&&g.chain>0&&g.nitro>.2);
 assert(g.rack*turn<0);assert(g.v>34&&g.hit===0);
 let peak=g.slip*turn;
 tick(34,-turn,false);assert(g.slip*turn<.13);tick(59,0,false,false);
 assert(abs(g.slip)<.04);
 tick(211,0,false,false,true);assert(g.combo===0&&g.multi===1&&g.streak===0);
 newRun();g=game;g.x=0;g.v=8;tick(60,turn,true,false);assert(!g.slip&&!g.chain);
 newRun();g=game;g.v=29;g.x=0;tick(72,0,true);assert(!g.slip&&!g.chain);
 newRun();g=game;g.x=0;g.v=35;tick(24,turn,true);tick(53,0,false,false);
 assert(abs(g.slip)<.13);
 function modelName(){return vehicle?'Sedan':'GT'}
}
}
new Function('require','function sound(){} function endRun(){}\n'+source+'\n('+tests.toString()+')()')(require);
console.log('Drift tests passed.');
