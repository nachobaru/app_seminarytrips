// Genera los iconos (PNG) a partir del escudo oficial del Seminario:  node scripts/generar_iconos.js
// Necesita Playwright con Chromium. Fuente: scripts/escudo-seminario.png (escudo oficial a 1000 px, con fondo transparente).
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
  const pad = mascara ? 0.2 : 0.11, radio = mascara ? 0 : lado * 0.22;
  const conInsignia = INSIGNIA && lado >= 64, insLado = lado * (mascara ? 0.22 : 0.26);
  const ins = conInsignia ? `<div class="ins"><svg viewBox="0 0 24 24">${DIBUJO[INSIGNIA]}</svg></div>` : "";
  return `<!doctype html><style>html,body{margin:0;background:transparent}
  .ic{position:relative;width:${lado}px;height:${lado}px;border-radius:${radio}px;overflow:hidden;
    background:radial-gradient(circle at 50% 42%, #fffdf7 0%, #f7f0e1 60%, #eadfc6 100%)}
  .ic::after{content:"";position:absolute;inset:${lado * 0.035}px;border-radius:${Math.max(radio - lado * 0.035, 0)}px;
    box-shadow:inset 0 0 0 ${Math.max(1, lado * 0.012)}px #b48a3c;display:${mascara || lado < 64 ? "none" : "block"}}
  .ic img{position:absolute;left:${lado * pad}px;top:${lado * pad * 0.85}px;width:${lado * (1 - 2 * pad)}px;height:${lado * (1 - 2 * pad)}px;
    object-fit:contain;filter:drop-shadow(0 ${lado * 0.01}px ${lado * 0.02}px rgba(60,40,20,.25))}
  .ins{position:absolute;right:${lado * (mascara ? 0.18 : 0.065)}px;bottom:${lado * (mascara ? 0.18 : 0.065)}px;width:${insLado}px;height:${insLado}px;
    border-radius:50%;background:linear-gradient(135deg,#8a2433,#5d1420);display:grid;place-items:center;
    box-shadow:0 0 0 ${lado * 0.014}px #f7f0e1, 0 0 0 ${lado * 0.024}px #b48a3c}
  .ins svg{width:62%;height:62%;fill:none;stroke:#e7c983;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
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
