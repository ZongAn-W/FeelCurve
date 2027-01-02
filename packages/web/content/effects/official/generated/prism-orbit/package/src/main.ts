// @ts-nocheck
import {Vector3,Euler} from "three";
import type {EffectState} from "../feelcurve";
import "../styles.css";

// A brilliant cut stone, projected with a small perspective shift.
// All interaction belongs to this instance and stops when its frame is removed.
export default function mount(root:HTMLElement, initial:EffectState, {signal}:{signal:AbortSignal}){
  const canvas=document.createElement("canvas");
  canvas.tabIndex=0;
  canvas.setAttribute("role","button");
  root.append(canvas);
  const g=canvas.getContext("2d")!;
  const pi=Math.PI,tau=2*pi,N=10;
  const point=(r:number,y:number,i:number)=>new Vector3(Math.cos(i*tau/N)*r,y,Math.sin(i*tau/N)*r);
  const ring=(r:number,y:number,d=0)=>Array.from({length:N},(_,i)=>point(r,y,i+d));
  const table=ring(.48,-.58,.5), crown=ring(.78,-.43), edge=ring(1,-.12),bottom=ring(.99,-.06),pavilion=ring(.69,.27,.5);
  const tip=new Vector3(0,1.02,0);
  const mesh:{points:Vector3[];tone:number}[]=[];
  function face(points:Vector3[],tone:number){mesh.push({points,tone})}
  face(table,1);
  for(let i=0;i<N;i++){
    const j=(i+1)%N;
    face([table[i],crown[i],crown[j]],i%2?.94:.76);
    face([table[i],table[j],crown[j]],.4);
    face([crown[i],edge[i],crown[j]],.66);
    face([edge[i],edge[j],crown[j]],i%2?.28:.92);
    face([edge[i],edge[j],bottom[j],bottom[i]],1.25);
    face([bottom[i],bottom[j],pavilion[i]],.68);
    face([bottom[i],pavilion[(i+N-1)%N],pavilion[i]],i%2?.21:.47);
    face([tip,pavilion[(i+N-1)%N],pavilion[i]],.27);
  }
  let state=initial,yaw=.33,pitch=.41,speed=0,previous=0,raf=0;
  let drag:null|{id:number;x:number;y:number;t:number;start:number;tilt:number;moved:boolean}=null;
  const light=new Vector3(-.65,-.8,.75).normalize();
  const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
  function paint(){
    const {width:w,height:h,pixelRatio,params,stageTheme}=state;
    const scale=Math.min(2,pixelRatio);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    }
    const r=Math.min(w*.29,h*.43)*Number(params.size)/100;
    const hue=Number(params.hue),dark=stageTheme==="dark";
    g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
    g.translate(w/2,h*.48);g.scale(r,r);
    const glow=g.createRadialGradient(0,0,0,0,0,1.65);
    glow.addColorStop(0,"hsla("+hue+",94%,65%,.39)");glow.addColorStop(1,"hsla("+hue+",94%,65%,0)");
    g.fillStyle=glow;g.fillRect(-1.7,-1.7,3.4,3.4);
    g.save();g.translate(0,1.02);g.scale(1,.11);
    const sh=g.createRadialGradient(0,0,0,0,0,.84);
    sh.addColorStop(0,"hsla("+hue+",70%,24%,.34)");sh.addColorStop(1,"transparent");
    g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore();
    const rotation=new Euler(pitch,yaw,-.155,"YXZ");
    const project=(p:Vector3)=>{const k=5/(5-p.z);return {x:p.x*k,y:p.y*k}};
    function flare(x:number,y:number,size:number){
      g.save();g.translate(x,y);g.rotate(.12);g.beginPath();
      for(let i=0;i<4;i++){
        g.lineTo(size,0);g.quadraticCurveTo(size*.09,size*.09,0,size);g.rotate(pi/2)
      }
      g.fillStyle="#fff";g.shadowColor="white";g.shadowBlur=7;g.fill();g.restore();
    }
    function orbit(start:number){
      if(!params.orbit)return;
      g.save();g.rotate(-.28);g.beginPath();
      g.ellipse(0,0,1.45,.31,0,start,start+pi);
      const rim=g.createLinearGradient(-1.45,0,1.45,0);
      rim.addColorStop(0,"#e4a65f");rim.addColorStop(.35,"#ffefc2");rim.addColorStop(.63,"#bf8247");rim.addColorStop(1,"#fff0bc");
      g.strokeStyle=rim;g.lineWidth=.016;g.stroke();
      const t=(yaw%tau+tau)%tau;
      if(t>=start&&t<start+pi){
        const x=1.45*Math.cos(t),y=.31*Math.sin(t);
        g.beginPath();g.arc(x,y,.055,0,tau);g.fillStyle="#ffbb67";g.fill();flare(x,y,.077)
      }
      g.restore();
    }
    orbit(pi);
    const faces=mesh.map(({points,tone})=>{
      const vs=points.map(p=>p.clone().applyEuler(rotation));
      const center=vs.reduce((acc,v)=>acc.add(v),new Vector3()).divideScalar(vs.length);
      const n=vs[1].clone().sub(vs[0]).cross(vs[2].clone().sub(vs[0])).normalize();
      if(center.dot(n)<0)n.negate();
      return {vs,n,tone,center};
    }).filter(({n,center})=>n.dot(new Vector3(0,0,5).sub(center))>0).sort((a,b)=>a.center.z-b.center.z);
    g.lineJoin="round";
    let glint={x:0,y:0,b:-2};
    for(const {vs,n,tone,center} of faces){
      const pts=vs.map(project),l=n.dot(light),hot=Math.max(0,l)**16;
      const color=hue+42*n.x+24*n.y-15*Math.sin(yaw*2+center.x);
      const intensity=clamp(16+tone*44+l*21+hot*28,15,94);
      const grad=g.createLinearGradient(pts[0].x,pts[0].y,pts[2].x,pts[2].y);
      grad.addColorStop(0,"hsl("+(color+8)+",90%,"+Math.min(99,intensity+18)+"%)");
      grad.addColorStop(1,"hsl("+(color-14)+",78%,"+Math.max(10,intensity-9)+"%)");
      g.beginPath();for(const p of pts)g.lineTo(p.x,p.y);g.closePath();g.fillStyle=grad;g.fill();
      g.strokeStyle="rgba(230,249,255,"+clamp(.31+hot*.52,.16,.9)+")";g.lineWidth=.009;g.stroke();
      if(l>glint.b)glint={...project(vs[0]),b:l};
    }
    flare(glint.x,glint.y,.12);
    orbit(0);
    if(dark)flare(-1.18,-.6,.056);
    canvas.dataset.angle=yaw.toFixed(3);
  }
  function frame(time:number){
    raf=0;
    if(!state.visible||state.reducedMotion||state.hold||drag)return;
    const dt=Math.min(40,time-previous);previous=time;
    const decay=Number(state.params.decay);
    yaw+=speed*decay*(1-Math.exp(-dt/decay));speed*=Math.exp(-dt/decay);
    paint();if(Math.abs(speed)>.00005)raf=requestAnimationFrame(frame);
  }
  function spin(v:number){
    cancelAnimationFrame(raf);raf=0;speed=v;
    if(state.reducedMotion){yaw+=Math.sign(v)*tau/N;speed=0;paint();return}
    previous=performance.now();raf=requestAnimationFrame(frame);
  }
  canvas.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    cancelAnimationFrame(raf);speed=0;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,start:yaw,tilt:pitch,moved:false};
  },{signal});
  canvas.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    const delta=dx*.014;
    drag.moved||=Math.hypot(dx,dy)>1;
    yaw+=delta;pitch=clamp(pitch-dy*.009,-.8,.8);
    speed=clamp(delta/Math.max(e.timeStamp-drag.t,8),-.017,.017);
    drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp;paint();
  },{signal});
  function cancel(){
    if(!drag)return;
    yaw=drag.start;pitch=drag.tilt;speed=0;drag=null;paint()
  }
  canvas.addEventListener("pointercancel",cancel,{signal});
  canvas.addEventListener("lostpointercapture",cancel,{signal});
  canvas.addEventListener("pointerup",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {t,moved}=drag;drag=null;
    if(!moved)spin(.007);
    else if(e.timeStamp-t<90&&!state.reducedMotion)spin(speed)
  },{signal});
  canvas.addEventListener("keydown",e=>{
    if(e.key==="Escape"){cancel();return}
    if(!["Enter"," ","ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();if(!e.repeat)spin(e.key==="ArrowLeft"?-.006:.006)
  },{signal});
  function update(next:EffectState){
    state=next;canvas.setAttribute("aria-label",state.locale==="zh"?"拖动宝石，或按方向键旋转":"Drag the gem or rotate with the arrow keys");
    if(!state.visible||state.reducedMotion||state.hold){cancelAnimationFrame(raf);speed=0;cancel()}
    paint()
  }
  update(initial);
  return {update,dispose(){cancelAnimationFrame(raf);canvas.remove()}};
}
