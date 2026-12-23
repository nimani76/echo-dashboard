// Perspective stage in centimetres. The sofa cushion is the depth origin.
// Positive z is toward the viewer, positive y is up.
function createLivingRoom(canvas,atlas){
 const ctx=canvas.getContext('2d'),room=document.getElementById('room');
 const {sin,cos,abs,sqrt,min,max,PI}=Math;
 const mix=(a,b,t)=>a+(b-a)*t;
 const sat=t=>min(1,max(0,t));
 const ramp=(a,b,t)=>{const f=sat((t-a)/(b-a));return f*f*(3-2*f)};
 const point=(x,y,z)=>({x,y,z});
 const between=(a,b,t)=>point(mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t));
 const offset=(p,x,y,z)=>point(p.x+x,p.y+y,p.z+z);
 const sides=[-1,1],height=941,focus=1280,dist=322;
 let width,pixels,portrait,centerX,centerY,scale,camY,face,cssH,roomStyle;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!h)return;
  width=w*height/h;cssH=h;portrait=width<=height;
  pixels=min(1.38,max(.6,h*min(devicePixelRatio,2)/height),2200/width);
  canvas.width=Math.round(width*pixels);canvas.height=Math.round(height*pixels);
 }
 resize();window.addEventListener('resize',resize);
 function project(p){
  const s=focus/(dist-p.z);
  return {x:centerX+p.x*s*scale,y:centerY+((117-camY)*focus/dist+(camY-p.y)*s)*scale,s:s*scale};
 }
 function camera(rise,walk,near,close){
  // Ease out to give her room to stand, then keep the lens at eye height.
  const wide=min(1.12,max(1,width/1672));
  scale=mix(portrait?1.26:1.65,wide,rise)+near*(portrait?0:.13);
  camY=117+rise*27+walk*32+(portrait?rise*13-walk*8:0)-close*10;
  centerX=width*(portrait?.50:.398);
  const ty=mix(portrait?-68:-310,0,rise);
  centerY=ty+332*scale;
  const ratio=cssH/height;
  const sx=max(scale,centerX/710,(width-centerX)/962);
  const transform='translate('+((centerX-710*sx)*ratio)+'px,'+(ty*ratio)+'px) scale('+(sx*ratio)+','+(scale*ratio)+')';
  if(transform!==roomStyle){room.style.transform=transform;roomStyle=transform}
 }
 function shadow(x,y,w,h,alpha,color='55,22,37'){
  if(w<=0||h<=0||alpha<=0)return;
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba('+color+','+alpha+')');
  g.addColorStop(.58,'rgba('+color+','+alpha*.54+')');
  g.addColorStop(1,'rgba('+color+',0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function joint(p,r,color){
  ctx.beginPath();ctx.arc(p.x,p.y,p.s*r,0,2*PI);ctx.fillStyle=color;ctx.fill()
 }
 // Place atlas textures on projected bones, preserving local width under foreshortening.
 const coat=[135,12,470,606],sleeve=[810,14,207,328],cuff=[810,267,207,350];
 const boot=[843,628,138,613],hand=[230,715,248,490];
 function bone(tex,a,b,w,mirror=1,top=0,bottom=0){
  const angle=Math.atan2(a.x-b.x,b.y-a.y),len=Math.hypot(b.x-a.x,b.y-a.y);
  const unit=(a.s+b.s)/2;
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(angle);ctx.scale(mirror,1);
  ctx.drawImage(atlas,...tex,-w*unit/2,-top*unit,w*unit,len+(top+bottom)*unit);
  ctx.restore()
 }
 function wing(root,side,angle,open){
  ctx.save();ctx.translate(root.x,root.y);ctx.scale(side*root.s*open,root.s);ctx.rotate(angle);
  const path=new Path2D('M0 2 Q8 -5 14 -9 Q14 -11 16 -12 Q16 -10 17 -9 Q30 -4 37 10 Q29 7 26 15 Q22 8 13 11 Q8 7 0 11Z');
  const gradient=ctx.createLinearGradient(9,-9,11,13);
  gradient.addColorStop(0,'#e9897a');gradient.addColorStop(.38,'#ffccac');gradient.addColorStop(.8,'#f5a49c');gradient.addColorStop(1,'#cc7181');
  ctx.fillStyle=gradient;ctx.fill(path);ctx.lineWidth=.28;ctx.strokeStyle='#9c4d65';ctx.stroke(path);
  const ribs=new Path2D('M1 4 Q13 -10 16 -8 Q30 -3 36 9 M16 -8 Q14 2 13 10 M16 -8 Q23 1 26 14');
  ctx.lineWidth=1.25;ctx.strokeStyle='#de7f79';ctx.stroke(ribs);
  ctx.translate(-.2,-.36);ctx.lineWidth=.43;ctx.strokeStyle='#ffe3ca';ctx.stroke(ribs);ctx.restore();
 }
 // Solve a two-link chain in the plane selected by the bend direction.
 function knee(hip,ankle){
  const dy=hip.y-ankle.y,dz=ankle.z-hip.z,dx=ankle.x-hip.x;
  const d=Math.hypot(dy,dz),r=sqrt(max(0,40*40-(d*d+dx*dx)/4));
  return offset(between(hip,ankle,.5),0,dz*r/d,dy*r/d);
 }
 const steps=6,stride=35,pace=.51,start=1.74,end=start+steps*pace;
 function leg(side,time,hips,tuck){
  // Each foot remains anchored while the other passes it.
  let z=32,up=0;
  for(let i=side<0?0:1;i<steps;i+=2){
   const u=sat((time-start)/pace-i);
   z=mix(z,32+min(steps-1,i+1)*stride,ramp(0,1,u));
   up+=sin(PI*u)**2*(i===steps-1?5:9);
  }
  const shift=ramp(.08,.58,time+(side<0?0:-.08));
  const ankle=point(mix(15+side*6.3,side*8,shift),9+up+3*sin(PI*shift),z+(1-shift)*(8+side*5));
  const hip=offset(hips,side*7.7,0,0);
  const k=knee(hip,ankle);
  k.x+=5*(1-tuck);
  return {side,hip,ankle,k,up}
 }
 function drawLeg({hip,k,ankle,side}){
  const a=project(hip),b=project(k),c=project(ankle);
  ctx.strokeStyle='#573746';ctx.lineWidth=b.s*10.4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  joint(b,5.1,'#674550');
  bone(boot,b,c,12.9,side,2,10.1);
 }
 // The skirt follows the thigh angle. Its hem wraps down over the knees
 // when seated and swings behind the pelvis on each change of support.
 function skirt(hips,legs,sit,flutter){
  const [l,r]=legs.map(v=>v.k);
  const mid=between(l,r,.5),waist=offset(hips,0,7,6);
  const drape=offset(mid,0,mix(-2,-5,sit),mix(7,8,sit));
  function cloth(t,h){
   const p=between(waist,drape,h);
   p.x+=t*mix(17.2,22.5+sit*1.5,h)+flutter*h*h-6*sit*(1-t*t*.2)*sin(PI*h);
   p.y+=(r.y-l.y)*t*h*.24+sit*sin(PI*h)*3+1.5*t*t*h+.56*sin(9*t+flutter)*h*h;
   p.z+=(r.z-l.z)*t*h*.41-9*t*t+sit*5*sin(PI*h);
   return project(p)
  }
  const panels=12;
  function band(t,u,from,to,fill){
   ctx.beginPath();
   for(let i=0;i<=6;i++){const p=cloth(t,mix(from,to,i/6));ctx.lineTo(p.x,p.y)}
   for(let i=6;i>=0;i--){const p=cloth(u,mix(from,to,i/6));ctx.lineTo(p.x,p.y)}
   ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  for(let i=0;i<panels;i++){
   const t=i*2/panels-1,u=(i+1)*2/panels-1;
   const a=cloth(t,.55),b=cloth(u,.55),top=cloth(t,0),hem=cloth(t,1);
   const slope=(hem.x-top.x)/max(1,hem.y-top.y);
   const span=(b.x-a.x-slope*(b.y-a.y))/(1+slope*slope);
   const g=ctx.createLinearGradient(a.x,a.y,a.x+span,a.y-slope*span);
   g.addColorStop(0,'#402637');g.addColorStop(.21,'#54384a');g.addColorStop(.26,'#966779');
   g.addColorStop(1,'#6e465c');
   const s=.013*sin(i*7.5+flutter);
   band(t-.005,u+.005,0,1+s,g);
   band(t,u,.925+s,.937+s,'#f2c29198');
   band(t,u,.955+s,.96+s,'#f6c688ab');
   band(t,u,0,1+s,'rgba(39,20,44,'+(.2*t+.21)+')')
  }
 }
 function arm(side,shoulder,brace,move,swing,relax,gesture){
  const left=side<0;
  const elbow=offset(shoulder,side*4,-24,-4-swing*5);
  const wrist=offset(shoulder,side*4,-47,3-swing*16);
  const lap=left?point(-31,43.4,10):point(6+2*relax,56,28);
  let w=between(wrist,lap,brace);
  const e=between(elbow,left?point(-27,68,2):point(17+relax,71,6),brace);
  e.y+=move*brace*2;e.z+=move*brace*7;
  let tip=between(offset(w,side*.4,-14,-swing*4),left?point(-41,41,19):point(-2+2*relax,54,40),brace);
  // Her free hand occasionally draws in toward the ribbon.
  if(!left){
   const reach=gesture*brace;
   w=between(w,offset(shoulder,-9,-14,17),reach);
   const fingers=offset(w,-7,11,-3);
   const curl=sin(PI*reach);
   tip.x=mix(tip.x,fingers.x,reach)-8*curl;
   tip.y=mix(tip.y,fingers.y,reach);
   tip.z=mix(tip.z,fingers.z,reach)+3*curl;
   e.x+=3*reach;e.z+=4*reach;
  }
  const a=project(shoulder),b=project(e),c=project(w),d=project(tip);
  return {
   upper(){
    joint(b,6.1,'#956d58');
    bone(sleeve,a,b,17.2,side,3,3);
   },
   lower(){
    if(brace>.1)shadow(d.x+2*d.s,d.y+1.3*d.s,11*d.s,3*d.s,.5*brace);
    bone(hand,c,d,7.1,side,2.7,.4);
    bone(cuff,b,c,17.2,side,5,1);
   }
  }
 }
 let headImage=null;
 // The original rendered head frames include part of the old jacket.
 // Keep the pink hair silhouette below the chin while masking the collar.
 function headTexture(im){
  if(headImage===im)return;
  headImage=im;
  headCtx.clearRect(0,0,440,415);
  headCtx.drawImage(im,-116,0);
  const strip=headCtx.getImageData(0,360,440,55),data=strip.data;
  for(let i=0;i<data.length;i+=4){
   const x=(i/4)%440-220,y=360+Math.floor(i/1760);
   if(y<374&&abs(x)<58)continue;
   const red=data[i]-data[i+1],pink=data[i+2]-data[i+1];
   if((red<21||pink<1)&&y>374 || y>403 || (abs(x)<31&&y>386))data[i+3]=0
  }
  headCtx.putImageData(strip,0,360)
 }
 const head=document.createElement('canvas');head.width=440;head.height=415;
 const headCtx=head.getContext('2d',{willReadFrequently:true});
 function drawHead(im,neck,angle,nod){
  headTexture(im);
  const p=project(neck),s=p.s*.13;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);

  ctx.scale(s,s*(1-.052*nod));
  ctx.drawImage(head,-220,-390+nod*14);
  ctx.restore();
  face={x:(p.x+sin(angle)*93*s)*cssH/height,y:(p.y-96*s)*cssH/height,r:157*s*cssH/height}
 }
 function draw(im,time,beat,mood){
  if(!im||!atlas.naturalWidth||!width)return;
  const tuck=ramp(.06,.66,time),rise=ramp(.65,1.61,time);
  const sit=1-rise,leanIn=ramp(.18,.76,time)-ramp(.83,1.58,time);
  const step=sat((time-start)/(end-start))*steps,phase=PI*step;
  const moving=ramp(0,.78,step)*ramp(steps,steps-.78,step);
  const walk=step/steps,near=ramp(.7,1,walk);
  const sway=sin(beat*.77)+.45*sin(beat*1.28),breath=sin(beat*1.67+.32*sin(beat*.65));
  camera(ramp(.48,1.64,time),ramp(.03,.9,walk),near,mood.close);
  const walkZ=step<1?.5*step*step:step>steps-1?steps-1-.5*(steps-step)**2:step-.5;
  const hips=point(-2*sit+2.45*sin(phase),50+37*rise-1.4*leanIn
    -moving*(1.1+1.6*cos(phase*2))+.85*sin(PI*ramp(1.36,1.73,time)),
    7*tuck+25*ramp(.56,1.35,time)+stride*walkZ);
  const legs=sides.map(side=>leg(side,time,hips,tuck));
  const brace=1-ramp(.70,1.26,time);
  const bow=.57*leanIn+.07*tuck+.08*moving+.12*near+mood.close*.25+mood.pat*.08;
  const relax=(sin(beat*.51)+.36*sin(beat*.87))*(1-tuck);
  const drift=sway*(1-.7*moving)+mood.lean+relax;
  const gesture=(ramp(.12,.33,beat%16/16)-ramp(.43,.57,beat%16/16))*(1-tuck);
  const shoulders=offset(hips,-6.6*(1-tuck)+drift+1.5*sin(phase),
    46*cos(bow)+.53*breath-1.9*(1-tuck),46*sin(bow));
  const neck=offset(shoulders,0,4.4,1);
  const arms=sides.map(side=>arm(side,offset(shoulders,side*15.5,side*(2.1*(1-tuck)+1.25*sin(phase))-1.1,side*3.6*cos(phase)*moving-1),
    brace,leanIn,side*cos(phase)*moving,relax,gesture));
  const headPosition=offset(neck,mood.lean*.45,-mood.lift-leanIn*2.5-.4-.67*cos(2*phase-.55)*moving,1.2+2*leanIn+near*3+mood.close*6);
  ctx.setTransform(pixels,0,0,pixels,0,0);ctx.clearRect(0,0,width,height);
  const seat=project(point(0,41,0)),floor=project(point(hips.x,0,hips.z));
  shadow(seat.x+42*scale,seat.y-59*scale,195*scale,151*scale,.37*sit);
  shadow(seat.x+17*scale,seat.y+11*scale,189*scale,46*scale,.83*brace);
  shadow(seat.x+8*scale,seat.y+9*scale,105*scale,15*scale,.55*brace);
  shadow(floor.x+24*floor.s,floor.y,68*floor.s,10*floor.s,.38);
  for(const {ankle,up} of legs){
   const p=project(point(ankle.x,0,ankle.z));
   shadow(p.x,p.y+p.s,12*p.s,3.1*p.s,.72-up*.055)
  }
  for(const side of sides){
   const root=project(offset(between(hips,shoulders,.54),side*10,0,-7));
   wing(root,side,.29*sit-.21*leanIn+.09*sin(beat*1.45+side*.24)+.084*sin(phase*2-.4)*moving,
    .86-.19*near+.05*sin(beat*.85))
  }
  legs.slice().sort((a,b)=>a.k.z-b.k.z).forEach(drawLeg);
  skirt(hips,legs,sit,1.45*sin(phase-.62)*moving+.19*breath);
  arms.forEach(a=>a.upper());
  const collar=project(neck),base=project(offset(hips,0,2+sit*2,6+sit*5));
  shadow(base.x,base.y,21*base.s,6*base.s,.4);
  bone(coat,collar,base,39,1,1.7,2.8);
  arms.forEach(a=>a.lower());
  shadow(collar.x+collar.s*2,collar.y+1.5*collar.s,16*collar.s,7*collar.s,.56);
  // Neck is fixed to the collar; only the chin and hair follow the head turn.
  ctx.save();ctx.translate(collar.x,collar.y);ctx.scale(collar.s,collar.s);
  const skin=ctx.createLinearGradient(0,-4,0,1.5);
  skin.addColorStop(0,'#b1696a');skin.addColorStop(1,'#f8baa4');
  ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(-3,-6);ctx.lineTo(3,-6);
  ctx.lineTo(3,-.22);ctx.quadraticCurveTo(0,2,-3,-.22);ctx.fill();ctx.restore();
  drawHead(im,headPosition,mood.roll+.027*sway+.032*sin(phase-.38)*moving-.083*(1-tuck)+.025*relax+.031*gesture,
    leanIn+.35*mood.close);
  // Warm window bounce on the left, cooler fill toward the bookcase.
  const reach=collar.s*28;
  const light=ctx.createLinearGradient(collar.x-reach,0,collar.x+reach,0);
  light.addColorStop(0,'rgba(255,178,108,.22)');
  light.addColorStop(.45,'rgba(255,174,136,.025)');
  light.addColorStop(1,'rgba(63,30,66,.16)');
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle=light;
  ctx.fillRect(collar.x-reach*2,0,reach*4,height);
  ctx.globalCompositeOperation='source-over';
 }
 return {draw,end,getFace:()=>face}
}
