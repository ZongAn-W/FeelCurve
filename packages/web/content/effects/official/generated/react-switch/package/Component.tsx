// @ts-nocheck
import {useState} from "react";
import "./styles.css";
export default function SlidingSwitch({params,locale,stageTheme}){
  const [on,set]=useState(false);
  return <button role="switch" aria-label={locale==="zh"?"通知":"Notifications"} aria-checked={on}
    className="track" onClick={()=>set(!on)}
    style={{width:42+params.distance,background:on?"#4565e0":stageTheme==="dark"?"#485369":"#9baabd"}}>
    <span style={{transform:"translateX("+(on?params.distance:0)+"px)",transitionDuration:params.duration+"ms"}}/>
  </button>
}