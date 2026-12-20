// Dados da clínica: fonte única. Os textos `{{chave}}` do index.html são preenchidos
// a partir daqui no build (vite.config.ts) e o script do site usa os mesmos valores.
// Tudo veio da Ficha do Cliente; nada foi inventado. Campos vazios = pendentes.

export const site = {
  marca: 'UniMedical',
  segmento: 'Clínica médica',
  fundacao: '1984',
  // Calculado no build; o script atualiza no navegador a cada ano.
  anosDeHistoria: String(new Date().getFullYear() - 1984),
  regiao: 'Distrito Federal',
  estado: 'Distrito Federal',
  pais: 'Brasil',
  cidade: '', // PENDENTE: cidade/região administrativa
  enderecoCompleto: 'Distrito Federal, Brasil', // PENDENTE: endereço completo
  horario: '24 horas, todos os dias',
  telefoneExibicao: '+55 (21) 99999-9999', // ATENÇÃO: DDD 21 (RJ); conferir com a clínica (DF = 61)
  telefoneLink: '+5521999999999',
  whatsappExibicao: '+55 (21) 99999-9999',
  whatsappNumero: '5521999999999',
  email: 'medicina@gmail.com', // ATENÇÃO: conferir; e-mail do próprio domínio é recomendado
  instagram: 'medicina_demonstrativo',
  // Responsável técnico médico: obrigatório na publicidade de clínicas (CFM). PENDENTE.
  responsavelTecnico: '[Nome do médico responsável técnico] · CRM-DF [número] — a informar',

  // MODO DEMONSTRAÇÃO: com true, WhatsApp/telefone/e-mail abrem um aviso em vez de contatar
  // o número, porque a Ficha veio marcada como "Teste|Demonstração".
  // Troque para false quando os contatos forem confirmados pela clínica.
  demonstracao: true,
};

export type Site = typeof site;
