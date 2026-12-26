let cam,carPos,carMat,gameW,gameH,menuClock=0,paint=0,fovMode=0;
const fovSteps=[0,10,20,-5];
const liveries=[[1.03,1.018,.986],[1.38,.349,.064],[.082,.421,1.43],[.224,.274,.318]];
const paintNames=['Titanium silver','Lava orange','Rally blue','Graphite'];
const trafficColors=[[1.2,.195,.047],[.28,.395,.532],[.96,.978,.925],[.132,.142,.17],[.56,.061,.052],[.995,.658,.097]];
function viewPoint(w,h){
 let g=game, a=at(g.s),ratio=w/h,isMenu=scene==='menu',portrait=ratio<.96;
 let car=pos(a,g.x,.009);
 let tilt=g.crash?sin(PI*g.crash)*.34:0;
 let m=basis(a.h+g.yaw+tilt*1.6,a.slope+(g.brake?-.012:0)+tilt,a.bank+g.lean+tilt*1.19);
 carMat=m;carPos=add(car,[0,tilt*2.12,0]);
 let eye,target,fov=54,roll=a.bank*.41;
 let width=clamp(ratio/1.33,.49,1);
 let speed=clamp(g.v/67);
 if(isMenu){
  let t=sin(menuClock*.22);
  let d=portrait?max(6.82,4.55/ratio):max(6.36,10.32/ratio);
  eye=add(car,transform(basis(a.h,a.slope,a.bank),[-d*((portrait?.285:.52)+.033*t),portrait?1.704:1.568+.099*t,-d*(portrait?.954:.861)]));
  target=add(car,transform(basis(a.h,a.slope,a.bank),portrait?[.15,1.116,0]:[-min(1.28,ratio*.632),.90,.35]));
  fov=portrait?58:46;
 }else if(camera<2||g.crash>.01){
  let near=camera===1&&!g.crash,back=(near?5.85:7.15)+(.96-width)*2+speed*.32;
  let guide=at(g.s-back),forward=at(g.s+(near?5:9));
  eye=pos(guide,g.x*.91-g.yaw*.81,(near?1.66:2.45)+speed*.24+tilt*4);
  target=pos(forward,g.x*.91+g.yaw*1.194,(near?.47:.135)+speed*.17);
  fov=(near?56:51)+speed*3.8+g.boost*10+(1-width)*23;
 }else{
  let rot=basis(a.h+g.yaw*.44,a.slope,a.bank*.68),fp=camera===2;
  eye=add(car,transform(rot,fp?[-.382+g.lean*.86,vehicle?1.229:1.176,.028]:camera===3?[0,1.207,.09]:[0,.684,2.32]));
  target=add(eye,transform(rot,[0,fp?-1.75:.171,15]));
  fov=(fp?65:63)+speed*4+g.boost*(fp?5:10)+(1-width)*18;roll=a.bank*.81+g.lean*.45;
 }
 if(g.crash>.001&&!isMenu){
  let t=sin(g.crash*PI),side=g.impactSide||1;
  let offset=clamp(g.x*.46+side*t*3.31,-4.1,4.1);
  eye=pos(at(g.s-7.35+t*3.43),offset,2.83-t*.71);
  target=pos(a,g.x,.96+t*.84,4.35-t*3.1);roll=side*t*.148;fov=55+t*9
 }
 if(g.shock){eye[1]+=sin(g.elapsed*119)*.143*g.shock;roll+=sin(g.elapsed*67)*g.shock*.037}
 let v=norm(sub(target,eye)),horizontal=norm(cross(up,v)),vertical=cross(v,horizontal);
 let right=add(mul(horizontal,cos(roll)),mul(vertical,sin(roll))),high=cross(v,right);
 if(!isMenu)fov=clamp(fov+fovSteps[fovMode],41,110);
 let view=transpose([...right,...high,...v]),f=1/Math.tan(fov*PI/360);
 cam={eye,view,right,high,v,ratio,f,a,scale:[f/ratio,f],isMenu};return cam
}
function project(p){
 let [x,y,z]=transform(cam.view,sub(p,cam.eye));
 if(z<.1)return null;
 return [(1+x*cam.scale[0]/z)*gameW*.5,(1-y*cam.scale[1]/z)*gameH*.5,z]
}
function sprite(mesh,p,w,h,col,k=11){
 let right=mul(cam.right,w/2),hi=mul(cam.high,h/2);
 mesh.quad(add(sub(p,right),hi),sub(sub(p,right),hi),sub(add(p,right),hi),add(add(p,right),hi),col,k)
}
function glowCar(p,m,g){
 const end=-coachwork[vehicle].length/2;
 for(let side of [-1,1]){
  let l=add(p,transform(m,[side*.616,vehicle?.761:.755,end-.044]));
  sprite(shineMesh,l,g.brake?1.09:.92,g.brake?.57:.353,g.brake?[1.21,.146,.046]:[.61,.042,.011]);
  sprite(shineMesh,add(p,transform(m,[side*.654,.055,-2.786])),.67,.28,g.brake?[.63,.058,.027]:[.22,.024,.013]);
  const lens=(x,z)=>add(p,transform(m,[side*.652+x,.069,z]));
  shineMesh.quad(lens(-.23,-2.27),lens(-.27,-3.97),lens(.27,-3.97),lens(.23,-2.27),[g.brake?.76:.36,.033,.008],11);
  if(g.thrust||g.shift>.035){
   for(let j=0;j<6;j++){
    let length=(g.thrust?1.15:.38)*(.83+sin(g.elapsed*105)*.16);
    let plume=add(p,transform(m,[side*(vehicle?.671:.62),vehicle?.161:.215,end-.11-length*j*.126]));
    let size=(1-j*.092)*(g.thrust?.316:.208);
    sprite(shineMesh,plume,size,size,g.thrust?[.067,.34,1.49]:[1.42,.33,.038])
   }
  }
 }
}
function shadow(s,x,w=1.44,len=2.913,alpha=.85){
 let a=at(s);
 shadowMesh.quad(pos(a,x-w,.047,len),pos(a,x-w,.047,-len),pos(a,x+w,.047,-len),pos(a,x+w,.047,len),[alpha,0,0],10)
}
// Moving wheels are separate meshes only for the player and nearby traffic.
function drawWheels(type,p,m,travel,steering=0){
 const model=coachwork[type];
 for(let side of [-1,1])for(let z of model.z){
  let axes=basis(z>0?steering*.25:0,-travel,0),rot=[];
  for(let i=0;i<9;i+=3)rot.push(...transform(m,axes.slice(i,i+3)));
  fleet[type].wheel.draw(add(p,transform(m,[side*model.track,model.r,z])),rot)
 }
}
function draw3d(w,h){
 const g=game,{view,eye,scale,a,isMenu}=viewPoint(w,h);
 gl.uniformMatrix3fv(U.view,false,view);gl.uniform3fv(U.eye,eye);gl.uniform2fv(U.scale,scale);
 gl.uniform1f(U.brake,g.brake?1:0);gl.uniform1f(U.boost,g.boost);
 gl.uniform2f(U.resolution,w,h);
 let begin=max(0,floor((g.s-start-14)/64)),end=min(world.length,floor((g.s-start+(quality===1?243:332))/64)+1);
 // Conservative horizontal frustum check for a 64 m section plus its trees.
 function visible(tile){
  let x=tile.mid.x-eye[0],z=tile.mid.z-eye[2];
  let forward=x*cam.v[0]+z*cam.v[2],side=x*cam.right[0]+z*cam.right[2];
  return forward> -76&&abs(side)<(max(0,forward)+76)/scale[0]+76
 }
 let normal=norm(cross(sub(pos(a,0,0,1),pos(a)),sub(pos(a,1),pos(a))));
 let base=pos(a),vec=sub(eye,base);let hh=max(.4,(vec[0]*normal[0]+vec[1]*normal[1]+vec[2]*normal[2])/normal[1]);
 function geometry(mirror){
  gl.clearColor(.66,.715,.77,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  for(let c of cars){
   let dist=c.s-g.s;
   if(c.out||dist<-9||dist>(mirror?99:237)||isMenu)continue;
   let k=at(c.s),p=pos(k,c.x,c.fly?sin(c.fly*PI)*4:0),m=basis(k.h+(c.dir===1?0:PI)+c.fly*7,k.slope*c.dir+3.8*c.fly,k.bank*c.dir+c.fly*5.9);
   let type=c.model;
   const near=!mirror&&quality!==1&&dist<23;
   (near?fleet[type].body:fleet[type].lite).draw(p,m,trafficColors[c.paint]);
   if(near)drawWheels(type,p,m,c.s*c.dir/coachwork[type].r);
   if(!mirror){
    if(!c.fly)shadow(c.s,c.x);
    else if(c.fly>.58){
     let k=(1-c.fly)*8;
     sprite(shineMesh,p,2.2+k,2.8+k,[1.7,.38,.06]);
     sprite(shineMesh,add(p,[0,-.34,-.39]),3.4+k,1.9+k,[1.46,.72,.14])
    }
    if(c.dir<0&&!c.fly)for(let sign of [-1,1])sprite(shineMesh,add(p,transform(m,[sign*.69,.596,2.417])),1.52,.814,[.685,.642,.562])
   }
  }
  for(let b of rocks){
   if(b.out||b.t<0||b.s-g.s<-12)continue;
   let k=at(b.s);stoneMesh.draw(pos(k,b.x,b.high+.781),basis(min(b.t,2.48)*3,b.x*1.9,.2));
   if(!mirror)shadow(b.s,b.x,1.5,1.55,clamp(1-b.high*.1,.19,.85));
  }
  if(camera===3&&!mirror&&!g.crash&&!isMenu){
   const attitude=basis(a.h+g.yaw*.44,a.slope,a.bank*.68);
   bonnet.draw(carPos,attitude,liveries[paint])
  }
  if(camera<2||isMenu||g.crash){
   const auto=fleet[vehicle],model=coachwork[vehicle];
   (mirror?auto.lite:auto.body).draw(carPos,carMat,liveries[paint]);
   if(!mirror)drawWheels(vehicle,carPos,carMat,g.wheel,g.rack);
   if(!mirror){
    const m=basis(a.h+g.yaw,a.slope,a.bank),p=pos(a,g.x,.031);
    const q=(x,y,z)=>add(p,transform(m,[x,y,z]));
    shadowMesh.quad(q(-1.33,0,2.76),q(-1.33,0,-2.76),q(1.33,0,-2.76),q(1.33,0,2.76),[.86,0,0],10);
    shadowMesh.quad(q(-2.23,0,2.44),q(-2.23,0,-2.9),q(1.14,0,-2.9),q(1.14,0,2.44),[.36,0,0],10);
    for(let x of [-model.track,model.track])for(let z of model.z)
     shadowMesh.quad(q(x-.29,0,z+.48),q(x-.29,0,z-.48),q(x+.29,0,z-.48),q(x+.29,0,z+.48),[.79,0,0],10);
    glowCar(carPos,carMat,g)
   }
  }
  for(let i=begin;i<end;i++){
   const tile=world[i],d=tile.s-g.s;
   if(mirror&&d>(quality===1?70:quality===2?194:135))break;
   if(!visible(tile))continue;
   tile.env.draw(zero,id,white,mirror?tile.roadStart:tile.env.count);
   if(!mirror&&d<(quality===1?43:quality===2?163:87))tile.detail.draw();
   tile.trees.draw();
  }
  // Draw the expensive sky only in the pixels left uncovered by terrain.
  skyMesh.draw()
 }
 gl.activeTexture(gl.TEXTURE0+4);
 gl.bindTexture(gl.TEXTURE_2D,spareTex);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 gl.viewport(0,0,mw,mh);
 gl.uniform4fv(U.mirrorPlane,[...normal,hh]);
 geometry(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.bindTexture(gl.TEXTURE_2D,mirrorTex);
 gl.viewport(0,0,w,h);
 gl.uniform4fv(U.mirrorPlane,[0,1,0,0]);geometry(false);
 for(let j=2;j<marks.length;j++){
  let [s,x]=marks[j],[z,y]=marks[j-2];if(s-z>3||s-z<0||abs(x-y)>1)continue;
  let a=at(s),b=at(z);shadowMesh.quad(pos(a,x-.116,.018),pos(a,x+.116,.018),pos(b,y+.116,.018),pos(b,y-.116,.018),black,14)
 }
 for(let p of particles){
  let t=p.age/p.init,r=(.56+t*2.25)*p.size;
  if(p.kind===0)sprite(smokeMesh,p.p,r,r,[(1-t)*.46,0,0],12);
  else sprite(shineMesh,p.p,.078,.286,[2.63,1.18,.345]);
 }
 for(let s of gates){
  if(s-g.s>270||s-g.s<-5)continue;
  let a=at(s);
  for(let x of [-5.56,5.56]){
   sprite(shineMesh,pos(a,x,2.73,-.32),1.67,9.7,s===finish?[.88,.33,.056]:[.035,.761,1.104]);
   sprite(shineMesh,pos(a,x,5.62,-.32),2.42,2.42,s===finish?[1,.411,.11]:[.039,.856,1.09])
  }
 }
 gl.enable(gl.BLEND);gl.depthMask(false);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 shadowMesh.upload(true).draw();smokeMesh.upload(true).draw();
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);shineMesh.upload(true).draw();gl.disable(gl.BLEND);gl.depthMask(true);
 if(g.boost>.085&&quality!==1){
  gl.bindTexture(gl.TEXTURE_2D,speedTex);
  gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
  gl.disable(gl.DEPTH_TEST);speedMesh.draw();gl.enable(gl.DEPTH_TEST);
 }
}
