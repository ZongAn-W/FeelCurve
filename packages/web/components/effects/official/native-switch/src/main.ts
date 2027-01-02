// @ts-nocheck
import "../styles.css";
import type { EffectState } from "../feelcurve";
export default function mount(root:HTMLElement, initial:EffectState,{signal}:{signal:AbortSignal}) {
  const track=document.createElement("button"),thumb=document.createElement("span");
  let current=initial,on=false;
  track.className="track";
  track.setAttribute("role","switch");
  track.append(thumb);
  root.append(track);
  function update(s:EffectState){
    current=s;
    const distance=Number(s.params.distance);
    track.setAttribute("aria-label",s.locale==="zh"?"通知":"Notifications");
    track.setAttribute("aria-checked",String(on));
    track.style.width=42+distance+"px";
    track.style.background=on?"#4565e0":s.stageTheme==="dark"?"#485369":"#9baabd";
    thumb.style.transform="translateX("+(on?distance:0)+"px)";
    thumb.style.transitionDuration=(s.reducedMotion?0:s.params.duration)+"ms";
  }
  track.addEventListener("click",()=>{on=!on;update(current)},{signal});
  update(initial);
  return {update,dispose(){track.remove()}};
}