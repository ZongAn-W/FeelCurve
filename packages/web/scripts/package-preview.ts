import type { ParamDef } from "../content/effects/types";

// JSON is always embedded as inert data. Only the sandbox receives the package code.
export function previewDocument(slug: string, version: string, frame: string, defs: ParamDef[]) {
  const data = JSON.stringify({ frame, defs }).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${slug} · ${version}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#11141c;color:#f0f4ff;font:15px system-ui;line-height:1.6}
main{width:min(900px,94vw);margin:5vh auto}header,nav,label{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header{justify-content:space-between}strong{font-size:22px}button{color:inherit;border:1px solid #485470;background:#242b3c;border-radius:8px;padding:8px 14px;cursor:pointer}
iframe{border:0;border-radius:14px;display:block;width:100%;height:48vh;min-height:200px;margin:24px auto;background:#f4f6fb;color-scheme:normal}iframe.dark{background:#202634}iframe.card{width:min(100%,330px);height:210px}
label{margin:10px 0}span{min-width:150px}input{accent-color:#88a0ff}input[type=range]{flex:1;min-width:100px}output{min-width:66px;font-variant-numeric:tabular-nums}
</style>
<main><header><strong>${slug} · ${version}</strong><nav><button id="language"></button><button id="theme"></button><button id="mode"></button><button id="replay"></button><button id="reset"></button></nav></header>
<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" title="${slug}"></iframe>
<div id="controls"></div><p role="alert"></p></main>
<script type="application/json" id="data">${data}</script><script>
const {frame,defs}=JSON.parse(document.getElementById("data").textContent),demo=document.querySelector("iframe");
const state={locale:"zh",stageTheme:"light",compact:false,params:{},preview:{visible:true,play:1,replay:0}};
const by=id=>document.getElementById(id);
let port;
function send(){port?.postMessage(state)}
function draw(){
 const zh=state.locale==="zh";
 document.documentElement.lang=zh?"zh-CN":"en";
 const dark=state.stageTheme==="dark";
 demo.classList.toggle("dark",dark);demo.classList.toggle("card",state.compact);
 by("language").textContent=zh?"English":"中文";
 by("theme").textContent=dark?(zh?"浅色":"Light"):(zh?"深色":"Dark");
 by("mode").textContent=state.compact?(zh?"详情":"Detail"):(zh?"卡片":"Card");
 by("replay").textContent=zh?"重播":"Replay";by("reset").textContent=zh?"重置":"Reset";
 by("controls").replaceChildren();
 for(const d of defs){
  const label=document.createElement("label"),title=document.createElement("span"),input=document.createElement("input"),out=document.createElement("output");
  title.textContent=d.label[state.locale];state.params[d.key]??=d.default;
  if(d.kind==="number"){
    Object.assign(input,{type:"range",min:d.min,max:d.max,step:d.step,value:state.params[d.key]});
    out.textContent=input.value+d.unit;
  }else Object.assign(input,{type:"checkbox",checked:state.params[d.key]});
  input.oninput=()=>{state.params[d.key]=d.kind==="number"?Number(input.value):input.checked;
    if(d.kind==="number")out.textContent=input.value+d.unit;send()};
  label.append(title,input,out);by("controls").append(label);
 }
 send();
}
by("language").onclick=()=>{state.locale=state.locale==="zh"?"en":"zh";draw()};
by("mode").onclick=()=>{state.compact=!state.compact;draw()};
by("theme").onclick=()=>{state.stageTheme=state.stageTheme==="light"?"dark":"light";draw()};
by("replay").onclick=()=>{state.resetKey=++state.preview.replay;send()};
by("reset").onclick=()=>{state.params={};state.resetKey=++state.preview.replay;draw()};
demo.onload=()=>{const c=new MessageChannel();port?.close();port=c.port1;
 port.onmessage=()=>document.querySelector("[role=alert]").textContent=state.locale==="zh"?"演示出错，请检查源码。":"Demo failed. Check the source.";
 demo.contentWindow.postMessage("init","*",[c.port2]);send()};
draw();demo.srcdoc=frame;
</script></html>`;
}
