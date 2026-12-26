let observedFps=0,ctx,buttons=[],hover='',help=false,touch=false,muted=false,count=0,canFull=false,victory=false,quality=0,prePause='',viewHint=0;
const snow='#fffdf7',hot='#ff6228',aqua='#54e6ff',ink='#0b111b',mutewhite='#d3dae1';
const trans=(a=.6)=>'rgba(8,14,23,'+a+')',format=n=>String(floor(n)).padStart(2,'0'),clock=n=>format(n/60)+':'+format(n%60)+'.'+floor(n*10)%10;
function label(txt,x,y,size,color=snow,align='left',face='UI',space=0){
 ctx.font=size+'px '+face+',sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
 if('letterSpacing' in ctx)ctx.letterSpacing=space+'px';
 ctx.fillText(String(txt),x,y);if(space)ctx.letterSpacing='0px'
}
function raceText(t,x,y,s,c=snow,anchor='left'){label(t,x,y,s,c,anchor,'Race')}
function line(points,c,w=1,close=false){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 if(close){ctx.closePath();ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
}
function rect(x,y,w,h,c,r=0){
 ctx.fillStyle=c;if(!r)ctx.fillRect(x,y,w,h);
 else{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
}
function circle(x,y,r,c,weight=0){ctx.beginPath();ctx.arc(x,y,r,0,2*PI);if(weight){ctx.lineWidth=weight;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
function grad(x,y,a,b,colors,x1=0,y1=0,w=gameW,h=gameH){let g=ctx.createLinearGradient(x,y,a,b);colors.forEach(([v,c])=>g.addColorStop(v,c));rect(x1,y1,w,h,g)}
function hitbox(id,x,y,w,h){buttons.push({id,x,y,w,h})}
function button(id,x,y,w,h,str,primary=false){
 let active=hover===id,ang=h*.185;
 let pts=[[x+ang,y],[x+w,y],[x+w-ang,y+h],[x,y+h]];
 line(pts,primary?(active?'#ff8847':hot):active?'#e0e4ea':trans(.68),0,true);
 if(!primary)line([...pts,pts[0]],'#e6efff99',1.25);
 let color=primary||active?ink:snow;
 raceText(str,x+w*(primary?.435:.49),y+h*.49,h*.467,color,'center');
 if(primary)for(let i of [0,1]){let X=x+w-h*(.69+i*.139);line([[X,y+h*.33],[X+h*.122,y+h*.5],[X-h*.043,y+h*.67]],color,h*.055)}
 hitbox(id,x,y,w,h)
}
function icon(id,x,y,d){
 let r=d/2;circle(x,y,r,hover===id?hot:trans(.53));circle(x,y,r,'#ffffff66',1);
 ctx.save();ctx.translate(x,y);ctx.scale(r/20,r/20);ctx.lineJoin='round';ctx.lineCap='round';
 const path=(...pts)=>line(pts,snow,1.86);
 if(id==='pause'){rect(-6,-7,4,14,snow,1);rect(2,-7,4,14,snow,1)}
 if(id==='camera'){path([-9,-5],[-4,-5],[-3,-8],[3,-8],[4,-5],[9,-5],[9,7],[-9,7],[-9,-5]);circle(0,1,3.8,snow,1.8)}
 if(id==='full')for(let i of [1,-1])for(let j of [1,-1])path([i*3,j*8],[i*8,j*8],[i*8,j*3]);
 if(id==='help'){label('?',0,1,20,snow,'center')}
 if(id==='mute'){
  line([[-9,-3],[-5,-3],[0,-8],[0,8],[-5,3],[-9,3]],snow,0,true);
  if(muted){path([4,-3],[10,3]);path([4,3],[10,-3])}
  else for(let radius of [5,9]){ctx.beginPath();ctx.arc(-.5,0,radius,-.81,.81);ctx.strokeStyle=snow;ctx.lineWidth=1.7;ctx.stroke()}
 }
 if(id==='close'){path([-6,-6],[6,6]);path([6,-6],[-6,6])}
 ctx.restore();hitbox(id,x-r-2,y-r-2,d+4,d+4)
}
function peak(x,y,u){
 ctx.save();ctx.translate(x,y);ctx.scale(u,u);
 line([[0,26],[18,1],[23,8],[10,26]],hot,0,true);
 line([[15,26],[32,0],[51,26],[39,26],[32,15],[25,26]],snow,0,true);
 ctx.restore()
}
function picks(x,y,u){
 for(let i=0;i<4;i++){
  let X=x+i*37*u;circle(X,y,14*u,trans(.56));circle(X,y,10*u,['#fffaf0','#fb5625','#2878fc','#4d5a6c'][i]);
  if(i===paint||hover==='paint'+i)circle(X,y,14*u,i===paint?snow:hot,2*u);
  hitbox('paint'+i,X-17*u,y-19*u,34*u,38*u)
 }
}
function keysRow(x,y,w,d){
 let data=[['W S','Gas / Brake'],['A D','Steer'],['SPACE','Drift'],['SHIFT','Nitro'],['C','Camera'],['ESC','Pause']];
 let start=x;
 for(let [key,title] of data){
  let wide=(key.length*7+16)*d;
  rect(start,y-12*d,wide,24*d,'#ffffff21',4*d);
  label(key,start+wide/2,y,11*d,snow,'center');
  start+=wide+8*d;label(title,start,y,11.5*d,mutewhite);
  start+=d*({Steer:56,'Gas / Brake':89,Drift:49,Nitro:52,Camera:70,Pause:52}[title])
 }
}
function carSelector(x,y,u){
 ctx.save();ctx.translate(x,y);ctx.scale(u,u);
 const active=hover==='vehicle';
 rect(-134,-21,268,42,active?'#172435ee':'#040b13ba',21);
 ctx.strokeStyle=active?hot:'#ffffff44';ctx.lineWidth=1;ctx.stroke();
 for(let side of [-1,1]){
  let dx=side*111;
  line([[dx-side*4,-6],[dx+side*2,0],[dx-side*4,6]],snow,2.3)
 }
 label(modelNames[vehicle].toUpperCase(),0,0,14,snow,'center','UI',2.34);
 ctx.restore();
 hitbox('vehicle',x-u*138,y-u*24,u*276,u*48)
}
function front(){
 let W=gameW,H=gameH,port=W/H<.96,u=port?min(W/395,H/724):min(W/1250,H/705),x=port?W*.066:W*.061,y=port?H*.054:H*.061;
 if(port){grad(0,0,0,H,[[0,trans(.83)],[.39,trans(0)],[.6,trans(.02)],[.82,trans(.78)],[1,trans(.97)]])}
 else{
  grad(0,0,W*.75,0,[[0,trans(.91)],[.34,trans(.66)],[.69,trans(.068)],[1,trans(0)]]);
  grad(0,H,0,H*.64,[[0,trans(.95)],[1,trans(0)]]);
 }
 let d=port?37*u:max(34,u*42);
 peak(x,y,port?.82*u:u);
 label('VAL D’ORO',x+(port?52:65)*u,y+(port?11:14)*u,(port?12:14)*u,snow,'left','UI',2.2*u);
 let ids=['help','mute'];if(canFull)ids.unshift('full');
 ids.forEach((id,i)=>icon(id,W-x-d*(.5+i*1.25),y+13*u,d));
 let mid=H*.488;
 if(port){
  raceText('SUMMIT',x,H*.171,89*u);
  raceText('DRIFT',x,H*.261,89*u,hot);
  label('6.0 KM    /    12 GATES    /    TIME ATTACK',x+3*u,H*.33,10.9*u,snow,'left','UI',1.16*u);
  carSelector(W*.5,H*.389,u);
  picks(W/2-56*u,H*.707,u);
  button('race',x,H*.752,W-2*x,56*u,'START RUN',true);
  button('free',x,H*.752+65*u,W-2*x,46*u,'PRACTICE');
  label(best?'BEST   '+best.toLocaleString('en-US')+' PTS':'Turn sideways for a wider view',W/2,H*.934,12*u,mutewhite,'center')
 }else{
  let s=132*u;
  let row=mid-166*u;
  rect(x+7*u,row-1.5*u,38*u,3*u,hot);
  label('ALPINE TIME ATTACK',x+57*u,row,13.5*u,snow,'left','UI',2.93*u);
  ctx.save();ctx.shadowColor=trans(.24);ctx.shadowBlur=14;
  raceText('SUMMIT',x,mid-91*u,s);
  raceText('DRIFT',x,mid+13*u,s,hot);
  ctx.restore();
  label('6.0 KM    /    12 GATES    /    WET ASPHALT',x+6*u,mid+94*u,12.3*u,snow,'left','UI',1.6*u);
  button('race',x,mid+136*u,218*u,59*u,'START RUN',true);button('free',x+231*u,mid+136*u,153*u,59*u,'PRACTICE');
  if(best)label('BEST   '+best.toLocaleString('en-US')+' PTS'+(fastest?'       '+clock(fastest):''),x+5*u,mid+222*u,12.5*u,mutewhite);
  let Y=H-43*u;
  if(!touch)keysRow(x,Y,W,u);
  else label('TOUCH CONTROLS',x,Y,13*u,mutewhite,'left','UI',1.87*u);
  label(paintNames[paint].toUpperCase(),W-x-151*u,Y,11.2*u,snow,'right','UI',1.81*u);
  picks(W-x-128*u,Y,u);
  carSelector(W*.697,H-101*u,max(u,touch?.724:.63))
 }
}
function dialMap(x,y,r){
 let g=game,a=at(g.s),q=r/100;
 circle(x,y,r,trans(.69));circle(x,y,r,'#ffffffa8',1.6*q);
 ctx.save();ctx.beginPath();ctx.arc(x,y,r-2,0,PI*2);ctx.clip();
 function point(s,offset=0){
  let b=pos(at(s),offset),dx=b[0]-a.x,dz=b[2]-a.z;
  return [x+q*(dx*cos(a.h)-dz*sin(a.h))*.673,y+q*(30-(dx*sin(a.h)+dz*cos(a.h))*.673)]
 }
 let list=[];
 for(let j=max(g.s-135,-60);j<min(finish+14,g.s+290);j+=3)list.push(point(j));
 if(list.length){
  line(list,'#00000066',16*q);line(list,'#edf3f6',9.5*q)
 }
 for(let s of gates)if(s-g.s<260&&s>=g.s)circle(...point(s),8*q,aqua);
 for(let c of cars)if(c.s>g.s-80&&c.s<g.s+224&&!c.out)circle(...point(c.s,c.x*2.1),4.7*q,'#ff5935');
 for(let b of rocks)if(b.s>g.s-80&&b.s<g.s+224&&!b.out)circle(...point(b.s,b.land*2.1),5.1*q,'#ffc243');
 let [u,v]=point(g.s,g.x*2.1);
 ctx.translate(u,v);ctx.rotate(g.yaw*.6);ctx.scale(q,q);
 let arrow=[[0,-15],[11,12],[0,7],[-11,12]];
 line(arrow,'#ff7628',0,true);line([...arrow,arrow[0]],snow,2.2);ctx.restore()
}
function controls(w,h,u){
 let s=clamp(min(h/5.6,w/9.45),48,90),gap=s*.13,y=h-s-17;
 let list=[['left',w*.042,y,'‹'],['right',w*.042+s+gap,y,'›'],['gas',w*.958-s,y,'GAS'],['brake',w*.958-s*2-gap,y,'BRAKE'],['boost',w*.958-s,y-s*.96,'NITRO'],['hand',w*.958-s*2-gap,y-s*.96,'DRIFT']];
 for(let [id,x,y,text] of list){
  let active=held(id),top=id==='hand'||id==='boost',hh=top?s*.83:s;
  rect(x,y,s,hh,active?(id==='boost'?aqua:hot):trans(.52),s*.18);
  ctx.strokeStyle=id==='boost'?aqua:'#ffffffad';ctx.lineWidth=1.5;ctx.stroke();
  if(id==='left'||id==='right'){
   let a=(id==='left'?-1:1)*s*.092;
   line([[x+s/2-a,y+s*.29],[x+s/2+a,y+s*.5],[x+s/2-a,y+s*.71]],snow,4);
  }else raceText(text,x+s*.5,y+hh*.5,s*.3,id==='boost'&&!active?aqua:snow,'center');
  hitbox(id,x-gap*.43,y-gap*.43,s+gap*.86,hh+gap*.86)
 }
}
// The glass, instrument fascia, live display and wheel have independent depths.
// Keep the instrument cluster clear of both touch pads on narrow displays.
function cockpit(w,h){
 const g=game,port=w/h<.96;
 const sway=clamp(g.lean*104+g.side*.58,-11,11);
 const bump=(g.v/52)*(sin(g.s*.446)*.74+sin(g.s*.827)*.4)+g.shock*5*sin(g.elapsed*53);
 const sx=max(w*1.038,h*1.365)/1672,sy=min(h*.00103,sx);
 const cy=port?min(.624*h,h-123-254*sy):.567*h;
 const y=cy-518*sy+sy*(bump+g.boost*4-(g.brake?3:0));
 const x=w*.5-sx*(port?787:836)+sway*sx;
 let light=.5+.5*sin(g.s*.105+1.61*sin(g.s*.031));
 grad(0,0,0,cy,[[0,'#0c354657'],[.28,'#17365012'],[.65,'#3078a002'],[1,'#c4d8e118']],0,0,w,cy);
 if(y+940*sy<h)rect(0,y+938*sy,w,h-y-938*sy,'#080909');
 ctx.drawImage(dashboardArt,x,y,sx*1672,sy*941);
 const cx=x+787*sx;
 const u=min(sx,sy*1.13,port?w/491:w);
 ctx.save();ctx.translate(cx,y+703*sy);ctx.scale(u,sy);
 const accent=vehicle?'#ff7047':'#57defd';
 const rpm=revLevel(g);
 const tint=ctx.createLinearGradient(0,-74,0,80);
 tint.addColorStop(0,'#0a1118');tint.addColorStop(.6,'#121921');tint.addColorStop(1,'#04070d');
 rect(-251,-68,502,146,tint,8);
 for(let i=0;i<48;i++){
  const on=i<round(rpm*48),red=i>=40;
  rect(-176+i*7.35,-45,5.75,11,on?(red?'#ff4526':snow):(red?'#61211d':'#263038'));
 }
 for(let i=0;i<=8;i++)label(i,-157+i*39.25,-56,12,i>6?'#fc4a2b':mutewhite,'center');
 circle(-135,12,35,'#32414d',2);circle(-135,12,30,'#080c10');
 raceText(g.gear,-135,11,49,accent,'center');
 label('GEAR',-135,59,12,mutewhite,'center','UI',1.6);
 raceText(round(g.v*3.6),0,6,88,snow,'center');
 label('KM/H',0,51,15,snow,'center','UI',1.7);
 label('NITRO',147,-12,13,accent,'center','UI',1.3);
 raceText(round(g.nitro*100)+'%',147,17,40,snow,'center');
 for(let j=0;j<10;j++)rect(91+11*j,45,9,8,g.nitro*10>j?accent:'#314454');
 if(g.drift>.28)label('SLIP',-206,14,13,'#ff842c','center');
 ctx.restore();
 let diameter=846*min(sx,sy*1.07);
 ctx.save();
 ctx.translate(cx+sway*u*.78,y+513*sy+diameter*.494+(bump-2*g.boost)*u);
 ctx.rotate(g.rack*.948);
 ctx.drawImage(wheelArt,-diameter*.5,-diameter*.5,diameter,diameter);
 ctx.restore();
 // Soft changes in exposure as the car passes through tree shadows.
 grad(0,cy,0,h,[[0,'rgba(0,7,15,0)'],[.32,'rgba(0,7,15,'+(.13*(1-light))+')'],[1,'rgba(0,5,9,.1)']],0,cy,w,h-cy);
}
function hud(){
 let w=gameW,h=gameH,g=game,port=w/h<.96,u=port?min(w/460,h/735):min(w/1100,h/610),m=24*u;
 const inside=camera===2&&!g.crash;
 if(inside)cockpit(w,h);
 grad(0,0,0,h*.24,[[0,trans(.59)],[1,trans(0)]]);
 if(!inside)grad(0,h,0,h*.74,[[0,trans(.54)],[1,trans(0)]]);
 if(g.boost>.08&&!inside){
  let rd=rng(floor(g.elapsed*24));
  for(let i=0;i<46;i++){
   let a=rd()*PI*2,q=rd()*.34+.71,d=.03+rd()*.11*g.boost;
   line([q,q+d].map(k=>[w/2+cos(a)*w*.535*k,h*.45+sin(a)*h*.61*k]),'rgba(185,234,255,'+(g.boost*.41*rd())+')',u*(.8+rd()*1.54))
  }
 }
 if(g.shock>.02)rect(0,0,w,h,'rgba(255,98,45,'+g.shock*.226+')');
 ctx.save();ctx.shadowColor='#050a14bd';ctx.shadowBlur=touch?3:5;ctx.shadowOffsetY=2;
 let r=(port?52:67)*u;
 dialMap(m+r,m+r,r);
 let top=port?56*u:42*u;
 raceText(free?clock(g.elapsed):g.time.toFixed(1),w/2,top,(port?41:52)*u,(!free&&g.time<7)?'#ff683e':snow,'center');
 label((free?'PRACTICE':'GATE '+format(min(12,g.gate+1))+' / 12')+'    '+max(0,Math.ceil((gates[g.gate]??finish)-g.s))+' M',w/2,top+31*u,(port?10:11.5)*u,snow,'center','UI',.55*u);
 let L=port?141:196;
 for(let i=0;i<12;i++)rect(w/2+((i/12-.5)*L)*u,top+45*u,(L/12-3)*u,3*u,i<g.gate?aqua:i===g.gate?hot:'#ffffff66');
 let d=touch?max(36,39*u):37*u;
 icon('pause',w-m-d/2,m+d/2,d);icon('camera',w-m-d*1.77,m+d/2,d);
 let sx=port?w-m:w-m-d*2.89,sy=port?m+d+17*u:27*u;
 label('SCORE',sx,sy,10*u,mutewhite,'right','UI',1.6*u);raceText(floor(g.points).toLocaleString('en-US'),sx,sy+21*u,28*u,snow,'right');
 if(g.chain>0&&g.combo>0){
  let text=floor(g.chain).toLocaleString('en-US');
  raceText(text,w*.5-4*u,top+77*u,30*u,snow,'right');raceText('×'+g.multi,w*.5+5*u,top+77*u,30*u,'#ffbb41');
  if(g.drift>.22)label(round(abs(g.slip)*180/PI)+'°',w*.5+59*u,top+78*u,13*u,snow);
  rect(w/2-49*u,top+96*u,98*u,2.8*u,trans(.5));rect(w/2-49*u,top+96*u,98*u*min(1,g.multi===8?1:g.streak/1.18%1),2.8*u,'#ffbb41');
 }
 if(!inside){
 let x=touch?w*.5+73*u:w-m-5*u,y=touch?h-31*u-7:h-34*u;
 if(port&&!touch){x=w-m;y=h-56*u}
 let s=touch?.81*u:u;
 if(touch&&port){y=h-max(123,145*u);x=w*.5+73*u}
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 raceText(round(g.v*3.6),-48,-54,86,snow,'right');
 raceText(g.gear,-28,-63,32,aqua,'center');
 label('KM/H',-24,-36,11,snow,'center','UI',.55);
 label('NITRO',-170,-6,10,aqua,'left','UI',1.58);
 label(round(g.nitro*100)+'%',-2,-6,10,snow,'right');
 rect(-170,6,170,6,trans(.72),1);rect(-170,6,170*g.nitro,6,aqua,1);
 ctx.restore();
 }
 if(!touch&&camera!==2)label((g.s/1000).toFixed(2)+'   /   6.00 KM',m,h-m,11*u,snow,'left','UI',1.73*u);
 if(g.warning&&scene==='race'){
  let message='ROCKFALL    /    KEEP '+(g.warning>0?'LEFT':'RIGHT');
  rect(w/2-110*u,h*.33-14*u,220*u,28*u,'#ffb62d',2*u);label(message,w*.5,h*.33,12*u,ink,'center','UI',1*u)
 }else if(g.msg>0)raceText(g.notice,w*.5,h*.327,25*u,g.shock||g.crash?'#ff6f3d':snow,'center');
 if(viewHint>0)label(camNames[camera].toUpperCase(),w*.5,h*.388,13*u,snow,'center','UI',2*u);
 if(count>0&&scene==='count'){raceText(Math.ceil(count),w*.5,h*.43,148*u,snow,'center');label(touch?'HOLD GAS':'HOLD W TO ACCELERATE',w*.5,h*.43+82*u,14*u,snow,'center','UI',1.5*u)}
 else if(g.elapsed<.66&&scene==='race')raceText('GO',w/2,h*.36,71*u,hot,'center');
 if(touch)controls(w,h,u);
 ctx.restore()
}
function overlay(){
 buttons=[];
 let w=gameW,h=gameH,x=w/2,y=h/2,s=min(w/480,h/528,1.35),p=scene==='pause',g=game;
 rect(0,0,w,h,trans(.735));
 ctx.save();
 let panel=(txt,yy,size,col=snow)=>raceText(txt,x,y+yy*s,size*s,col,'center');
 let text=(str,Y,size=14,col=mutewhite)=>label(str,x,y+Y*s,size*s,col,'center');
 let btn=(id,yy,title,pri=false)=>button(id,x-167*s,y+yy*s,334*s,48*s,title,pri);
 
 if(help){
  panel('HOW TO DRIVE',-212,50);
  text('Pass all 12 gates before the clock runs out.',-161,15,snow);
  text('Each gate before the finish adds 11 seconds.',-138,14);
  let i=0;
  for(let [a,b] of [['W / ↑','Accelerate'],['S / ↓','Brake'],['A D / ← →','Steer'],['SPACE + STEER','Drift'],['SHIFT','Nitro'],['C    /    P','Camera    /    Pause']]){
   label(a,x-168*s,y+(-91+i*30)*s,14*s,aqua);label(b,x+168*s,y+(-91+i++*30)*s,15*s,snow,'right')
  }
  text('Tap drift as you turn. Use gas to hold the slide.',113);
  text('Steer back to catch it. Hits break your combo.',139);
  text('On touch, slide from DRIFT back to GAS.',161);
  btn('close',194,'GOT IT',true)
 }else if(p){
  panel('PAUSED',-203,66);text('GATE '+format(g.gate+1)+' / 12     •     '+floor(g.s)+' M'+(observedFps?'     •     '+observedFps+' FPS':''),-151,14);
  btn('resume',-108,'RESUME',true);btn('retry',-51,'RESTART');
  btn('quality',6,'GRAPHICS  /  '+['AUTO','LOW','HIGH'][quality]);btn('fov',63,'FIELD OF VIEW  /  '+['AUTO','+10°','+20°','−5°'][fovMode]);btn('home',120,'MAIN MENU');
  let ids=['mute','help'];if(canFull)ids.push('full');
  ids.forEach((id,i)=>icon(id,x+(i-(ids.length-1)/2)*68*s,y+209*s,47*s))
 }else{
  panel(victory?'PASS CLEARED':'TIME UP',-175,65,victory?aqua:hot);
  text(free?'PRACTICE':(victory?'FINISH TIME   ':'RUN TIME   ')+clock(g.elapsed),-111,15,snow);
  text('GATES    '+g.gate+' / 12        DISTANCE    '+(g.s/1000).toFixed(2)+' KM',-73);
  text('TOP SPEED    '+round(g.peak*3.6)+' KM/H        HITS    '+g.hit,-44);
  panel(floor(g.points).toLocaleString('en-US')+' PTS',13,49);
  if(!free)text('PERSONAL BEST    '+best.toLocaleString('en-US')+' PTS',52,13,aqua);
  btn('retry',94,'RUN AGAIN',true);btn('home',152,'MAIN MENU')
 }
 ctx.restore()
}
function paintUI(){
 buttons=[];ctx.clearRect(0,0,gameW,gameH);
 let w=gameW,h=gameH;ctx.save();
 let vignette=ctx.createRadialGradient(w*.5,h*.44,h*.21,w*.5,h*.44,hypot(w*.54,h*.63));
 vignette.addColorStop(0,'#02071100');vignette.addColorStop(1,'#01061266');
 rect(0,0,w,h,vignette);
 if(scene==='menu')front();else hud();
 if(help||scene==='pause'||scene==='end')overlay();
 ctx.restore()
}
