// Station coordinates follow the body elevations in the two material sheets.
// A cross section has a sill, door, fender, glasshouse and curved roof.
// Coordinates in the simulation are metres with +Z towards the nose.
const fleet=[];
const modelNames=['Veloce 86','Kairo XR'];
const coachwork=[
 {
  length:4.48,scale: .00365, floor:1193,x0:18, x1:1244,
  axles:[245,980],wheelY:1085,radius:108,track:.884,
  tail:[627,699,558],nose:[627,564,466],backGlass:[305,473],frontGlass:[743,860],
  // side image x, waist, crown, half beam, crown half width
  form:[
   [18,956,949,.981,.838],[65,958,950,1.002,.82],[132,945,936,1.026,.799],
   [192,934,921,1.043,.774],[245,931,908,1.052,.748],[305,934,893,1.044,.721],
   [364,942,879,1.012,.69],[415,947,868,.994,.649],[473,950,858,.981,.63],
   [563,952,851,.968,.627],[654,955,854,.966,.628],[703,957,866,.972,.65],
   [743,958,886,.978,.665],[804,958,921,.997,.708],[860,959,950,1.011,.755],
   [927,952,944,1.026,.77],[980,950,943,1.028,.779],[1045,957,954,1.016,.76],
   [1113,982,977,.991,.74],[1177,1020,1012,.972,.73],[1244,1060,1054,.96,.732]
  ]
 },{
  length:4.76,scale:.00398,floor:1232,x0:32,x1:1229,
  axles:[296,1004],wheelY:1144,radius:88,track:.856,
  tail:[627,813,538],nose:[627,1224,459],backGlass:[203,407],frontGlass:[683,873],
  form:[
   [32,1006,985,.951,.765],[96,1004,985,.968,.78],[203,1000,978,.976,.791],
   [257,998,950,.987,.759],[296,999,927,1.002,.714],[370,999,893,.995,.642],
   [407,1000,883,.978,.591],[490,1001,879,.968,.585],[596,1001,879,.967,.585],
   [657,1002,883,.97,.599],[683,1003,891,.971,.615],[747,1004,927,.975,.672],
   [814,1005,970,.984,.737],[873,1009,997,.996,.76],[955,1012,1003,1.007,.781],
   [1004,1016,1007,1.01,.783],[1080,1025,1017,1.003,.777],[1152,1045,1038,.986,.767],
   [1229,1070,1055,.956,.753]
  ]
 }
];
function buildCar(){
 fleet.length=0;
 for(const [v,c] of coachwork.entries()){
  const z=u=>(u-c.x0)*c.length/(c.x1-c.x0)-c.length*.5;
  c.z=c.axles.map(z);c.r=c.radius*c.scale;
  let body=new Mesh(),lite=new Mesh(),wheel=new Mesh();
  function loft(mesh,coarse){
   let stations=[];
   c.form.forEach((b,i)=>{
    if(!i)return stations.push(b);
    let a=c.form[i-1],left=c.form[max(0,i-2)],right=c.form[min(c.form.length-1,i+1)];
    let dx=b[0]-a[0],steps=coarse?1:Math.ceil(dx/20);
    for(let j=1;j<=steps;j++){
     let t=j/steps;
     stations.push(a.map((u,k)=>mix(u,b[k],ease(t))+dx*t*(1-t)*
       ((1-t)*(b[k]-left[k])/(b[0]-left[0])-t*(right[k]-u)/(right[0]-a[0]))))
    }
   });
   function section([u,waist,top,w,roof],s){
    let y=(c.floor-waist)*c.scale,peak=(c.floor-top)*c.scale;
    const ax=min(...c.axles.map(x=>abs(z(x)-z(u))));
    let arch=smooth(c.r+.22,c.r-.05,ax);
    let extent=c.r+.025;
    let base=ax<extent?c.r+sqrt(max(0,extent**2-ax**2)):.103;
    base=min(base,y-.037);
    let hh=peak-y,start=z(u);
    const rear=smooth(c.x0+178,c.x0,u),front=smooth(c.x1-177,c.x1,u);
    const point=(x,h)=>[s*x,h,start+rear*tailDepth(x,h,v)-front*noseDepth(x,h,v)];
    
    let beam=w-.093;
    let t=smooth(.035,.236,hh);
    // Keep the wheel arches open and roll the fender into the upper surfaces.
    return [
     point(w-.035,base),point(w-.028,mix(base,y,.13)),point(w-.028-.025*(1-arch),mix(base,y,.49)),
     point(w-.013,mix(base,y,.79)),point(w-.003,y-.028),point(w-.022,y),
     point(beam,mix(y,peak,.07)+.008),
     point(beam-.034,mix(y,peak,.099)+.007),
     point(mix(beam-.036,roof+.047,t),mix(y,peak,.86)-.008),
     point(roof,peak-.023*t-.009),point(roof*.895,peak-.007),point(roof*.704,peak-.001),
     point(roof*.376,peak+.005),point(0,peak+.009)
    ]
   }
   for(let s of [-1,1]){
    let strips=stations.map(row=>section(row,s));
    function normal(j,i){
     let a=strips[j],u=sub(a[min(13,i+1)],a[max(0,i-1)]),
      d=sub(strips[min(strips.length-1,j+1)][i],strips[max(0,j-1)][i]);
     let N=mul(norm(cross(u,d)),s);
     if(i===13)N[0]=0;
     return norm(N)
    }
    for(let j=0;j<strips.length-1;j++){
     let a=strips[j],b=strips[j+1],x=(stations[j][0]+stations[j+1][0])/2;
     let rear=x>=c.backGlass[0]&&x<c.backGlass[1],front=x>=c.frontGlass[0]&&x<c.frontGlass[1];
     for(let i=0;i<13;i++){
      const side=i<=8,glazing=i>=9&&(rear||front);
      let k=5;
      if(side)k=22+v;
      else if(glazing)k=7;
      else if(x<c.backGlass[0])k=29+v;
      else if(v&&x<c.frontGlass[0])k=6;
      let col=k===6?[.042,.047,.056]:white;
      let A=a[i],B=a[i+1],C=b[i+1],D=b[i];
      let N=[normal(j,i),normal(j,i+1),normal(j+1,i+1),normal(j+1,i)];
      const uv=p=>[(c.x0+(p[2]+c.length*.5)*(c.x1-c.x0)/c.length)/1254,(c.floor-p[1]/c.scale)/1254];
      mesh.tri(A,B,C,col,k,[uv(A),uv(B),uv(C)],[N[0],N[1],N[2]]);
      mesh.tri(A,C,D,col,k,[uv(A),uv(C),uv(D)],[N[0],N[2],N[3]]);
     }
     let aa=a[0],bb=b[0];
     mesh.quad(aa,bb,[bb[0]*.78,.109,bb[2]],[aa[0]*.78,.109,aa[2]],[.023,.023,.029],9)
    }
    // Close both ends with curved bumpers. The same edge points are shared by
    // the doors, quarter panels, and the end caps.
    for(let front of [false,true]){
     let end=front?strips.at(-1):strips[0];
     endCap(mesh,c,v,s,front,end,coarse);
    }
    if(!coarse){
     // Machined exhaust surround and recessed outlet on the curved bumper.
     let cy=v?.182:.211,mid=s*(v?.672:.622),out=-c.length/2+(v?.014:.046);
     let radius=v?.075:.078;
     for(let l=0;l<24;l++){
      let pipe=(j,r,d)=>[mid+r*cos(j*PI/12),cy+r*sin(j*PI/12),out+d];
      let normPipe=j=>norm([cos(j*PI/12),sin(j*PI/12),-.64]);
      let normals=[normPipe(l),normPipe(l+1),normPipe(l+1),normPipe(l)];
      mesh.quad(pipe(l,radius,0),pipe(l+1,radius,0),pipe(l+1,radius,.148),pipe(l,radius,.148),[.12,.124,.13],6,0,0,1,1,normals);
      mesh.quad(pipe(l,radius,0),pipe(l+1,radius,0),pipe(l+1,radius*.862,0),pipe(l,radius*.862,0),[.993,.956,.876],6,0,0,1,1,normals);
      mesh.tri([mid,cy,out+.04],pipe(l,radius*.879,.0005),pipe(l+1,radius*.879,.0005),[.013,.011,.011],9)
     }
     const mz=z(v?762:743),my=v?.978:.935;
     mesh.box([s*.944,my-.025,mz],.236,.039,.058,black,9,basis(-s*.21,0,s*.20));
     // Streamlined mirrors with a reflective inset and upper painted shell.
     const mirror=(i,j)=>{
      let t=2*PI*i/14,p=-PI/2+PI*j/6;
      const n=[cos(t)*cos(p),sin(p),sin(t)*cos(p)];
      return [[s*1.065+.149*n[0],my+.026+.069*n[1],mz+.082*n[2]],n]
     };
     for(let i=0;i<14;i++)for(let j=0;j<6;j++){
      let vs=[mirror(i,j),mirror(i+1,j),mirror(i+1,j+1),mirror(i,j+1)];
      let face=i>=8&&i<=12&&j>=1&&j<=4;
      mesh.quad(...vs.map(a=>a[0]),face?steel:black,face?6:j>3?5:9,0,0,1,1,vs.map(a=>a[1]))
     }
     if(v)mesh.tri([0,1.39,z(370)],[0,1.454,z(364)],[s*.024,1.394,z(422)],black,6);
    }
   }
   mesh.box([0,.136,0],1.66,.085,3.96,[.014,.015,.019],9);
   if(coarse)for(let x of [-1,1])for(let depth of c.z){
    tire(mesh,c,v,x*c.track,depth,14)
   }
  }
  loft(body,false);loft(lite,true);
  tire(wheel,c,v,0,0,40);
  fleet.push({body:body.upload(),lite:lite.upload(),wheel:wheel.upload()})
 }
 makeHood()
}
function tailDepth(x,y,v){
 let q=abs(x);
 return (v?.115:.197)*q**3+.023*(1-smooth(.148,.46,y))+.024*exp(-((y-(v?.693:.59))**2)/.0013)
  -.043*exp(-((y-(v?.584:.526))**2)/.003)+.04*(1-smooth(.26,.39,q))*(1-smooth(.039,.104,abs(y-.428)))
  +.025*smooth(.74,.85,y)
}
function noseDepth(x,y,v){
 return (v?.124:.207)*abs(x)**3+.042*(1-smooth(.16,.319,y))+.045*smooth(.527,.815,y)
}
function endCap(mesh,c,v,s,front,end,coarse){
 const [cx,cy,scale]=front?c.nose:c.tail,sign=front?1:-1;
 const n=coarse?8:24;
 const shape=front?noseDepth:tailDepth;
 const heights=coarse?[0,.21,.52,.79,1]:[0,.06,.13,.19,.27,.34,.415,.49,.555,.61,.67,.725,.79,.841,.89,.95,1];
 const crown=end.slice(4).reverse();
 function point(i,j){
  let f=i/n,t=heights[j];
  let lower=t<.13?0:t<.49?1:t<.79?2:3;
  let frac=[0,.13,.49,.79,1];
  let xEnd=mix(end[lower][0],end[lower+1][0],(t-frac[lower])/(frac[lower+1]-frac[lower]));
  let xx=s*abs(xEnd)*f;
  let target=abs(end[4][0])*f;
  let ix=0;
  while(ix<8&&target>abs(crown[ix+1][0]))ix++;
  let a=crown[ix],b=crown[ix+1],h=mix(a[1],b[1],clamp((target-abs(a[0]))/abs(b[0]-a[0])));
  let bottom=.106+.036*smooth(.73,.97,f);
  let y=mix(bottom,h,t);
  if(i===n)y=mix(end[lower][1],end[lower+1][1],(t-frac[lower])/(frac[lower+1]-frac[lower]));
  let z=sign*(c.length/2-shape(xx,y,v));
  if(i===n)z=mix(end[lower][2],end[lower+1][2],(t-frac[lower])/(frac[lower+1]-frac[lower]));
  else if(t===1)z=mix(a[2],b[2],clamp((target-abs(a[0]))/abs(b[0]-a[0])));
  let u=cx+xx*scale*(front?(v?1.008:1.014):(v?.989:.995));
  let btm=front?(v?1187:524):(v?754:640),top=front?(v?863:272):(v?248:203);
  let py=mix(btm,top,t);
  if(front)py-=(v?11:56)*smooth(.31,.92,f)*t**2;
  else py+=(v?73:44)*smooth(.75,1,f)*t**2;
  let dx=(shape(xx+.005,y,v)-shape(xx-.005,y,v))/.01;
  let dy=(shape(xx,y+.005,v)-shape(xx,y-.005,v))/.01;
  return {p:[xx,y,z],uv:[u/1254,py/1254],N:norm([dx+s*.73*f**9,dy+.63*t**9,sign])}
 }
 let k=front?24:20+v;
 for(let i=0;i<n;i++){
  let prev=null;
  for(let j=0;j<heights.length;j++){
   let next=[point(i,j),point(i+1,j)];
   if(prev){
    let [a,b]=prev,[d,e]=next;
    function triangle(x,y,z){mesh.tri(x.p,y.p,z.p,white,k,[x.uv,y.uv,z.uv],[x.N,y.N,z.N])}
    triangle(a,b,e);triangle(a,e,d)
   }
   prev=next
  }
 }
}
function tire(mesh,c,v,center,depth,n){
 const r=c.r,half=v?.137:.153;
 function pt(i,x,l){
  let a=i*2*PI/n;
  return [center+x,(center?c.r:0)+l*r*cos(a),depth+l*r*sin(a)]
 }
 for(let j=0;j<n;j++){
  let dark=[.029,.032,.038];
  mesh.quad(pt(j,-half,1),pt(j+1,-half,1),pt(j+1,half,1),pt(j,half,1),dark,26,j*6/n,0,(j+1)*6/n,1);
  for(let side of [-1,1]){
   if(center&&Math.sign(center)!==side)continue;
   let a=side*half,b=side*(half+.013);
   mesh.quad(pt(j,a,1),pt(j+1,a,1),pt(j+1,b,.935),pt(j,b,.935),dark,9,0,0,1,1,[side,0,0]);
   let uv=i=>[(c.axles[0]+sin(i*2*PI/n)*c.radius*.95)/1254,(c.wheelY-cos(i*2*PI/n)*c.radius*.95)/1254];
   mesh.tri(pt(0,b-.012*side,0),pt(j,b,.94),pt(j+1,b,.94),white,27+v,[[c.axles[0]/1254,c.wheelY/1254],uv(j),uv(j+1)],[side,0,0])
  }
 }
}
function makeHood(){
 bonnet=new Mesh();
 function cowl(x,z){
  let a=abs(x),t=z-.92;
  return [x,.898-.097*t-.092*t*t-.017*a*a+.028*exp(-((a-.728)**2)*53)+.018*exp(-((a-.48)**2)*580),z]
 }
 function cowlNormal(x,z){
  return norm(cross(sub(cowl(x,z+.003),cowl(x,z-.003)),sub(cowl(x+.003,z),cowl(x-.003,z))))
 }
 for(let i=0;i<48;i++)for(let j=0;j<9;j++){
  let x=(i-24)/23,y=(i-23)/23,z=.34+j*.192;
  let ps=[[x,z],[x,z+.192],[y,z+.192],[y,z]];
  bonnet.quad(...ps.map(t=>cowl(...t)),white,5,0,0,1,1,ps.map(t=>cowlNormal(...t)))
 }
 bonnet.upload();
}
