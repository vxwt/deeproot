function buildCar(){
 const carbon=[.048,.052,.068],alum=[.7,.72,.76],dark=[.018,.02,.028];
 const rows=[
 // length, half width, shoulder height, belt width, roof height, roof half width
 [-2.29,.81,.73,.735,.82,.675],[-2.245,.928,.79,.809,.86,.73],[-2.125,1,.817,.89,.9,.76],
 [-1.85,1.025,.83,.915,.925,.772],[-1.42,1.048,.882,.928,1.064,.736],
 [-.94,1.025,.881,.883,1.269,.697],[-.64,.986,.854,.878,1.357,.661],[-.25,.976,.852,.872,1.39,.669],
 [.14,.982,.846,.867,1.375,.667],[.34,.99,.84,.857,1.332,.671],[.92,1.01,.817,.896,.963,.769],
 [1.17,1.032,.821,.89,.91,.79],[1.52,1.034,.803,.889,.87,.773],[1.97,.987,.74,.861,.81,.752],
 [2.22,.93,.664,.845,.73,.711],[2.33,.808,.633,.765,.682,.701]];
 function ring(z,w,y,v,h,u){
  let arch=Math.sqrt(max(0,.405**2-(abs(z)-1.438)**2)),sill=arch?.34+arch:.145;
  let d=max(0,h-y);
  return [[.0,.142,z],[w*.91,.135,z],[w*.982,sill,z],[w,sill+(y-sill)*.45,z],[w*1.001,y-.05,z],[w*.977,y,z],[v,y+.017,z],[v-.024,y+d*.16,z],[u+.057,h-.059,z],[u,h-.028,z],[u*.93,h-.009,z],[u*.72,h+.011,z],[u*.384,h+.024,z],[0,h+.029,z]];
 }
 function half(mesh,side,cheap){
  // Cubic interpolation avoids flat bands in the reflected landscape.
  const slices=cheap?rows:rows.flatMap((row,j)=>{
   if(!j)return [row];
   let a=rows[j-1],b=row,lo=rows[max(0,j-2)],hi=rows[min(j+1,rows.length-1)];
   let dz=b[0]-a[0],count=Math.ceil(dz/.075);
   return Array.from({length:count},(_,i)=>{
    let t=(i+1)/count;
    return b.map((v,k)=>mix(a[k],v,ease(t))+dz*t*(1-t)*((1-t)*(v-lo[k])/(b[0]-lo[0])-t*(hi[k]-a[k])/(hi[0]-a[0])))
   })
  });
  let sections=slices.map(r=>ring(...r).map(([x,y,z])=>[x*side,y,z]));
  let normal=(j,i)=>{
   let l=sections[j],u=sub(l[min(l.length-1,i+1)],l[max(0,i-1)]),v=sub(sections[min(sections.length-1,j+1)][i],sections[max(j-1,0)][i]);
   let n=mul(norm(cross(u,v)),side);if(i===l.length-1)n[0]=0;return norm(n);
  }
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<sections[0].length-1;i++){
   let a=sections[j],b=sections[j+1],z=(a[0][2]+b[0][2])/2;
   let mat=5,c=white;
   if(i<=1){mat=9;c=carbon}
   if((i===7&&z>-.94&&z<.92)||(i>=9&&((z>-1.85&&z<-.64)||(z>.34&&z<.92))))mat=7;
   if(i>=9&&z>-.64&&z<.34){mat=6;c=carbon}
   if(i===1&&abs(abs(z)-1.438)<.408){mat=9;c=dark}
   mesh.quad(a[i],a[i+1],b[i+1],b[i],c,mat,0,0,1,1,[normal(j,i),normal(j,i+1),normal(j+1,i+1),normal(j+1,i)]);
  }
  if(!cheap){
   for(let i=0;i<sections.length-1;i++){
    let a=sections[i],b=sections[i+1],z=(a[0][2]+b[0][2])/2;
    if(z<-.94||z>.92)continue;
    const atPoint=(section,k,delta)=>add(section[k],[side*.004,delta,0]);
    for(let k of [7,8]){
     let d=k===7?.016:-.023;
     mesh.quad(atPoint(a,k,0),atPoint(b,k,0),atPoint(b,k,d),atPoint(a,k,d),carbon,6,0,0,1,1,[side,0,0])
    }
   }
  }
  for(let j of [0,sections.length-1]){
   if(j===0&&!cheap)continue;let a=sections[j];
   for(let i=1;i<a.length;i++){
    mesh.tri([0,.48,a[i][2]],a[i-1],a[i],white,5,undefined,[0,0,j===0?-1:1])
   }
  }
  let s=side;
  function strip(points,col,k=9){let list=points.map(([x,y,z])=>[s*x,y,z]);for(let i=2;i<list.length;i++) mesh.tri(list[0],list[i-1],list[i],col,k,undefined,[0,0,list[i][2]>0?1:-1])}
  strip([[.09,.13,2.339],[.105,.58,2.34],[.51,.56,2.34],[.48,.182,2.34]],dark);
  strip([[.526,.17,2.334],[.584,.48,2.334],[.849,.462,2.31],[.826,.2,2.31]],black);
  strip([[.455,.59,2.338],[.813,.641,2.336],[.97,.691,2.08],[.89,.521,2.24],[.525,.476,2.349]],black);
  strip([[.499,.598,2.350],[.812,.628,2.34],[.963,.692,2.101],[.838,.568,2.314],[.57,.526,2.355]],[1.32,1.22,1],8);
  if(cheap){strip([[0,.112,-2.328],[.905,.132,-2.273],[.963,.269,-2.245],[.817,.218,-2.302],[.657,.312,-2.317],[0,.32,-2.326]],carbon);
  strip([[.27,.695,-2.307],[.731,.721,-2.306],[.951,.794,-2.225],[.967,.668,-2.214],[.816,.59,-2.303],[.59,.584,-2.316],[.36,.627,-2.323]],[.125,.017,.031]);
  strip([[.309,.685,-2.325],[.703,.687,-2.325],[.939,.756,-2.264],[.89,.657,-2.29],[.755,.609,-2.326],[.52,.623,-2.327]],[.62,.01,.042],8);
  strip([[.34,.673,-2.333],[.71,.669,-2.333],[.942,.736,-2.265],[.878,.694,-2.304],[.715,.646,-2.335],[.471,.65,-2.335]],[1.4,.106,.09],8);
  strip([[.49,.641,-2.338],[.749,.628,-2.338],[.879,.683,-2.304],[.807,.625,-2.335],[.732,.615,-2.34]],[1,.047,.063],8);
  }
  mesh.box([s*.983,.128,0],.101,.052,2.112,carbon);
  mesh.box([s*.952,.918,.618],.229,.047,.076,carbon,6,basis(0,0,s*.21));
  mesh.box([s*1.094,.949,.622],.205,.082,.148,carbon,6,basis(s*-.2));mesh.box([s*1.098,.985,.623],.186,.038,.128,white,5,basis(s*-.2));
  if(cheap){
   for(let z of [-1.43,1.43])for(let i=0;i<14;i++){
    const p=(j,x,r)=>[s*x,.346+r*cos(j*PI/7),z+r*sin(j*PI/7)];
    mesh.quad(p(i,.788,.347),p(i+1,.788,.347),p(i+1,1.056,.347),p(i,1.056,.347),dark,9);
    mesh.quad(p(i,1.056,.347),p(i+1,1.056,.347),p(i+1,1.056,.225),p(i,1.056,.225),black,9);
    mesh.tri(p(i,1.056,0),p(i,1.056,.225),p(i+1,1.056,.225),i%2?steel:black,9);
   }
   return
  }
  // Brake calipers stay fixed while the machined wheel faces rotate.
  for(let z of [-1.438,1.438]){
   mesh.box([s*1.05,.364,z-.172],.021,.196,.075,[.893,.171,.036],9,basis(0,.093))
  }
  // Door joints, sill vents and flush handle.
  mesh.box([s*1.002,.755,-.617],.018,.025,.176,carbon,6);
  for(let [x,z] of [[.994,-.828],[.975,.768]]){
   mesh.quad([s*x,.176,z],[s*(x+.02),.52,z],[s*(x+.02),.52,z+.006],[s*x,.176,z+.006],black,9);
  }
  for(let j=0;j<3;j++)mesh.box([s*1.009,.565+j*.027,.878],.018,.012,.198,carbon,9,basis(0,-.23));
  // Side pillar and wheel arch lips.
  mesh.box([s*.785,1.114,-.428],.046,.442,.058,black,9,basis(0,0,s*.329));
  for(let z of [-1.438,1.438]){
   for(let j=0;j<22;j++){
    function arc(i,r){let a=i/22*PI;return [s*(1.043-.029*abs(cos(a))),.346+r*sin(a),z+r*cos(a)]}
    mesh.quad(arc(j,.371),arc(j+1,.371),arc(j+1,.399),arc(j,.399),white,5,0,0,1,1,[s,.28,0]);
   }
  }
 }
 carBody=new Mesh();plainCar=new Mesh();bonnet=new Mesh();
 for(let s of [-1,1]){half(carBody,s,false);half(plainCar,s,true)}
 // Close the back edge of the bonnet at the cowl for the hood camera.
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
 coupeTail(carBody);
 carBody.box([0,.146,2.29],1.917,.067,.214,carbon);
 plainCar.box([0,.147,2.27],1.905,.078,.202,carbon);plainCar.box([0,.466,-2.312],.478,.136,.023,steel);carBody.upload();plainCar.upload();
 rim=new Mesh();
 for(let i=0;i<32;i++){
  const circle=(j,x,r)=>[x,cos(j*PI/16)*r,sin(j*PI/16)*r];
  rim.quad(circle(i,-.152,.352),circle(i+1,-.152,.352),circle(i+1,.152,.352),circle(i,.152,.352),dark,9);
  for(let s of [-1,1]){
   for(let [r,q,x,col] of [[.352,.305,.149,[.059,.059,.062]],[.305,.277,.15,dark],[.277,.262,.153,steel],[.262,.236,.141,black],[.236,0,.14,[.102,.095,.09]],[.078,.024,.161,black],[.026,0,.162,steel]]){
    rim.quad(circle(i,x*s,r),circle(i+1,x*s,r),circle(i+1,x*s,q),circle(i,x*s,q),col,9,0,0,1,1,[s,0,0]);
   }
   if(i%4===0)for(let skew of [-.53,.53]) rim.quad(circle(i-.61,s*.166,.065),circle(i+.61,s*.166,.065),circle(i+.22+skew,s*.166,.272),circle(i-.22+skew,s*.166,.272),[.83,.835,.836],6,0,0,1,1,[s,.21*cos(i*PI/16),.21*sin(i*PI/16)]);
  }
 }
 rim.upload()
}
// A continuous sculpted tail panel. The pressings, lamp strips and seams
// share the same surface so there are no floating decals in oblique views.
function coupeTail(mesh){
 const rubber=[.019,.021,.025],gunmetal=[.096,.106,.114],mirror=[.718,.71,.714];
 function profile(x,y){
  let a=abs(x),cap=smooth(.69,.82,y);
  return -2.29-.065*(1-(a/.812)**2)
    -.043*exp(-((y-.518)**2)/.004)
    +.029*exp(-((y-.588)**2)/.0008)
    +.085*(1-smooth(.152,.387,y))+.023*cap
    +.065*(1-smooth(.244,.378,a))*smooth(.305,.37,y)*(1-smooth(.465,.511,y));
 }
 function point(x,y,d=0){return [x,y,profile(x,y)-d]}
 function fac(x,y){return norm([(profile(x+.004,y)-profile(x-.004,y))/.008,(profile(x,y+.003)-profile(x,y-.003))/.006,-1])}
 const heights=[.135,.182,.232,.279,.315,.343,.368,.412,.46,.488,.508,.524,.54,.556,.579,.598,.63,.71,.751,.776,.797,.82];
 for(let s of [-1,1]){
  for(let i=0;i<15;i++){
   const x0=s*.81*i/15,x1=s*.81*(i+1)/15;
   for(let j=0;j<heights.length-1;j++){
    const y=heights[j],v=heights[j+1],p=[[x0,y],[x1,y],[x1,v],[x0,v]];
    const w=abs(x0);
    let lower=y<.18||(y<.232&&w<.75)||(y<.279&&w<.71);
    const k=lower?9:5;
    mesh.quad(...p.map(([x,y])=>point(x,y)),lower?rubber:white,k,0,0,1,1,p.map(([x,y])=>fac(x,y)));
   }
  }
  // Close the sculpted panel against the rear fenders and trunk lip.
  for(let j=0;j<heights.length-1;j++){
   let y=heights[j],v=heights[j+1];
   mesh.quad(point(.81*s,y),point(.81*s,v),[.89*s,min(.78,v),-2.253],[.89*s,min(.78,y),-2.253],white,y<.23?9:5,0,0,1,1,norm([s*.76,.12,-.76]))
  }
  for(let i=0;i<12;i++){
   let x=s*.81*i/12,u=s*.81*(i+1)/12;
   mesh.quad(point(x,.82),point(u,.82),[u,.856-.034*abs(u),-2.266],[x,.856-.034*abs(x),-2.266],white,5,0,0,1,1,[0,.8,-.6])
  }
  function band(seq,col,k=9,d=.007){
   const xyz=([x,lo,hi,z],top)=>[s*x,top?hi:lo,(z??profile(x,(lo+hi)*.5))-d];
   for(let i=1;i<seq.length;i++){
    let a=seq[i-1],b=seq[i],n=norm([s*max(0,b[0]-.51)*1.21,.07,-1]);
    mesh.quad(xyz(a,false),xyz(a,true),xyz(b,true),xyz(b,false),col,k,0,0,1,1,n)
   }
  }
  band([[0,.79,.804],[.498,.79,.804],[.73,.784,.798],[.89,.775,.782,-2.26]],rubber,9,.009);
  band([[0,.797,.842,-2.348],[.46,.803,.844,-2.345],[.71,.799,.852,-2.328],[.885,.787,.85,-2.265],[.938,.788,.832,-2.208]],gunmetal,6,.012);
  // Shadow gap and a deep ruby housing around the two LED light guides.
  let shell=[[.244,.684,.704,-2.352],[.284,.624,.716,-2.356],[.39,.596,.727,-2.352],[.587,.60,.733,-2.344],[.733,.612,.747,-2.33],[.851,.63,.751,-2.306],[.934,.656,.748,-2.261],[.978,.674,.738,-2.172],[1.003,.72,.724,-2.03]];
  band(shell,[.031,.018,.022],9,.013);
  const inset=(b,t)=>shell.map(([x,y,h,z])=>[x,mix(y,h,b),mix(y,h,t),z]);
  band(inset(.07,.9),[.224,.012,.015],6,.016);
  band(inset(.1,.27),[.401,.013,.022],8,.02);
  band(inset(.37,.52),[.037,.011,.014],9,.02);
  band(inset(.674,.88),[1.35,.074,.042],8,.021);
  band(inset(.732,.8),[1.8,.46,.246],8,.023);
  band(inset(.198,.324),[1.42,.104,.053],8,.024);
  for(let j=0;j<8;j++){
   let x=.5+j*.043,z=-2.35+.14*(x-.5);
   band([[x,.654+.09*(x-.5),.674+.104*(x-.5),z],[x+.023,.654+.09*(x-.5),.674+.104*(x-.5),z+.004]],[.78,.055,.029],8,.022)
  }
  band([[0,.548,.554,-2.40],[.335,.548,.554,-2.38],[.575,.56,.565,-2.354],[.703,.576,.58,-2.339],[.797,.615,.62,-2.323]],rubber,9,.002);
  band([[.698,.295,.317,-2.345],[.776,.31,.343,-2.328],[.86,.344,.366,-2.302],[.906,.371,.381,-2.268]],rubber,9,.008);
  band([[.715,.304,.315,-2.347],[.824,.334,.355,-2.315],[.889,.365,.377,-2.28]],[.61,.024,.018],8,.012);
  band([[.332,.11,.24,-2.331],[.43,.107,.299,-2.349],[.63,.124,.29,-2.33],[.78,.149,.203,-2.295],[.88,.179,.192,-2.254]],rubber,9,.012);
  band([[.002,.155,.284,-2.326],[.324,.127,.284,-2.31],[.423,.159,.235,-2.307]],gunmetal,9,.011);
  for(let j=0;j<5;j++)mesh.box([s*(.038+.073*j),.166,-2.325],.012,.139,.163,rubber,9,basis(0,-.18));
  for(let center of [.481,.643]){
   for(let j=0;j<24;j++){
    const p=(i,r,z)=>[s*center+cos(i*PI/12)*r,.196+sin(i*PI/12)*r,z];
    const normal=i=>[cos(i*PI/12),sin(i*PI/12),-.57];
    let a=normal(j),b=normal(j+1);
    mesh.quad(p(j,.078,-2.425),p(j+1,.078,-2.425),p(j+1,.068,-2.425),p(j,.068,-2.425),mirror,6,0,0,1,1,[a,b,b,a]);
    mesh.quad(p(j,.067,-2.425),p(j+1,.067,-2.425),p(j+1,.061,-2.381),p(j,.061,-2.381),[.137,.115,.102],9);
    mesh.tri([s*center,.196,-2.382],p(j,.064,-2.383),p(j+1,.064,-2.383),[.008,.007,.008]);
    mesh.quad(p(j,.078,-2.425),p(j+1,.078,-2.425),p(j+1,.08,-2.27),p(j,.08,-2.27),gunmetal,6,0,0,1,1,[a,b,b,a])
   }
  }
  // Machined risers and beveled end plates on the aerofoil.
  mesh.box([s*.52,1.061,-1.986],.027,.412,.108,rubber,6,basis(0,.39));
  mesh.box([s*.52,1.05,-2.06],.017,.348,.056,gunmetal,6,basis(0,.08));
  mesh.box([s*.52,.912,-1.917],.105,.033,.277,rubber);
  mesh.box([s*1.053,1.258,-2.068],.023,.15,.364,gunmetal,6,basis(0,-.125));
  mesh.box([s*1.054,1.269,-2.25],.029,.153,.022,rubber,6,basis(0,-.125));
  mesh.box([s*1.067,1.254,-2.066],.005,.008,.323,orange,8,basis(0,-.125));
 }
 mesh.box([0,1.256,-2.052],2.115,.037,.316,rubber,6,basis(0,.049));
 mesh.box([0,1.282,-2.201],2.114,.025,.025,gunmetal,6,basis(0,.02));
 mesh.box([0,.419,-2.363],.517,.154,.036,rubber);
 mesh.quad([-.244,.482,-2.384],[-.244,.354,-2.384],[.244,.354,-2.384],[.244,.482,-2.384],[.85,.84,.8],4,.003,.502,.497,.649);
 mesh.box([0,.66,-2.359],.152,.042,.018,rubber);
 for(let j=0;j<3;j++)mesh.box([-.042+j*.042,.661,-2.37],.025,.032,.01,[steel,white,red][j],6,basis(0,0,-.38))
}
