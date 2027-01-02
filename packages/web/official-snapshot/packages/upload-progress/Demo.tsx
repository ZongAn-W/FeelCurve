import {useLayoutEffect,useRef,type ComponentProps} from "react";
import { UploadProgressDemo } from "./src/components/effects/UploadProgressDemo";
import "./styles.css";
type Props=ComponentProps<typeof UploadProgressDemo> & {stageTheme?:"light"|"dark"; compact?:boolean; locale:"zh"|"en"};
export default function Demo(props:Props){
  const ref=useRef<HTMLDivElement>(null);
  const theme=props.stageTheme??"dark";
  useLayoutEffect(()=>{
    document.documentElement.dataset.theme=theme;
    document.documentElement.lang=props.locale==="zh"?"zh-CN":"en";
  },[theme,props.locale]);
  useLayoutEffect(()=>{
    const node=ref.current!;
    const resize=()=>{
      const size=Math.min(1,(innerHeight-4)/Math.max(1,node.offsetHeight),(innerWidth-4)/Math.max(1,node.scrollWidth));
      node.style.transform="scale("+size+")";
    };
    const observer=new ResizeObserver(resize);observer.observe(node);
    window.addEventListener("resize",resize);resize();
    return ()=>{observer.disconnect();window.removeEventListener("resize",resize)};
  },[]);
  return <div className={props.compact?"demoStage libraryCard":"demoStage"} data-stage="upload-progress" data-stage-theme={theme}>
    <div className="fc-content" ref={ref}><UploadProgressDemo {...props}/></div>
  </div>;
}
