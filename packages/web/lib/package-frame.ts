// Keep local previews and uploaded effects in identical, opaque-origin frames.
export function frameDocument(engine: string, artifact: { js: string; css: string }) {
  const source = engine + "\n;" + artifact.js + "\n;";
  return (
    "<!doctype html><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data: blob:;media-src data: blob:;font-src data:;connect-src data: blob:;base-uri 'none';form-action 'none'\">" +
    "<style>html,body{color-scheme:light dark;background:transparent}body{margin:0;font:14px system-ui;color:#162030}html[data-stage-theme=dark] body{color:white}#demo{display:grid;place-items:center;min-height:100vh}" +
    artifact.css.replace(/<\/style/gi, "<\\/style") +
    '</style><div id="demo"></div>' +
    '<script>window.addEventListener("message",e=>{if(e.source!==parent||e.data!=="init"||!e.ports[0])return;const p=e.ports[0];window.onerror=window.onunhandledrejection=()=>p.postMessage("error");p.onmessage=m=>{try{renderDemo({...m.data,onReplayClick:m.data.canReplay?()=>p.postMessage("replay"):undefined})}catch{p.postMessage("error")}}},{once:true});</script>' +
    "<script>" +
    source.replace(/<\/script/gi, "<\\/script") +
    "</script>"
  );
}
