import { zipSync, strToU8 } from "fflate";
import { download } from "@/lib/catalog-package";
import { componentStacks, slider, pendingVerification } from "@/content/effects/shared/component-stacks";
import type { Content } from "@/lib/catalog-runtime";
const pair = (zh: string, en: string) => ({ zh, en });

export function example(slug: string): Content {
  const implementation = pair(
    "用 CSS 变换移动滑块，切换时从当前位置继续。",
    "Use CSS transforms and reverse from the current position.",
  );
  const name = pair("滑动确认开关", "Sliding Switch");
  const checks = [
    pair("点按切换状态。", "Click to toggle."),
    pair("再次点按恢复初始位置。", "Click again to reset."),
    pair("空格和回车均可操作。", "Space and Enter both work."),
    pair("移动距离与参数一致。", "Travel matches the distance setting."),
    pair("时长与参数一致。", "Duration matches the setting."),
    pair("减少动态效果时立即切换。", "Switch instantly with reduced motion."),
    pair("切换时布局稳定。", "Keep the layout stable."),
  ];
  const description = pair(
    "适用于通知和偏好设置。点按时滑块沿轨道移动，颜色随状态变化。",
    "A sliding thumb and color change show the state of a notification or preference.",
  );
  return {
    spec: {
      slug,
      status: "live",
      category: "pointer",
      name,
      description,
      tagline: pair("点按开关，圆点滑到另一端", "Tap to slide the thumb across the track"),
      tags: ["toggle", "switch", "settings"],
      verified: pendingVerification,
      sourcePath: "Component.tsx",
      params: [
        slider("distance", "移动距离", "Travel", "px", 24, 72, 4, 40),
        slider("duration", "时长", "Duration", "ms", 100, 600, 20, 240),
      ],
      stacks: componentStacks("SlidingSwitch", slug, {
        react: implementation,
        vue: implementation,
        vanilla: implementation,
        gsap: implementation,
      }),
      checklist: { zh: checks.map((c) => c.zh), en: checks.map((c) => c.en) },
    },
    templates: {},
    search: ["通知", "偏好", "settings", "preferences"],
    presets: [
      { id: "quick", label: pair("轻快", "Quick"), params: { duration: 140 } },
      { id: "slow", label: pair("舒缓", "Slow"), params: { duration: 440 } },
    ],
    seo: {
      zh: { title: name.zh, description: description.zh },
      en: { title: name.en, description: description.en },
    },
    guide: {
      param: "duration",
      tip: pair("缩短时长让切换更快。", "Lower duration for a quicker switch."),
      limit: pair("只用于两种状态。", "Use for two states only."),
      scenarios: [
        pair("消息通知设置", "Notification settings"),
        pair("静音选项", "Mute control"),
        pair("自动保存", "Autosave"),
        pair("日历提醒", "Calendar reminders"),
        pair("离线阅读", "Offline reading"),
      ],
      notes: [implementation, checks[5]],
      related: [
        { slug: "jelly-toggle", reason: pair("比较弹性反馈。", "Compare spring feedback.") },
        { slug: "spring-checkbox", reason: pair("试试多选场景。", "Try a multiple-choice control.") },
      ],
    },
    instructions: {
      geometry: pair("滑块直径 32px，轨道两端各留 5px。", "Use a 32px thumb with 5px padding at each end."),
      behavior: [implementation],
      avoid: pair("不要改变周围布局。", "Avoid layout shifts."),
    },
    packageId: null,
  };
}
export function starterFiles(slug: string, runtime: "dom" | "react"): Record<string, Uint8Array> {
  const manifest = {
    formatVersion: 2,
    version: "1.0.0",
    slug,
    runtime,
    entry: runtime === "dom" ? "src/main.ts" : "Demo.tsx",
    source: runtime === "dom" ? "src/main.ts" : "Component.tsx",
    content: "content.json",
    imports: {},
  };
  const content = example(slug);
  content.spec.sourcePath = manifest.source;
  const files: Record<string, Uint8Array> = {
    "manifest.json": strToU8(JSON.stringify(manifest, null, 2)),
    "content.json": strToU8(JSON.stringify(content, null, 2)),
    "Demo.tsx": strToU8('export {default} from "./Component";'),
    "Component.tsx": strToU8(`import {useState} from "react";
import "./styles.css";
export default function SlidingSwitch({params,locale,stageTheme}){
  const [on,set]=useState(false);
  return <button role="switch" aria-label={locale==="zh"?"通知":"Notifications"} aria-checked={on}
    className="track" onClick={()=>set(!on)}
    style={{width:42+params.distance,background:on?"#4565e0":stageTheme==="dark"?"#485369":"#9baabd"}}>
    <span style={{transform:"translateX("+(on?params.distance:0)+"px)",transitionDuration:params.duration+"ms"}}/>
  </button>
}`),
    "styles.css": strToU8(
      ".track{border:0;border-radius:32px;padding:5px;cursor:pointer;box-shadow:inset 0 1px 4px #0002;transition:background .15s}.track span{display:block;width:32px;height:32px;border-radius:50%;background:white;box-shadow:0 2px 5px #141d3a40;transition:transform cubic-bezier(.2,.9,.25,1.2)}.track:active span{scale:.93}@media(prefers-reduced-motion:reduce){.track,.track span{transition:none!important}}",
    ),
    LICENSE: strToU8("FeelCurve License 1.0 · https://feelcurve.com"),
  };
  if (runtime === "dom") {
    delete files["Demo.tsx"];
    delete files["Component.tsx"];
    files["src/main.ts"] = strToU8(`import "../styles.css";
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
}`);
  }
  files["feelcurve.d.ts"] = strToU8(`export type EffectState={
  params:Record<string,number|boolean>;
  locale:"zh"|"en"; stageTheme:"light"|"dark";
  compact?:boolean;hold?:boolean;visible:boolean;reducedMotion:boolean;
  width:number;height:number;pixelRatio:number;replay:number;
  preview?:{visible:boolean;play:number;replay:number};
};
export type Mount=(root:HTMLElement,state:EffectState,context:{signal:AbortSignal})=>
  void|(()=>void)|{update?(state:EffectState):void;dispose?():void};`);
  return files;
}
export function exampleDownload(runtime: "react" | "dom" = "react") {
  const slug = runtime === "react" ? "sliding-switch" : "native-switch";
  const data = zipSync(starterFiles(slug, runtime));
  download(new Blob([new Uint8Array(data)]), slug + ".zip");
}
