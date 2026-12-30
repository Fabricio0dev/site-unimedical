// Reserva do palco para aparelho sem placa 3D: o mesmo anel, a mesma lente e a mesma coreografia da
// rolagem, projetados ponto a ponto em Canvas 2D. Sem dependências e leve para o processador.
import { CHAVES, type Estado, type Extra, type Palco } from './estado';

type P3 = [number, number, number];
type Cor = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mistura = (a: Cor, b: Cor, k: number): Cor => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgb = (c: Cor, luz: number) => `rgb(${clamp(c[0] * luz, 0, 255) | 0},${clamp(c[1] * luz, 0, 255) | 0},${clamp(c[2] * luz, 0, 255) | 0})`;

const DIST = 12, MEIA_ALT = Math.tan((17.5 * Math.PI) / 180) * DIST; // a mesma câmera da cena 3D
const R1 = 1.69, R2 = 2.235, FUNDO = 0.2, PASSO = (Math.PI * 2) / 24, FOLGA = 0.005, CORTES = 4;
const BASE_CLARA: Cor = [58, 80, 74], BASE_ESCURA: Cor = [50, 62, 58];
const VERDE: Cor = [98, 204, 168], VERDE_VIVO: Cor = [150, 236, 206], LARANJA: Cor = [255, 200, 150];
const TINTA_CLARA: Cor = [19, 32, 28], TINTA_ESCURA: Cor = [220, 233, 228];

function fibonacci(n: number, r: number): P3[] {
  const ouro = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), t = ouro * i;
    return [Math.cos(t) * rr * r, y * r, Math.sin(t) * rr * r];
  });
}
/** Esfera geodésica: 42 pontos e 120 arestas. */
function geodesica(r: number): [P3, P3][] {
  const f = (1 + Math.sqrt(5)) / 2, norma = (p: P3): P3 => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; };
  const pts: P3[] = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) pts.push(norma([0, a, b]), norma([a, b, 0]), norma([b, 0, a]));
  const dist = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (dist(pts[i], pts[j]) < 1.1) pts.push(norma([pts[i][0] + pts[j][0], pts[i][1] + pts[j][1], pts[i][2] + pts[j][2]]));
  const out: [P3, P3][] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (dist(pts[i], pts[j]) < 0.66) out.push([pts[i].map((v) => v * r) as P3, pts[j].map((v) => v * r) as P3]);
  return out;
}

export function criarReserva(canvas: HTMLCanvasElement): Palco {
  const c = canvas.getContext('2d')!;
  // Sem placa, quem desenha é o processador: a nitidez desce de degrau se o quadro demorar.
  const DEGRAUS = [Math.min(devicePixelRatio || 1, 1.25), 1, 0.8, 0.62];
  let degrau = 0, nitidez = DEGRAUS[0], lentos = 0, antes = 0;
  let w = 1, h = 1, u = 1;
  function redimensionar() {
    w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight; u = h / 2 / MEIA_ALT;
    canvas.width = Math.round(w * nitidez); canvas.height = Math.round(h * nitidez);
  }
  redimensionar();

  const segs = Array.from({ length: 24 }, (_, i) => {
    const a1 = Math.PI / 2 - i * PASSO - FOLGA, a0 = Math.PI / 2 - (i + 1) * PASSO + FOLGA;
    return { ang: (a0 + a1) / 2, arco: Array.from({ length: CORTES + 1 }, (_, k) => a0 + ((a1 - a0) * k) / CORTES), g: 0, o: 0 };
  });
  const nucleoVerde = fibonacci(170, 0.46), nucleoLaranja = fibonacci(320, 0.88), malha = geodesica(0.68);
  const poeira = Array.from({ length: 130 }, (): P3 => [(Math.random() - 0.5) * 22, Math.random() * 20 - 6, -Math.random() * 8 + 1.5]);

  // O brilho atrás do anel é pintado uma vez só; a cada quadro muda apenas a opacidade.
  const brilho = document.createElement('canvas');
  brilho.width = brilho.height = 128;
  const cb2 = brilho.getContext('2d')!, fb = cb2.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let r = 0; r <= 20; r++) fb.addColorStop(r / 20, `rgba(20,181,133,${Math.exp(-(((r / 20 - 0.53) / 0.2) ** 2)).toFixed(3)})`);
  cb2.fillStyle = fb;
  cb2.fillRect(0, 0, 128, 128);

  const C = {} as Estado;
  let iniciado = false, t = 0;
  const proj = (p: P3): [number, number] => { const k = (DIST / (DIST - p[2])) * u; return [w / 2 + p[0] * k, h / 2 - p[1] * k]; };
  const caminho = (pts: [number, number][]) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
  const pontos = (ps: P3[], tam: number) => { for (const p of ps) { const s = proj(p), l = Math.max(1, (tam * h) / 2 / (DIST - p[2])); c.fillRect(s[0] - l / 2, s[1] - l / 2, l, l); } };

  function atualizar(alvo: Estado, x: Extra, dt: number) {
    const agora = performance.now(), intervalo = agora - antes;
    antes = agora;
    if (intervalo > 34 && intervalo < 1000) lentos++; else lentos = Math.max(0, lentos - 1);
    if (lentos > 12 && degrau < DEGRAUS.length - 1) { lentos = 0; nitidez = DEGRAUS[++degrau]; redimensionar(); }
    t += dt;
    const k = iniciado ? 1 - Math.exp(-dt * 5.5) : 1, k2 = 1 - Math.exp(-dt * 9);
    for (const n of CHAVES) C[n] = iniciado ? C[n] + (alvo[n] - C[n]) * k : alvo[n];
    iniciado = true;
    c.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    c.clearRect(0, 0, w, h);
    const meiaLarg = (MEIA_ALT * w) / h, base = clamp(meiaLarg / 4.6, 0.56, 1.08), g = C.giro;

    const tinta = mistura(TINTA_CLARA, TINTA_ESCURA, x.escuro);
    c.fillStyle = `rgba(${tinta.map(Math.round).join()},${0.28 + x.escuro * 0.3})`;
    const sobe = x.rol * 9 - 3;
    pontos(poeira.map((p): P3 => [p[0], p[1] + sobe, p[2]]).filter((p) => Math.abs(p[1]) < 5.5), 0.028);

    // ---------- anel: ponto local → mundo
    const A = C.ax + Math.sin(t * 0.5) * 0.04 * g, B = C.ay + Math.sin(t * 0.37) * 0.07 * g, s = C.esc * base;
    const ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B);
    const tx = C.px * meiaLarg, ty = C.py * MEIA_ALT + Math.sin(t * 0.8) * 0.06 * g;
    const gira = (px: number, py: number, pz: number): P3 => { const x1 = px * cb + pz * sb, z1 = -px * sb + pz * cb; return [x1, py * ca - z1 * sa, py * sa + z1 * ca]; };
    const mundo = (px: number, py: number, pz: number): P3 => { const q = gira(px * s, py * s, pz * s); return [q[0] + tx, q[1] + ty, q[2] + C.pz]; };
    /** Desenha no plano do anel com as medidas da cena. */
    const noPlano = (z: number, f: () => void) => {
      const o = proj(mundo(0, 0, z)), i = proj(mundo(0.5, 0, z)), j = proj(mundo(0, 0.5, z));
      c.save(); c.transform((i[0] - o[0]) * 2, (i[1] - o[1]) * 2, (j[0] - o[0]) * 2, (j[1] - o[1]) * 2, o[0], o[1]); f(); c.restore();
    };

    const cabeca = C.acesas > 0.05 && C.acesas < 23.95 ? Math.floor(C.acesas) : -1;
    let soma = 0;
    segs.forEach((q, i) => {
      let gv = Math.max(C.todas * 0.2, clamp(C.acesas - i) * 0.72), ov = i === cabeca ? 0.95 : 0;
      if (i === x.hora) ov = Math.max(ov, C.dest * (0.6 + 0.4 * Math.sin(t * 3)));
      if (C.gm > 0.001) gv += (0.02 + clamp(1 - Math.abs(C.grupo - Math.floor(i / 8))) * 1.05 - gv) * C.gm;
      q.g += (gv - q.g) * k2; q.o += (ov - q.o) * k2; soma += q.g;
    });

    // halo
    noPlano(-0.4, () => {
      c.globalAlpha = clamp((0.14 + 0.4 * x.escuro) * (0.35 + (soma / 24) * 0.9));
      c.drawImage(brilho, -3.7, -3.7, 7.4, 7.4);
    });
    // aros finos e marcas
    c.strokeStyle = `rgba(${tinta.map(Math.round).join()},${0.45 + x.escuro * 0.2})`; c.lineWidth = 1;
    for (const r of [1.57, 2.44]) { caminho(Array.from({ length: 73 }, (_, i) => { const a = (i / 72) * Math.PI * 2; return proj(mundo(Math.cos(a) * r, Math.sin(a) * r, 0)); })); c.stroke(); }
    c.beginPath();
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2, longa = i % 4 === 0, m = longa ? 1.46 : 1.49, l = longa ? 0.055 : 0.025;
      const p = proj(mundo(Math.sin(a) * (m - l), Math.cos(a) * (m - l), 0)), q = proj(mundo(Math.sin(a) * (m + l), Math.cos(a) * (m + l), 0));
      c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]);
    }
    c.stroke();
    // feixe do scanner
    if (C.feixe > 0.01) noPlano(0, () => {
      c.beginPath(); c.arc(0, 0, R1 - 0.05, 0, 7); c.clip();
      c.fillStyle = `rgba(20,181,133,${0.1 * C.feixe})`; c.fillRect(-2, -2, 4, 4);
      c.strokeStyle = `rgba(20,181,133,${0.25 * C.feixe})`; c.lineWidth = 0.02; c.beginPath();
      for (let i = 0; i < 16; i++) { const y = ((i / 16 + t * 0.04) % 1) * 3.4 - 1.7; c.moveTo(-2, y); c.lineTo(2, y); }
      c.stroke();
      const y = ((t * 0.4) % 1) * 3.4 - 1.7, f = c.createLinearGradient(0, y - 0.25, 0, y + 0.25);
      f.addColorStop(0, 'rgba(80,230,180,0)'); f.addColorStop(0.5, `rgba(80,230,180,${0.75 * C.feixe})`); f.addColorStop(1, 'rgba(80,230,180,0)');
      c.fillStyle = f; c.fillRect(-2, y - 0.25, 4, 0.5);
    });

    // ---------- lente
    const zLente = 0.2;
    const lente = () => {
      const e = Math.max(C.lesc, 0.001) * base * 0.95, cx = C.lx * meiaLarg, cy = C.ly * MEIA_ALT, r0 = t * 0.25;
      if (C.lesc < 0.01 || Math.abs(cx) > meiaLarg + 3 * e) return;
      const camada = (i: number) => {
        const esc = 1 + C.abre * 0.18 * i, dx = (i - 1.5) * C.abre * 0.95, rx = t * 0.1 * (i + 1), ry = t * 0.15 * (i % 2 ? -1 : 1);
        const crx = Math.cos(rx), srx = Math.sin(rx), cry = Math.cos(ry), sry = Math.sin(ry), c0 = Math.cos(r0), s0 = Math.sin(r0);
        return (p: P3): P3 => {
          const x1 = p[0] * cry + p[2] * sry, z1 = -p[0] * sry + p[2] * cry, y2 = p[1] * crx - z1 * srx, z2 = p[1] * srx + z1 * crx;
          const X = x1 * esc + dx, Z = z2 * esc;
          return [cx + (X * c0 + Z * s0) * e, cy + y2 * esc * e, zLente + (-X * s0 + Z * c0) * e];
        };
      };
      const centro = proj([cx, cy, zLente]), raio = e * u * (DIST / (DIST - zLente));
      const f = c.createRadialGradient(centro[0], centro[1], 0, centro[0], centro[1], raio), forca = (0.7 + x.escuro * 0.5) * (1 - C.abre * 0.45);
      for (const [r, a] of [[0, 0.03], [0.55, 0.06], [0.8, 0.18], [0.93, 0.42], [1, 0.75]]) f.addColorStop(r, `rgba(159,240,212,${(a * forca).toFixed(3)})`);
      c.fillStyle = f; c.beginPath(); c.arc(centro[0], centro[1], raio, 0, 7); c.fill();
      c.fillStyle = '#ff7a3d'; pontos(nucleoLaranja.map(camada(3)), 0.034);
      const aresta = camada(2);
      c.strokeStyle = 'rgba(20,181,133,.75)'; c.lineWidth = 1; c.beginPath();
      for (const [a, b] of malha) { const p = proj(aresta(a)), q = proj(aresta(b)); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
      c.stroke();
      c.fillStyle = '#14b585'; pontos(nucleoVerde.map(camada(1)), 0.05);
      const n = proj(camada(0)([0, 0, 0])), rn = 0.24 * raio, fn = c.createRadialGradient(n[0] - rn * 0.3, n[1] - rn * 0.35, 0, n[0], n[1], rn);
      fn.addColorStop(0, '#d2fbec'); fn.addColorStop(0.6, '#8fe6c8'); fn.addColorStop(1, '#4fc09a');
      c.fillStyle = fn; c.beginPath(); c.arc(n[0], n[1], rn, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1, raio * 0.02); c.beginPath(); c.arc(centro[0], centro[1], raio * 0.86, -2.5, -1.7); c.stroke();
    };

    // ---------- segmentos, do fundo para a frente
    const corBase = mistura(BASE_CLARA, BASE_ESCURA, x.escuro);
    const luz = (n: P3) => 0.56 + 0.5 * Math.max(0, n[0] * 0.37 + n[1] * 0.56 + n[2] * 0.74) + 0.12 * Math.max(0, -n[0]);
    const nTampa = gira(0, 0, 1);
    let lentePronta = false;
    const ordem = segs.map((q) => ({ q, m: mundo(Math.cos(q.ang) * 1.96, Math.sin(q.ang) * 1.96, 0) })).sort((a, b) => a.m[2] - b.m[2]);
    for (const { q, m } of ordem) {
      if (!lentePronta && m[2] > zLente) { lente(); lentePronta = true; }
      const emp = q.o * 0.09 + q.g * 0.02, ex = Math.cos(q.ang) * emp, ey = Math.sin(q.ang) * emp, ez = q.o * 0.16 + q.g * 0.04;
      const cor = mistura(mistura(mistura(corBase, VERDE, clamp(q.g / 0.72)), VERDE_VIVO, clamp((q.g - 0.72) / 0.35)), LARANJA, clamp(q.o / 0.9));
      const viva = 1 + q.o * 0.08;
      const pt = (r: number, a: number, z: number) => proj(mundo(Math.cos(a) * r + ex, Math.sin(a) * r + ey, z + ez));
      for (const [r, sinal] of [[R1, -1], [R2, 1]]) for (let i = 0; i < CORTES; i++) {
        const a = (q.arco[i] + q.arco[i + 1]) / 2, n = gira(Math.cos(a) * sinal, Math.sin(a) * sinal, 0), p = mundo(Math.cos(a) * r, Math.sin(a) * r, 0);
        if (n[0] * -p[0] + n[1] * -p[1] + n[2] * (DIST - p[2]) <= 0) continue; // de costas para a câmera
        caminho([pt(r, q.arco[i], FUNDO), pt(r, q.arco[i + 1], FUNDO), pt(r, q.arco[i + 1], -FUNDO), pt(r, q.arco[i], -FUNDO)]);
        c.fillStyle = c.strokeStyle = rgb(cor, luz(n) * 0.86 * viva); c.lineWidth = 0.7; c.closePath(); c.fill(); c.stroke();
      }
      const frente = nTampa[0] * -m[0] + nTampa[1] * -m[1] + nTampa[2] * (DIST - m[2]) > 0 ? 1 : -1;
      const nt: P3 = [nTampa[0] * frente, nTampa[1] * frente, nTampa[2] * frente], brilho = 0.1 * Math.cos(q.ang * 2 - 1.2 + B * 3 + A * 2);
      caminho([...q.arco.map((a) => pt(R2, a, FUNDO * frente)), ...[...q.arco].reverse().map((a) => pt(R1, a, FUNDO * frente))]);
      c.closePath(); c.fillStyle = rgb(cor, (luz(nt) + brilho * (1 - q.o)) * viva); c.fill();
      c.strokeStyle = 'rgba(235,255,247,.28)'; c.lineWidth = 0.8; c.stroke();
    }
    if (!lentePronta) lente();
  }

  return { atualizar, redimensionar, pausar() { /* nada a medir */ } };
}
