{
const $ = (s, r = document) => r.querySelector(s);
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const alternar = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];

/* ---------- dados do simulador (ajustar com a Performance) ---------- */
const WHATSAPP = '5561993662472'; // número geral do site atual, confirmar qual atende condomínios
/* d = contorno do espaço na foto aérea (1300 x 975); x, y = posição do botão em % */
const ESPACOS = {
  quadra:  { nome: 'Quadra', de: 'da quadra', em: 'na quadra', ic: 'futsal', x: 31, y: 30, d: 'M279 86H529V487H279Z' },
  piscina: { nome: 'Piscina', de: 'da piscina', em: 'na piscina', ic: 'natacao', x: 65, y: 26, d: 'M650 106H1036V408H792V373H650Z' },
  externa: { nome: 'Área externa', de: 'da área externa', em: 'na área externa', ic: 'funcional', x: 33, y: 71, d: 'M345 562 540 541 592 610 622 720 615 890 482 894 335 832 268 800 300 690Z' },
  salao:   { nome: 'Salão', de: 'do salão', em: 'no salão', ic: 'predio', x: 67.5, y: 77, d: 'M717 598H903V577H1035V700H1041V862H984V898H826V876H752V860H717Z' },
  areia:   { nome: 'Quadra de areia', de: 'da quadra de areia', em: 'na quadra de areia' },
  pista:   { nome: 'Pista de skate', de: 'da pista de skate', em: 'na pista de skate' },
  tenis:   { nome: 'Quadra de tênis', de: 'da quadra de tênis', em: 'na quadra de tênis' }
};
const IDADES = ['3 a 5 anos', '6 a 9 anos', '10 a 14 anos'];
const MODS = {
  futsal:     { nome: 'Futsal', esp: 'quadra', id: [0, 1, 2] },
  volei:      { nome: 'Vôlei', esp: 'quadra', id: [2] },
  handebol:   { nome: 'Handebol', esp: 'quadra', id: [2] },
  basquete:   { nome: 'Basquete', esp: 'quadra', id: [1, 2] },
  patinacao:  { nome: 'Patinação', esp: 'quadra', id: [1, 2] },
  natacao:    { nome: 'Natação', esp: 'piscina', id: [0, 1, 2] },
  judo:       { nome: 'Judô', esp: 'salao', id: [0, 1, 2] },
  bale:       { nome: 'Balé', esp: 'salao', id: [0, 1] },
  gr:         { nome: 'Ginástica rítmica', esp: 'salao', id: [1, 2] },
  ga:         { nome: 'Ginástica artística', esp: 'salao', id: [0, 1, 2] },
  capoeira:   { nome: 'Capoeira', esp: 'salao', id: [1, 2] },
  street:     { nome: 'Street dance', esp: 'salao', id: [1, 2] },
  circo:      { nome: 'Circo', esp: 'salao', id: [1, 2] },
  xadrez:     { nome: 'Xadrez', esp: 'salao', id: [1, 2] },
  tenismesa:  { nome: 'Tênis de mesa', esp: 'salao', id: [2] },
  funcional:  { nome: 'Funcional Kids', esp: 'externa', id: [1, 2] },
  parkour:    { nome: 'Parkour', esp: 'externa', id: [1, 2] },
  beach:      { nome: 'Beach tennis', esp: 'areia', id: [1, 2] },
  voleiareia: { nome: 'Vôlei de areia', esp: 'areia', id: [2] },
  skate:      { nome: 'Skate', esp: 'pista', id: [1, 2] },
  tenis:      { nome: 'Tênis', esp: 'tenis', id: [1, 2] }
};
const TURNOS = { manha: { nome: 'Manhã', ini: 8 }, tarde: { nome: 'Tarde', ini: 14 }, noite: { nome: 'Fim do dia', ini: 17 } };
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'], VAGAS = 4, MIN = 50; // 4 horários por turno, aulas de 50 min

const inicio = () => ({ esp: ['quadra', 'piscina', 'salao'], fora: ['volei', 'handebol', 'basquete', 'patinacao', 'gr', 'ga', 'capoeira', 'street', 'circo', 'xadrez', 'tenismesa'], id: [1, 2], turno: 'noite', papel: 'sindico', condo: '', ct: null });
let st = inicio();
window.claude?.hot?.snapshot?.(() => st);

const modsDe = e => Object.keys(MODS).filter(m => MODS[m].esp === e);
const ativas = () => Object.keys(MODS).filter(m => st.esp.includes(MODS[m].esp) && !st.fora.includes(m) && MODS[m].id.some(i => st.id.includes(i)));
const espacos = () => Object.keys(ESPACOS).filter(e => st.esp.includes(e));
const tempo = m => `${Math.floor(m / 60) ? Math.floor(m / 60) + 'h' : ''}${m % 60 ? String(m % 60).padStart(2, '0') + (m < 60 ? ' min' : '') : ''}` || '0h';

/* distribui as turmas: cada uma tem duas aulas por semana e nunca divide o espaço no mesmo horário */
function montar() {
  const aulas = [], sobra = [];
  for (const e of espacos()) {
    const t = ativas().filter(m => MODS[m].esp === e).flatMap(m => MODS[m].id.filter(i => st.id.includes(i)).map(i => ({ m, i }))).sort((a, b) => a.i - b.i);
    t.forEach((x, n) => {
      if (n >= VAGAS * 2) return sobra.push(x);
      const h = TURNOS[st.turno].ini + Math.floor(n / 2);
      for (const d of [n % 2, n % 2 + 2]) aulas.push({ ...x, e, d, h });
    });
  }
  return { aulas, sobra };
}

/* ---------- desenho ---------- */
const NA_FOTO = Object.entries(ESPACOS).filter(([, e]) => e.d); // os demais viram botões abaixo da foto
$('#zonas').innerHTML = NA_FOTO.map(([k, e]) => `<g class="zona" data-z="${k}"><clipPath id="cp-${k}"><path d="${e.d}"/></clipPath><image href="img/aereo.webp" width="1300" height="975" clip-path="url(#cp-${k})"/><path pathLength="1" d="${e.d}"/></g>`).join('');
$('#zonas').setAttribute('preserveAspectRatio', 'none');
$('#extras').innerHTML = Object.entries(ESPACOS).filter(([, e]) => !e.d).map(([k, e]) => `<button type="button" class="extra" data-esp="${k}">${e.nome}</button>`).join('');
$('#pinos').innerHTML = NA_FOTO.map(([k, e]) => `<button type="button" class="pino" data-esp="${k}" style="--x:${e.x}%;top:${e.y}%"><span class="marca">${ic('mais')}${ic('check')}</span>${e.nome}</button>`).join('');
$('#btMenu').innerHTML = ic('menu'); $('#icZap').innerHTML = ic('zap');
$('#copiar').innerHTML = ic('copia') + '<span>Copiar texto</span>';

function desenhar() {
  document.querySelectorAll('.zona').forEach(z => z.classList.toggle('on', st.esp.includes(z.dataset.z)));
  document.querySelectorAll('.pino,.extra').forEach(p => p.setAttribute('aria-pressed', st.esp.includes(p.dataset.esp)));
  const cabem = espacos().flatMap(modsDe);
  /* até 7 nomes, revezando entre os espaços; o resto fica no simulador */
  const fila = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(n => espacos().map(e => modsDe(e)[n]).filter(Boolean)), mostra = fila.slice(0, 7), resto = fila.length - mostra.length;
  $('#cabe').innerHTML = cabem.length ? `<p>Nesses espaços ${cabem.length === 1 ? 'cabe' : 'cabem'}</p><ul>${mostra.map((m, i) => `<li style="animation-delay:${i * 45}ms"><img src="img/${m}.webp" alt="" width="56" height="56">${MODS[m].nome}</li>`).join('')}</ul>${resto ? `<a href="#semana">e mais ${resto} no simulador</a>` : ''}` : '<p>Marque um espaço na foto para ver as atividades que cabem nele.</p>';

  const ficha = (d, v, on, t) => `<button type="button" class="ficha" data-${d}="${v}" aria-pressed="${on}">${t}</button>`;
  $('#controles').innerHTML = [
    ['Espaços', Object.keys(ESPACOS).map(e => ficha('esp', e, st.esp.includes(e), ESPACOS[e].nome))],
    ['Atividades', cabem.length ? espacos().map(e => `<small>${ESPACOS[e].nome}</small><div class="fx">${modsDe(e).map(m => ficha('mod', m, !st.fora.includes(m), MODS[m].nome)).join('')}</div>`) : ['<span class="nota">Marque um espaço primeiro.</span>'], 1],
    ['Idade das crianças', IDADES.map((t, i) => ficha('idade', i, st.id.includes(i), t))],
    ['Quando pode ter aula', Object.keys(TURNOS).map(t => ficha('turno', t, st.turno === t, TURNOS[t].nome))]
  ].map(([t, b, solto]) => `<div role="group" aria-label="${t}"><b>${t}</b>${solto ? b.join('') : `<div class="fx">${b.join('')}</div>`}</div>`).join('');

  const { aulas, sobra } = montar();
  $('#quadro').innerHTML = aulas.length ? DIAS.map((d, n) => {
    const l = aulas.filter(a => a.d === n).sort((a, b) => a.h - b.h);
    return `<div class="dia"><h3>${d}</h3>${l.map((a, i) => `<div class="aula ${a.e}" style="animation-delay:${i * 40}ms"><small>${a.h}h às ${a.h}h${MIN}</small><strong>${MODS[a.m].nome}</strong><small>${IDADES[a.i]}</small><small>${ESPACOS[a.e].nome}</small></div>`).join('') || '<p class="livre">Sem aulas</p>'}</div>`;
  }).join('') : '<p class="vazia">Nada marcado por enquanto. Escolha pelo menos um espaço, uma atividade e uma idade.</p>';
  $('#sobra').textContent = sobra.length ? `${sobra.length === 1 ? 'Uma turma não coube' : sobra.length + ' turmas não couberam'} nesse horário. Dá para usar outro período do dia.` : '';

  const total = DIAS.length * VAGAS * 60;
  $('#uso').innerHTML = espacos().map(e => {
    const min = aulas.filter(a => a.e === e).length * MIN;
    return `<div><span>${ESPACOS[e].nome}</span><b>${min ? tempo(min) + ' de aula' : 'Sem aula'}</b><div class="barra"><i style="transform:scaleX(${min / total})"></i></div><small class="nota">das ${total / 60}h do período, de segunda a sexta</small></div>`;
  }).join('');
  desenharPauta();
}

function pauta() {
  const { aulas } = montar(), e = espacos().filter(x => aulas.some(a => a.e === x)), m = [...new Set(aulas.map(a => a.m))], i = [...new Set(aulas.map(a => a.i))].sort();
  const nome = st.condo.trim() || '[nome do condomínio]';
  if (!aulas.length) return ['Uso de espaços comuns para atividades extracurriculares infantis', 'Marque espaços, atividades e idades no simulador para completar este texto.'];
  const hs = aulas.map(a => a.h);
  return ['Uso de espaços comuns para atividades extracurriculares infantis',
    `Proposta de autorização de uso ${juntar(e.map(x => ESPACOS[x].de))} do ${nome} para aulas de ${juntar(m.map(x => MODS[x].nome.toLowerCase()))}, destinadas a crianças e adolescentes de ${IDADES[i[0]].split(' ')[0]} a ${IDADES[i.at(-1)].split(' ')[2]} anos, ministradas pela Performance Esportiva.`,
    `Horário proposto: de segunda a quinta-feira, entre ${Math.min(...hs)}h e ${Math.max(...hs)}h${MIN}. Uso estimado por semana: ${juntar(e.map(x => `${tempo(aulas.filter(a => a.e === x).length * MIN)} ${ESPACOS[x].em}`))}.`,
    'As matrículas e as mensalidades são contratadas e pagas pelas famílias, diretamente com a empresa.',
    'Para deliberação: espaços e horários autorizados; prazo da autorização; regras de limpeza e conservação; documentos exigidos da empresa antes do início.'];
}
function desenharPauta() { const [t, ...p] = pauta(); $('#papel').innerHTML = `<h3>${t}</h3>${p.map(x => `<p>${esc(x)}</p>`).join('')}`; }

const ETAPAS = {
  sindico: { nome: 'Sou síndico', l: [['Conversa', 'Você conta quais espaços existem e que horários estão livres.'], ['Visita', 'A equipe conhece os espaços com você.'], ['Proposta', 'Você recebe modalidades, idades, dias e horários por escrito.'], ['Aprovação', 'Você leva a proposta ao conselho ou à assembleia, conforme a convenção.'], ['Matrículas', 'Os moradores recebem o link, escolhem a turma e as aulas começam.']] },
  adm: { nome: 'Sou da administradora', l: [['Conversa', 'Você indica um ou mais condomínios da carteira.'], ['Visita', 'A equipe conhece cada endereço com o síndico.'], ['Proposta', 'Cada condomínio recebe a sua, com espaços e horários próprios.'], ['Aprovação', 'Você inclui o item na pauta. O texto já sai pronto nesta página.'], ['Matrículas', 'Você repassa o link pelo canal que já usa com os moradores.']] }
};
function desenharEtapas() {
  $('#papeis').innerHTML = Object.entries(ETAPAS).map(([k, e]) => `<button type="button" class="ficha" data-papel="${k}" aria-pressed="${st.papel === k}">${e.nome}</button>`).join('');
  $('#passos').innerHTML = ETAPAS[st.papel].l.map(([t, x], i) => `<li><b>${t}</b><span style="animation-delay:${i * 50}ms">${x}</span></li>`).join('');
}

/* ---------- formulário de qualificação: muda conforme o perfil e aproveita o simulador ---------- */
const CT = {
  papel: { p: 'Qual é a sua relação com o condomínio?', ops: ['Síndico ou subsíndico', 'Administradora', 'Conselho', 'Morador'] },
  carteira: { p: 'Para quantos condomínios seria?', ops: ['Um', 'De 2 a 5', 'Mais de 5'] },
  condo: { p: 'Qual é o condomínio?', ph: 'Nome e bairro', ac: 'off' },
  unidades: { p: 'Quantas unidades ele tem?', ops: ['Até 50', 'De 51 a 150', 'De 151 a 300', 'Mais de 300', 'Não sei'] },
  espacos: { p: 'Que espaços existem para as aulas?', varios: 1, ops: [...Object.values(ESPACOS).map(e => e.nome), 'Ainda não sei'] },
  fase: { p: 'Em que pé está a ideia?', ops: ['Quero entender como funciona', 'Vou levar ao conselho ou à assembleia', 'Já foi aprovada'] },
  nome: { p: 'Como você se chama?', ph: 'Seu nome', ac: 'name' },
  tel: { p: 'Qual é o seu WhatsApp?', ph: '(61) 90000-0000', ac: 'tel', tel: 1 }
};
const ROTULO = { papel: 'Perfil', carteira: 'Quantidade de condomínios', condo: 'Condomínio', unidades: 'Unidades', espacos: 'Espaços', fase: 'Momento', nome: 'Nome' };
const dlg = $('#contato');
const rota = () => { const r = st.ct.r; return ['papel', ...(r.papel === 'Administradora' ? ['carteira'] : []), 'condo', 'unidades', 'espacos', 'fase', 'nome', 'tel'].filter(k => !(k === 'unidades' && r.papel === 'Administradora' && r.carteira !== 'Um')); };
const mascara = v => { const n = v.replace(/\D/g, '').slice(0, 11); return n.length < 3 ? n : `(${n.slice(0, 2)}) ${n.length < 7 ? n.slice(2) : n.slice(2, n.length > 10 ? 7 : 6) + '-' + n.slice(n.length > 10 ? 7 : 6)}`; };
function abrir() {
  st.ct = { i: 0, r: { condo: st.condo, espacos: espacos().map(e => ESPACOS[e].nome) } };
  desenharCt(); if (!dlg.open) dlg.showModal(); $('h2', dlg).focus();
}
function desenharCt() {
  const c = st.ct, r = rota(), fecha = `<button type="button" class="fecha" data-ct="fecha" aria-label="Fechar">${ic('x')}</button>`;
  if (c.i >= r.length) {
    const mods = [...new Set(montar().aulas.filter(a => c.r.espacos.includes(ESPACOS[a.e].nome)).map(a => MODS[a.m].nome))];
    const msg = ['Olá! Quero uma proposta de aulas para condomínio.', ...r.filter(k => ROTULO[k] && c.r[k]?.length).map(k => `${ROTULO[k]}: ${[].concat(c.r[k]).join(', ')}`), ...(mods.length ? [`Simulação: ${mods.join(', ')} (${TURNOS[st.turno].nome.toLowerCase()})`] : [])].join('\n');
    dlg.innerHTML = `<div class="ct">${fecha}<div class="fim"><div class="selo"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg></div><h2 id="ctTitulo" tabindex="-1">Tudo certo, ${esc(c.r.nome.trim().split(' ')[0])}</h2><p>Suas respostas já vão escritas na mensagem. Falta enviar no WhatsApp.</p>
      <div class="fx"><a class="bt forte" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}">${ic('zap')}Ir para o WhatsApp</a><button type="button" class="bt linha" data-ct="refaz">${ic('refaz')}Refazer</button></div></div></div>`;
    return;
  }
  const k = r[c.i], q = CT[k], v = c.r[k];
  const p = k === 'condo' && c.r.papel === 'Administradora' && c.r.carteira !== 'Um' ? 'Quais são os condomínios?' : k === 'espacos' && c.r.papel === 'Administradora' && c.r.carteira !== 'Um' ? 'Que espaços eles costumam ter?' : q.p;
  dlg.innerHTML = `<form class="ct" novalidate>${fecha}<div class="prog"><i style="transform:scaleX(${(c.i + 1) / (r.length + 1)})"></i></div><h2 id="ctTitulo" tabindex="-1">${p}</h2>
    ${q.ops ? `<div class="ops">${q.ops.map(o => `<button type="button" class="ficha" data-op="${o}" aria-pressed="${q.varios ? (v || []).includes(o) : v === o}">${o}</button>`).join('')}</div>`
      : `<input class="ent" id="ct-${k}" aria-labelledby="ctTitulo" aria-describedby="ctErro" placeholder="${q.ph}" autocomplete="${q.ac}" ${q.tel ? 'inputmode="tel"' : ''} value="${esc(v)}">`}
    <p class="erro" id="ctErro" role="alert"></p>
    <div class="pe">${c.i ? '<button type="button" class="bt solto" data-ct="volta">Voltar</button>' : '<span></span>'}${!q.ops || q.varios ? '<button class="bt forte">Continuar</button>' : ''}</div></form>`;
}
const andar = d => { st.ct.i += d; desenharCt(); ($('input', dlg) || $('h2', dlg)).focus(); };
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const a = e.target.closest('[data-ct]')?.dataset.ct, o = e.target.closest('[data-op]');
  if (a === 'fecha') dlg.close(); if (a === 'volta') andar(-1); if (a === 'refaz') abrir();
  if (!o) return;
  const k = rota()[st.ct.i], v = o.dataset.op;
  if (!CT[k].varios) { st.ct.r[k] = v; return andar(1); }
  const ns = 'Ainda não sei', l = alternar(st.ct.r[k] || [], v);
  st.ct.r[k] = v === ns ? l.filter(x => x === ns) : l.filter(x => x !== ns);
  dlg.querySelectorAll('[data-op]').forEach(b => b.setAttribute('aria-pressed', st.ct.r[k].includes(b.dataset.op)));
});
dlg.addEventListener('input', e => { const k = rota()[st.ct.i]; if (CT[k].tel) e.target.value = mascara(e.target.value); st.ct.r[k] = e.target.value; });
dlg.addEventListener('submit', e => {
  e.preventDefault(); const k = rota()[st.ct.i], v = st.ct.r[k];
  const erro = CT[k].tel ? ((v || '').replace(/\D/g, '').length < 10 && 'Digite o número com DDD.') : CT[k].varios ? (!v?.length && 'Escolha pelo menos uma opção.') : (!v?.trim() && 'Preencha este campo para continuar.');
  if (erro) { $('#ctErro').textContent = erro; $('input', dlg)?.focus(); return; } andar(1);
});

/* ---------- eventos ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b || dlg.contains(b)) return; const d = b.dataset;
  if (b.closest('.topo nav')) { $('#menu').classList.remove('on'); $('#btMenu').setAttribute('aria-expanded', 'false'); }
  if ('contato' in d) return abrir();
  if (b.id === 'btMenu') return b.setAttribute('aria-expanded', $('#menu').classList.toggle('on'));
  if (b.id === 'copiar') {
    const s = $('span', b);
    try { await navigator.clipboard.writeText(pauta().join('\n\n')); s.textContent = 'Texto copiado'; } catch { getSelection().selectAllChildren($('#papel')); s.textContent = 'Texto selecionado, copie com Ctrl+C'; }
    return setTimeout(() => s.textContent = 'Copiar texto', 3000);
  }
  if (d.papel) { st.papel = d.papel; desenharEtapas(); return $(`[data-papel="${d.papel}"]`).focus({ preventScroll: true }); }
  const chave = ['esp', 'mod', 'idade', 'turno'].find(k => k in d); if (!chave) return;
  if (chave === 'esp') st.esp = alternar(st.esp, d.esp);
  if (chave === 'mod') st.fora = alternar(st.fora, d.mod);
  if (chave === 'idade') st.id = alternar(st.id, +d.idade);
  if (chave === 'turno') st.turno = d.turno;
  const dentro = b.closest('#controles'); desenhar();
  if (dentro) $(`#controles [data-${chave}="${d[chave]}"]`)?.focus({ preventScroll: true });
});
for (const t of ['pointerover', 'pointerout']) $('#pinos').addEventListener(t, e => { const p = e.target.closest('.pino'); if (p) $(`.zona[data-z="${p.dataset.esp}"]`).classList.toggle('perto', t === 'pointerover'); });
$('#nomeCondo').addEventListener('input', e => { st.condo = e.target.value; desenharPauta(); });

const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); olho.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
document.querySelectorAll('.surge').forEach(e => olho ? olho.observe(e) : e.classList.add('visto'));
document.documentElement.classList.add('js');

const comecar = d => { if (d?.esp) st = { ...inicio(), ...d }; $('#nomeCondo').value = st.condo; desenhar(); desenharEtapas(); if (st.ct && d?.ct) { desenharCt(); } };
window.claude?.hot?.ready ? window.claude.hot.ready(comecar) : comecar(window.claude?.hot?.data);
}
