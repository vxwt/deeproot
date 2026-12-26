// Synthesized engine, road, tire noise and arcade cues. No audio downloads.
let ac=null,master,roadAudio,skidAudio,motor,tones=[],hiss;
function gain(node,value){
 let g=ac.createGain();g.gain.value=value;node.connect(g);g.connect(master);return g
}
function audioOn(){
 if(muted)return;
 try{
  if(ac){if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});return}
  let Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  ac=new Audio();master=ac.createGain();master.gain.value=.48;master.connect(ac.destination);
  motor=ac.createBiquadFilter();motor.type='lowpass';motor.frequency.value=320;motor.Q.value=.75;
  let mg=gain(motor,0);
  for(let r of [1,1.016,2,3.02]){
   let o=ac.createOscillator(),g=ac.createGain();g.gain.value=r<2?.157:.07;
   o.type=r<2?'sawtooth':'triangle';o.frequency.value=44*r;o.connect(g);g.connect(motor);o.start();tones.push({o,r,mg})
  }
  let len=ac.sampleRate*2,buffer=ac.createBuffer(1,len,ac.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
  hiss=ac.createBufferSource();hiss.buffer=buffer;hiss.loop=true;
  function noise(f,q){
   let filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q;hiss.connect(filter);
   return {level:gain(filter,0),filter}
  }
  roadAudio=noise(520,.53);skidAudio=noise(1750,3.87);hiss.start()
 }catch(e){ac=null}
}
function audioTick(input){
 if(!ac)return;
 let t=ac.currentTime,g=game,drive=scene==='race'&&!muted;
 let rpm=(g.v*3.6-[0,0,51,91,133,174,214,248][g.gear])/45;
 let base=43+(g.gear>1?42:0)+rpm*65+5*g.boost+(input.gas?6:0);
 for(let {o,r} of tones)o.frequency.setTargetAtTime(base*r,t,.069);
 tones[0].mg.gain.setTargetAtTime(drive?(input.gas?.49:.292)*(g.shift>0?.29:1):0,t,.035);
 motor.frequency.setTargetAtTime(170+base*(input.gas?3.09:1.74)+g.boost*367,t,.06);
 roadAudio.level.gain.setTargetAtTime(drive?g.v*.00117+g.boost*.238:0,t,.058);
 skidAudio.level.gain.setTargetAtTime(drive?g.drift*.28:0,t,.056);
 skidAudio.filter.frequency.setTargetAtTime(1050+sin(g.elapsed*21)*131+g.v*8,t,.079);
}
function sound(id){
 if(!ac||muted)return;
 let t=ac.currentTime;
 const note=(a,b,len,vol,type='sine',delay=0)=>{
  let v=ac.createOscillator(),g=gain(v,0),s=t+delay;v.type=type;v.frequency.setValueAtTime(a,s);v.frequency.exponentialRampToValueAtTime(b,s+len);
  g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(vol,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+len);
  v.start(s);v.stop(s+len+.01);v.onended=()=>{v.disconnect();g.disconnect()}
 };
 if(id==='hit'||id==='shift'){
  let hit=id==='hit',length=hit?.46:.116;
  let a=ac.createBufferSource();a.buffer=hiss.buffer;let f=ac.createBiquadFilter();f.frequency.value=hit?1750:395;a.connect(f);
  let g=gain(f,hit?.615:.244);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  a.start();a.stop(t+length);a.onended=()=>{a.disconnect();f.disconnect();g.disconnect()};
  note(hit?135:107,34,length,hit?.52:.122,'triangle')
 }
 if(id==='gate'||id==='win'){note(659,659,.36,.26);note(988,988,.48,.22,'sine',.105);if(id==='win')note(1318,1318,.8,.21,'sine',.224)}
 if(id==='pass')note(443,750,.173,.171);
 if(id==='go')note(1100,1100,.42,.21);
 if(id==='tick')note(550,550,.23,.167);
 if(id==='fail')note(367,118,.82,.28,'triangle')
}
