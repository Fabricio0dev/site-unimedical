/**
 * Nitidez automática da cena 3D. Em aparelho lento diminui só o número de pixels, nunca a animação.
 * Testes: ?placa=fraca aceita desenho por software; ?diagnostico mostra um painel com as medidas.
 */
const parametros = new URLSearchParams(location.search);
const ESCALAS = [1.75, 1.5, 1.25, 1, 0.85, 0.72, 0.62, 0.54];
const ALVO = 17;
const LENTO = 26;

type GL = WebGLRenderingContext | WebGL2RenderingContext;
const nomeDaPlaca = (gl: GL) => {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
};
/** Falso quando o navegador desenha por software: a reserva sem placa fica mais fluida. */
export const placaServe = (gl: GL) => parametros.get('placa') === 'fraca' || !/swiftshader|llvmpipe|software|basic render/i.test(nomeDaPlaca(gl));

/** Devolve o controle ao navegador entre etapas pesadas, para o toque e a rolagem não travarem. */
export function ceder(): Promise<void> {
  const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return s?.yield ? s.yield() : new Promise((ok) => setTimeout(ok, 0));
}

export interface Nitidez {
  /** Mede a cena ainda escondida e já escolhe a nitidez que a placa aguenta. */
  comecar(desenhar: () => void): void;
  /** Chame antes de desenhar cada quadro. */
  quadro(agora: number): void;
  /** Aba oculta ou cena parada: esquece o último tempo. */
  pausar(): void;
}

export function criarNitidez(gl: GL, maximo: number, trocar: (escala: number) => void, esgotou: () => void): Nitidez {
  const escalas = [maximo, ...ESCALAS.filter((e) => e < maximo - 0.05)];
  const ultimo = escalas.length - 1;
  // Um quinto do custo não depende dos pixels.
  const cabe = (ms: number, de: number) => {
    const k = escalas.findIndex((e) => ms * (0.2 + 0.8 * (e / escalas[de]) ** 2) <= ALVO);
    return k < 0 ? ultimo : k;
  };
  let i = 0, teto = 0, antes = 0, descartar = 1200, soma = 0, folga = 0, arrasto = 0, quietoAte = 0, ultimaQueda = 0, avisos = 0;
  let queda: { i: number; ms: number } | null = null;
  let tempos: number[] = [];
  const ir = (n: number) => { i = n; descartar = 200; folga = 0; trocar(escalas[i]); };

  const painel = parametros.has('diagnostico') ? document.body.appendChild(document.createElement('pre')) : null;
  painel?.setAttribute('style', 'position:fixed;left:8px;top:72px;z-index:9999;margin:0;padding:8px 10px;max-width:86vw;white-space:pre-wrap;font:11px/1.4 monospace;color:#fff;background:rgba(0,0,0,.8);border-radius:6px;pointer-events:none');
  const mostrar = (ms?: number) => {
    if (painel) painel.textContent = `${ms ? Math.round(1000 / ms) + ' quadros/s' : 'medindo...'} | nitidez ${escalas[i]}x de ${maximo}x\nplaca ${nomeDaPlaca(gl)}\n${navigator.hardwareConcurrency} núcleos, ${(navigator as { deviceMemory?: number }).deviceMemory ?? '?'} GB`;
  };
  mostrar();

  function avaliar(agora: number, ms: number) {
    if (queda) {
      // Menos pixels não ajudou: o limite é outro (processador, ou celular economizando bateria). Devolve a nitidez.
      const { i: origem, ms: era } = queda;
      queda = null;
      if (ms > era * 0.9) { quietoAte = agora + 20000; teto = origem; ir(origem); return; }
    }
    if (ms > LENTO) {
      folga = 0;
      // Uma janela lenta pode ser só a placa preparando algo pela primeira vez; duas seguidas são lentidão de verdade.
      if (++avisos < 2) return;
      if (i < ultimo && agora > quietoAte) { avisos = 0; arrasto = 0; teto = i + 1; ultimaQueda = agora; queda = { i, ms }; ir(Math.max(i + 1, cabe(ms, i))); }
      else if (ms > 62 && ++arrasto >= 3) { arrasto = -99; esgotou(); }
    } else {
      arrasto = 0;
      avisos = 0;
      if (agora - ultimaQueda > 8000) teto = 0; // o trecho pesado passou: pode voltar à nitidez cheia
      if (ms <= ALVO + 1.5 && i > teto) { if (++folga >= (teto ? 5 : 2)) ir(i - 1); } else folga = 0;
    }
  }

  return {
    comecar(desenhar) {
      const ponto = new Uint8Array(4);
      const ler = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, ponto);
      desenhar(); ler(); // o primeiro quadro prepara a placa e não conta
      // Vale o quadro mais rápido: outro programa usando a placa nesse instante não rebaixa a cena.
      const fim = performance.now() + 120;
      let menor = Infinity, k = 0;
      do { const t = performance.now(); desenhar(); ler(); menor = Math.min(menor, performance.now() - t); k++; } while (k < 6 && performance.now() < fim);
      const n = cabe(menor, 0);
      if (n) ir(n);
      mostrar();
    },
    pausar() { antes = 0; soma = 0; tempos = []; },
    quadro(agora) {
      const dt = agora - antes, primeiro = antes === 0;
      antes = agora;
      if (primeiro || dt <= 0 || dt > 2000) return;
      if (descartar > 0) { descartar -= dt; return; }
      tempos.push(dt);
      soma += dt;
      if (tempos.length < 40 && !(soma > 700 && tempos.length >= 5)) return;
      const meio = tempos.sort((a, b) => a - b)[tempos.length >> 1];
      tempos = [];
      soma = 0;
      avaliar(agora, meio);
      mostrar(meio);
    },
  };
}
