// Estado do palco: a coreografia da rolagem (main.ts) escreve; o palco 3D e a reserva em Canvas 2D leem.
export const CHAVES = [
  'ax', 'ay', 'px', 'py', 'pz', 'esc', // anel: rotação, posição (fração da meia-largura/altura), escala
  'acesas', 'todas', 'dest', 'gm', 'grupo', // segmentos: quantos acesos, brilho geral, hora atual, modo grupos
  'lx', 'ly', 'lesc', 'abre', 'feixe', // lente, abertura do núcleo, feixe do scanner
  'giro', // flutuação ociosa
] as const;
export type Chave = (typeof CHAVES)[number];
export type Estado = Record<Chave, number>;

export interface Extra {
  escuro: number; // 0 = céu claro, 1 = noite
  hora: number; // hora atual de Brasília (0–23)
  mx: number; // ponteiro -1..1
  my: number;
  rol: number; // progresso da página 0..1
}

export interface Palco {
  atualizar(alvo: Estado, extra: Extra, dt: number): void;
  redimensionar(): void;
  /** Aba oculta: não conta esse tempo como lentidão. */
  pausar(): void;
}
