/* DADOS DO SITE
   Escolas, turmas, horários e valores copiados de https://performance.esp.br/ e dos formulários do Google em 29/12/2026.
   Para mudar uma turma ou um valor, edite aqui e rode: node gerar.mjs */

const ANOS = ['Inf', '1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º', '9º', 'Méd'];
const ANOS_NOME = ['educação infantil', '1º ano', '2º ano', '3º ano', '4º ano', '5º ano', '6º ano', '7º ano', '8º ano', '9º ano', 'ensino médio'];
const DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta'];

const TEL = { principal: '61993662472', segundo: '61995263146', financeiro: '61995297667', aguasclaras: '61999745828' };

/* extra: true são as atividades que aparecem nas páginas das escolas e não na lista de 14 da página inicial atual */
const MODALIDADES = {
  futsal:    { nome: 'Futsal',        foto: 'futsal.webp',    foco: '62% 60%', texto: 'Passe, drible e jogo em equipe na quadra.' },
  handebol:  { nome: 'Handebol',      foto: 'handebol.webp',  foco: '45% 30%', texto: 'Passe, arremesso e defesa, tudo com as mãos.' },
  basquete:  { nome: 'Basquetebol',   foto: 'basquete.webp',  foco: '50% 30%', texto: 'Drible, passe, arremesso e jogo em equipe.' },
  volei:     { nome: 'Voleibol',      foto: 'volei.webp',     foco: '72% 50%', texto: 'Toque, manchete, saque e muito jogo.' },
  tenismesa: { nome: 'Tênis de mesa', foto: 'tenismesa.webp', foco: '50% 30%', texto: 'Saque, rebatida, reflexo e concentração.' },
  street:    { nome: 'Street dance',  foto: 'street.webp',    foco: '50% 35%', texto: 'Coreografia, ritmo e passos de dança de rua.' },
  ginastica: { nome: 'Ginástica',     foto: 'gr.webp',        foco: '50% 8%',  texto: 'Bola, arco e fita, com postura e flexibilidade.' },
  funcional: { nome: 'Funcional',     foto: 'funcional.webp', foco: '62% 30%', texto: 'Circuitos com corrida, corda e agachamento.' },
  patinacao: { nome: 'Patinação',     foto: 'patinacao.webp', foco: '50% 35%', texto: 'Equilíbrio, freada e curvas sobre rodas.' },
  xadrez:    { nome: 'Xadrez',        foto: 'xadrez.webp',    foco: '50% 40%', texto: 'Movimento das peças, estratégia e paciência.' },
  circo:     { nome: 'Circo',         foto: 'circo.webp',     foco: '50% 35%', texto: 'Malabares, equilíbrio e acrobacias de solo.' },
  capoeira:  { nome: 'Capoeira',      foto: 'capoeira.webp',  foco: '50% 45%', texto: 'Ginga, esquiva, música e roda.' },
  judo:      { nome: 'Judô',          foto: 'judo.webp',      foco: '45% 40%', texto: 'Quedas, projeções e respeito ao colega de treino.' },
  bale:      { nome: 'Balé',          foto: 'bale.webp',      foco: '45% 40%', texto: 'Música, ritmo e as primeiras posições.' },
  muaythai:  { nome: 'Muay thai',     foto: 'muaythai.webp',  foco: '50% 35%', texto: 'Socos, chutes e joelhadas treinados no aparador.', extra: true },
  jiujitsu:  { nome: 'Jiu-jitsu',     foto: 'jiujitsu.webp',  foco: '50% 45%', texto: 'Quedas, imobilizações e muito respeito no tatame.', extra: true },
  skate:     { nome: 'Skate',         foto: 'skate.webp',     foco: '50% 35%', texto: 'Remada, equilíbrio e as primeiras manobras.', extra: true, soSigma: true },
  yourstage: { nome: 'Your Stage',    foto: 'street.webp',    foco: '80% 35%', texto: '', extra: true, soSigma: true },
  fitdance:  { nome: 'FitDance Kids', foto: 'street.webp',    foco: '20% 35%', texto: '', extra: true, soSigma: true }
};

const PLANO_SIGMA = [{ grupo: 'Todas as atividades', mensal: { v: 320, mat: 200 }, anual: { v: 255, mat: 180 } }];

/* Para incluir uma escola, acrescente um item aqui e as turmas dela em GRADE: busca, lista, formulários e páginas se ajustam sozinhos.
   regiao alimenta o filtro. Sem logo, aparecem as iniciais. oculta: true tira a escola das listas e mantém a página. */
const ESCOLAS = {
  cdj: {
    slug: 'cdj-educacional', nome: 'CDJ Educacional', curto: 'CDJ', unidade: 'Vicente Pires', regiao: 'Vicente Pires', logo: 'escola-cdj.webp', lw: 420, lh: 332, capa: 'muaythai', tel: 'principal',
    planos: [
      { grupo: 'Aluno da CDJ', mensal: { v: 140, mat: 50 }, anual: { v: 120, mat: 50 } },
      { grupo: 'Comunidade', mensal: { v: 160, mat: 50 }, anual: { v: 140, mat: 50 } }
    ], escolheGrupo: true
  },
  avidus: {
    slug: 'avidus-sudoeste', nome: 'Avidus Sudoeste', curto: 'Avidus', unidade: 'Sudoeste', regiao: 'Sudoeste', logo: 'escola-avidus.webp', lw: 420, lh: 393, capa: 'capoeira', tel: 'principal',
    planos: [{ grupo: 'Todas as atividades', mensal: { v: 323, mat: 180 }, anual: { v: 255, mat: 180 } }]
  },
  doremi: {
    slug: 'do-re-mi', nome: 'Dó Ré Mi', curto: 'Dó Ré Mi', unidade: 'Águas Claras', regiao: 'Águas Claras', logo: 'escola-doremi.webp', lw: 420, lh: 192, capa: 'jiujitsu', tel: 'aguasclaras',
    planos: [
      { grupo: 'Ginástica rítmica', mods: ['ginastica'], mensal: { v: 315, mat: 200 }, anual: { v: 285, mat: 180 } },
      { grupo: 'Futsal, judô, jiu-jitsu, tênis de mesa e parkour', mensal: { v: 285, mat: 200 }, anual: { v: 250, mat: 180 } }
    ], escolaObrigatoria: true
  },
  sigmaac: { slug: 'sigma-aguas-claras', nome: 'Sigma Águas Claras', curto: 'Sigma Águas Claras', unidade: 'Águas Claras', regiao: 'Águas Claras', logo: 'escola-sigma.webp', lw: 420, lh: 194, capa: 'volei', tel: 'aguasclaras', planos: PLANO_SIGMA },
  sigma912: { slug: 'sigma-912-sul', nome: 'Sigma 912 Sul', curto: 'Sigma 912 Sul', unidade: '912 Sul', regiao: 'Asa Sul', logo: 'escola-sigma.webp', lw: 420, lh: 194, capa: 'skate', tel: 'financeiro', planos: PLANO_SIGMA },
  sigma910: { slug: 'sigma-910-norte', nome: 'Sigma 910 Norte', curto: 'Sigma 910 Norte', unidade: '910 Norte', regiao: 'Asa Norte', logo: 'escola-sigma.webp', lw: 420, lh: 194, capa: 'handebol', tel: 'financeiro', planos: PLANO_SIGMA }
};

const I = [0], F1 = [1, 2, 3, 4, 5], F2 = [6, 7, 8, 9], EF = [...F1, ...F2], EM = [10], LIVRE = null;
/* modalidade, nome no site, dias (0 = segunda), início, fim, turma como está no site, anos que atende (null = sem ano definido) */
const GRADE = {
  cdj: [
    ['bale', 'Balé', [0, 2], '17:00', '18:00', 'Infantil', I],
    ['ginastica', 'Ginástica rítmica', [0, 2], '18:00', '19:00', 'Fundamental I', F1],
    ['handebol', 'Handebol misto', [1, 3], '17:00', '18:00', 'Fundamental II e ensino médio', [...F2, 10]],
    ['futsal', 'Futsal', [0, 2], '17:00', '18:00', 'Infantil', I],
    ['futsal', 'Futsal', [0, 2], '18:00', '19:00', 'Ensino fundamental I', F1],
    ['futsal', 'Futsal', [1, 3], '18:00', '19:00', 'Ensino fundamental II e ensino médio', [...F2, 10]],
    ['muaythai', 'Muay thai', [1, 3], '18:00', '19:00', 'Fundamental I e II', EF]
  ],
  avidus: [
    ['futsal', 'Futsal misto', [1, 3], '18:40', '19:30', 'Ensino fundamental', EF],
    ['futsal', 'Futsal misto', [1, 3], '18:05', '18:45', 'Educação infantil', I],
    ['judo', 'Judô misto', [0, 2], '18:40', '19:30', 'Educação infantil e ensino fundamental', [0, ...EF]],
    ['ginastica', 'Ginástica rítmica', [1, 3], '18:40', '19:30', 'Ensino fundamental', EF],
    ['xadrez', 'Xadrez', [4], '18:40', '20:10', 'Ensino fundamental', EF],
    ['capoeira', 'Capoeira', [1, 3], '18:40', '19:30', 'Educação infantil e ensino fundamental', [0, ...EF]]
  ],
  doremi: [
    ['ginastica', 'Ginástica rítmica', [1, 3], '18:30', '19:20', 'Iniciante e intermediário', LIVRE],
    ['ginastica', 'Ginástica rítmica', [1, 3], '19:20', '20:10', 'Avançado noturno', LIVRE],
    ['futsal', 'Futsal misto', [1, 3, 4], '18:25', '19:05', 'Infantil IV e V vespertino', I],
    ['futsal', 'Futsal misto', [2, 4], '09:00', '10:00', '1º ano matutino', [1]],
    ['futsal', 'Futsal misto', [0, 2], '18:25', '19:25', '1º ano vespertino', [1]],
    ['futsal', 'Futsal misto', [0, 2, 4], '19:25', '20:05', '2º e 3º ano noturno', [2, 3]],
    ['jiujitsu', 'Jiu-jitsu', [1, 3], '18:25', '19:15', 'Infantil IV ao 1º ano matutino', [0, 1]],
    ['judo', 'Judô', [1, 3], '19:15', '20:05', 'Fundamental I noturno', F1]
  ],
  sigmaac: [
    ['futsal', 'Futsal misto', [1, 3], '19:00', '20:15', '3º ao 5º ano', [3, 4, 5]],
    ['futsal', 'Futsal misto', [0, 2], '12:00', '13:00', '6º ao 9º ano', F2],
    ['futsal', 'Futsal misto', [0, 2], '18:30', '19:45', '6º ao 9º ano', F2],
    ['volei', 'Voleibol avançado', [0, 3], '18:30', '19:45', '7º ao 9º ano', [7, 8, 9], { 3: ['19:00', '20:15'] }],
    ['yourstage', 'Your Stage', [0, 2], '19:00', '20:00', '1º ao 5º ano', F1],
    ['judo', 'Judô misto', [1, 3], '19:00', '20:00', '1º ao 5º ano', F1],
    ['tenismesa', 'Tênis de mesa misto', [0, 2], '12:00', '13:00', 'Fundamental II ou entre 10 e 14 anos', F2],
    ['tenismesa', 'Tênis de mesa misto', [1, 3], '19:10', '20:10', 'Fundamental I ou entre 6 e 10 anos', F1],
    ['tenismesa', 'Tênis de mesa misto', [1, 3], '14:30', '15:30', 'Idade livre', LIVRE],
    ['tenismesa', 'Tênis de mesa misto', [1, 3], '13:30', '14:30', 'Ensino médio ou a partir de 14 anos', EM]
  ],
  sigma912: [
    ['futsal', 'Futsal misto', [1, 3], '19:05', '20:20', '1º e 2º ano', [1, 2]],
    ['futsal', 'Futsal misto', [0, 2], '19:05', '20:20', '3º ao 5º ano', [3, 4, 5]],
    ['futsal', 'Futsal misto', [0, 2, 4], '18:10', '19:00', '6º e 7º ano', [6, 7]],
    ['futsal', 'Futsal misto', [0, 2, 4], '12:00', '12:50', '6º e 7º ano', [6, 7]],
    ['volei', 'Voleibol misto', [0, 2], '12:00', '13:15', '6º ao 8º ano', [6, 7, 8]],
    ['skate', 'Skate', [1, 3], '19:05', '20:05', '3º ao 8º ano', [3, 4, 5, 6, 7, 8]],
    ['tenismesa', 'Tênis de mesa', [0, 2], '12:00', '13:00', 'Fundamental II ou entre 10 e 14 anos', F2],
    ['tenismesa', 'Tênis de mesa', [0, 2], '13:30', '14:30', 'Ensino médio ou a partir de 14 anos', EM],
    ['tenismesa', 'Tênis de mesa', [0, 2], '19:10', '20:10', 'Fundamental I ou entre 6 e 10 anos', F1],
    ['judo', 'Judô misto', [0, 2], '13:00', '14:00', '1º ao 5º ano', F1],
    ['fitdance', 'FitDance Kids', [1, 3], '19:05', '20:05', '1º ao 5º ano', F1],
    ['xadrez', 'Xadrez', [0, 2], '19:05', '20:05', '2º ao 8º ano', [2, 3, 4, 5, 6, 7, 8]],
    ['handebol', 'Handebol feminino', [0, 2, 4], '12:00', '12:50', '6º ao 9º ano', F2],
    ['handebol', 'Handebol misto', [0, 2], '18:05', '19:20', '6º ao 8º ano', [6, 7, 8]],
    ['tenismesa', 'Tênis de mesa', [2, 4], '16:40', '17:30', 'Sigma Club, 1º ao 5º ano', F1],
    ['futsal', 'Futsal misto', [2, 4], '16:40', '17:30', 'Sigma Club, 1º ao 5º ano', F1]
  ],
  sigma910: [
    ['futsal', 'Futsal misto', [1, 3], '18:30', '19:30', 'Infantil IV e V', I],
    ['futsal', 'Futsal misto', [0, 2], '12:00', '13:15', '6º ao 9º ano', F2],
    ['futsal', 'Futsal misto', [1, 3], '19:10', '20:25', '1º e 2º ano', [1, 2]],
    ['futsal', 'Futsal misto', [0, 2], '19:10', '20:25', '3º ao 5º ano', [3, 4, 5]],
    ['futsal', 'Futsal feminino', [0, 4], '16:00', '17:15', '6º ao 9º ano', F2],
    ['bale', 'Balé', [0, 2], '18:30', '19:30', 'Infantil IV e V', I],
    ['ginastica', 'Ginástica rítmica', [1, 3], '19:10', '20:20', '1º ao 5º ano', F1],
    ['handebol', 'Handebol misto', [1, 3], '16:00', '17:15', '6º ao 9º ano', F2],
    ['skate', 'Skate misto', [0, 2], '12:00', '13:15', '6º ao 9º ano', F2],
    ['judo', 'Judô misto', [0, 2], '19:10', '20:10', '1º ao 5º ano', F1],
    ['volei', 'Voleibol misto', [0, 2], '12:00', '13:15', '6º ao 9º ano', F2]
  ]
};
const TURMAS = Object.entries(GRADE).flatMap(([escola, l]) => l.map((t, i) => ({ id: `${escola}-${i + 1}`, escola, mod: t[0], nome: t[1], dias: t[2], ini: t[3], fim: t[4], publico: t[5], anos: t[6], porDia: t[7] })));

const planoDe = (escola, mod) => ESCOLAS[escola].escolheGrupo ? 0 : Math.max(0, ESCOLAS[escola].planos.findIndex(p => !p.mods || p.mods.includes(mod)));
const desconto = n => n < 2 ? 0 : (n - 1) * 5; // duas matrículas 5%, três 10% e assim por diante

/* ---------- colônia de férias: programação e valores publicados para julho de 2025 ---------- */
const HORAS_COL = ['13h30 às 14h', '14h às 15h30', '15h30 às 16h', '16h às 17h', '17h às 18h'];
const SIGMA_COL = {
  logo: 'escola-sigma.webp', lw: 420, lh: 194, tel: 'segundo', datas: ['30/6', '1/7', '2/7', '3/7', '4/7'], periodo: '30 de junho a 4 de julho de 2025', sigma: true,
  valores: [['Semana, 1 criança', 587], ['Semana, 2 crianças (irmãos)', 1115], ['Semana, 3 crianças (irmãos)', 1645], ['1 diária', 157], ['3 diárias', 470]],
  grade: {
    'Infantil 4 e 5 e 1º ano': [
      ['Acolhida', 'Acolhida', 'Acolhida', 'Acolhida', 'Acolhida'],
      ['Dinâmicas e brincadeiras', 'Brincadeiras antigas', 'Caça ao tesouro', 'Gincana', 'Cinema'],
      ['Lanche', 'Lanche', 'Lanche', 'Lanche', 'Lanche'],
      ['Jogos coletivos', 'Brinquedos infláveis', 'Festa à fantasia', 'Circuito', 'Cinema'],
      ['Oficina de slime', 'Brinquedos infláveis', 'Pintura facial', 'Festa das cores', 'Festa do pijama, Just Dance e karaokê']],
    '2º ao 5º ano': [
      ['Acolhida', 'Acolhida', 'Acolhida', 'Acolhida', 'Acolhida'],
      ['Dinâmicas e brincadeiras', 'Brinquedos infláveis', 'Brincadeiras de piques', 'Circuito', 'Cinema'],
      ['Lanche', 'Lanche', 'Lanche', 'Lanche', 'Lanche'],
      ['Jogos coletivos', 'Brincadeiras antigas', 'Caça ao tesouro', 'Gincana', 'Cinema'],
      ['Futsal e queimada', 'Oficina de slime', 'Festa à fantasia', 'Festa das cores', 'Festa do pijama, Just Dance e karaokê']]
  }
};
const COLONIAS = {
  doremi: {
    slug: 'colonia-de-ferias-doremi-2025', nome: 'Dó Ré Mi', unidade: 'Águas Claras', regiao: 'Águas Claras', logo: 'escola-doremi.webp', lw: 420, lh: 192, tel: 'segundo', datas: ['7/7', '8/7', '9/7', '10/7', '11/7'], periodo: '7 a 11 de julho de 2025',
    fatos: ['Para crianças de 4 a 11 anos', 'Das 13h30 às 18h', 'Lanche incluso', 'Camiseta da colônia', 'Equipe qualificada', 'Aberta a toda a comunidade escolar', 'Matrículas de 2 a 23 de junho de 2025'],
    valores: [['1 criança', 500], ['2 crianças', 950], ['Aluno da Performance', 450], ['1 diária', 150]],
    grade: {
      'Infantil 4 e 5 e 1º ano': [
        ['Acolhida', 'Acolhida', 'Acolhida', 'Acolhida', 'Acolhida'],
        ['Brincadeiras de interação', 'Brincadeiras aquáticas', 'Cinema', 'Caça ao tesouro', 'Gincana'],
        ['Lanche', 'Lanche', 'Lanche', 'Piquenique', 'Lanche'],
        ['Brincadeiras antigas', 'Brinquedos infláveis', 'Cinema', 'Gincana aquática', 'Festa à fantasia'],
        ['Pintura facial', 'Brinquedos infláveis', 'Brincadeiras de piques', 'Circuito motor', 'Just Dance e karaokê']],
      '2º ao 5º ano': [
        ['Acolhida', 'Acolhida', 'Acolhida', 'Acolhida', 'Acolhida'],
        ['Brincadeiras de interação', 'Brinquedos infláveis', 'Cinema Dó Ré Mi', 'Gincana aquática', 'Just Dance e karaokê'],
        ['Lanche', 'Lanche', 'Lanche', 'Piquenique', 'Lanche'],
        ['Brincadeiras antigas', 'Brincadeiras aquáticas', 'Cinema Dó Ré Mi', 'Caça ao tesouro', 'Gincana'],
        ['Futsal, queimada e pintura facial', 'Brincadeiras aquáticas', 'Brincadeiras de piques', 'Jogos cooperativos', 'Festa à fantasia']]
    }
  },
  sigmaac: { slug: 'colonia-de-ferias-sigma-aguas-claras-2025', nome: 'Sigma Águas Claras', unidade: 'Águas Claras', regiao: 'Águas Claras', ...SIGMA_COL },
  sigma912: { slug: 'colonia-de-ferias-sigma-asa-sul-2025', nome: 'Sigma Asa Sul', unidade: '912 Sul', regiao: 'Asa Sul', ...SIGMA_COL },
  sigma910: { slug: 'colonia-de-ferias-sigma-asa-norte-2025', nome: 'Sigma Asa Norte', unidade: '910 Norte', regiao: 'Asa Norte', ...SIGMA_COL }
};

/* ---------- textos utilitários, usados pelo gerador e pelo navegador ---------- */
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const cap = t => t[0].toUpperCase() + t.slice(1);
const hora = h => h.replace(':00', 'h').replace(':', 'h').replace(/^0/, '');
const reais = v => 'R$\u00a0' + (v % 1 ? v.toFixed(2).replace('.', ',') : String(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fone = n => `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
const horario = t => t.porDia ? t.dias.map(d => `${DIAS[d]} ${(t.porDia[d] || [t.ini, t.fim]).map(hora).join(' às ')}`).join(', ') : `${juntar(t.dias.map(d => DIAS[d]))}, ${hora(t.ini)} às ${hora(t.fim)}`;

/* ---------- listas de escolha: um só lugar para página inicial, inscrição e contato ---------- */
const ordem = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true });
const iniciais = n => { const p = n.split(/\s+/).filter(x => x.length > 2 || /\d/.test(x)), num = p.find(x => /^\d+$/.test(x)); return num && num.length < 3 ? p[0][0].toUpperCase() + num : p.slice(0, 2).map(x => x[0]).join('').toUpperCase(); };
const LISTA = () => [
  ...Object.entries(ESCOLAS).filter(([, e]) => !e.oculta).map(([k, e]) => { const t = TURMAS.filter(x => x.escola === k), mods = [...new Set(t.map(x => x.mod))]; return { k, nome: e.nome, regiao: e.regiao, logo: e.logo, slug: e.slug, mods, sub: `${t.length} ${t.length === 1 ? 'turma' : 'turmas'} em ${mods.length} ${mods.length === 1 ? 'atividade' : 'atividades'}` }; }),
  { k: 'maplebear', nome: 'MapleBear Sudoeste', regiao: 'Sudoeste', logo: 'escola-maplebear.webp', mods: [], sub: 'Turmas pelo WhatsApp' }
].sort(ordem);
const LISTA_COL = () => Object.entries(COLONIAS).map(([k, c]) => ({ k, nome: c.nome, regiao: c.regiao || c.unidade, logo: c.logo, slug: c.slug, mods: [], sub: c.periodo })).sort(ordem);
