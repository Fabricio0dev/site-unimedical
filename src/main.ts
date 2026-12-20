import './styles.css';
import { site } from './content';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

const reduz = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Override de teste: ?motion=full ignora a emulação de movimento reduzido do navegador de testes.
const forcarMovimento = new URLSearchParams(location.search).get('motion') === 'full';
const movimentoReduzido = () => !forcarMovimento && reduz();
document.documentElement.classList.toggle('movimento-reduzido', movimentoReduzido());

/* ---------- Mostrador 24h (horário de Brasília) ---------- */
const marcas = $('[data-marcas]');
if (marcas) {
  const ns = 'http://www.w3.org/2000/svg';
  for (let h = 0; h < 24; h++) {
    const a = (h / 24) * Math.PI * 2;
    const longa = h % 6 === 0;
    const r1 = longa ? 140 : 150;
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(200 + Math.sin(a) * r1));
    l.setAttribute('y1', String(200 - Math.cos(a) * r1));
    l.setAttribute('x2', String(200 + Math.sin(a) * 158));
    l.setAttribute('y2', String(200 - Math.cos(a) * 158));
    if (longa) l.classList.add('longa');
    marcas.append(l);
    if (longa) {
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', String(200 + Math.sin(a) * 116));
      t.setAttribute('y', String(200 - Math.cos(a) * 116 + 6));
      t.textContent = String(h).padStart(2, '0');
      marcas.append(t);
    }
  }
}
const ponteiro = $<SVGGElement>('[data-ponteiro]');
const horaEl = $('[data-hora]');
const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
function atualizarRelogio() {
  const p = Object.fromEntries(fmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
  const h = Number(p.hour), m = Number(p.minute), s = Number(p.second);
  const seg = h * 3600 + m * 60 + (movimentoReduzido() ? 0 : s);
  ponteiro?.setAttribute('transform', `rotate(${(seg / 86400) * 360} 200 200)`);
  if (horaEl) horaEl.textContent = `${p.hour}:${p.minute}`;
}
atualizarRelogio();
setInterval(atualizarRelogio, movimentoReduzido() ? 60_000 : 1_000);

/* ---------- Revelação ao rolar ---------- */
const revelar = $$('.revelar');
if (movimentoReduzido() || !('IntersectionObserver' in window)) {
  revelar.forEach((el) => el.classList.add('visivel'));
} else {
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -10% 0px' },
  );
  revelar.forEach((el) => io.observe(el));
}

/* ---------- Topo com fundo após rolar ---------- */
const topo = $('[data-topo]');
const aoRolar = () => topo?.classList.toggle('topo--solido', window.scrollY > 24);
aoRolar();
window.addEventListener('scroll', aoRolar, { passive: true });

/* ---------- Diálogos (menu, contato, privacidade) com restauração de foco ---------- */
let origemFoco: HTMLElement | null = null;
function abrir(d: HTMLDialogElement | null) {
  if (!d) return;
  origemFoco = document.activeElement as HTMLElement;
  d.showModal();
  document.documentElement.classList.add('travado');
}
$$<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('close', () => {
    document.documentElement.classList.remove('travado');
    origemFoco?.focus();
  });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // clique no fundo
  $$('[data-fechar]', d).forEach((b) => b.addEventListener('click', () => d.close()));
});

const menu = $<HTMLDialogElement>('[data-menu]');
$('[data-abrir-menu]')?.addEventListener('click', () => abrir(menu));
$$<HTMLAnchorElement>('a', menu ?? document).forEach((a) =>
  a.addEventListener('click', () => { origemFoco = null; menu?.close(); }),
);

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

const ano = $('[data-ano]');
if (ano) ano.textContent = String(new Date().getFullYear());
