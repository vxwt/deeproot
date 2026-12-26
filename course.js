function signAtlas(){
 let c=makeCanvas(1024),ctx=c.getContext('2d');
 ctx.fillStyle='#14161d';ctx.fillRect(0,0,1024,512);
 for(let i=0;i<2;i++){
  ctx.save();ctx.translate(i?768:256,256);ctx.scale(i?1:-1,1);
  ctx.fillStyle='#ffb829';ctx.beginPath();for(let [x,y] of [[-185,-236],[-16,-236],[201,0],[-16,236],[-185,236],[29,0]])ctx.lineTo(x,y);ctx.fill();ctx.restore()
 }
 ctx.fillStyle='#f1ede6';ctx.fillRect(0,512,512,156);
 ctx.fillStyle='#1c3e6b';ctx.fillRect(0,512,51,156);ctx.fillRect(466,512,52,156);
 ctx.fillStyle='#fff';ctx.font='bold 29px sans-serif';ctx.textAlign='center';ctx.fillText('VA',25,639);
 ctx.fillStyle='#efbf47';ctx.beginPath();ctx.arc(490,557,14,0,PI*2);ctx.fill();
 ctx.fillStyle='#121821';ctx.font='bold 98px sans-serif';ctx.fillText('SO  728',257,623);
 for(let x of [63,455]){ctx.fillStyle='#5d6061';ctx.beginPath();ctx.arc(x,591,6,0,PI*2);ctx.fill()}
 for(let i=0;i<12;i++){
  let x=i%3*340,y=671+floor(i/3)*88;
  ctx.fillStyle='#122030';ctx.fillRect(x,y,340,88);ctx.fillStyle=i===11?'#ff7239':'#82ffff';ctx.fillRect(x,y+81,340,7);
  ctx.font='bold 57px sans-serif';ctx.fillText(i===11?'FINISH':'GATE '+String(i+1).padStart(2,'0'),x+170,y+62)
 }
 return c
}
function rock(mesh,center,size,r){
 const shape=[];
 for(let i=0;i<=3;i++){
  let row=[];
  for(let j=0;j<6;j++){
   let ang=j/6*2*PI+i*.22,h=i*PI/3;
   row.push(add(center,[size[0]*(.8+r()*.42)*sin(h)*sin(ang),size[1]*cos(h)*(.84+r()*.25),size[2]*sin(h)*cos(ang)*(.86+r()*.35)]))
  }
  shape.push(row)
 }
 for(let i=0;i<3;i++)for(let j=0;j<6;j++){
  let l=(j+1)%6;
  let a=shape[i][j],b=shape[i+1][j],c=shape[i+1][l],d=shape[i][l];
  let n=norm(sub(add(a,c),mul(center,2)));
  mesh.quad(a,b,c,d,[.9,.89,.89],2,j/6,i/3,(j+1)/6,(i+1)/3,n)
 }
}
function sign(mesh,a,x,y,w,h,u,v,U,V){
 let l=pos(a,x-w/2,y+h/2),r=pos(a,x+w/2,y+h/2);
 mesh.quad(l,add(l,[0,-h,0]),add(r,[0,-h,0]),r,white,4,u,v,U,V)
}
function buildTerrain(){
 world=[];let r=rng(82525);
 stoneMesh=new Mesh();rock(stoneMesh,zero,[1,.94,1],r);stoneMesh.upload();
 const sideScale=s=>.61+.4*sin(s*.034)+.25*sin(s*.083);
 function ground(a,x){
  let d=abs(x)-6;
  if(x<0)return -max(0,d-.7)*(.72+.24*sin(a.s*.05));
  let slope=max(0,d-.8);
  return slope*(.426+sideScale(a.s)*.728)+sin(1.67*d+a.s*.195)*.123*min(slope,12)+.5*sin(.55*a.s+2.*d)*smooth(.3,3.,slope)
 }
 for(let i=0;i<route.length-1;i+=32){
  // Near-only detail is kept out of secondary and distant draws.
  let env=new Mesh(),trees=new Mesh(),detail=new Mesh(),road=new Mesh(),structures=env;
  let grasses=rng(953+i);
  for(let j=i;j<min(route.length-1,i+32);j++){
   let a=route[j],b=route[j+1],s=a.s;
   const normal=norm(cross(sub(pos(a,0,0,1),pos(a)),sub(pos(a,1),pos(a))));
   road.quad(pos(a,-6),pos(b,-6),pos(b,6),pos(a,6),white,1,-6,s,6,b.s,normal);
   for(let side of [-1,1]){
    let x=side*5.79;
    // Ripples and weathering in the rolled steel are shaded from UVs.
    let nRail=norm([side*-cos(a.h),.37,side*sin(a.h)]);
    env.quad(pos(a,x,.507),pos(a,x,.808),pos(b,x,.808),pos(b,x,.507),steel,15,s,0,b.s,1,nRail);
    if(j%2===0){
     let post=pos(a,x+.062*side,.39),m=basis(a.h);
     let pt=(dx,dy,dz)=>add(post,transform(m,[dx,dy,dz]));
     env.quad(pt(-.074,-.4,-.069),pt(-.074,.4,-.069),pt(.074,.4,-.069),pt(.074,-.4,-.069),steel,9);
     env.quad(pt(-.063*side,-.4,-.069),pt(-.063*side,.4,-.069),pt(-.063*side,.4,.079),pt(-.063*side,-.4,.079),steel,9,0,0,1,1,nRail);
     let c=side===1?[.91,.91,.83]:[.89,.258,.055];
     detail.quad(pt(-.14*side,.24,-.075),pt(-.14*side,.357,-.075),pt(-.018*side,.357,-.075),pt(-.018*side,.24,-.075),c,0)
    }
    let xs=side>0?[6,7.5,10.5,16,24,35]:[6,7.5,13,26];
    for(let l=0;l<xs.length-1;l++){
     let x=xs[l]*side,u=xs[l+1]*side;
     const pt=(a,x)=>pos(a,x,ground(a,x));
     let A=pt(a,x),B=pt(b,x),C=pt(b,u),D=pt(a,u),n=mul(norm(cross(sub(B,A),sub(D,A))),side);
     let stone=side>0&&l>=1&&sideScale(s)>-.12;
     env.quad(A,B,C,D,stone?[1.04,.98,.88]:[.358,.324,.196],stone?2:13,x*.14,s*.099,u*.14,b.s*.099,n)
    }
    if(abs(a.k)>.008&&side*a.k<0&&j%6===0){
     env.box(pos(a,x,1.127),.081,.86,.088,steel);
     sign(env,a,x,1.725,1.02,1.19,side<0?.501:.001,.002,side<0?.999:.499,.497)
    }
    if(j%42===16){
     env.box(pos(a,x,1.025),.115,2.05,.108,white);
     env.box(pos(a,x,1.854),.12,.32,.116,black);
     env.box(pos(a,x,2.085),.125,.167,.122,orange,0);
    }
    if(side>0&&r()<.47){
     let x=7.85+r()*7.1,scale=min(x-6.6,.52+r()*3.8);
     rock(detail,pos(a,x,ground(a,x)-.51*scale),[scale*.92,scale*1.33,scale*1.29],r)
    }
    // Snap short foliage to the terrain between the rails and the rock face.
    if(grasses()<.77){
     let x=(6.61+grasses()*1.75)*side,ht=.45+grasses()*1.19;
     let p=pos(a,x,ground(a,x)-.23,grasses()),d=mul([cos(a.h),0,-sin(a.h)],ht*.517);
     let l=sub(p,d),h=add(p,d),q=grasses()>.5?0:2;
     detail.quad(add(l,[0,ht,0]),l,h,add(h,[0,ht,0]),[.88,.94,.79],3,(q+.02)/3,.24,(q+.98)/3,.92)
    }
    let treesCount=side===1?(r()<.73?2:1):(s>65&&sin(s*.021)<.3?(r()<.43?2:1):r()<.25?1:0);
    for(let k=0;k<treesCount;k++){
     let x=side*(side<0?8.25+r()*17:8.52+r()*23),height=(6+r()*12.8)*(side<0?.85:1);
     if(side<0&&s<58&&s>-16)continue;
     let y=ground(a,x)-1.32;
     let center=pos(a,x,y,r()*1.85);
     let w=height*(.195+r()*.065),col=floor(r()*3),light=.83+r()*.49;
     let m=a.h+side*.465+(r()-.5)*.47;
     let delta=[cos(m)*w,0,-sin(m)*w];
     let l=sub(center,delta),u=add(center,delta);
     trees.quad(add(l,[0,height,0]),l,u,add(u,[0,height,0]),[light*.93,light*.99,light*1.15],3,(col+.004)/3,.002,(col+.996)/3,.998)
    }
   }
  }
  for(let n=0;n<gates.length;n++){
   let s=gates[n];
   if(s<route[i].s||s>=route[i].s+64)continue;
   let a=at(s),m=basis(a.h,a.slope,a.bank),light=n===11?[1,.37,.074]:[.27,1,1];
   for(let dir of [-1,1]){
    let x=dir*5.55;
    structures.box(pos(a,x,2.75),.24,5.71,.42,black,9,m);
    structures.box(pos(a,x,2.74,-.248),.157,5.65,.072,light,0,m);
    structures.box(pos(a,x-dir*.133,2.74),.04,5.6,.26,light,0,m);
    for(let j=0;j<3;j++)structures.box(pos(a,x-dir*.155,3.8+j*.52,-.138),.3,.099,.243,light,0,m)
   }
   structures.box(pos(a,0,5.66),11.36,.353,.42,black,9,m);
   structures.box(pos(a,0,5.61,-.248),11.26,.106,.065,light,0,m);
   let u=n%3*340,v=671+floor(n/3)*88;
   sign(structures,{...a,...(function(){let [x,y,z]=pos(a,0,0,-.332);return {x,y,z}})()},0,5.6,3.94,1,(u+1)/1024,(v+1)/1024,(u+339)/1024,(v+87)/1024);
  }
  // Keep the road separate from the reflection with a vertex range.
  const roadStart=env.data.length/12,roadCount=road.data.length/12;
  env.data.push(...road.data);
  const mid=route[min(i+16,route.length-1)];
  world.push({s:route[i].s,mid,detail:detail.upload(),trees:trees.upload(),env:env.upload(),roadStart,roadCount})
 }
}
