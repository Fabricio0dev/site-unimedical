import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { site } from './content';
import type { Estado, Palco } from './estado';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const html = document.documentElement;

// Política de movimento em três níveis:
// - completo: experiência inteira;
// - suave: o sistema pede menos movimento (ex.: Windows com "Efeitos de animação" desligado) e o
//   visitante não escolheu nada; a coreografia guiada pela rolagem continua (é controlada por ele),
//   mas sem rolagem com inércia nem botões magnéticos;
// - reduzido: o visitante clicou em "Reduzir movimento" no rodapé; versão estática.
// ?motion=full força o nível completo (testes visuais).
const CHAVE_MOV = 'unimedical-movimento';
const salvo = (() => { try { return localStorage.getItem(CHAVE_MOV); } catch { return null; } })();
const forcar = new URLSearchParams(location.search).get('motion') === 'full';
const sistemaReduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nivel: 'completo' | 'suave' | 'reduzido' = forcar ? 'completo' : salvo === 'reduzido' ? 'reduzido' : salvo === 'completo' ? 'completo' : sistemaReduz ? 'suave' : 'completo';
const reduzido = nivel === 'reduzido';
html.classList.toggle('movimento', !reduzido);
html.classList.toggle('movimento-reduzido', reduzido);
html.classList.add(`movimento-${nivel}`);
const botaoMov = $('[data-alternar-movimento]');
if (botaoMov) {
  botaoMov.textContent = reduzido ? 'Ativar animações' : 'Reduzir movimento';
  botaoMov.setAttribute('aria-pressed', String(reduzido));
  botaoMov.addEventListener('click', () => {
    try { localStorage.setItem(CHAVE_MOV, reduzido ? 'completo' : 'reduzido'); } catch { /* sem armazenamento */ }
    location.reload();
  });
}

/* ---------- Relógio de Brasília ---------- */
const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
let horaAtual = 0;
const horaEl = $('[data-hora]');
const ponteiroSvg = $<SVGGElement>('[data-ponteiro]');
function relogio() {
  const p = Object.fromEntries(fmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
  horaAtual = Number(p.hour) % 24;
  if (horaEl) horaEl.textContent = `${p.hour}:${p.minute}`;
  const seg = horaAtual * 3600 + Number(p.minute) * 60 + Number(p.second);
  ponteiroSvg?.setAttribute('transform', `rotate(${(seg / 86400) * 360} 200 200)`);
}
relogio();
setInterval(relogio, 1000);

// Mostrador SVG: usado quando não há WebGL ou com movimento reduzido.
const marcas = $('[data-marcas]');
if (marcas) {
  const ns = 'http://www.w3.org/2000/svg';
  for (let h = 0; h < 24; h++) {
    const a = (h / 24) * Math.PI * 2, longa = h % 6 === 0, r1 = longa ? 140 : 150;
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(200 + Math.sin(a) * r1)); l.setAttribute('y1', String(200 - Math.cos(a) * r1));
    l.setAttribute('x2', String(200 + Math.sin(a) * 158)); l.setAttribute('y2', String(200 - Math.cos(a) * 158));
    if (longa) l.classList.add('longa');
    marcas.append(l);
    if (longa) {
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', String(200 + Math.sin(a) * 116)); t.setAttribute('y', String(200 - Math.cos(a) * 116 + 6));
      t.textContent = String(h).padStart(2, '0');
      marcas.append(t);
    }
  }
}

const anoAtual = Number(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(new Date()));
const fundacao = Number(site.fundacao);
const anosEl = $('[data-anos]');
if (anosEl) anosEl.textContent = String(anoAtual - fundacao);
const anoEl = $('[data-ano]');
if (anoEl) anoEl.textContent = String(anoAtual);

/* ---------- Rolagem suave ---------- */
let lenis: Lenis | null = null;
if (nivel === 'completo') {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- Cenas fixadas e marcadores ---------- */
const vh = () => window.innerHeight;
let stDia: ScrollTrigger | null = null, stDiag: ScrollTrigger | null = null, stPassos: ScrollTrigger | null = null;
let stHist: ScrollTrigger | null = null, stCont: ScrollTrigger | null = null;
if (!reduzido) {
  // A cena fica presa com `position: sticky`, não por JavaScript: em celular lento ela não treme na rolagem.
  const prender = (seletor: string, telas: number) => {
    const cena = $(seletor)!, trilho = document.createElement('div');
    trilho.style.height = `${(1 + telas) * 100}svh`;
    cena.before(trilho);
    trilho.append(cena);
    return ScrollTrigger.create({ trigger: trilho, start: 'top top', end: () => `+=${trilho.offsetHeight - cena.offsetHeight}` });
  };
  stDia = prender('#atendimento', 3.4);
  stDiag = prender('#diagnostico', 2.6);
  stPassos = prender('#como-funciona', 2.2);
  stHist = ScrollTrigger.create({ trigger: '#historia', start: 'top bottom', end: 'bottom top' });
  stCont = ScrollTrigger.create({ trigger: '#contato', start: 'top bottom', end: 'bottom bottom' });
}

/* ---------- Quadros-chave (estado do palco por posição de rolagem) ---------- */
type Q = { y: number; v: Estado };
type Parcial = Partial<Estado>;
function encadear(lista: [number, Parcial][]): Q[] {
  const out: Q[] = [];
  let atual = {} as Estado;
  for (const [y, v] of lista) { atual = { ...atual, ...v }; out.push({ y, v: { ...atual } }); }
  return out.sort((a, b) => a.y - b.y);
}
function interpolar<T extends Record<string, number>>(qs: { y: number; v: T }[], y: number, out: T) {
  if (!qs.length) return out;
  let i = 0;
  while (i < qs.length - 1 && qs[i + 1].y <= y) i++;
  const a = qs[i], b = qs[Math.min(i + 1, qs.length - 1)];
  const t = b.y > a.y ? clamp((y - a.y) / (b.y - a.y)) : 0;
  const e = t * t * (3 - 2 * t);
  for (const k in a.v) (out as Record<string, number>)[k] = a.v[k] + (b.v[k] - a.v[k]) * e;
  return out;
}

let movel = innerWidth < 768;
let quadros: Q[] = [];
const X = (d: number, m: number) => (movel ? m : d);
function montarQuadros() {
  if (!stDia || !stDiag || !stPassos || !stHist || !stCont) return;
  movel = innerWidth < 768;
  const a0 = stDia.start, A = stDia.end - a0;
  const d0 = stDiag.start, D = stDiag.end - d0;
  const p0 = stPassos.start, P = stPassos.end - p0;
  const hm = (stHist.start + stHist.end) / 2;
  const c0 = stCont.start + vh() * 0.4;
  const fim = Math.max(ScrollTrigger.maxScroll(window), c0 + 1);
  quadros = encadear([
    [0, { ax: -0.42, ay: X(0.55, 0.3), px: X(0.43, 0), py: X(0, 0.4), pz: 0, esc: X(1, 0.82), acesas: 24, todas: 1, dest: 1, gm: 0, grupo: 0, lx: 1.9, ly: 0, lesc: 0, abre: 0, feixe: 0, giro: 1 }],
    [a0, { ax: 0, ay: 0, px: 0, py: X(0, 0.04), esc: X(1.12, 1.08), acesas: 0, todas: 0.04, dest: 0, giro: 0.2 }],
    [a0 + A * 0.9, { acesas: 24 }],
    [a0 + A, { todas: 1 }],
    [d0, { ax: 0.12, ay: -1.1, px: X(0.36, 0), py: X(0, 0.44), esc: X(1.02, 0.66), todas: 0.7, lx: X(1.25, 1.4), ly: X(0, 0.44), lesc: 1, giro: 0.4 }],
    [d0 + D * 0.42, { lx: X(0.36, 0), feixe: 1 }],
    [d0 + D * 0.75, { abre: 1, feixe: 0.45, lesc: 1.2 }],
    [d0 + D, { feixe: 0.3 }],
    [p0, { ax: -0.12, ay: 0.38, px: X(0.36, 0), py: X(0, 0.1), esc: X(0.95, 0.58), ly: 1.9, lesc: 0, abre: 0, feixe: 0, gm: 1, grupo: 0, todas: 0.3, giro: 0.6 }],
    [p0 + P * 0.36, { grupo: 0 }],
    [p0 + P * 0.48, { grupo: 1 }],
    [p0 + P * 0.66, { grupo: 1 }],
    [p0 + P * 0.78, { grupo: 2 }],
    [p0 + P, { grupo: 2 }],
    [hm, { ax: -1.12, ay: 0, px: X(0.34, 0), py: X(-0.1, 0.36), pz: -2, esc: X(1.25, 0.95), gm: 0, todas: 1, giro: 0.5, lx: 1.9, ly: 0 }],
    [c0, { ax: -0.35, ay: 0.7, px: X(0.62, 0.3), py: X(0.28, 0.62), pz: -3, esc: X(0.72, 0.45), giro: 1 }],
    [fim, {}],
  ]);
  montarCeu(a0, A, d0 + D, p0 + P, stHist.start + (stHist.end - stHist.start) * 0.3, c0);
}

/* ---------- Céu: atravessa o dia (amanhecer → meio-dia → fim de tarde → madrugada) ---------- */
type Tom = { a: number[]; b: number[]; fg: number[]; fg2: number[]; ac: number[]; esc: number };
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tom = (a: string, b: string, fg: string, fg2: string, ac: string, esc: number): Tom => ({ a: hex(a), b: hex(b), fg: hex(fg), fg2: hex(fg2), ac: hex(ac), esc });
const TONS = {
  papel: tom('#F4F2EC', '#E3EAE6', '#13201C', '#46534E', '#0B6E55', 0),
  aurora: tom('#FADFC9', '#E6E0F0', '#1C1A1E', '#4F4652', '#A3421A', 0),
  meio: tom('#F4FAF7', '#FFFFFF', '#13201C', '#46534E', '#0B6E55', 0),
  tarde: tom('#F5B88C', '#E9CFC4', '#1E1510', '#4F3B31', '#8A300C', 0),
  noite: tom('#11241F', '#060D0B', '#E9F1EE', '#A6B8B1', '#3FD6A6', 1),
  creme: tom('#F4EEE3', '#E5DCCB', '#1A1712', '#57504A', '#0B6E55', 0),
};
type CeuQ = { y: number; v: Record<string, number> };
let ceu: CeuQ[] = [];
const plano = (t: Tom) => {
  const o: Record<string, number> = { esc: t.esc };
  (['a', 'b', 'fg', 'fg2', 'ac'] as const).forEach((k) => t[k].forEach((c, i) => (o[`${k}${i}`] = c)));
  return o;
};
function montarCeu(a0: number, A: number, dFim: number, pFim: number, hIni: number, c0: number) {
  ceu = [
    [0, TONS.papel], [a0 + A * 0.04, TONS.papel], [a0 + A * 0.2, TONS.aurora], [a0 + A * 0.42, TONS.meio],
    [a0 + A * 0.62, TONS.tarde], [a0 + A * 0.8, TONS.noite], [dFim, TONS.noite], [pFim, TONS.noite],
    [hIni, TONS.creme], [c0, TONS.papel],
  ].map(([y, t]) => ({ y: y as number, v: plano(t as Tom) }));
}
const ceuAtual: Record<string, number> = plano(TONS.papel);
let ceuAssinatura = '';
function aplicarCeu(y: number) {
  interpolar(ceu, y, ceuAtual);
  // De 3 em 3 tons: o olho não percebe, e a página recalcula as cores bem menos vezes durante a rolagem.
  const c = (k: string) => `rgb(${[0, 1, 2].map((i) => Math.min(255, Math.round(ceuAtual[k + i] / 3) * 3)).join(' ')})`;
  const ass = `${c('a')}|${c('b')}|${c('fg')}|${c('ac')}`;
  if (ass === ceuAssinatura) return;
  ceuAssinatura = ass;
  html.style.setProperty('--ceu-a', c('a'));
  html.style.setProperty('--ceu-b', c('b'));
  html.style.setProperty('--fg', c('fg'));
  html.style.setProperty('--fg-2', c('fg2'));
  html.style.setProperty('--acento', c('ac'));
  html.classList.toggle('noite', ceuAtual.esc > 0.5);
}

/* ---------- Textos que reagem ao progresso das cenas ---------- */
const diaHora = $('[data-dia-hora]');
const fases = $$('[data-fase]');
const barraDia = $('[data-barra-dia]');
const camadas = $$('[data-camada]');
const varredura = $('[data-varredura]');
const hudEstado = $('[data-hud-estado]');
const passos = $$('[data-passo]');
const anoContador = $('[data-ano-contador]');
const ponteiroMarca = $('[data-ponteiro-marca]');
const cache = new Map<Element, string>();
const texto = (el: Element | null, v: string) => { if (el && cache.get(el) !== v) { cache.set(el, v); el.textContent = v; } };
const ativar = (lista: HTMLElement[], n: number, acumula = false) =>
  lista.forEach((el, i) => el.classList.toggle('ativo', acumula ? i < n : i === n));

function atualizarTextos(y: number) {
  if (stDia) {
    const p = stDia.progress;
    texto(diaHora, String(Math.min(24, Math.floor((clamp(p / 0.9) * 24)))).padStart(2, '0'));
    ativar(fases, p < 0.12 ? -1 : p < 0.34 ? 0 : p < 0.55 ? 1 : p < 0.74 ? 2 : p < 0.9 ? 3 : 4);
    if (barraDia) barraDia.style.transform = `scaleX(${p})`;
  }
  if (stDiag) {
    const p = stDiag.progress;
    texto(varredura, String(Math.round(clamp((p - 0.08) / 0.62) * 100)).padStart(3, '0'));
    texto(hudEstado, p < 0.08 ? 'Aguardando' : p < 0.7 ? 'Analisando camadas' : 'Concluída');
    ativar(camadas, p < 0.5 ? 0 : p < 0.62 ? 1 : p < 0.74 ? 2 : 3, true);
  }
  if (stPassos) {
    const p = stPassos.progress;
    ativar(passos, p < 0.42 ? 0 : p < 0.72 ? 1 : 2);
  }
  if (stHist) {
    const p = clamp((stHist.progress - 0.15) / 0.4);
    texto(anoContador, String(Math.round(fundacao + (anoAtual - fundacao) * (p * (2 - p)))));
  }
  const total = ScrollTrigger.maxScroll(window) || 1;
  ponteiroMarca?.setAttribute('transform', `rotate(${(y / total) * 360} 16 16)`);
}

/* ---------- Palco 3D (carregado depois da primeira pintura) ---------- */
let palco: Palco | null = null;
const alvo = {} as Estado;
const intro = { v: 0 };
const ponteiro = { x: 0, y: 0 };
if (!reduzido) {
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ponteiro.x = (e.clientX / innerWidth) * 2 - 1;
    ponteiro.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  let canvas = $<HTMLCanvasElement>('[data-palco]')!, voltas = 0;
  /** Um canvas só aceita um tipo de desenho: cada troca usa um novo. */
  const canvasNovo = () => { const novo = canvas.cloneNode() as HTMLCanvasElement; canvas.replaceWith(novo); canvas = novo; return novo; };
  const mostrar = (p: Palco) => {
    palco = p;
    html.classList.add('com-3d');
    if (!intro.v) gsap.to(intro, { v: 1, duration: 2.4, ease: 'power2.inOut', delay: 0.2 });
  };
  // Sem placa 3D, ou se ela não der conta: a mesma coreografia desenhada em Canvas 2D.
  const reserva = () => import('./reserva').then(({ criarReserva }) => mostrar(criarReserva(canvasNovo())));
  const perdeu = (volta: boolean) => {
    palco = null;
    reserva();
    if (!volta || voltas++ >= 2) return;
    const tentar = () => { if (document.hidden) document.addEventListener('visibilitychange', tentar, { once: true }); else setTimeout(() => abrir(true), 1500); };
    tentar();
  };
  /** Na volta, a cena é montada num canvas à parte e só entra quando estiver pronta. */
  const abrir = async (naVolta = false) => {
    const { criarPalco } = await import('./palco');
    const tela = naVolta ? (canvas.cloneNode() as HTMLCanvasElement) : canvas;
    const p = await criarPalco(tela, innerWidth < 768, perdeu);
    if (!p) { if (!naVolta) await reserva(); return; }
    if (naVolta) { canvas.replaceWith(tela); canvas = tela; p.redimensionar(); }
    mostrar(p);
  };
  (new URLSearchParams(location.search).has('fallback') ? reserva() : abrir()).catch((e) => {
    console.warn('Cena 3D não montada, usando a reserva.', e);
    reserva().catch(() => html.classList.add('sem-3d'));
  });
} else {
  html.classList.add('sem-3d');
}

function quadro(_t: number, dms: number) {
  const y = lenis ? lenis.scroll : scrollY;
  if (!reduzido) {
    aplicarCeu(y);
    atualizarTextos(y);
    if (document.hidden) palco?.pausar();
    else if (palco && quadros.length) {
      interpolar(quadros, y, alvo);
      if (stDia && y < stDia.start) alvo.acesas = Math.min(alvo.acesas, intro.v * 24.4);
      palco.atualizar(alvo, { escuro: ceuAtual.esc, hora: horaAtual, mx: ponteiro.x, my: ponteiro.y, rol: y / (ScrollTrigger.maxScroll(window) || 1) }, Math.min(dms / 1000, 0.05));
    }
  }
}
gsap.ticker.add(quadro);

ScrollTrigger.addEventListener('refresh', () => { montarQuadros(); palco?.redimensionar(); });
addEventListener('resize', () => palco?.redimensionar());
montarQuadros();

/* ---------- Entradas de texto ---------- */
if (!reduzido) {
  document.fonts.ready.then(() => {
    $$('[data-dividir]').forEach((el) => {
      const s = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'linha' });
      const naHero = el.closest('.hero');
      gsap.from(s.words, {
        yPercent: 115, rotate: 3, duration: 1.15, ease: 'expo.out', stagger: 0.045, delay: naHero ? 0.35 : 0,
        scrollTrigger: naHero ? undefined : { trigger: el, start: 'top 82%', once: true },
      });
    });
    gsap.from('[data-entra]', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.75 });
    $$('.contato__info > :not(h2), .form').forEach((el) =>
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    );
    ScrollTrigger.refresh();
  });

  // Letreiro: acelera e inclina com a velocidade da rolagem.
  const trilho = $('.letreiro__trilho');
  if (trilho) {
    const loop = gsap.to(trilho, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    lenis?.on('scroll', ({ velocity }: { velocity: number }) => {
      const v = clamp(Math.abs(velocity) / 30, 0, 1);
      gsap.to(loop, { timeScale: 1 + v * 5, duration: 0.3, overwrite: true });
      gsap.to(trilho, { skewX: clamp(-velocity * 0.25, -8, 8), duration: 0.4, overwrite: 'auto' });
    });
  }

  // Botões magnéticos (somente mouse).
  if (nivel === 'completo' && matchMedia('(pointer: fine)').matches) {
    $$('[data-magnetico]').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.28);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }
}

/* ---------- Topo com fundo após rolar ---------- */
const topo = $('[data-topo]');
const aoRolar = () => topo?.classList.toggle('topo--solido', (lenis ? lenis.scroll : scrollY) > 24);
aoRolar();
if (lenis) lenis.on('scroll', aoRolar);
else addEventListener('scroll', aoRolar, { passive: true });

/* ---------- Âncoras: vão ao início de cada cena ---------- */
const destinos: Record<string, () => number | Element | null> = {
  '#atendimento': () => stDia?.start ?? $('#atendimento'),
  '#diagnostico': () => stDiag?.start ?? $('#diagnostico'),
  '#como-funciona': () => stPassos?.start ?? $('#como-funciona'),
};
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const h = a.getAttribute('href')!;
    if (h === '#conteudo') return;
    const alvoEl = destinos[h]?.() ?? $(h);
    if (!alvoEl || reduzido) return;
    e.preventDefault();
    const ir = () => {
      if (lenis) lenis.scrollTo(alvoEl as number | HTMLElement, { duration: 1.6 });
      else scrollTo({ top: typeof alvoEl === 'number' ? alvoEl : (alvoEl as HTMLElement).getBoundingClientRect().top + scrollY });
      history.replaceState(null, '', h);
    };
    // Com o menu aberto a rolagem está travada: só anda depois que ele fecha e a destrava.
    const janela = a.closest('dialog');
    if (janela?.open) janela.addEventListener('close', ir, { once: true });
    else ir();
  }),
);

/* ---------- Diálogos (menu, contato, privacidade) com restauração de foco ---------- */
let origemFoco: HTMLElement | null = null;
function abrir(d: HTMLDialogElement | null) {
  if (!d) return;
  origemFoco = document.activeElement as HTMLElement;
  d.showModal();
  html.classList.add('travado');
  lenis?.stop();
}
$$<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('close', () => {
    html.classList.remove('travado');
    lenis?.start();
    origemFoco?.focus();
  });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  $$('[data-fechar]', d).forEach((b) => b.addEventListener('click', () => d.close()));
});

const menu = $<HTMLDialogElement>('[data-menu]');
$('[data-abrir-menu]')?.addEventListener('click', () => abrir(menu));
$$<HTMLAnchorElement>('a', menu ?? document).forEach((a) => a.addEventListener('click', () => { origemFoco = null; menu?.close(); }));

const privacidade = $<HTMLDialogElement>('[data-modal-privacidade]');
$$('[data-abrir-privacidade]').forEach((b) => b.addEventListener('click', () => abrir(privacidade)));

/* ---------- Contatos: links reais ou modo demonstração ---------- */
const links = {
  whatsapp: { titulo: 'WhatsApp', url: `https://wa.me/${site.whatsappNumero}`, texto: `Este botão abrirá uma conversa no WhatsApp com ${site.whatsappExibicao}.` },
  telefone: { titulo: 'Telefone', url: `tel:${site.telefoneLink}`, texto: `Este botão ligará para ${site.telefoneExibicao}.` },
  email: { titulo: 'E-mail', url: `mailto:${site.email}`, texto: `Este botão abrirá o seu e-mail para ${site.email}.` },
} as const;
const modal = $<HTMLDialogElement>('[data-modal-contato]');
$$('[data-contato]').forEach((b) =>
  b.addEventListener('click', () => {
    const tipo = b.dataset.contato as keyof typeof links;
    const l = links[tipo];
    if (!site.demonstracao) {
      if (tipo === 'whatsapp') window.open(l.url, '_blank', 'noopener');
      else location.href = l.url;
      return;
    }
    $('[data-m-titulo]')!.textContent = l.titulo;
    $('[data-m-texto]')!.textContent = l.texto;
    $('[data-m-link]')!.textContent = l.url;
    abrir(modal);
  }),
);

/* ---------- Formulário com validação real e modo demonstração ---------- */
const form = $<HTMLFormElement>('[data-form]');
const tel = $<HTMLInputElement>('#f-tel');
tel?.addEventListener('input', () => {
  const d = tel.value.replace(/\D/g, '').slice(0, 11);
  let v = d;
  if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  tel.value = v;
});

type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const regras: Record<string, (c: Campo) => string> = {
  nome: (c) => (c.value.trim().split(/\s+/).length < 2 ? 'Informe nome e sobrenome.' : ''),
  telefone: (c) => (c.value.replace(/\D/g, '').length < 10 ? 'Informe um telefone com DDD.' : ''),
  email: (c) => (c.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value) ? 'E-mail inválido.' : ''),
  motivo: (c) => (!c.value ? 'Selecione o motivo.' : ''),
  mensagem: () => '',
  lgpd: (c) => (!(c as HTMLInputElement).checked ? 'É preciso concordar para enviarmos o retorno.' : ''),
};
function validar(c: Campo) {
  const msg = regras[c.name]?.(c) ?? '';
  const erro = document.getElementById(c.getAttribute('aria-describedby') ?? '');
  if (erro) erro.textContent = msg;
  c.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}
if (form) {
  const campos = $$<Campo>('input, select, textarea', form);
  campos.forEach((c) => c.addEventListener('blur', () => validar(c)));
  const resultado = $('[data-resultado]', form)!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const invalidos = campos.filter((c) => !validar(c));
    if (invalidos.length) { invalidos[0].focus(); return; }
    // PRODUÇÃO: enviar os dados aqui (ex.: fetch para Formspree, Netlify Forms ou API própria).
    resultado.hidden = false;
    resultado.focus();
  });
  $('[data-limpar]', form)?.addEventListener('click', () => {
    form.reset();
    campos.forEach((c) => c.removeAttribute('aria-invalid'));
    $$('.erro', form).forEach((e) => (e.textContent = ''));
    resultado.hidden = true;
    campos[0].focus();
  });
}

// Depuração: ?debug expõe o estado do palco no console.
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __uni: { alvo, quadros: () => quadros, st: () => [stDia, stDiag, stPassos, stHist, stCont].map((s) => s && [s.start, s.end]) } });
