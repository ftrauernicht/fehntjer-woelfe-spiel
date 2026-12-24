import { messChrome } from "./mess-chrome.mjs";
const port = Number(process.argv[2] ?? 9870);
const { werten, schliessen } = await messChrome({ port, level: "probe" });
const lies = () => werten(`(() => { const g = messhaken; return { typ: g.renderer.type, fps: Math.round(g.loop.actualFps), bild: g.loop.frame,
  gl: (() => { try { const c = document.createElement("canvas").getContext("webgl"); const d = c && c.getExtension("WEBGL_debug_renderer_info"); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : String(!!c); } catch (e) { return "fehler"; } })() }; })()`);
const a = await lies(); await new Promise((r) => setTimeout(r, 3000)); const b = await lies();
console.log(`${process.env.CHROME_SCHALTER || "(ohne)"}: Renderer ${b.typ === 2 ? "WebGL" : "Canvas"}, GL ${b.gl}, actualFps ${b.fps}, Bilder in 3 s: ${b.bild - a.bild}`);
schliessen(); process.exit(0);
