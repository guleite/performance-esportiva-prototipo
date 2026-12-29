/* DADOS DO SISTEMA
   Tudo que muda no dia a dia fica aqui: condomínios, turmas, horários, faixa etária, vagas e valores.
   ATENÇÃO: condomínios, turmas, vagas e valores abaixo são de EXEMPLO. Trocar pelos dados reais da Performance.
   Na versão final, este arquivo dá lugar ao painel administrativo. */

const WHATSAPP = '5561993662472'; // número do site atual, confirmar qual atende condomínios

/* capa: as duas modalidades que aparecem em foto no cartão do condomínio */
const CONDOMINIOS = [
  { id: 'ipe',      nome: 'Residencial Exemplo Ipê',      bairro: 'Águas Claras', capa: ['futsal', 'natacao'] },
  { id: 'buriti',   nome: 'Condomínio Exemplo Buriti',    bairro: 'Jardim Botânico', capa: ['parkour', 'beach'] },
  { id: 'jatoba',   nome: 'Residencial Exemplo Jatobá',   bairro: 'Sudoeste', capa: ['circo', 'judo'] },
  { id: 'sucupira', nome: 'Condomínio Exemplo Sucupira',  bairro: 'Noroeste', capa: ['skate', 'street'] },
  { id: 'pequi',    nome: 'Residencial Exemplo Pequi',    bairro: 'Guará', capa: ['gr', 'patinacao'] }
];

const MODALIDADES = {
  futsal:    { nome: 'Futsal',             foto: 'futsal.webp', foco: '62% 60%', texto: 'Passe, drible e jogo em equipe na quadra.' },
  natacao:   { nome: 'Natação', foto: 'natacao.webp', foco: '38% 60%',            texto: 'Adaptação à água e os primeiros estilos.' },
  judo:      { nome: 'Judô',               foto: 'judo.webp', foco: '45% 40%',   texto: 'Quedas, projeções e respeito ao colega de treino.' },
  gr:        { nome: 'Ginástica Rítmica',  foto: 'gr.webp', foco: '50% 8%',     texto: 'Bola, arco e fita, com postura e flexibilidade.' },
  ga:        { nome: 'Ginástica Artística', foto: 'ga.webp', foco: '28% 30%', texto: 'Rolamentos, estrela, parada de mãos e equilíbrio.' },
  parkour:   { nome: 'Parkour', foto: 'parkour.webp', foco: '52% 25%',            texto: 'Saltar, escalar e aterrissar com técnica.' },
  funcional: { nome: 'Funcional Kids', foto: 'funcional.webp', foco: '62% 30%',     texto: 'Circuitos com corrida, corda e agachamento.' },
  bale:      { nome: 'Balé',               foto: 'bale.webp', foco: '45% 40%',   texto: 'Música, ritmo e as primeiras posições.' },
  volei:     { nome: 'Vôlei',              foto: 'volei.webp', foco: '72% 50%',  texto: 'Toque, manchete, saque e muito jogo.' },
  handebol:  { nome: 'Handebol',           foto: 'handebol.webp',  foco: '45% 30%', texto: 'Passe, arremesso e defesa, tudo com as mãos.' },
  basquete:  { nome: 'Basquete',           foto: 'basquete.webp',  foco: '50% 30%', texto: 'Drible, passe, arremesso e jogo em equipe.' },
  tenismesa: { nome: 'Tênis de Mesa',      foto: 'tenismesa.webp', foco: '50% 30%', texto: 'Saque, rebatida, reflexo e concentração.' },
  street:    { nome: 'Street Dance',       foto: 'street.webp',    foco: '50% 35%', texto: 'Coreografia, ritmo e passos de dança de rua.' },
  patinacao: { nome: 'Patinação',          foto: 'patinacao.webp', foco: '50% 35%', texto: 'Equilíbrio, freada e curvas sobre rodas.' },
  xadrez:    { nome: 'Xadrez',             foto: 'xadrez.webp',    foco: '50% 40%', texto: 'Movimento das peças, estratégia e paciência.' },
  circo:     { nome: 'Circo',              foto: 'circo.webp',     foco: '50% 35%', texto: 'Malabares, equilíbrio e acrobacias de solo.' },
  capoeira:  { nome: 'Capoeira',           foto: 'capoeira.webp',  foco: '50% 45%', texto: 'Ginga, esquiva, música e roda.' },
  skate:     { nome: 'Skate',              foto: 'skate.webp',     foco: '50% 35%', texto: 'Remada, equilíbrio e as primeiras manobras.' },
  tenis:     { nome: 'Tênis',              foto: 'tenis.webp',     foco: '42% 30%', texto: 'Forehand, backhand, saque e troca de bolas.' },
  beach:     { nome: 'Beach Tennis',       foto: 'beach.webp',     foco: '50% 35%', texto: 'Raquete, bolinha e jogo em dupla na areia.' },
  voleiareia: { nome: 'Vôlei de Areia',    foto: 'voleiareia.webp', foco: '50% 35%', texto: 'Toque, manchete e deslocamento na areia.' }
};

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/* modalidade, idade mínima, idade máxima, dias (0 = segunda), início, fim, local, vagas */
const GRADE = {
  ipe: [
    ['futsal', 4, 6,  [0, 2], '17:00', '17:50', 'Quadra', 6],
    ['futsal', 7, 9,  [0, 2], '18:00', '18:50', 'Quadra', 4],
    ['futsal', 7, 9,  [1, 3], '18:00', '18:50', 'Quadra', 9],
    ['futsal', 7, 10, [5],    '09:00', '10:30', 'Quadra', 7],
    ['futsal', 10, 13, [1, 3], '19:00', '19:50', 'Quadra', 5],
    ['natacao', 3, 5, [1, 3], '09:00', '09:40', 'Piscina', 3],
    ['natacao', 6, 9, [1, 3], '17:00', '17:50', 'Piscina', 2],
    ['natacao', 6, 9, [0, 2], '08:00', '08:50', 'Piscina', 5],
    ['natacao', 10, 14, [4],  '17:00', '18:20', 'Piscina', 6],
    ['judo', 5, 8,    [0, 2], '19:00', '19:50', 'Salão', 8],
    ['judo', 9, 13,   [4],    '18:30', '20:00', 'Salão', 6],
    ['gr', 5, 8,      [1, 3], '16:00', '16:50', 'Salão', 0],
    ['gr', 5, 8,      [4],    '16:30', '18:00', 'Salão', 4],
    ['funcional', 7, 12, [0, 2], '16:00', '16:50', 'Área externa', 10],
    ['basquete', 8, 12, [1, 3], '17:00', '17:50', 'Quadra', 7],
    ['xadrez', 6, 10,  [4],    '15:00', '16:10', 'Salão', 8],
    ['patinacao', 6, 10, [5],  '10:45', '12:00', 'Quadra', 6]
  ],
  buriti: [
    ['futsal', 5, 7,  [1, 3], '17:00', '17:50', 'Quadra', 5],
    ['futsal', 8, 11, [1, 3], '18:00', '18:50', 'Quadra', 3],
    ['futsal', 12, 16, [1, 3], '19:00', '20:00', 'Quadra', 8],
    ['parkour', 6, 9, [0, 2], '17:00', '17:50', 'Área externa', 6],
    ['parkour', 10, 15, [0, 2], '18:00', '18:50', 'Área externa', 7],
    ['parkour', 7, 12, [5],   '10:00', '11:30', 'Área externa', 9],
    ['bale', 3, 5,    [1, 3], '16:00', '16:40', 'Salão', 4],
    ['bale', 6, 9,    [1, 3], '17:00', '17:50', 'Salão', 6],
    ['volei', 11, 16, [4],    '18:00', '19:30', 'Quadra', 8],
    ['ga', 4, 7,      [0, 2], '16:00', '16:50', 'Salão', 5],
    ['capoeira', 5, 9, [0, 2], '17:00', '17:50', 'Salão', 9],
    ['capoeira', 10, 15, [0, 2], '18:00', '18:50', 'Salão', 7],
    ['handebol', 10, 14, [0, 2], '19:00', '19:50', 'Quadra', 8],
    ['beach', 8, 12,   [5],    '08:30', '09:45', 'Quadra de areia', 6],
    ['voleiareia', 11, 16, [5], '10:00', '11:15', 'Quadra de areia', 8],
    ['tenis', 6, 9,    [1, 3], '17:00', '17:50', 'Quadra de tênis', 4],
    ['tenis', 10, 14,  [1, 3], '18:00', '18:50', 'Quadra de tênis', 6]
  ],
  jatoba: [
    ['natacao', 3, 5, [0, 2], '09:00', '09:40', 'Piscina', 4],
    ['natacao', 6, 10, [0, 2], '17:00', '17:50', 'Piscina', 6],
    ['natacao', 6, 10, [1, 3], '17:00', '17:50', 'Piscina', 3],
    ['ga', 5, 8,      [1, 3], '18:00', '18:50', 'Salão', 7],
    ['ga', 9, 13,     [1, 3], '19:00', '19:50', 'Salão', 5],
    ['gr', 6, 10,     [0, 2], '18:00', '18:50', 'Salão', 4],
    ['judo', 4, 7,    [4],    '17:00', '18:00', 'Salão', 9],
    ['judo', 8, 12,   [4],    '18:00', '19:15', 'Salão', 6],
    ['funcional', 11, 16, [0, 2], '19:00', '19:50', 'Área externa', 8],
    ['circo', 5, 8,    [5],    '09:00', '10:15', 'Salão', 6],
    ['circo', 9, 13,   [5],    '10:30', '11:45', 'Salão', 5],
    ['tenismesa', 9, 15, [4],  '19:30', '20:30', 'Salão', 4]
  ],
  sucupira: [
    ['futsal', 6, 9,  [0, 2], '18:00', '18:50', 'Quadra', 5],
    ['futsal', 6, 9,  [4],    '17:30', '19:00', 'Quadra', 7],
    ['volei', 10, 13, [1, 3], '18:00', '18:50', 'Quadra', 6],
    ['volei', 14, 17, [1, 3], '19:00', '20:00', 'Quadra', 4],
    ['parkour', 8, 13, [5],   '09:00', '10:30', 'Área externa', 8],
    ['bale', 4, 6,    [0, 2], '16:00', '16:50', 'Salão', 3],
    ['judo', 6, 10,   [1, 3], '17:00', '17:50', 'Salão', 6],
    ['street', 7, 11, [0, 2], '17:00', '17:50', 'Salão', 8],
    ['street', 12, 17, [0, 2], '18:00', '18:50', 'Salão', 3],
    ['handebol', 11, 15, [4],  '19:10', '20:20', 'Quadra', 6],
    ['skate', 6, 10,   [1, 3], '16:00', '16:50', 'Pista de skate', 5],
    ['skate', 11, 16,  [5],    '10:45', '12:00', 'Pista de skate', 7],
    ['tenis', 7, 11,   [0, 2], '17:00', '17:50', 'Quadra de tênis', 5]
  ],
  pequi: [
    ['futsal', 4, 6,  [1, 3], '17:00', '17:50', 'Quadra', 6],
    ['futsal', 7, 10, [1, 3], '18:00', '18:50', 'Quadra', 2],
    ['funcional', 6, 9, [0, 2], '17:00', '17:50', 'Área externa', 8],
    ['funcional', 10, 14, [0, 2], '18:00', '18:50', 'Área externa', 9],
    ['gr', 5, 9,      [5],    '09:00', '10:30', 'Salão', 5],
    ['ga', 6, 10,     [4],    '17:00', '18:20', 'Salão', 4],
    ['basquete', 9, 13, [1, 3], '19:00', '19:50', 'Quadra', 6],
    ['patinacao', 7, 12, [5],  '10:45', '12:00', 'Quadra', 7],
    ['xadrez', 6, 11,  [0, 2], '16:00', '16:50', 'Salão', 9],
    ['beach', 10, 15,  [4],    '17:00', '18:20', 'Quadra de areia', 4]
  ]
};

/* Mensalidade: valor único para todos os condomínios (duas aulas de 50 minutos por semana). As escolas têm valores próprios e não entram aqui.
   Taxa de matrícula: exemplo, é a da unidade CDJ Educacional no site atual. */
const MENSALIDADE = 255;
const TAXA_MATRICULA = 50;
const descontoPorMatriculas = n => n < 2 ? 0 : (n - 1) * 5; // 2 = 5%, 3 = 10% e assim por diante

const TURMAS = Object.entries(GRADE).flatMap(([condo, linhas]) => linhas.map((l, i) => ({
  id: condo + '-' + i, condo, mod: l[0], min: l[1], max: l[2], dias: l[3], ini: l[4], fim: l[5], local: l[6], vagas: l[7]
})));
