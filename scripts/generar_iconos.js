// Genera las PNG del icono a partir de icono.svg e icono-maskable.svg:  node scripts/generar_iconos.js
// Necesita Playwright con Chromium. Usa la EB Garamond de fuentes/ (licencia OFL) para las letras del icono.
// En el tamaño más pequeño (favicon) se quita el detalle de abajo y solo queda la cruz.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const DIR = path.resolve(__dirname, "..", ".");
const TAMANOS = [["icono-32", 32, "icono.svg"], ["icono-192", 192, "icono.svg"], ["icono-512", 512, "icono.svg"], ["icono-maskable-512", 512, "icono-maskable.svg"]];
const fuente = fs.readFileSync(path.join(DIR, "fuentes", "eb-garamond-600.woff2")).toString("base64");
const css = `@font-face { font-family: "EB Garamond"; font-weight: 600; src: url(data:font/woff2;base64,${fuente}) format("woff2"); }
  html, body { margin: 0; background: transparent }`;
const PEQUENO = `.detalle { display: none } svg > g > g:last-child { transform: translate(-56px, -30px) scale(1.22); }`;

(async () => {
  const b = await chromium.launch();
  for (const [nombre, lado, origen] of TAMANOS) {
    const svg = fs.readFileSync(path.join(DIR, origen), "utf8");
    const p = await b.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
    await p.setContent(`<!doctype html><style>${css} svg{display:block;width:${lado}px;height:${lado}px} ${lado <= 48 ? PEQUENO : ""}</style>${svg}`);
    await p.evaluate(() => document.fonts.ready);
    const destino = path.join(DIR, `${nombre}.png`);
    await p.screenshot({ path: destino, omitBackground: true });
    console.log(destino);
    await p.close();
  }
  await b.close();
})();
