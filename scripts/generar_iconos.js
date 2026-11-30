// Genera los iconos (PNG) a partir del escudo del Seminario (sin capelo ni cordones), sobre granate liso:  node scripts/generar_iconos.js
// Necesita Playwright con Chromium. Fuente: scripts/escudo-seminario.png (escudo central del logo oficial, con fondo transparente).
// Las apps se distinguen por la insignia granate de la esquina: ninguna en Seminarium, libro en Liturgia,
// camino en Trayectos. Si algún día hay el escudo en SVG o en más resolución, basta con cambiar ese fichero.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const SALIDA = path.resolve(__dirname, "..", ".");
const INSIGNIA = "camino";
const TAMANOS = [["icono-32", 32], ["icono-180", 180], ["icono-192", 192], ["icono-512", 512], ["icono-maskable-512", 512, true]];

const escudo = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "escudo-seminario.png")).toString("base64");
const DIBUJO = {
  libro: '<path d="M12 6.5C9.8 5 7 4.6 4 5v12c3-.4 5.8 0 8 1.5 2.2-1.5 5-1.9 8-1.5V5c-3-.4-5.8 0-8 1.5zM12 6.5v12"/>',
  camino: '<path d="M9 3 5 21M15 3l4 18M12 4v2.5M12 10v3M12 16.5V20"/>',
};

function html(lado, mascara) {
  const alto = mascara ? 0.56 : 0.74;   // alto del escudo respecto al icono (la versión maskable deja la zona segura)
  const radio = mascara ? 0 : lado * 0.22;
  const conInsignia = INSIGNIA && lado >= 64, insLado = lado * (mascara ? 0.2 : 0.27);
  const ins = conInsignia ? `<div class="ins"><svg viewBox="0 0 24 24">${DIBUJO[INSIGNIA]}</svg></div>` : "";
  return `<!doctype html><style>html,body{margin:0;background:transparent}
  .ic{position:relative;width:${lado}px;height:${lado}px;border-radius:${radio}px;overflow:hidden;background:#7b1e2b;
    display:grid;place-items:center}
  .ic img{height:${lado * alto}px;width:auto;margin-left:${conInsignia && !mascara ? -lado * 0.06 : 0}px}
  .ins{position:absolute;right:${lado * (mascara ? 0.2 : 0.06)}px;bottom:${lado * (mascara ? 0.2 : 0.06)}px;width:${insLado}px;height:${insLado}px;
    border-radius:50%;background:#e9c46a;display:grid;place-items:center;box-shadow:0 0 0 ${lado * 0.018}px #7b1e2b}
  .ins svg{width:60%;height:60%;fill:none;stroke:#7b1e2b;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  </style><div class="ic"><img src="${escudo}">${ins}</div>`;
}

(async () => {
  const b = await chromium.launch();
  for (const [nombre, lado, mascara] of TAMANOS) {
    const p = await b.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
    await p.setContent(html(lado, mascara));
    await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    const destino = path.join(SALIDA, `${nombre}.png`);
    await p.screenshot({ path: destino, omitBackground: true });
    console.log(destino);
    await p.close();
  }
  await b.close();
})();
