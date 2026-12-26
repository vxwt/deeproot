const vs=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 p;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec2 uv;
layout(location=4) in float kind;
uniform vec3 eye,origin;
uniform mat3 view,model;
uniform vec2 scale;
uniform vec4 mirrorPlane;
out vec3 wp,clr,n,local;
out vec2 tex;
flat out int mat;
void main(){
 local=p;wp=model*p+origin; n=model*normal; clr=color;tex=uv; mat=int(kind+.5);
 vec3 w=wp;
 if(mirrorPlane.w>0.)w-=2.*dot(w-eye+vec3(0,mirrorPlane.w,0),mirrorPlane.xyz)*mirrorPlane.xyz;
 vec3 v=view*(w-eye);
 gl_Position=vec4(v.xy*scale,v.z*1.00035-.20004,v.z);
 if(mat>=98){gl_Position=vec4(p.xy,1,1);wp=vec3(p.xy/scale,1.)*view;}
}`;
const fs=`#version 300 es
precision highp float;
precision highp int;
in vec3 wp,clr,n,local;
in vec2 tex;
flat in int mat;
uniform sampler2D sky,tree,stone,grain,reflection,signs,probeMap,canopy,gt,saloon,noses;
uniform vec3 eye,tint;
uniform float brake,boost;
uniform vec2 resolution;
uniform vec4 mirrorPlane;
out vec4 frag;
const vec3 sunRay=vec3(.86,.304,.409);
const vec3 skyLight=vec3(.722,.788,.868);
float saturate(float x){return clamp(x,0.,1.);}
vec3 skyCol(vec3 d,float bias){
 d=normalize(d);
 float u=.484+atan(d.x,d.z)*.31831;
 float v=.572-asin(clamp(d.y,-1.,1.))*.958;
 vec3 c=texture(sky,vec2(u,clamp(v,.002,.998)),bias).rgb;
 c=mix(c,vec3(.183,.397,.554),smoothstep(0.,.6,-v));
 return c*vec3(1.06,1.061,1.047)+vec3(.042,.046,.055);
}
float shadeAt(vec3 p){
 vec2 q=p.xz-vec2(2.44,1.18)*p.y;
 return texture(canopy,q*vec2(.021,.024)).r;
}
vec3 envCol(vec3 v,float mip){
 float u=.484+atan(v.x,v.z)*.31831;
 float h=v.y*.419-.014;
 vec3 c=textureLod(probeMap,vec2(u,clamp(.56-h,.004,.996)),mip).rgb;
 c=mix(c,vec3(.55,.659,.785),smoothstep(.74,1.,v.y));
 c=mix(c,vec3(.092,.115,.127),1.-smoothstep(-.45,-.1,v.y));
 float l=saturate(dot(v,sunRay));
 return c+vec3(1.,.74,.42)*(.31*pow(l,18.)+2.4*pow(l,274.));
}
vec3 finishColor(vec3 col){
 // Roll off highlights gently to retain the edges of white paint.
 vec3 hi=max(vec3(0.),col-.77);
 return min(col,vec3(.77))+hi/(1.+3.78*hi);
}
void main(){
 if(mat==98){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 radial=uv-vec2(.5,.55);
  vec2 offset=radial*smoothstep(.172,.64,length(radial))*boost*.048;
  vec3 shade=texture(reflection,uv).rgb;
  for(int i=1;i<5;i++)shade+=texture(reflection,uv-offset*(float(i)*.25)).rgb;
  frag=vec4(shade*.2,1.);return;
 }
 bool bounce=mirrorPlane.w>0.;
 if(mat==99){
  vec3 v=bounce?reflect(wp,mirrorPlane.xyz):wp;
  vec3 c=skyCol(v,-.28);
  float glare=pow(saturate(dot(normalize(v),sunRay)),6.);
  frag=vec4(finishColor(c+vec3(.283,.168,.074)*glare),1.);
  return;
 }
 vec3 r=wp-eye;
 float dist=length(r);vec3 dir=r/max(.01,dist);
 vec3 N=normalize(n);
 float bright=saturate(dot(N,sunRay));
 vec3 c=clr;float alpha=1.;
 if(mat==1){
  vec2 p=tex;
  vec3 a=texture(grain,p*vec2(.165,.124),-.35).rgb;
  vec3 b=texture(grain,p*vec2(.037,.016)).rgb;
  float rough=.864*(a.r-.5)+.32*(a.g-.5)+.34*(b.b-.5);
  float wet=smoothstep(.395,.696,.41*a.b+.59*b.b+rough*.27);
  vec2 off=((a.rg-.5)*vec2(.015,.043)+(b.rg-.5)*vec2(.003,.01))*(1.-wet*.78);
  vec2 uv=gl_FragCoord.xy/resolution;
  vec3 env=texture(reflection,clamp(uv+off,.002,.998)).rgb;
  float fres=1.-saturate(abs(dot(N,dir)));fres=fres*fres*fres;
  float lane=abs(p.x);
  float rut=smoothstep(.058,.339,abs(abs(lane-2.68)-.89)+.085*(b.b-.5));
  float shadow=shadeAt(wp);
  float rel=.632+.368*shadow;
  vec3 asphalt=vec3(.199,.218,.245)*(1.+rough*.67+.119*rut)*rel;
  float sunlight=pow(saturate(dot(reflect(dir,N),sunRay)),12.)*shadow;
  float reflectionLevel=(.095+.432*fres+.345*wet)*(.62+.38*rut);
  c=mix(asphalt,env*(.868+rough*.213),reflectionLevel);
  c+=rough*.041+vec3(.57,.39,.19)*sunlight*(.175+.68*wet);
  float width=clamp(fwidth(lane)*.65,.008,.215);
  float yellow=1.-smoothstep(.059-width,.059+width,abs(lane-.151+rough*.009));
  float white=1.-smoothstep(.069-width,.069+width,abs(lane-5.07+rough*.011));
  float wear=.944-.29*smoothstep(.34,.61,b.g*.47+a.r*.53)+.123*b.r;
  c=mix(c,vec3(1.,.711,.263)*rel+rough*.27+env*.09,yellow*wear);
  c=mix(c,vec3(.87,.904,.859)*rel+rough*.32+env*.142,white*wear);
  c*=1.-.34*smoothstep(5.13,5.81,lane);
  c+=smoothstep(5.27,5.91,lane)*vec3(.139,.095,.066)*a.r;
 }else if(mat==2||mat==13){
  vec3 rock=texture(stone,tex,-.17).rgb;
  if(dist<48.&&mat==2&&!bounce){
   vec2 stoneUV=vec2(wp.x*.207+wp.z*.138,wp.y*.239+wp.x*.029);
   rock=mix(rock,texture(stone,stoneUV).rgb,.45);
  }
  float broad=texture(grain,wp.xz*.027).b;
  float lit=(bounce?.52:shadeAt(wp))*(.32+.68*bright);
  c=rock*clr*(vec3(.589,.658,.711)+vec3(.911,.72,.48)*lit)*(.62+.81*broad);
  if(mat==13)c+=vec3(.067,.082,.045)*broad;
 }else if(mat==3){
  vec4 f=texture(tree,tex,-.21);
  if(f.a<.41)discard;
  c=f.rgb*clr+vec3(.011,.032,.057);
  c*=vec3(.89,.95,1.01)*(.68+.4*(1.-tex.y));
 }else if(mat==4){
  c=texture(signs,tex).rgb*clr;
 }else if(mat==15){
  float row=abs(2.*tex.y-1.);
  vec2 grit=texture(grain,tex*vec2(.197,.089)).rg;
  float glint=.3+.176*smoothstep(.38,.87,row)+.179*smoothstep(.82,.92,row);
  glint+=.133*smoothstep(.36,.62,row)*(1.-smoothstep(.66,.78,row));
  float sun=shadeAt(wp);
  c=vec3(.886,.938,1.)*(glint+.102*(grit.x-.5))*(.71+.23*sun+.35*bright);
  c*=1.-.27*(1.-smoothstep(.006,.028,abs(fract(tex.x*.25)-.5)));
  c*=.77+.23*smoothstep(.0,.18,tex.y);
 }else if(mat==29||mat==30){
  // Paint at the base of the rear window, with vents, seam and lip.
  float aft=mat==29?-local.z-1.21:-local.z-1.71;
  vec3 env=envCol(reflect(dir,N),1.96);
  float lit=shadeAt(wp);
  c=mix(tint*(vec3(.602,.656,.746)+bright*lit*vec3(.39,.28,.17)),env,.36);
  float edge=1.-smoothstep(.61,.71,abs(local.x));
  if(mat==29){
   float slot=(1.-smoothstep(.012,.022,abs(fract(aft*9.)-.5)*.111));
   float mask=smoothstep(.122,.147,aft)*(1.-smoothstep(.69,.726,aft))*edge;
   c=mix(c,vec3(.029,.036,.048)+env*.284,mask*.784);
   c+=mask*(1.-slot)*smoothstep(.26,.39,fract(aft*9.))*.077;
   c=mix(c,vec3(.04,.043,.052)+.12*env,mask*slot);
   c*=1.-.34*smoothstep(.59,.73,abs(local.x));
  }
  float line=mat==29?.947:.59;
  c=mix(c,vec3(.027,.031,.037)+.17*env,smoothstep(line-.012,line,aft)*edge);
 }else if(mat==26){
  float grooves=step(.12,fract(tex.y*5.));
  float tread=step(.17,fract(12.*tex.x+abs(tex.y-.5)*2.));
  c=vec3(.025,.028,.032)+vec3(.041,.04,.039)*grooves*tread;
 }else if(mat>=20&&mat<=28){
  // Orthographic maps carry small material details. Lighting, glass,
  // reflections and clearcoat highlights respond to the world-space normal.
  vec3 texel;
  if(mat==24)texel=texture(noses,tex,-.28).rgb;
  else if(mat==20||mat==22||mat==27)texel=texture(gt,tex,-.28).rgb;
  else texel=texture(saloon,tex,-.28).rgb;
  float light=bounce?.4:shadeAt(wp);
  float ao=smoothstep(.017,.49,local.y);
  float a=abs(local.x);
  vec3 specular=envCol(reflect(dir,N),1.47);
  float incidence=1.-saturate(abs(dot(N,dir)));
  float fres=incidence*incidence*incidence;
  float luma=dot(texel,vec3(.27,.6,.13));
  if(mat>=27){
   c=texel*(vec3(.73,.784,.855)+bright*light*vec3(.8,.66,.4))+specular*luma*.184;
  }else{
   bool rear=mat<22;
   bool side=mat==22||mat==23;
   bool plate=rear&&a<(mat==20?.295:.194)&&local.y>.27&&local.y<.545;
   float saturation=max(max(texel.r,texel.b),texel.g)-min(min(texel.r,texel.g),texel.b);
   float paintMask=(plate?0.:smoothstep(.139,.369,luma)*(1.-smoothstep(.13,.33,saturation)));
   float lightMask=smoothstep(.072,.36,texel.r-max(texel.g,texel.b));
   if(side&&local.y>(mat==22?.88:.89)&&luma<.26)paintMask*=.15;
   if(mat==24&&luma>.68)paintMask*=1.-smoothstep(.68,.876,luma);
   float clear=smoothstep(.39,.94,luma);
   vec3 base=texel*mix(vec3(1.),tint,paintMask*(1.-clear*clear*.34));
   vec3 diffuse=vec3(.766,.831,.915)+bright*light*vec3(.439,.324,.196)+.097*light;
   float spec=(.083+.296*fres)*smoothstep(.03,.26,luma)+.053*paintMask;
   c=base*diffuse*(.787+.213*ao)+spec*(specular-vec3(.065,.065,.064));
   if(side)c+=specular*(.105+.221*fres)*smoothstep(.815,1.015,local.y);
   c=mix(c,texel*(1.09+.61*brake),lightMask);
   if(mat==24)c+=smoothstep(.83,.97,luma)*vec3(.31,.32,.35);
  }
 }else if(mat==9){
  float illuminated=(bounce?.47:shadeAt(wp));
  c=clr*(vec3(.41,.5,.62)+illuminated*bright*vec3(.79,.64,.42)+max(N.y,0.)*.217);
 }else if(mat==8){
  c=clr*(1.+brake*.97);
 }else if(mat>=5&&mat<=7){
  float ao=smoothstep(.062,.79,local.y);
  float lit=bounce?.31:shadeAt(wp);
  float incidence=1.-saturate(abs(dot(N,dir)));
  float fresnel=incidence*incidence*incidence;
  vec3 reflected=reflect(dir,N);
  vec3 env=envCol(reflected,mat==7?1.22:2.69);
  if(mat==7){
   float rim=smoothstep(.518,.69,abs(local.x));
   float strips=smoothstep(.925,.997,cos(local.y*157.+local.z*4.));
   c=vec3(.007,.014,.022)+env*vec3(.71,.781,.852)*(.503+.398*fresnel)*(.99-rim*.183);
   c*=.46+.54*smoothstep(.0,.049,.668-abs(local.x));
   c*=.63+.37*smoothstep(.02,.08,abs(local.z+.656));
   c+=.012*strips+vec3(.014,.018,.022);
  }else{
   vec3 paint=mat==5?tint:clr;
   float coating=mat==5?.298:.321;
   float worldUp=saturate(.46+.54*N.y);
   vec3 diffuse=paint*(skyLight*(.412+.421*worldUp)+bright*lit*vec3(.531,.383,.23)+.082*lit);
   vec3 reflectedLight=env*(.92+.5*worldUp);
   c=mix(diffuse,reflectedLight,saturate(coating+.57*fresnel));
   c+=smoothstep(.51,.91,env.r)*vec3(.166,.132,.099);
   c*=.726+.274*ao;
  }
 }else if(mat==10){
  vec2 q=abs(tex*2.-1.);q*=q;
  float edge=dot(q,q);
  alpha=(1.-smoothstep(.074,.95,edge))*clr.r; c=vec3(.009,.012,.018);
 }else if(mat==11||mat==12){
  vec2 q=tex*2.-1.;
  float d=length(q);
  if(mat==11){alpha=max(0.,1.-d);alpha*=alpha;c=clr;}
  else{float noise=texture(grain,tex*1.23).b;alpha=clamp((1.-d)*1.13+noise*.89-.481,0.,1.)*smoothstep(0.,.36,1.-d)*clr.r;c=vec3(.82,.86,.9);}
 }else if(mat==14){
  c=clr;alpha=.32;
 }
 if(mat!=11 && mat!=12 && mat!=10){
  vec3 ray=bounce?reflect(dir,mirrorPlane.xyz):dir;
  float sunAngle=saturate(dot(ray,sunRay));
  float beam=sunAngle*sunAngle;beam=beam*beam*beam;
  vec3 haze=vec3(.393,.514,.647)+vec3(.606,.348,.103)*beam;
  float fog=saturate(dist*(.00184+beam*.00128)+.27*smoothstep(72.,310.,dist));
  c=mix(c,haze,fog);
  c+=vec3(.125,.081,.043)*beam*smoothstep(4.,99.,dist);
  if(dist>219.)c=mix(c,skyCol(ray,.4),smoothstep(219.,318.,dist));
  c=finishColor(c);
 }
 frag=vec4(c,alpha);
}
`;
const up=[0,1,0],id=[1,0,0,0,1,0,0,0,1],zero=[0,0,0],white=[1,1,1],black=[.036,.042,.056],steel=[.52,.51,.485],orange=[1,.24,.045],red=[1,.035,.047];
function basis(h,p=0,b=0){
 let z=[sin(h)*cos(p),sin(p),cos(h)*cos(p)],xx=[cos(h),0,-sin(h)],yy=cross(z,xx);
 return [...add(mul(xx,cos(b)),mul(yy,sin(b))),...add(mul(yy,cos(b)),mul(xx,-sin(b))),...z];
}
const transform=(m,p)=>[m[0]*p[0]+m[3]*p[1]+m[6]*p[2],m[1]*p[0]+m[4]*p[1]+m[7]*p[2],m[2]*p[0]+m[5]*p[1]+m[8]*p[2]];
const transpose=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
class Mesh{
 constructor(){this.data=[]}
 tri(a,b,c,color=white,k=0,uv=[[0,0],[0,1],[1,1]],nn){
  let n=nn||norm(cross(sub(b,a),sub(c,a)));
  for(let i=0;i<3;i++)this.data.push(...[a,b,c][i],...(Array.isArray(n[0])?n[i]:n),...color,...uv[i],k);
 }
 quad(a,b,c,d,color=white,k=0,u0=0,v0=0,u1=1,v1=1,nn){
  let n=nn||norm(cross(sub(b,a),sub(c,a)));
  let sm=Array.isArray(n[0]);
  this.tri(a,b,c,color,k,[[u0,v0],[u0,v1],[u1,v1]],sm?[n[0],n[1],n[2]]:n);
  this.tri(a,c,d,color,k,[[u0,v0],[u1,v1],[u1,v0]],sm?[n[0],n[2],n[3]]:n)
 }
 box(center,w,h,l,col,k=9,m=id){
  let p=[];
  for(let i=0;i<8;i++)p.push(add(center,transform(m,[(i&1?.5:-.5)*w,(i&2?.5:-.5)*h,(i&4?.5:-.5)*l])));
  for(let [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])this.quad(p[a],p[b],p[c],p[d],col,k);
 }
 upload(dynamic=false){
  if(!this.buffer)this.buffer=gl.createBuffer();
  this.count=this.data.length/12;
  if(!this.count)return this;
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  // Reuse each dynamic staging array and let WebGL upload just the active range.
  if(dynamic){
   if(!this.staging||this.staging.length<this.data.length)this.staging=new Float32Array(max(1024,this.data.length*2));
   this.staging.set(this.data);
   gl.bufferData(gl.ARRAY_BUFFER,this.staging.subarray(0,this.data.length),gl.DYNAMIC_DRAW)
  }else gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.data),gl.STATIC_DRAW);
  if(nativeVAOs&&!this.vao){
   this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.layout(true);
   gl.bindVertexArray(null)
  }
  this.data=[];return this;
 }
 layout(init=false){
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  for(let i=0;i<5;i++){
   if(init)gl.enableVertexAttribArray(i);
   gl.vertexAttribPointer(i,i<3?3:i===3?2:1,gl.FLOAT,false,48,i===4?44:i*12)
  }
 }
 draw(o=zero,m=id,t=white,count=this.count){
  if(!count)return;
  gl.uniform3fv(U.origin,o);gl.uniformMatrix3fv(U.model,false,m);gl.uniform3fv(U.tint,t);
  if(this.vao)gl.bindVertexArray(this.vao);else this.layout();
  gl.drawArrays(gl.TRIANGLES,0,count)
 }
}
let nativeVAOs=false,speedTex,speedMesh,spareTex,gl,U={},target,mirrorTex,depth,skyMesh,world=[],bonnet,stoneMesh,fxMesh,shadowMesh,smokeMesh,shineMesh,program;
function programGL(){
 function shader(type,code){
  let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s
 }
 program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 for(let name of ['eye','origin','view','model','scale','tint','brake','boost','resolution','mirrorPlane'])U[name]=gl.getUniformLocation(program,name);
 for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
}
function texture(name,i,img,wrap=gl.REPEAT){
 gl.activeTexture(gl.TEXTURE0+i);let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(gl.getUniformLocation(program,name),i);return t;
}
function makeCanvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function noiseImg(){
 const c=makeCanvas(512),ctx=c.getContext('2d'),image=ctx.createImageData(512,512),r=rng(42),lattice=Array.from({length:65536},r);
 function sample(x,y,n){
  x*=n/512;y*=n/512;
  let i=floor(x),j=floor(y),a=(i+1)%n,b=(j+1)%n;
  return mix(mix(lattice[j*n+i],lattice[j*n+a],ease(x-i)),mix(lattice[b*n+i],lattice[b*n+a],ease(x-i)),ease(y-j))
 }
 for(let i=0;i<512*512;i++){
  let x=i%512,y=floor(i/512),f=r();
  image.data.set([255*f,255*(.48*sample(x,y,128)+.34*sample(x,y,32)+.18*r()),255*(.5*sample(x,y,8)+.32*sample(x,y,16)+.18*sample(x,y,64)),255],i*4)
 }
 ctx.putImageData(image,0,0);return c
}
// Bake pine silhouettes onto the alpine panorama for clearcoat reflections.
// The full scene reflection on the wet road uses a separate small pass.
function reflectionProbe(panorama,pines){
 let c=makeCanvas(1536,768),ctx=c.getContext('2d'),r=rng(1782);
 ctx.drawImage(panorama,0,0,1536,768);
 for(let i=0;i<90;i++){
  let x=r()*1590-70,y=470+r()*112;
  let h=142+r()*338;
  let w=h*(.33+r()*.245);
  ctx.globalAlpha=.71+.29*r();
  ctx.drawImage(pines,floor(r()*3)*pines.width/3,0,pines.width/3,pines.height,x,y-h,w,h);
 }
 ctx.globalAlpha=1;
 let mist=ctx.createLinearGradient(0,386,0,664);
 mist.addColorStop(0,'#121b2700');mist.addColorStop(.44,'#121922ee');mist.addColorStop(1,'#213043');
 ctx.fillStyle=mist;ctx.fillRect(0,386,1536,382);return c
}
function canopyMap(pines){
 let c=makeCanvas(1024),ctx=c.getContext('2d'),r=rng(72);
 ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,1024);
 ctx.globalAlpha=.8;
 for(let i=0;i<40;i++){
  let x=1024*r(),y=1024*r(),h=160+335*r(),w=h*(.29+.2*r());
  let k=floor(3*r()),rot=-.99+r()*.215;
  for(let q of [x,x-1024,x+1024])for(let j of [y,y-1024,y+1024]){
   if(q>1024+h||q< -h||j>1024+h||j< -h)continue;
   ctx.save();ctx.translate(q,j);ctx.rotate(rot);
   ctx.drawImage(pines,k*pines.width/3,0,pines.width/3,pines.height,-w/2,-h,w,h);ctx.restore()
  }
 }
 let soft=makeCanvas(512),s=soft.getContext('2d');s.filter='blur(1.6px)';s.drawImage(c,0,0,512,512);return soft
}

let dashboardArt,wheelArt;
function initGL(images){
 dashboardArt=images[3];wheelArt=images[4];
 programGL();
 nativeVAOs=typeof gl.createVertexArray==="function"&&typeof gl.isVertexArray==="function";
 spareTex=texture('sky',0,images[0],gl.MIRRORED_REPEAT);texture('tree',1,images[1],gl.CLAMP_TO_EDGE);texture('stone',2,images[2]);texture('grain',3,noiseImg());texture('signs',5,signAtlas(),gl.CLAMP_TO_EDGE);
 texture('probeMap',6,reflectionProbe(images[0],images[1]),gl.MIRRORED_REPEAT);
 texture('canopy',7,canopyMap(images[1]));
 texture('gt',8,images[5],gl.CLAMP_TO_EDGE);
 texture('saloon',9,images[6],gl.CLAMP_TO_EDGE);
 texture('noses',10,images[7],gl.CLAMP_TO_EDGE);
 gl.uniform1i(gl.getUniformLocation(program,'reflection'),4);
 target=gl.createFramebuffer();mirrorTex=gl.createTexture();depth=gl.createRenderbuffer();
 skyMesh=new Mesh();skyMesh.tri([-1,-1,0],[3,-1,0],[-1,3,0],white,99);skyMesh.upload();
 speedTex=gl.createTexture();speedMesh=new Mesh();speedMesh.tri([-1,-1,0],[3,-1,0],[-1,3,0],white,98);speedMesh.upload();shadowMesh=new Mesh();smokeMesh=new Mesh();shineMesh=new Mesh();
 buildCar();buildTerrain();
}
let mw,mh,scaledQuality=-1;
function resizeGL(w,h){
 scaledQuality=quality;
 let ratio=quality===2?.55:quality===1?.235:.385;mw=max(128,floor(w*ratio));mh=max(80,floor(h*ratio));
 gl.activeTexture(gl.TEXTURE0+4);gl.bindTexture(gl.TEXTURE_2D,speedTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,quality===1?1:w,quality===1?1:h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.bindTexture(gl.TEXTURE_2D,mirrorTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,mw,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirrorTex,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,mw,mh);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
