'use strict';
const PI=Math.PI,{cos,sin,abs,min,max,sqrt,floor,round,pow,exp,atan2,hypot}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(v,b)),mix=(a,b,t)=>a+t*(b-a),ease=(v)=>v*v*(3-2*v),smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)));
const relax=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const norm=a=>mul(a,1/(hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const gates=[400,900,1400,1900,2400,2950,3450,3950,4450,5000,5500,6000],finish=gates.at(-1);
const route=[],step=2,start=-120;
const bends=[[0,15,0],[43,147,.71],[214,357,-.64],[442,605,.38],[710,854,-1.25],[970,1166,1.28],[1250,1412,-.36],[1500,1634,.67],[1720,1846,-.63],[1990,2174,1.34],[2290,2468,-1.41],[2545,2710,.17],[2754,2922,-.48],[3020,3170,.98],[3250,3426,-1.21],[3500,3610,-.56],[3690,3840,.52],[3970,4120,-1.4],[4250,4430,1.41],[4540,4680,-.13],[4790,4950,.88],[5030,5170,-.68],[5240,5410,1.25],[5480,5650,-1.37],[5710,5880,.05]];
function bearing(s){
 let h=0;
 for(let [a,b,end] of bends){if(s<=a) break;h=mix(h,end,smooth(a,b,s))}
 return h;
}
function elev(s){return 5*sin(s*.009)+1.8*sin(s*.021+.4)+16*cos(s*.004)-s*.014}
for(let s=start,x=0,z=0;s<=finish+400;s+=step){
 let h=bearing(s),k=(bearing(s+6)-bearing(s-6))/12;
 route.push({s,x,z,y:elev(s),h,k,bank:-clamp(k*5.1,-.116,.116),slope:(elev(s+1)-elev(s-1))*.5});
 x+=step*sin(bearing(s+1)); z+=step*cos(bearing(s+1));
}
function at(s){
 let n=clamp((s-start)/step,0,route.length-1.01),i=floor(n),t=n-i,a=route[i],b=route[i+1];
 return {s,x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t),h:mix(a.h,b.h,t),k:mix(a.k,b.k,t),bank:mix(a.bank,b.bank,t),slope:mix(a.slope,b.slope,t)}
}
function pos(a,x=0,y=0,z=0){return [a.x+cos(a.h)*x+sin(a.h)*z,a.y+y+x*a.bank+z*a.slope,a.z-sin(a.h)*x+cos(a.h)*z]}
let vehicle=0;
let game, keys={}, cars=[], rocks=[], particles=[],marks=[], random, camera=2, best=0,fastest=0,free=false,scene='menu';
const camNames=['Chase','Close chase','Cockpit','Hood','Bumper'];
function newRun(){
 random=rng(722);
 game={x:2.15,s:0,v:0,side:0,yaw:0,rack:0,slip:0,slideHold:0,spin:0,kick:0,turn:0,handDown:false,combo:0,wheel:0,steer:0,lean:0,drift:0,chain:0,points:0,multi:1,nitro:.74,boost:0,thrust:false,brake:false,gear:1,shift:0,time:32,elapsed:0,gate:0,shock:0,lock:0,crash:0,inv:0,streak:0,hit:0,notice:'',msg:0,warning:0,peak:0,passed:0,exhaust:0,fall:0};
 cars=[];rocks=[];particles=[];marks=[];
 for(let i=0;i<95;i++){
  let slow=i%5===3;
  cars.push({s:208+157*i+random()*62,x:slow?2.72:-2.6+(random()-.5)*.7,v:slow?17+random()*2:-16-random()*10,paint:i%6,model:(i+1)%2,fly:0,out:false,dir:slow?1:-1,passed:false});
 }
 for(const [s,x] of [[825,2.75],[1550,-2.6],[2330,3],[3140,2.3],[3860,-2.4],[4730,2.4],[5390,-2.8],[5760,2.6]]){
  rocks.push({s,x,land:x,t:-1,high:20,out:false})
 }
}
function notify(label,t=1.4){game.notice=label;game.msg=t}
function puff(s,x,y,kind,dx=0,dy=0,dz=0){
 if(particles.length>150)particles.shift();
 const p=pos(at(s),x,y);
 particles.push({p,kind,init:kind===0?.48+random()*.48:.25+random()*.46,age:0,vel:[dx,dy,dz],size:.55+random()*.58})
}
function sparks(s,x,big){
 for(let j=0;j<(big?48:15);j++)puff(s,x,.5,1,(random()-.5)*15,2+random()*10,(random()-.5)*19)
}
function collision(side,severe,obj){
 const g=game;
 if(g.inv>0)return;
 sparks(g.s,g.x,severe);g.shock=1;g.hit++;g.inv=severe?2.5:1.05;g.lock=severe?.65:.14;
 g.turn=g.kick=g.slideHold=g.slip=g.spin=g.combo=0;
 g.chain=0;g.multi=1;g.streak=0;g.drift=0;g.side=side*(severe?4:3.5);
 if(obj){obj.fly=1;obj.v=g.v*.39;obj.force=-side}
 if(severe){g.crash=1;g.impactSide=side;g.yaw=side*.5;g.v*=.29;notify('IMPACT  /  COMBO LOST',1.9)}
 else{g.v*=.68;notify('COMBO LOST',1)}
 sound('hit');
}
function sim(dt,input){
 let g=game;
 g.elapsed+=dt;g.time-=dt;
 for(let k of ['lock','inv','msg','shift'])g[k]=max(0,g[k]-dt);
 g.shock=max(0,g.shock-dt*1.8);g.crash=max(0,g.crash-dt*.78);
 let a=at(g.s),steer=g.lock?0:input.steer;
 const gas=!!(input.gas||(input.boost&&g.nitro>.005&&g.v>3))&&!g.lock&&!input.brake;
 g.steer=relax(g.steer,steer,steer?10.4:12,dt);
 const k=g.steer,curve=clamp(a.k*71,-1,1);
 const entry=input.hand&&g.v>9&&!input.brake&&!g.lock&&!g.crash;
 // A short tap delivers an impulse. Rear grip then depends on load,
 // throttle and countersteering instead of the button being held.
 if(entry&&!g.handDown)g.kick=.20;
 g.handDown=entry;
 g.kick=max(0,g.kick-dt);
 const catchSlide=g.turn*k<-.22;
 const initiate=(entry||g.kick>0)&&abs(k)>.14&&!g.lock&&g.v>9&&!input.brake;
 if(initiate&&(!g.turn||abs(g.slip)<.076||g.turn*k>.12)){
  g.turn=Math.sign(k);
  g.slideHold=.46;
 }
 const bend=g.turn*curve;
 const power=gas&&bend>.15&&abs(g.slip)>.11&&!catchSlide&&g.turn*g.slip>0;
 g.slideHold=max(0,g.slideHold-dt*(catchSlide?2.9:1));
 if(!gas&&!entry)g.slideHold=min(g.slideHold,.125);
 if(catchSlide&&abs(k)>.54&&g.spin*g.turn<0&&abs(g.slip)<.205)g.slideHold=0;
 if(input.brake||g.lock||g.v<7||g.crash)g.slideHold=0;
 const active=g.turn&&(g.slideHold>0||power)&&!g.lock&&g.v>7&&!g.crash;
 let wanted=0;
 if(active){
  let balance=.153+.167*max(0,bend)+.131*max(0,k*g.turn);
  balance+=gas?.058:0;
  if(entry||g.kick>0)balance+=.094;
  wanted=g.turn*clamp(balance*(vehicle?1.046:.983)*smooth(7,19,g.v),0,.604);
  if(catchSlide)wanted*=1-smooth(.08,.73,abs(k));
 }
 // Damped angular motion. The slower sedan keeps a little more momentum.
 const rate=catchSlide?14:active?(vehicle?9.55:10.8):input.brake?17:8.6;
 g.spin+=((wanted-g.slip)*rate*rate-1.78*rate*g.spin)*dt;
 g.slip=clamp(g.slip+dt*g.spin,-.63,.63);
 if(!g.slideHold&&catchSlide&&abs(g.slip)<.205)g.turn=0;
 if(abs(g.slip)<.018&&!active){g.slip=g.spin=g.turn=0}
 g.drift=smooth(.032,.476,abs(g.slip));
 g.thrust=input.boost&&g.nitro>.005&&!g.lock&&!input.brake&&g.v>3;
 g.boost=relax(g.boost,g.thrust?1:0,9,dt);
 g.brake=input.brake||input.hand;
 const resistance=1.25+.0029*g.v*g.v+9.8*a.slope;
 const drag=input.brake?21:input.hand?(g.turn?2.4:12):0;
 let force=(gas?10.8:0)+g.boost*15.2-drag-resistance-(gas?1.62:4.1)*g.drift;
 if(g.v>55&&!g.thrust)force-=(g.v-55)*1.5;
 g.v=clamp(g.v+force*dt,0,75);
 let inertia=g.v*g.v*a.k;
 // Separate tyre slip from the path across the road. As the rear slides,
 // the front axle keeps turning through the bend while steering trims the line.
 let corner=clamp(inertia*.12,-7,7),grip=mix(6.4,3.5,g.drift);
 let pull=g.turn*min(abs(corner),5.76)*smooth(.03,.46,bend)*.82;
 let lateral=k*mix(7.35,3.32,g.drift)-corner+g.drift*pull;
 let impulse=g.turn*g.kick*4.8;
 g.side=relax(g.side,(lateral+impulse)*min(1,g.v/12),grip,dt);
 g.x+=g.side*dt;
 if(abs(g.x)>4.61){let sign=Math.sign(g.x);g.x=sign*4.6;if(!g.inv&&g.v>4)collision(-sign,false);else g.side=-sign*.5}
 let pathYaw=atan2(g.side,max(19,g.v))+.036*k+clamp(a.k*2.66,-.073,.073);
 g.yaw=relax(g.yaw,(pathYaw+g.slip)*min(1,g.v/10),13,dt);
 g.rack=relax(g.rack,clamp(k*(.77-g.drift*.38)-g.slip*1.76,-1,1),15,dt);
 g.lean=relax(g.lean,clamp(inertia*.00089+k*.021,-.042,.042),7,dt);
 let ds=dt*g.v*(1-.036*g.drift)/(1-a.k*g.x);g.s+=ds;
 g.wheel=(g.wheel+ds*(1+g.drift*.091)/(vehicle?.35:.394))%(PI*2);g.peak=max(g.peak,g.v);
 let gear=1+[51,91,133,174,214,248].filter(x=>g.v*3.6>x).length;
 if(gear>g.gear){g.shift=.116;sound('shift')}g.gear=gear;
 g.combo=max(0,g.combo-dt);
 if(abs(g.slip)>.105&&g.v>9&&g.inv<=0){
  g.combo=1.55;g.streak+=dt;g.multi=min(8,1+floor(g.streak/1.18));
  const gain=dt*g.v*(2.1+9.9*abs(g.slip))*g.multi;
  g.chain+=gain;g.points+=gain;if(!g.thrust)g.nitro+=dt*(.106+.20*g.drift);
 }else if(!g.combo){g.streak=g.chain=0;g.multi=1}
 if(g.thrust)g.nitro-=dt*.195;
 g.nitro=clamp(g.nitro);
 if(g.drift>.2&&g.v>7&&!g.crash){
  g.exhaust-=dt;
  if(g.exhaust<=0){g.exhaust=mix(.053,.028,g.drift);for(let i of [-1,1]){
   let arm=vehicle?1.33:1.41;
   let x=g.x+i*.86*cos(g.yaw)-arm*sin(g.yaw),z=g.s-arm*cos(g.yaw)-i*.86*sin(g.yaw);
   let q=at(z),vx=i*.55+(random()-.5)+g.side*.47-2.2*g.slip;
   puff(z-.15,x,.18,0,vx*cos(q.h)-sin(q.h),.32+random()*.64,-vx*sin(q.h)-cos(q.h));
   particles.at(-1).size*=.46+.56*g.drift;marks.push([z,x,g.elapsed]);
  }}
 }
 for(let c of cars){
  if(c.out)continue;
  c.s+=c.v*dt;
  if(c.fly){c.fly-=dt*.66;c.x+=dt*c.force*8;if(c.fly<=0)c.out=true;continue}
  let diff=c.s-g.s;
  if(abs(diff)<4.12&&abs(c.x-g.x)<1.95&&!g.inv)collision(g.x>=c.x?1:-1,g.v>18&&c.dir===-1,c);
  if(!c.passed&&diff<-4.12){c.passed=true;g.passed++;if(abs(c.x-g.x)<2.7&&!c.fly&&!g.inv&&g.v>20){g.points+=150*g.multi;notify('NEAR MISS   +'+150*g.multi,.8);sound('pass')}}
 }
 g.warning=0;
 for(let b of rocks){
  if(b.out)continue;
  let d=b.s-g.s;
  if(d<174&&b.t<0)b.t=0;
  if(b.t<0)continue;
  b.t+=dt;
  b.high=max(0,18-7*b.t*b.t)+max(0,(1-(b.t-1.6)*1.45))*abs(sin(max(0,b.t-1.6)*9))*1.8;
  b.x=b.land+(7.2-b.land)*(1-smooth(.1,1.64,b.t));
  if(d>1&&d<168)g.warning=b.land;
  if(abs(d)<2.7&&b.high<1.3&&abs(g.x-b.x)<1.83&&!g.inv){b.out=true;collision(g.x>=b.x?1:-1,g.v>23)}
  if(d<-10)b.out=true;
 }
 for(let p of particles){p.age+=dt;p.p=add(p.p,mul(p.vel,dt));if(p.kind)p.vel[1]-=dt*21}
 particles=particles.filter(p=>p.age<p.init);
 while(marks.length&&marks[0][0]<g.s-20)marks.shift();
 if(g.s>=gates[g.gate]){
  g.gate++;g.points+=500;g.time+=g.gate===12?0:11;
  notify('GATE '+String(g.gate).padStart(2,0)+'   +11 SEC');sound('gate');
  if(g.gate===12){g.s=finish;endRun(true);return}
 }
 if(g.time<=0&&!free){g.time=0;endRun(false)}
}
function showroom(){
 newRun();
 // Park by the valley overlook. Reset to the starting line for both modes.
 game.s=2060
}
showroom();

function revLevel(g){
 const cuts=[0,0,51,91,133,174,214,248,273];
 let f=clamp((g.v*3.6-cuts[g.gear])/(cuts[g.gear+1]-cuts[g.gear]));
 return clamp(mix(g.gear===1?.11:.586,.974,f)+g.drift*.1-g.shift*.51)
}
