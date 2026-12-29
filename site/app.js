{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
const BASE = document.body.dataset.base, PROTO = 'proto' in document.body.dataset;
const zap = (n, txt) => `https://wa.me/55${n}?text=${encodeURIComponent(txt)}`;
const turma = id => TURMAS.find(t => t.id === id);
const SELO = '<div class="selo"><svg viewBox="0 0 24 24"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>';
document.documentElement.classList.add('js');

/* ---------- estado ---------- */
const PASSO = 9; // quantas escolas a lista mostra de cada vez
const novo = () => ({ ano: 3, todos: true, escola: '', ficha: null, ct: null, dir: { escolas: { q: '', reg: '', mod: '', n: PASSO }, colonias: { q: '', reg: '', mod: '', n: PASSO } } });
let st = novo();
const atende = (t, a = st.ano) => !t.anos || t.anos.includes(a);
const pagina = () => $('[data-pagina]:not([hidden])');

/* ---------- navegação: no site publicado cada página é uma pasta; no protótipo tudo fica em um arquivo ---------- */
function ir(slug, q = {}) {
  if (!PROTO) { const s = new URLSearchParams(q).toString(); location.href = BASE + (slug ? slug + '/' : '') + (s ? '?' + s : ''); return; }
  aplicar(q); if (location.hash === '#' + (slug || 'inicio')) mostrar(); else location.hash = slug || 'inicio';
}
function aplicar(q) {
  if (q.ano != null && q.ano !== '' && +q.ano >= 0 && +q.ano < ANOS.length) { st.ano = +q.ano; st.todos = false; }
  if (q.turma && turma(q.turma)) abrirFicha({ tipo: 'aula', turma: q.turma });
  if (q.colonia && COLONIAS[q.colonia]) abrirFicha({ tipo: 'colonia', escola: q.colonia });
}
function mostrar() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'inicio', ps = $$('[data-pagina]'), alvo = ps.find(p => p.dataset.pagina === h);
  const p = alvo || $('[data-pagina="inicio"]');
  ps.forEach(x => { x.hidden = x !== p; }); document.title = p.dataset.tituloPagina;
  if (p.dataset.pagina === 'inscricao') desenharFicha(false);
  pintar(); observar();
  const anc = !alvo && document.getElementById(h);
  if (anc) anc.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
}

/* ---------- régua do ano escolar ---------- */
function montarRegua(el) {
  const k = el.dataset.regua, U = ANOS.length - 1;
  el.innerHTML = `<div class="marcas" aria-hidden="true">${ANOS.map((a, i) => `<span class="m" data-a="${i}" style="left:${i / U * 100}%"><i></i><b>${a}</b></span>`).join('')}</div><input type="range" id="ano-${k}" min="0" max="${U}" step="1"><output for="ano-${k}"></output>`;
  const inp = $('input', el), out = $('output', el);
  const mudou = () => { st.ano = +inp.value; st.todos = false; pintar(); };
  inp.oninput = mudou; inp.onclick = () => st.todos && mudou();
  el.pintar = () => {
    const base = TURMAS.filter(t => k === 'home' ? (st.escola ? t.escola === st.escola : !ESCOLAS[t.escola].oculta) : t.escola === k);
    const n = ANOS.map((_, i) => base.filter(t => atende(t, i)).length), maior = Math.max(...n, 1), on = k === 'home' || !st.todos;
    $$('.m', el).forEach((m, i) => { $('i', m).style.setProperty('--v', n[i] / maior); m.classList.toggle('on', on && i === st.ano); m.classList.toggle('perto', Math.abs(i - st.ano) === 1); });
    el.classList.toggle('solta', !on);
    inp.value = st.ano; inp.setAttribute('aria-valuetext', `${ANOS_NOME[st.ano]}, ${n[st.ano]} turmas`);
    out.value = ANOS[st.ano]; out.style.left = `calc(var(--t)/2 + (100% - var(--t))*${st.ano / U})`;
  };
}

/* ---------- escolha de escola: a mesma busca na página inicial, na inscrição e no contato ---------- */
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const TODAS = { escolas: LISTA(), colonias: LISTA_COL() };
const marca = e => e.logo ? `<img src="${BASE}img/${e.logo}" alt="" loading="lazy">` : `<span class="ini" aria-hidden="true">${iniciais(e.nome)}</span>`;
const texto = e => e.busca ??= plano([e.nome, e.regiao, ...e.mods.map(m => MODALIDADES[m].nome)].join(' '));
const filtra = (l, f) => { const p = plano(f.q || '').split(/\s+/).filter(Boolean); return l.filter(e => (!f.reg || e.regiao === f.reg) && (!f.mod || e.mods.includes(f.mod)) && p.every(x => texto(e).includes(x))); };
const contar1 = n => `${n} ${n === 1 ? 'escola' : 'escolas'}`;
const MUITAS = 6; // até aqui a lista cabe inteira na tela e os filtros não aparecem
function filtros(l, f, id) {
  const r = [...new Set(l.map(e => e.regiao))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return `<div class="busca">${ic('busca')}<input class="ent" type="search" id="${id}-q" aria-label="Buscar escola" placeholder="Nome, região ou atividade" autocomplete="off" value="${esc(f.q)}"></div>${r.length > 1 ? `<select class="ent" id="${id}-r" aria-label="Região"><option value="">Todas as regiões</option>${r.map(x => `<option ${x === f.reg ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>` : ''}`;
}
/* lista com busca dentro de qualquer caixa. pega(item) recebe a escola escolhida */
function seletor(el, l, pega, extra) {
  const f = { q: '', reg: '' }, id = el.id;
  el.classList.add('seletor');
  el.innerHTML = `${l.length > MUITAS ? `<div class="dir-filtros">${filtros(l, f, id)}</div>` : ''}<p class="sel-n" aria-live="polite"></p><ul class="sel-lista"></ul>${extra ? `<button type="button" class="bt solto" data-extra>${extra.t}</button>` : ''}`;
  const ul = $('.sel-lista', el), q = $('input', el), r = $('select', el);
  const pinta = () => { const a = filtra(l, f); $('.sel-n', el).textContent = a.length ? contar1(a.length) : 'Nenhuma escola encontrada. Confira o nome ou a região.'; ul.innerHTML = a.map(e => `<li><button type="button" class="linha-esc" data-esc="${e.k}"><span class="placa">${marca(e)}</span><span><b>${esc(e.nome)}</b><small>${esc(e.regiao)}</small></span>${ic('seta')}</button></li>`).join(''); ul.scrollTop = 0; };
  if (q) q.oninput = e => { e.stopPropagation(); f.q = q.value; pinta(); };
  if (r) { r.oninput = e => e.stopPropagation(); r.onchange = () => { f.reg = r.value; pinta(); }; }
  el.onkeydown = e => {
    const b = $$('.linha-esc', ul), i = b.indexOf(document.activeElement);
    if (e.key === 'Enter' && e.target === q) { e.preventDefault(); if (b.length === 1) b[0].click(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target !== r) { e.preventDefault(); const p = i + (e.key === 'ArrowDown' ? 1 : -1); (p < 0 ? q || b[0] : b[Math.min(p, b.length - 1)])?.focus(); }
  };
  el.onclick = e => { const b = e.target.closest('[data-esc]'); if (b) { e.stopPropagation(); pega(l.find(x => x.k === b.dataset.esc)); } if (e.target.closest('[data-extra]')) { e.stopPropagation(); extra.f(); } };
  pinta();
}
const abreEscola = e => e.slug ? ir(e.slug, st.todos ? {} : { ano: st.ano }) : abrirContato('maple', {});
const esco = $('#escolher');
function escolher(pega) {
  esco.innerHTML = `<div class="ct esco"><button type="button" class="fecha" aria-label="Fechar">${ic('x')}</button><h2 id="escTitulo" tabindex="-1">Qual é a escola?</h2><div id="escLista"></div></div>`;
  $('.fecha', esco).onclick = () => esco.close();
  seletor($('#escLista'), TODAS.escolas, e => { esco.close(); pega(e); }, { t: 'Não achei minha escola', f: () => { esco.close(); abrirContato('recomendar'); } });
  esco.showModal(); (matchMedia('(pointer: fine)').matches && $('input', esco) || $('h2', esco)).focus();
}
esco.addEventListener('click', e => { if (e.target === esco) esco.close(); });

/* lista de cartões da página inicial e da colônia: busca, região e "mostrar mais" sobre os cartões que já estão no HTML */
function montarDir(el) {
  const t = el.dataset.dir, l = TODAS[t], fl = $('[data-filtros]', el);
  if (l.length > MUITAS) {
    fl.innerHTML = filtros(l, st.dir[t], 'dir-' + t) + '<p class="sel-n" aria-live="polite"></p><button type="button" class="ficha" data-tira hidden></button>';
    $('input', fl).oninput = e => { Object.assign(st.dir[t], { q: e.target.value, n: PASSO }); pintarDir(el); };
    if ($('select', fl)) $('select', fl).onchange = e => { Object.assign(st.dir[t], { reg: e.target.value, n: PASSO }); pintarDir(el); };
    $('[data-tira]', fl).onclick = () => { st.dir[t].mod = ''; pintarDir(el); };
  }
  $('[data-limpa]', el).onclick = () => { st.dir[t] = novo().dir[t]; pintarDir(el); $('input', fl)?.focus(); };
  $('[data-mais] button', el).onclick = () => { const de = st.dir[t].n; st.dir[t].n += PASSO; pintarDir(el); $$('.escola:not([hidden])', el)[de]?.focus({ preventScroll: true }); };
}
function pintarDir(el) {
  const t = el.dataset.dir, f = st.dir[t], a = filtra(TODAS[t], f), n = TODAS[t].length <= PASSO + 3 ? Infinity : f.n, ks = new Set(a.slice(0, n).map(e => e.k));
  $$('.escola', el).forEach(c => { c.hidden = !ks.has(c.dataset.k); });
  Object.assign($('.esc-grade', el).dataset, { c3: ks.size % 3, c2: ks.size % 2 });
  $('[data-nada]', el).hidden = !!a.length; $('[data-mais]', el).hidden = a.length <= n; $('[data-mais] button', el).textContent = `Mostrar mais ${Math.min(PASSO, a.length - n)} de ${a.length}`;
  const fl = $('[data-filtros]', el), q = $('input', fl), r = $('select', fl), x = $('[data-tira]', fl); if (!q) return;
  if (q.value !== f.q) q.value = f.q; if (r) r.value = f.reg;
  $('.sel-n', fl).textContent = contar1(a.length); x.hidden = !f.mod; if (f.mod) x.innerHTML = `Com ${MODALIDADES[f.mod].nome.toLowerCase()}${ic('x')}<span class="so-leitor">, tirar filtro</span>`;
}

/* ---------- busca da página inicial ---------- */
const achador = $('#achador');
function pintarBusca() {
  if (!achador) return; const p = $('#previa'), e = TODAS.escolas.find(x => x.k === st.escola), l = TODAS.escolas;
  $('#campoEscola').innerHTML = e ? `<span class="placa">${marca(e)}</span><span class="esc-nome"><b>${e.nome}</b><small>${e.regiao}</small></span><span class="troca">Trocar</span>`
    : `<span class="pilha">${l.filter(x => x.logo).filter((x, i, a) => a.findIndex(y => y.logo === x.logo) === i).slice(0, 4).map(x => `<span class="placa">${marca(x)}</span>`).join('')}</span><span class="esc-nome"><b>Buscar escola</b><small>${contar1(l.length)}</small></span>${ic('busca')}`;
  $('.ach-fim .bt', achador).textContent = e && !e.slug ? 'Falar com a gente' : 'Ver turmas';
  const n = e ? TURMAS.filter(t => t.escola === e.k && atende(t)).length : 0;
  p.textContent = !e ? 'Escolha a escola' : !e.slug ? 'Turmas pelo WhatsApp' : n ? `${n} ${n > 1 ? 'turmas' : 'turma'} para ${ANOS_NOME[st.ano]}` : 'Sem turma para esse ano';
}
function verTurmas() {
  const e = TODAS.escolas.find(x => x.k === st.escola);
  if (e.slug) ir(e.slug, { ano: st.ano }); else abrirContato('maple', { ano: cap(ANOS_NOME[st.ano]) });
}
const escolheHome = depois => escolher(e => { st.escola = e.k; pintar(); if (depois) verTurmas(); else $('#campoEscola').focus(); });
if (achador) achador.onsubmit = e => { e.preventDefault(); if (st.escola) verTurmas(); else escolheHome(true); };

/* ---------- turmas da escola ---------- */
function pintarTurmas() {
  $$('[data-turmas]').forEach(s => {
    const k = s.dataset.turmas, l = TURMAS.filter(t => t.escola === k && (st.todos || atende(t))), nome = ANOS_NOME[st.ano];
    $$('.hora', s).forEach(h => { h.hidden = !(st.todos || atende(turma(h.dataset.turma))); });
    $$('.linha-mod', s).forEach(m => { m.hidden = !$('.hora:not([hidden])', m); });
    $$('[data-semana] > div', s).forEach(d => { $('.nada', d).hidden = !!$('.hora:not([hidden])', d); });
    const txt = st.todos ? `${l.length} turmas na unidade` : `${l.length || 'Nenhuma'} ${l.length === 1 || !l.length ? 'turma' : 'turmas'} para ${st.ano === 0 || st.ano === 10 ? '' : 'o '}${nome}`;
    $('[data-titulo]', s).textContent = txt; $('[data-todos]', s).hidden = st.todos; $('[data-vazio]', s).hidden = !!l.length;
    const sem = $('[data-modo="semana"]', s).getAttribute('aria-pressed') === 'true';
    $('[data-lista]', s).hidden = sem || !l.length; $('[data-semana]', s).hidden = !sem || !l.length;
    const p = $('[data-previa]', s.closest('[data-pagina]')); if (p) p.textContent = st.todos ? `${l.length} turmas no total` : txt;
  });
}
function pintar() { $$('[data-dir]').forEach(pintarDir); $$('.regua').forEach(r => r.pintar?.()); pintarBusca(); pintarTurmas(); }

/* ---------- valores e calculadora ---------- */
const calc = {};
function desenharCalc(el) {
  const k = el.dataset.calc, e = ESCOLAS[k], c = calc[k] ??= { n: 1, plano: 'mensal', g: 0 }, P = e.planos[c.g][c.plano], d = desconto(c.n), men = c.n * P.v, desc = men * d / 100, mat = c.n * P.mat;
  const f = (a, v, t, on) => `<button type="button" class="ficha" data-c="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  el.innerHTML = `<h3>Monte a sua conta</h3><div class="fx" role="group" aria-label="Plano">${f('plano', 'mensal', 'Plano mensal', c.plano === 'mensal')}${f('plano', 'anual', 'Plano anual', c.plano === 'anual')}</div>
    ${e.planos.length > 1 ? `<div class="grupos" role="group" aria-label="${e.escolheGrupo ? 'Vínculo com a escola' : 'Atividade'}">${e.planos.map((p, i) => f('g', i, p.grupo, i === c.g)).join('')}</div>` : ''}
    <p class="rot" id="nm-${k}">Quantas matrículas?</p><div class="passo-n" role="group" aria-labelledby="nm-${k}">${[1, 2, 3, 4].map(i => f('n', i, i, i === c.n)).join('')}</div>
    <dl class="conta"><dt>${c.n > 1 ? c.n + ' mensalidades' : 'Mensalidade'}</dt><dd>${reais(men)}</dd><dt>Desconto${d ? ` de ${d}%` : ''}</dt><dd>${d ? '-' + reais(desc) : 'com 2 ou mais'}</dd><dt>Matrícula, uma única vez</dt><dd>${reais(mat)}</dd>
    <dt class="tot">Primeiro mês</dt><dd class="tot">${reais(men - desc + mat)}</dd><dt>Nos meses seguintes</dt><dd>${reais(men - desc)}</dd></dl><p class="nota">Conta de referência, com o desconto aplicado sobre as mensalidades.</p>`;
  const s = el.closest('section'); $('[data-preco]', s).innerHTML = `<small>R$</small>${P.v}`;
  $('[data-preco-texto]', s).textContent = `Plano ${c.plano}, com matrícula de ${reais(P.mat)}${e.planos.length > 1 ? `. ${e.planos[c.g].grupo}.` : '.'}`;
}

/* ---------- índice de modalidades ---------- */
function vitrine(m) {
  const el = $('#ondeTem'); if (!el) return; const M = MODALIDADES[m];
  $$('[data-vitrine]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vitrine === m));
  const es = TODAS.escolas.filter(e => e.mods.includes(m)), LIM = 5;
  el.innerHTML = `<div class="vit-foto"><img src="${BASE}img/${M.foto}" alt="Aula de ${M.nome}" style="object-position:${M.foco}"></div><div class="vit-texto"><h3>${M.nome}</h3><p>${M.texto}</p><div class="onde">${es.length
    ? `<span>Tem turma em:</span>${es.slice(0, LIM).map(e => `<a class="ficha" href="${PROTO ? '#' + e.slug : BASE + e.slug + '/'}">${ESCOLAS[e.k].curto}</a>`).join('')}${es.length > LIM ? `<button type="button" class="ficha" data-dirmod="${m}">Ver as ${es.length} escolas</button>` : ''}`
    : `<span>Consulte a disponibilidade na sua escola.</span><button type="button" class="ficha" data-contato="aula" data-atividade="${M.nome}">Perguntar sobre ${M.nome.toLowerCase()}</button>`}</div></div>`;
}

/* ---------- formulário de inscrição ---------- */
const so = v => (v || '').replace(/\D/g, '');
const MASCARA = {
  cpf: v => { const d = so(v).slice(0, 11); return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join('.') + (d.length > 9 ? '-' + d.slice(9) : ''); },
  tel: v => { const d = so(v).slice(0, 11), c = d.length > 10 ? 7 : 6; return d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.slice(2, c)}${d.length > 6 ? '-' + d.slice(c) : ''}`; },
  cep: v => so(v).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2')
};
const cpfOk = v => { const d = so(v); if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false; const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += d[i] * (n + 1 - i); return s * 10 % 11 % 10; }; return dv(9) == d[9] && dv(10) == d[10]; };
const idade = iso => { const [a, m, d] = (iso || '').split('-').map(Number); if (!a || a < 1900) return null; const h = new Date(); return h.getFullYear() - a - (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d) ? 1 : 0); };
const TESTE = {
  nome: v => /\S+\s+\S+/.test((v || '').trim()) || 'Escreva nome e sobrenome.', cpf: v => cpfOk(v) || 'Confira o CPF, os números não batem.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim()) || 'Confira o e-mail.', tel: v => so(v).length >= 10 || 'Inclua o DDD e o número completo.',
  cep: v => so(v).length === 8 || 'O CEP tem 8 números.', nasc: v => { const i = idade(v); return (i !== null && i >= 0 && i < 19) || 'Confira a data de nascimento.'; },
  cheio: v => !!String(v ?? '').trim() || 'Preencha este campo.', um: v => !!v || 'Escolha uma opção.'
};
/* cada campo: chave, pergunta, teste (vazio = opcional), opções */
const SIM_NAO = [['Sim', 'Sim'], ['Não', 'Não']];
const c = (k, r, t, o = {}) => ({ k, r, t, ...o });
const pessoa = (p, w2) => [c(p + 'nome', 'Nome completo', 'nome', { w: 'c4', ac: 'name' }), c(p + 'cpf', 'CPF', 'cpf', { m: 'cpf', im: 'numeric', ph: '000.000.000-00', w: 'c2' })];
const contato = p => [c(p + 'email', 'E-mail', 'email', { type: 'email', ac: 'email', dica: 'A cobrança mensal chega neste endereço.' }), c(p + 'tel', 'Telefone', 'tel', { m: 'tel', im: 'tel', ac: 'tel', ph: '(61) 90000-0000' })];

const FORM = {
  aula: {
    passos: ['Turma e plano', 'Aluno', 'Responsável', 'Revisão'],
    telas: [
      { h: 'Escolha o plano', campos: f => { const t = turma(f.turma), e = ESCOLAS[t.escola]; return [
        ...(e.escolheGrupo ? [c('grupo', `O aluno estuda na ${e.curto}?`, 'um', { ops: [['0', 'Sim, é aluno da ' + e.curto], ['1', 'Não, é da comunidade']] })] : []),
        c('plano', 'Plano mensal ou anual?', 'um', { cartoes: ['mensal', 'anual'].map(p => { const P = precoDe({ ...f, d: { ...f.d, plano: p } }); return [p, 'Plano ' + p, `${reais(P.v)} por mês e matrícula de ${reais(P.mat)}`]; }) })]; },
        nota: 'No plano anual, o cancelamento tem multa de 20% sobre o valor total do curso.' },
      { h: 'Quem é o aluno?', campos: f => { const e = ESCOLAS[turma(f.turma).escola]; return [
        c('alunoNome', 'Nome completo do aluno', 'nome', { w: 'c6' }), c('alunoAno', 'Ano e turma do aluno', 'cheio', { ph: 'Exemplo: 3º ano B' }), c('alunoEscola', 'Escola e unidade do aluno', e.escolaObrigatoria ? 'cheio' : ''),
        c('irmaos', 'O aluno tem irmão matriculado em outra modalidade?', 'um', { ops: SIM_NAO }), c('irmaosTxt', 'Nome, turma e modalidade de cada irmão', 'cheio', { area: 1, w: 'c6', se: d => d.irmaos === 'Sim', dica: 'Duas matrículas dão 5% de desconto e três dão 10%.' }),
        c('info', 'Informações sobre o aluno que você julgue necessárias', '', { area: 1, w: 'c6' })]; } },
      { h: 'Quem é o responsável?', campos: () => [...pessoa('resp.'), ...contato('resp.'), c('resp.cep', 'CEP', 'cep', { m: 'cep', im: 'numeric', ac: 'postal-code', w: 'c2' }), c('resp.num', 'Número da residência', 'cheio', { w: 'c2' }), c('resp.bairro', 'Bairro', 'cheio', { w: 'c2' }), c('resp.cidade', 'Cidade', 'cheio', { w: 'c6', ac: 'address-level2' })] }
    ]
  },
  colonia: {
    passos: ['Período', 'Criança', 'Saúde', 'Responsáveis', 'Autorizações', 'Revisão'],
    telas: [
      { h: 'O que você quer contratar?', campos: f => { const C = COLONIAS[f.escola]; return [
        c('pacote', 'Período', 'um', { cartoes: C.valores.map(([n, v]) => [n, n, reais(v)]) }),
        c('dias', 'Quais dias?', 'cheio', { w: 'c6', ph: `Exemplo: ${C.datas[1]}`, se: d => /diária/.test(d.pacote || '') }),
        ...(C.sigma ? [c('unidade', 'De qual unidade é a criança?', 'um', { ops: ['Águas Claras', 'Asa Norte', 'Asa Sul', 'Convidado'].map(x => [x, x]) }), c('segunda', 'Tem interesse em uma segunda semana, de 7 a 11/7?', 'um', { ops: SIM_NAO })] : [])]; } },
      { h: 'Quem é a criança?', campos: () => [c('alunoNome', 'Nome completo', 'nome', { w: 'c4' }), c('nasc', 'Data de nascimento', 'nasc', { type: 'date', w: 'c2' }), c('alunoAno', 'Série ou ano escolar', 'cheio', { w: 'c6' }),
        c('sexo', 'Sexo', 'um', { ops: [['Feminino', 'Feminino'], ['Masculino', 'Masculino']] }), c('camiseta', 'Tamanho da camiseta', 'um', { ops: [4, 6, 8, 10, 12, 14].map(x => [x + ' anos', x + ' anos']) }),
        c('irmaos', 'Tem irmãos na colônia?', 'um', { ops: SIM_NAO }), c('irmaosTxt', 'Nome completo dos irmãos', 'cheio', { area: 1, w: 'c6', se: d => d.irmaos === 'Sim' })] },
      { h: 'Saúde e alimentação', campos: () => [c('remedio', 'Toma remédio controlado regularmente?', 'um', { ops: SIM_NAO }), c('remedioTxt', 'Quais remédios e com que frequência?', 'cheio', { area: 1, w: 'c6', se: d => d.remedio === 'Sim' }),
        c('alergia', 'Tem alguma alergia?', 'um', { ops: SIM_NAO }), c('alergiaTxt', 'Quais alergias?', 'cheio', { w: 'c6', se: d => d.alergia === 'Sim' }), c('restricao', 'Tem restrição alimentar?', 'um', { ops: SIM_NAO }), c('restricaoTxt', 'Qual restrição?', 'cheio', { w: 'c6', se: d => d.restricao === 'Sim' }),
        c('sangue', 'Tipo sanguíneo e fator Rh', ''), c('plano', 'Plano de saúde', 'cheio', { ph: 'Se não tiver, escreva "não tem"' }), c('emergencia', 'Contatos para emergência', 'cheio', { area: 1, w: 'c6', ph: 'Nome e telefone de cada pessoa' }), c('lanches', 'Quais lanches a criança prefere?', 'cheio', { w: 'c6' })] },
      { h: 'Quem são os responsáveis?', campos: f => [...pessoa('resp.'), c('resp.parentesco', 'Grau de parentesco', 'cheio', { w: 'c2' }), c('resp.end', 'Endereço', 'cheio', { w: 'c4', ac: 'street-address' }), c('resp.cep', 'CEP', 'cep', { m: 'cep', im: 'numeric', w: 'c2' }), { ...contato('resp.')[0], dica: '', w: 'c4' }, contato('resp.')[1],
        c('cobranca', 'E-mail para receber a cobrança', '', { type: 'email', dica: 'Deixe em branco para usar o e-mail acima.' }),
        c('tem2', 'Há um segundo responsável?', 'um', { ops: SIM_NAO }), ...[c('resp2.nome', 'Nome do segundo responsável', 'nome', { w: 'c4' }), c('resp2.parentesco', 'Grau de parentesco', 'cheio', { w: 'c2' }), c('resp2.end', 'Endereço', 'cheio', { w: 'c4' }), c('resp2.cep', 'CEP', 'cep', { m: 'cep', im: 'numeric', w: 'c2' }), c('resp2.email', 'E-mail', 'email', { type: 'email' }), c('resp2.tel', 'Telefone', 'tel', { m: 'tel', im: 'tel' })].map(x => ({ ...x, se: d => d.tem2 === 'Sim' }))] },
      { h: 'Retirada e autorizações', campos: () => [c('retira', 'Quem pode retirar a criança?', 'cheio', { area: 1, w: 'c6', ph: 'Nome e RG de cada pessoa' }), c('obs', 'Observações sobre a criança', '', { area: 1, w: 'c6' }), c('imagem', 'Autoriza o uso de imagens da criança nas redes sociais?', 'um', { ops: [['Sim', 'Sim, autorizo'], ['Não', 'Não autorizo']] })] }
    ]
  }
};
const pega = (d, k) => k.split('.').reduce((o, p) => o?.[p], d);
const poe = (d, k, v) => { const p = k.split('.'), u = p.pop(); p.reduce((o, q) => o[q] ??= {}, d)[u] = v; };
const precoDe = f => { const t = turma(f.turma), e = ESCOLAS[t.escola]; return e.planos[e.escolheGrupo ? +(f.d.grupo || 0) : planoDe(t.escola, t.mod)][f.d.plano || 'mensal']; };
const camposDe = (f, i) => FORM[f.tipo].telas[i].campos(f).filter(x => !x.se || x.se(f.d));
function abrirFicha(f) { const igual = st.ficha && !st.ficha.fim && st.ficha.tipo === f.tipo; st.ficha = { passo: 0, d: igual ? st.ficha.d : {}, fim: false, aceite: {}, ...f }; if (f.tipo === 'aula') { const e = ESCOLAS[turma(f.turma).escola]; st.ficha.d.alunoEscola ||= e.escolheGrupo ? '' : `${e.nome}${e.nome.includes(e.unidade) ? '' : ', ' + e.unidade}`; delete st.ficha.d.grupo; } else delete st.ficha.d.pacote; }

function desenharCampo(f, x) {
  const id = 'f-' + x.k.replace('.', '-'), v = pega(f.d, x.k) ?? '', opc = x.t ? '' : ' <small>(opcional)</small>', e = `<p class="erro" id="${id}-e" data-e="${x.k}"></p>`;
  if (x.ops) return `<div class="c c6"><span class="rot" id="${id}-r">${x.r}</span><div class="fx" role="radiogroup" aria-labelledby="${id}-r">${x.ops.map(([a, b]) => `<button type="button" class="ficha" role="radio" data-f="${x.k}" data-v="${esc(a)}" aria-checked="${v === a}">${b}</button>`).join('')}</div>${e}</div>`;
  if (x.cartoes) return `<div class="c c6"><span class="rot" id="${id}-r">${x.r}</span><div class="escolha" role="radiogroup" aria-labelledby="${id}-r">${x.cartoes.map(([a, b, d]) => `<button type="button" class="op" role="radio" data-f="${x.k}" data-v="${esc(a)}" aria-checked="${v === a}"><b>${b}</b><small>${d}</small></button>`).join('')}</div>${e}</div>`;
  const at = `id="${id}" data-k="${x.k}" class="ent" ${x.m ? `data-m="${x.m}"` : ''} aria-describedby="${id}-e" autocomplete="${x.ac || 'off'}" placeholder="${esc(x.ph)}"`;
  return `<div class="c ${x.w || ''}"><label for="${id}">${x.r}${opc}</label>${x.area ? `<textarea ${at}>${esc(v)}</textarea>` : `<input ${at} type="${x.type || 'text'}" ${x.im ? `inputmode="${x.im}"` : ''} value="${esc(v)}">`}${e}${x.dica ? `<p class="dica">${x.dica}</p>` : ''}</div>`;
}
function resumo(f) {
  if (f.tipo === 'colonia') { const C = COLONIAS[f.escola], v = C.valores.find(x => x[0] === f.d.pacote); return `<aside class="resumo" aria-label="Resumo"><h3>Sua inscrição</h3><ul><li><b>Colônia de férias</b>${C.nome}<br>${C.periodo}</li></ul>${v ? `<dl class="conta"><dt>${v[0]}</dt><dd class="tot2">${reais(v[1])}</dd></dl>` : ''}</aside>`; }
  const t = turma(f.turma), e = ESCOLAS[t.escola], pronto = f.d.plano && (!e.escolheGrupo || f.d.grupo), P = pronto && precoDe(f);
  return `<aside class="resumo" aria-label="Resumo"><h3>Sua inscrição</h3><ul><li><b>${t.nome}</b>${e.nome}<br>${cap(horario(t))}<br>${t.publico}</li></ul>${P ? `<dl class="conta"><dt>Mensalidade</dt><dd>${reais(P.v)}</dd><dt>Matrícula</dt><dd>${reais(P.mat)}</dd><dt class="tot">Primeiro mês</dt><dd class="tot">${reais(P.v + P.mat)}</dd></dl>` : ''}</aside>`;
}
const voltaSlug = f => (f.tipo === 'aula' ? ESCOLAS[turma(f.turma).escola] : COLONIAS[f.escola]).slug;
function desenharFicha(focar = true) {
  const el = $('#ficha'); if (!el) return; const f = st.ficha;
  if (!f) {
    el.innerHTML = `<div class="folha"><h1 tabindex="-1">Em qual escola?</h1><p class="lead">Escolha a unidade para ver as turmas e fazer a inscrição.</p><div id="insLista"></div><button type="button" class="bt linha" data-ir="colonia-de-ferias-unidades">Quero a colônia de férias</button></div>`;
    seletor($('#insLista'), TODAS.escolas, abreEscola, { t: 'Não achei minha escola', f: () => abrirContato('recomendar') });
  } else if (f.fim) {
    const T = f.tipo === 'aula' ? turma(f.turma) : null, C = T ? null : COLONIAS[f.escola], tel = T ? TEL[ESCOLAS[T.escola].tel] : TEL[C.tel];
    const msg = T ? `Olá! Preenchi a inscrição pelo site: ${T.nome}, ${ESCOLAS[T.escola].nome}, ${horario(T)}. Plano ${f.d.plano}.` : `Olá! Preenchi a inscrição da colônia de férias pelo site: ${C.nome}, ${f.d.pacote}.`;
    el.innerHTML = `<div class="folha fim">${SELO}<h1 tabindex="-1">${f.pedido ? 'Inscrição enviada' : 'Inscrição preenchida'}</h1><p>${esc((f.d.alunoNome || '').trim().split(' ')[0])}, ${T ? `${T.nome}, ${ESCOLAS[T.escola].nome}` : `colônia de férias ${C.nome}`}.</p><p class="nota">${f.pedido ? `Número da inscrição: ${esc(f.pedido)}` : 'Protótipo: os dados não foram enviados nem guardados.'}</p>
      <div class="fx"><a class="bt forte" target="_blank" rel="noopener" href="${esc(zap(tel, msg))}">${ic('zap')}Ir para o WhatsApp</a><button type="button" class="bt linha" data-ficha="refazer">${ic('refaz')}Refazer o formulário</button></div></div>`;
  } else {
    const F = FORM[f.tipo], rev = f.passo === F.telas.length, T = F.telas[f.passo];
    const corpo = rev ? telaRevisao(f) : `<h1 tabindex="-1">${T.h}</h1><div class="campos">${camposDe(f, f.passo).map(x => desenharCampo(f, x)).join('')}</div>${T.nota ? `<p class="nota">${T.nota}</p>` : ''}`;
    el.innerHTML = `<div class="mt-topo"><button type="button" class="bt solto" data-ficha="sair">${ic('volta')}${f.tipo === 'aula' ? 'Trocar de turma' : 'Voltar para a colônia'}</button>${DESTINO && !PROTO || rev || !f.passo ? '' : '<button type="button" class="bt solto" data-ficha="exemplo">Preencher com dados de exemplo</button>'}</div>${DESTINO ? '' : '<p class="nota demo">Página de demonstração: a inscrição não é enviada. Use dados de exemplo.</p>'}
      <ol class="passos" style="--n:${F.passos.length}">${F.passos.map((p, i) => `<li class="${i < f.passo ? 'feito' : i === f.passo ? 'agora' : ''}" ${i === f.passo ? 'aria-current="step"' : ''}>${p}</li>`).join('')}</ol>
      <div class="mt-grade"><form class="folha" novalidate>${corpo}<div class="pe">${f.passo ? '<button type="button" class="bt linha" data-ficha="volta">Voltar</button>' : '<span></span>'}<button class="bt forte">${rev ? 'Concluir inscrição' : 'Continuar'}</button></div></form>${resumo(f)}</div>`;
  }
  if (focar) { scrollTo({ top: 0, behavior: 'instant' }); $('h1', el).focus({ preventScroll: true }); }
}
function telaRevisao(f) {
  const F = FORM[f.tipo], val = x => { const v = pega(f.d, x.k); if (!v) return ''; const o = (x.ops || x.cartoes)?.find(q => q[0] === v); return o ? o[1] : x.type === 'date' ? v.split('-').reverse().join('/') : v; };
  const con = f.tipo === 'aula' ? ESCOLAS[turma(f.turma).escola].contrato : '';
  return `<h1 tabindex="-1">Confira os dados</h1><div class="revs">${F.telas.map((T, i) => `<div class="rev-b"><div class="rev-t"><h2>${F.passos[i]}</h2><button type="button" class="bt solto" data-passo="${i}">Editar</button></div><dl>${camposDe(f, i).filter(x => val(x)).map(x => `<div><dt>${x.r.replace('?', '')}</dt><dd>${esc(val(x))}</dd></div>`).join('')}</dl></div>`).join('')}</div>
    ${con ? `<label class="aceite"><input type="checkbox" data-ok="contrato" ${f.aceite.contrato ? 'checked' : ''}><span>Li o <a href="${con}" target="_blank" rel="noopener">contrato de prestação de serviços</a> e estou de acordo.</span></label>` : ''}
    <label class="aceite"><input type="checkbox" data-ok="dados" ${f.aceite.dados ? 'checked' : ''}><span>Sou responsável legal e autorizo o uso destes dados para a inscrição e as aulas.</span></label><p class="erro" id="erroOk" role="alert"></p>`;
}
function validarFicha() {
  const f = st.ficha; let primeiro;
  if (f.passo === FORM[f.tipo].telas.length) { const falta = $$('#ficha [data-ok]').find(x => !x.checked); $('#erroOk').textContent = falta ? 'Marque as caixas acima para concluir.' : ''; falta?.focus(); return !falta; }
  camposDe(f, f.passo).forEach(x => {
    const v = pega(f.d, x.k), r = x.t ? TESTE[x.t](v) : x.type === 'email' && v ? TESTE.email(v) : true, ok = r === true;
    $(`#ficha [data-e="${x.k}"]`).textContent = ok ? '' : r; const a = $(`#ficha [data-k="${x.k}"]`) || $(`#ficha [data-f="${x.k}"]`);
    if (a.dataset.k) a.setAttribute('aria-invalid', !ok); if (!ok) primeiro ??= a;
  });
  primeiro?.focus(); return !primeiro;
}
const DESTINO = '';
async function enviar(f) {
  const falha = 'Não foi possível enviar agora. Suas respostas continuam aqui: tente de novo em alguns minutos.';
  try {
    const r = await fetch(DESTINO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000), body: JSON.stringify({ tipo: f.tipo, turma: f.turma, escola: f.escola, d: f.d, aceite: f.aceite, site: '' }) });
    const j = await r.json();
    if (r.status === 422) return 'Confira estes dados: ' + (j.erros || []).join(' ');
    if (r.status === 409) return j.mensagem;
    if (!r.ok || !j.pedido) return falha;
    f.pedido = j.pedido; return '';
  } catch { return falha; }
}
const EXEMPLO = { alunoNome: 'Aluno de Exemplo', alunoAno: '3º ano B', alunoEscola: 'Escola de Exemplo', irmaos: 'Não', nasc: `${new Date().getFullYear() - 8}-03-10`, sexo: 'Feminino', camiseta: '8 anos', remedio: 'Não', alergia: 'Não', restricao: 'Não', plano: 'Não tem', emergencia: 'Contato de Exemplo, (61) 90000-0001', lanches: 'Fruta e pão de queijo', 'resp.nome': 'Responsável de Exemplo', 'resp.cpf': '111.444.777-35', 'resp.email': 'responsavel@example.com', 'resp.tel': '(61) 90000-0000', 'resp.cep': '70000-000', 'resp.num': '10', 'resp.bairro': 'Bairro de Exemplo', 'resp.cidade': 'Brasília', 'resp.parentesco': 'Mãe', 'resp.end': 'Rua de Exemplo, 10', tem2: 'Não', retira: 'Pessoa de Exemplo, RG 0000000', imagem: 'Não' };
const FICHA = {
  sair() { ir(voltaSlug(st.ficha)); }, volta() { st.ficha.passo--; desenharFicha(); },
  exemplo() { camposDe(st.ficha, st.ficha.passo).forEach(x => { if (EXEMPLO[x.k] && !pega(st.ficha.d, x.k)) poe(st.ficha.d, x.k, EXEMPLO[x.k]); }); desenharFicha(false); },
  refazer() { const f = st.ficha; st.ficha = null; abrirFicha(f.tipo === 'aula' ? { tipo: 'aula', turma: f.turma } : { tipo: 'colonia', escola: f.escola }); desenharFicha(); }
};
const ficha = $('#ficha');
if (ficha) {
  ficha.addEventListener('input', e => { const t = e.target; if (t.dataset.m) t.value = MASCARA[t.dataset.m](t.value); if (t.dataset.k) { poe(st.ficha.d, t.dataset.k, t.value); if (t.getAttribute('aria-invalid') === 'true') { t.setAttribute('aria-invalid', 'false'); $('#' + t.id + '-e').textContent = ''; } } });
  ficha.addEventListener('change', e => { if (e.target.dataset.ok) { st.ficha.aceite[e.target.dataset.ok] = e.target.checked; $('#erroOk').textContent = ''; } });
  ficha.addEventListener('submit', async e => {
    e.preventDefault(); if (!validarFicha()) return;
    const f = st.ficha; if (f.passo < FORM[f.tipo].telas.length) { f.passo++; return desenharFicha(); }
    const bt = $('.pe .forte', ficha); if (bt.disabled) return;
    if (DESTINO) {
      bt.disabled = true; bt.textContent = 'Enviando...';
      const erro = await enviar(f); if (erro) { bt.disabled = false; bt.textContent = 'Concluir inscrição'; $('#erroOk').textContent = erro; return; }
    }
    f.fim = true; desenharFicha();
  });
}

/* ---------- formulário de contato, muda conforme as respostas ---------- */
const lista = l => l.map(x => [x, x]);
const CT = {
  quem: { p: 'Como a gente pode ajudar?', ops: [['aula', 'Quero uma aula para meu filho'], ['aluno', 'Meu filho já é aluno'], ['colonia', 'Quero saber da colônia de férias'], ['recomendar', 'Quero recomendar minha escola'], ['levar', 'Quero a Performance na escola em que trabalho']] },
  escola: { p: 'Qual é a escola?', sel: () => TODAS.escolas, extra: 'Outra escola' },
  ano: { p: 'Em que ano o aluno está?', ops: lista(['Educação infantil', '1º ao 5º ano', '6º ao 9º ano', 'Ensino médio']) },
  atividade: { p: 'Qual atividade interessa?', ph: 'Exemplo: futsal ou balé' },
  assunto: { p: 'Sobre o que você quer falar?', ops: lista(['Troca de turma ou atividade', 'Pagamento', 'Cancelamento', 'Outro assunto']) },
  unidade: { p: 'Qual unidade da colônia?', sel: () => TODAS.colonias, extra: 'Ainda não sei' },
  nomeEscola: { p: 'Qual é o nome da escola?', ph: 'Nome da escola' },
  nome: { p: 'Como você se chama?', ph: 'Seu nome', ac: 'name' }, email: { p: 'Qual é o seu e-mail?', ph: 'nome@exemplo.com', ac: 'email', type: 'email', t: 'email' },
  tel: { p: 'Qual é o seu telefone?', ph: '(61) 90000-0000', ac: 'tel', m: 1, t: 'tel' }
};
const ROTA = { aula: ['escola', 'ano', 'atividade', 'nome', 'tel'], maple: ['ano', 'atividade', 'nome', 'tel'], aluno: ['escola', 'assunto', 'nome', 'tel'], unidade: ['assunto', 'nome', 'tel'], colonia: ['unidade', 'nome', 'tel'], recomendar: ['nomeEscola', 'nome', 'tel'], levar: ['nome', 'email', 'tel', 'nomeEscola'] };
const TITULO = { aula: 'Quero uma aula para meu filho', maple: 'Quero inscrever meu filho em uma aula na MapleBear Sudoeste', aluno: 'Meu filho já é aluno', unidade: 'Quero falar com a unidade', colonia: 'Quero saber mais sobre a colônia de férias', recomendar: 'Quero recomendar minha escola', levar: 'Quero oferecer atividades extracurriculares na minha escola' };
const dlg = $('#contato'), rota = () => { const x = st.ct; return [...(x.fixo ? [] : ['quem']), ...(ROTA[x.r.quem] || ['nome', 'tel'])].filter(k => !x.dado.includes(k)); };
function abrirContato(quem, extra = {}, tel) { st.ct = { i: 0, fixo: !!quem, dado: Object.keys(extra), tel, r: { ...(quem ? { quem } : {}), ...extra } }; desenharContato(); if (!dlg.open) dlg.showModal(); $('h2', dlg).focus(); }
function numero(x) {
  if (x.tel) return TEL[x.tel]; if (x.r.assunto === 'Pagamento' || x.r.quem === 'recomendar') return TEL.financeiro; if (x.r.quem === 'colonia') return TEL.segundo;
  const e = Object.values(ESCOLAS).find(q => q.nome === x.r.escola); return TEL[e ? e.tel : 'principal'];
}
function desenharContato() {
  const x = st.ct, r = rota(), fecha = `<button type="button" class="fecha" data-ct="fecha" aria-label="Fechar">${ic('x')}</button>`;
  if (x.i >= r.length) {
    const L = { escola: 'Escola', ano: 'Ano', atividade: 'Atividade', assunto: 'Assunto', unidade: 'Unidade', nomeEscola: 'Escola', nome: 'Nome', email: 'E-mail', tel: 'Telefone' };
    const msg = `Olá! Vim pelo site da Performance. ${TITULO[x.r.quem]}.\n` + Object.keys(L).filter(k => x.r[k]).map(k => `${L[k]}: ${x.r[k]}`).join('\n');
    dlg.innerHTML = `<div class="ct">${fecha}<div class="fim">${SELO}<h2 id="ctTitulo" tabindex="-1">Tudo certo, ${esc(x.r.nome.trim().split(' ')[0])}</h2><p>Suas respostas já vão escritas na mensagem. É só enviar no WhatsApp.</p><div class="fx"><a class="bt forte" target="_blank" rel="noopener" href="${esc(zap(numero(x), msg))}">${ic('zap')}Ir para o WhatsApp</a><button type="button" class="bt linha" data-ct="refaz">${ic('refaz')}Refazer o formulário</button></div></div></div>`; return;
  }
  const k = r[x.i], q = CT[k], v = x.r[k];
  dlg.innerHTML = `<form class="ct" novalidate>${fecha}<div class="prog"><i style="transform:scaleX(${(x.i + 1) / (r.length + 1)})"></i></div><h2 id="ctTitulo" tabindex="-1">${q.p}</h2>${q.ops ? `<div class="ops">${q.ops.map(([a, b]) => `<button type="button" class="ficha" data-op="${esc(a)}" aria-pressed="${v === a}">${b}</button>`).join('')}</div>`
    : q.sel ? '<div id="ctLista"></div>' : `<input class="ent" id="ct-${k}" aria-labelledby="ctTitulo" aria-describedby="ctErro" placeholder="${q.ph}" autocomplete="${q.ac || 'off'}" type="${q.type || 'text'}" ${q.m ? 'inputmode="tel" data-m="1"' : ''} value="${esc(v)}">`}<p class="erro" id="ctErro" role="alert"></p>
    <div class="pe">${x.i ? '<button type="button" class="bt solto" data-ct="volta">Voltar</button>' : '<span></span>'}${q.ops || q.sel ? '' : '<button class="bt forte">Continuar</button>'}</div></form>`;
  if (q.sel) { const vai = n => { x.r[k] = n; andar(1); }; seletor($('#ctLista'), q.sel(), e => vai(e.nome), { t: q.extra, f: () => vai(q.extra) }); }
}
const andar = d => { st.ct.i += d; desenharContato(); ($('.ct > input', dlg) || $('h2', dlg)).focus(); };
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close(); const a = e.target.closest('[data-ct]')?.dataset.ct, o = e.target.closest('[data-op]');
  if (a === 'fecha') dlg.close(); if (a === 'volta') andar(-1);
  if (a === 'refaz') { const x = st.ct; abrirContato(x.fixo ? x.r.quem : '', Object.fromEntries(x.dado.map(k => [k, x.r[k]])), x.tel); }
  if (o) { st.ct.r[rota()[st.ct.i]] = o.dataset.op; andar(1); }
});
dlg.addEventListener('input', e => { if (e.target.dataset.m) e.target.value = MASCARA.tel(e.target.value); st.ct.r[rota()[st.ct.i]] = e.target.value; });
dlg.addEventListener('submit', e => { e.preventDefault(); const k = rota()[st.ct.i]; if (CT[k].sel || CT[k].ops) return; const r = TESTE[CT[k].t || 'cheio'](st.ct.r[k]); if (r !== true) { $('#ctErro').textContent = r; $('input', dlg)?.focus(); return; } andar(1); });

/* ---------- cliques ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('a,button'); if (!b || dlg.contains(b)) return; const d = b.dataset;
  if (b.closest('#menu, .logo')) { $('#menu').classList.remove('on'); $('#btMenu').setAttribute('aria-expanded', 'false'); }
  if (b.id === 'btMenu') { const on = $('#menu').classList.toggle('on'); b.setAttribute('aria-expanded', on); return; }
  if (d.escolher) { e.preventDefault(); return d.escolher === 'home' ? escolheHome() : escolher(abreEscola); }
  if (d.dirmod) { st.dir.escolas = { ...novo().dir.escolas, mod: d.dirmod }; pintar(); $('#escolas').scrollIntoView(); return; }
  if ('contato' in d) return abrirContato(d.contato, { ...(d.escola ? { escola: ESCOLAS[d.escola].nome } : {}), ...(d.atividade ? { atividade: d.atividade } : {}) }, d.tel);
  if (PROTO && d.turma) { e.preventDefault(); return ir('inscricao', { turma: d.turma }); }
  if (PROTO && d.colonia) { e.preventDefault(); return ir('inscricao', { colonia: d.colonia }); }
  if (PROTO && b.hash && b.getAttribute('href') === location.hash) { e.preventDefault(); return mostrar(); }
  if (d.rola) { e.preventDefault(); const s = $('.turmas', b.closest('[data-pagina]')); s.scrollIntoView(); $('h2', s).focus({ preventScroll: true }); return; }
  if (d.modo) { $$('[data-modo]', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); return pintarTurmas(); }
  if ('todos' in d || 'todos2' in d) { st.todos = true; return pintar(); }
  if (d.vitrine) { vitrine(d.vitrine); if (matchMedia('(max-width: 1020px)').matches) $('#ondeTem').scrollIntoView({ block: 'center' }); return; }
  if (d.c) { const el = b.closest('[data-calc]'), k = el.dataset.calc; calc[k][d.c] = d.c === 'plano' ? d.v : +d.v; desenharCalc(el); return $(`[data-c="${d.c}"][data-v="${d.v}"]`, el).focus({ preventScroll: true }); }
  if (d.grupo) { const s = b.closest('[data-prog]'); $$('[data-grupo]', s).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-tab]', s).forEach(t => { t.hidden = t.dataset.tab !== d.grupo; }); return; }
  if (d.dia) { const s = b.closest('[data-prog]'); $$('[data-dia]', s).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-tab]', s).forEach(t => { t.dataset.d = d.dia; }); return; }
  if (d.ir) return ir(d.ir);
  if (d.ficha) return FICHA[d.ficha]();
  if (d.passo) { st.ficha.passo = +d.passo; return desenharFicha(); }
  if (d.f) { poe(st.ficha.d, d.f, d.v); const s = `[data-f="${d.f}"][data-v="${CSS.escape(d.v)}"]`; desenharFicha(false); $(s)?.focus({ preventScroll: true }); }
});
const trocaFoto = li => { $$('.por-lista li').forEach(x => x.classList.toggle('on', x === li)); $$('#porFoto img').forEach((x, i) => x.classList.toggle('on', i === +li.dataset.por)); };
$$('.por-lista li').forEach(li => { li.onpointerenter = () => trocaFoto(li); });

/* ---------- entrada das seções e contadores ---------- */
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
function contar(el) {
  const n = +el.dataset.conta, fim = el.dataset.fim || ''; if (calmo) return; const t0 = performance.now();
  const passo = t => { const p = Math.min(1, (t - t0) / 1400), v = Math.round(n * (1 - (1 - p) ** 4)); el.textContent = '+' + v + fim; if (p < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo);
}
const olho = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { olho.unobserve(x.target); x.target.classList.add('visto'); $$('[data-conta]', x.target).forEach(contar); } }), { rootMargin: '0px 0px -8% 0px' });
function observar() { $$('.surge:not(.visto)', pagina()).forEach(x => olho.observe(x)); }

/* ---------- início ---------- */
$$('.regua').forEach(montarRegua); $$('[data-dir]').forEach(montarDir); $$('[data-calc]').forEach(desenharCalc); vitrine('futsal');
function comecar(s) {
  if (s?.st) st = { ...novo(), ...s.st };
  const q = Object.fromEntries(new URLSearchParams(location.search)); if (!PROTO) aplicar(q);
  if (PROTO) mostrar(); else { if (ficha) desenharFicha(false); pintar(); observar(); }
}
if (PROTO) addEventListener('hashchange', mostrar);
window.claude?.hot?.snapshot?.(() => ({ st }));
window.claude?.hot?.ready ? window.claude.hot.ready(comecar) : comecar(window.claude?.hot?.data);
}
