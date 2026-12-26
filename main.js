const stage=document.getElementById('world'),display=document.getElementById('dashboard'),loadScreen=document.getElementById('loading');
ctx=display.getContext('2d');
const pointers=new Map(),motion=['left','right','gas','brake','boost','hand'];
const bind={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',Space:'hand',ShiftLeft:'boost',ShiftRight:'boost'};
const localKey='summitDrift.v1';
let ready=false,dtBank=0,lastFrame=0,lastScene=-1000,autoScale=1,frameTimes=[],graphicsDirty=true,needsUI=true;
let imgs=[],recovering=false;
let frameSum=0,frameCount=0;
function save(){
 try{localStorage.setItem(localKey,JSON.stringify({best,fastest,paint,vehicle,camera,quality,muted,fovMode}))}catch(e){}
}
function restore(){
 try{
  let data=JSON.parse(localStorage.getItem(localKey))||{};
  best=clamp(+data.best||0,0,1e9);fastest=clamp(+data.fastest||0,0,1000);
  camera=Number.isInteger(data.camera)?clamp(data.camera,0,4):2;vehicle=clamp(data.vehicle|0,0,1);fovMode=clamp(data.fovMode|0,0,3);paint=clamp(data.paint|0,0,3);quality=clamp(data.quality|0,0,2);muted=!!data.muted;
 }catch(e){}
}
restore();
touch=(navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches);
canFull=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen);
function throttleResize(){
 if(!ready)return;
 gameW=max(1,window.innerWidth);gameH=max(1,window.innerHeight);
 let r=min(2,window.devicePixelRatio||1,Math.sqrt(3200000/(gameW*gameH)));
 let targetPixels=quality===1?445000:quality===2?2850000:(touch?1080000:1530000)*autoScale;
 let res=min(r,Math.sqrt(targetPixels/(gameW*gameH)));
 if(quality===1)res=min(res,1);
 let w=max(2,round(res*gameW)),h=max(2,round(res*gameH));
 if(stage.width!==w||stage.height!==h||!mw||scaledQuality!==quality){
  if(stage.width!==w)stage.width=w;
  if(stage.height!==h)stage.height=h;
  resizeGL(w,h)
 }
 if(display.width!==round(gameW*r)||display.height!==round(gameH*r)){
  display.width=round(gameW*r);display.height=round(gameH*r)
 }
 ctx.setTransform(r,0,0,r,0,0);graphicsDirty=needsUI=true
}
function held(id){
 for(let [p,a] of pointers)if(a===id)return true;
 for(let code in keys)if(keys[code]&&bind[code]===id)return true;
 return false
}
function readInput(){return {gas:held('gas')||(touch&&held('hand')),brake:held('brake'),steer:+held('right')- +held('left'),hand:held('hand'),boost:held('boost')}}
function release(){keys={};pointers.clear();hover='';needsUI=true}
function startRace(practice){
 newRun();frameSum=frameCount=observedFps=0;frameTimes=[];free=practice;count=3;scene='count';viewHint=0;dtBank=0;
 graphicsDirty=needsUI=true;audioOn();sound('tick');display.style.cursor='default'
}
function endRun(won){
 victory=won;scene='end';release();
 if(!free){
  best=max(best,floor(game.points));
  if(victory)fastest=fastest?min(fastest,game.elapsed):game.elapsed;
  save()
 }
 sound(won?'win':'fail');needsUI=true
}
function pauseRun(){
 if(scene!=='race'&&scene!=='count')return;
 prePause=scene;scene='pause';release();audioTick({});needsUI=true
}
function doAction(id){
 if(!id||!ready)return;
 audioOn();
 if(help){if(id==='close'||id==='pause'||id==='help')help=false;needsUI=true;return}
 switch(id){
  case 'race':case 'free':startRace(id==='free');break;
  case 'retry':startRace(free);break;
  case 'home':release();scene='menu';showroom();free=false;count=0;break;
  case 'help':help=true;break;
  case 'vehicle':if(scene==='menu'){vehicle=1-vehicle;save()}break;
  case 'mute':muted=!muted;if(!muted)audioOn();if(ac)master.gain.setTargetAtTime(muted?0:.48,ac.currentTime,.02);save();break;
  case 'full':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>{});break;
  case 'pause':if(scene!=='pause'){pauseRun();break}
  case 'resume':scene=prePause==='count'?'count':'race';lastFrame=0;dtBank=0;break;
  case 'camera':if(scene==='race'||scene==='count'){camera=(camera+1)%camNames.length;viewHint=1.234;save()}break;
  case 'fov':fovMode=(fovMode+1)%fovSteps.length;save();break;
  case 'quality':quality=(quality+1)%3;autoScale=1;frameTimes=[];throttleResize();save();break;
  default:if(id.startsWith('paint')){paint=+id.slice(5);save()}
 }
 graphicsDirty=needsUI=true;hover='';
}
function hitAt(x,y){
 for(let i=buttons.length-1;i>=0;i--){let b=buttons[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.id}return ''
}
display.addEventListener('pointerdown',e=>{
 if(!ready||e.button!==0)return;
 e.preventDefault();if(e.pointerType!=='mouse'&&!touch){touch=true;paintUI()}
 let id=hitAt(e.clientX,e.clientY);
 if(!id)return;
 if(motion.includes(id)){pointers.set(e.pointerId,id);display.setPointerCapture(e.pointerId)}
 else{doAction(id);paintUI()}
});
display.addEventListener('pointermove',e=>{
 if(!ready)return;
 let id=hitAt(e.clientX,e.clientY);
 if(pointers.has(e.pointerId)){
  if(motion.includes(id))pointers.set(e.pointerId,id);else if(id==='')pointers.set(e.pointerId,'');
  return
 }
 if(e.pointerType!=='mouse')return;
 if(hover!==id){hover=id;display.style.cursor=id?'pointer':'default';needsUI=true}
});
for(let evt of ['pointercancel','pointerup','lostpointercapture'])display.addEventListener(evt,e=>{pointers.delete(e.pointerId);needsUI=true});
display.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(!ready||e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.code;
 if(bind[k]||['KeyP','Enter','Escape','KeyC','KeyM','KeyR','KeyF','KeyH','KeyV','KeyX'].includes(k))e.preventDefault();
 if(e.repeat)return;
 keys[k]=true;
 if(help){if(['Escape','Enter','KeyH'].includes(k))doAction('close');return}
 if(k==='KeyM')doAction('mute');
 else if(k==='KeyF'&&canFull)doAction('full');
 else if(k==='KeyV'&&scene!=='menu'&&scene!=='end')doAction('fov');
 else if(k==='KeyX'&&scene==='menu')doAction('vehicle');
 else if(k==='KeyC')doAction('camera');
 else if(k==='KeyP'||k==='Escape')doAction('pause');
 else if(k==='KeyH'&&(scene==='menu'||scene==='pause'))doAction('help');
 else if(k==='Enter')doAction(scene==='pause'?'resume':scene==='menu'?'race':scene==='end'?'retry':'');
 else if(k==='KeyR'&&scene!=='menu')doAction('retry');
 else if(scene==='menu'){
  if(bind[k]==='gas')doAction('race');
  else if(bind[k]==='left'||bind[k]==='right')doAction('paint'+((paint+(bind[k]==='right'?1:3))%4))
 }
});
window.addEventListener('keyup',e=>{delete keys[e.code]});
window.addEventListener('resize',throttleResize);
window.addEventListener('blur',()=>{pauseRun();release()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseRun();release()}lastFrame=0});
stage.addEventListener('webglcontextlost',e=>{e.preventDefault();pauseRun();ready=false;recovering=true;loadScreen.hidden=false;loadScreen.textContent='Restoring graphics…'});
stage.addEventListener('webglcontextrestored',()=>{mw=0;initGL(imgs);ready=true;recovering=false;throttleResize();loadScreen.hidden=true;lastFrame=0});
function frame(now){
 requestAnimationFrame(frame);
 if(!ready||document.hidden||recovering)return;
 let elapsed=lastFrame?(now-lastFrame)*.001:0,dt=clamp(elapsed,0,.12);lastFrame=now;
 const input=readInput();
 if(scene==='count'){
  let was=Math.ceil(count);count=max(0,count-dt);
  if(!count){scene='race';sound('go')}
  else if(Math.ceil(count)!==was)sound('tick');
  needsUI=true
 }else if(scene==='race'){
  dtBank+=dt;viewHint=max(0,viewHint-dt);
  while(dtBank>=1/120&&scene==='race'){sim(1/120,input);dtBank-=1/120}
  graphicsDirty=needsUI=true;
  if(elapsed>0&&elapsed<.21){
   frameSum+=elapsed;frameCount++;
   if(frameSum>1){
    observedFps=round(frameCount/frameSum);frameCount=frameSum=0
   }
  }
  if(!quality&&elapsed>0&&elapsed<.21){
   frameTimes.push(elapsed);
   if(frameTimes.length>=54){
    let avg=frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length;frameTimes.length=0;
    let change=avg>.025?max(.29,autoScale*(avg>.04?.65:.84)):avg<.018?min(1,autoScale*1.095):autoScale;
    if(change!==autoScale){autoScale=change;throttleResize()}
   }
  }
 }else if(scene==='menu'&&!help){
  menuClock+=dt;
  if(now-lastScene>49)graphicsDirty=true
 }
 audioTick(input);
 if(graphicsDirty){
  draw3d(stage.width,stage.height);lastScene=now;graphicsDirty=false;needsUI=true
 }
 if(needsUI){paintUI();needsUI=false}
}
async function boot(){
 try{
  gl=stage.getContext('webgl2',{alpha:false,antialias:!touch,depth:true,powerPreference:'high-performance'});
  if(!gl)throw Error('This game needs WebGL 2. Open it in a browser with hardware acceleration enabled.');
  let fontReady=Promise.all([document.fonts.load('24px Race'),document.fonts.load('14px UI')]).catch(()=>{});
  imgs=await Promise.all(assets.map(url=>new Promise((resolve,reject)=>{
   let img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('The embedded scenery could not be decoded.'));img.src=url
  })));
  await fontReady;
  initGL(imgs);ready=true;throttleResize();
  draw3d(stage.width,stage.height);paintUI();loadScreen.hidden=true;
  requestAnimationFrame(frame)
 }catch(e){ready=false;loadScreen.hidden=false;loadScreen.textContent=e.message;console.error(e)}
}
boot();
