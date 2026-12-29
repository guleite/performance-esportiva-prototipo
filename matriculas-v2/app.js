{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 });
const hora = h => h.replace(':00', 'h').replace(':', 'h').replace(/^0/, '');
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const nomeDias = d => { const t = juntar(d.map(x => DIAS[x].toLowerCase())); return t[0].toUpperCase() + t.slice(1); };
const condo = id => CONDOMINIOS.find(c => c.id === id), turma = id => TURMAS.find(t => t.id === id);
const faixa = t => `${t.min} a ${t.max} anos`;
const periodo = t => { const h = +t.ini.slice(0, 2); return h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite'; };
const PERIODOS = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };
const zap = txt => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}`;

/* ---------- estado ---------- */
const novo = () => ({
  condo: '', idade: 7, todas: false, mod: '', dias: [], per: '', modo: 'lista', sel: '', vitrine: 'futsal',
  passo: 0, atual: 0, itens: [], resp: { mora: 'sim' }, pg: 'pix', aceite: {}, pedido: '', ct: null
});
let st = novo();
window.claude?.hot?.snapshot?.(() => ({ st, naMatricula: !$('#matricula').hidden }));

/* ---------- busca de condomínio ---------- */
function montarCombo(alvo) {
  const k = alvo.dataset.combo;
  alvo.innerHTML = `${ic('busca')}<input id="condo${k}" role="combobox" aria-expanded="false" aria-controls="lista${k}" aria-autocomplete="list" autocomplete="off" placeholder="Digite o nome ou o bairro">
    <button type="button" class="limpa" aria-label="Limpar condomínio">${ic('x')}</button><ul id="lista${k}" role="listbox" aria-label="Condomínios" hidden></ul>`;
  const inp = $('input', alvo), ul = $('ul', alvo), x = $('.limpa', alvo);
  let pos = -1, ops = [];
  const mostrar = () => { inp.value = st.condo ? condo(st.condo).nome : ''; x.hidden = !st.condo; };
  const fechar = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); pos = -1; };
  const marca = (t, q) => { const i = q ? semAcento(t).indexOf(q) : -1; return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
  const abrir = filtro => {
    const q = semAcento(filtro ? inp.value.trim() : '');
    ops = CONDOMINIOS.filter(c => semAcento(c.nome + ' ' + c.bairro).includes(q));
    ul.innerHTML = ops.length ? ops.map((c, i) => `<li role="option" id="op${k}${i}" data-id="${c.id}" aria-selected="false">${marca(c.nome, q)}<small>${marca(c.bairro, q)}</small></li>`).join('')
      : `<li class="vazio">Não encontramos esse condomínio.<br><button type="button" class="bt solto" data-contato="levar">Quero aulas no meu</button></li>`;
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); pos = -1;
  };
  const escolher = id => { st.condo = id; st.mod = ''; st.sel = ''; fechar(); atualizar(); };
  inp.onfocus = () => { inp.select(); abrir(false); };
  inp.onclick = () => ul.hidden && abrir(false);
  inp.oninput = () => abrir(true);
  inp.onblur = () => setTimeout(() => { if (!alvo.contains(document.activeElement)) { fechar(); mostrar(); } }, 160);
  inp.onkeydown = e => {
    if (e.key === 'Escape') { fechar(); mostrar(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (ul.hidden) return abrir(false); if (!ops.length) return;
      pos = (pos + (e.key === 'ArrowDown' ? 1 : -1) + ops.length) % ops.length;
      $$('li', ul).forEach((l, i) => l.setAttribute('aria-selected', i === pos));
      inp.setAttribute('aria-activedescendant', `op${k}${pos}`); $$('li', ul)[pos].scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter' && !ul.hidden) { e.preventDefault(); const o = ops[pos] || (ops.length === 1 && ops[0]); if (o) escolher(o.id); }
  };
  ul.onmousedown = e => { const li = e.target.closest('[data-id]'); if (li) { e.preventDefault(); escolher(li.dataset.id); inp.blur(); } };
  x.onclick = () => { st.condo = ''; st.sel = ''; st.mod = ''; atualizar(); inp.focus(); };
  alvo.atualizar = mostrar; mostrar();
}

/* ---------- régua de idade ---------- */
const MIN = 3, MAX = 17;
function montarRegua(alvo) {
  const k = alvo.dataset.regua, p = a => (a - MIN) / (MAX - MIN) * 100;
  let m = ''; for (let a = MIN; a <= MAX; a++) m += `<span class="m" data-a="${a}" style="left:${p(a)}%"><i></i><b>${a}</b></span>`;
  alvo.innerHTML = `<div class="marcas" aria-hidden="true">${m}</div><input type="range" id="idade${k}" min="${MIN}" max="${MAX}" step="1"><output for="idade${k}"></output>`;
  const inp = $('input', alvo), out = $('output', alvo);
  inp.oninput = () => { st.idade = +inp.value; st.todas = false; st.sel = ''; atualizar(); };
  alvo.atualizar = () => {
    const base = TURMAS.filter(t => !st.condo || t.condo === st.condo), n = a => base.filter(t => a >= t.min && a <= t.max).length;
    const maior = Math.max(...Array.from({ length: MAX - MIN + 1 }, (_, i) => n(MIN + i)), 1);
    $$('.m', alvo).forEach(e => { const a = +e.dataset.a; $('i', e).style.setProperty('--v', n(a) / maior); e.classList.toggle('on', a === st.idade); });
    inp.value = st.idade; inp.setAttribute('aria-valuetext', `${st.idade} anos, ${n(st.idade)} turmas`);
    out.value = st.idade; out.style.left = `calc(var(--t)/2 + (100% - var(--t))*${(st.idade - MIN) / (MAX - MIN)})`;
  };
  alvo.atualizar();
}

/* ---------- filtros e resultado ---------- */
const naIdade = t => st.todas || (st.idade >= t.min && st.idade <= t.max);
const doCondo = () => TURMAS.filter(t => t.condo === st.condo && naIdade(t));
const filtradas = () => doCondo().filter(t => (!st.mod || t.mod === st.mod) && (!st.dias.length || t.dias.some(d => st.dias.includes(d))) && (!st.per || periodo(t) === st.per));

function desenharFiltros() {
  const f = $('#filtros');
  f.innerHTML = `<div><label class="rot" for="condoB">Condomínio</label><div class="combo" data-combo="B"></div></div>
    <div><label class="rot" for="idadeB">Idade do aluno</label><div class="regua" data-regua="B"></div>
      <label class="todas"><input type="checkbox" id="todas"> Mostrar turmas de todas as idades</label></div>
    <div><span class="rot" id="rDias">Dias da semana</span><div class="fx" role="group" aria-labelledby="rDias">${DIAS.map((d, i) => `<button type="button" class="ficha" data-dia="${i}">${d}</button>`).join('')}</div></div>
    <div><span class="rot" id="rPer">Período</span><div class="fx" role="group" aria-labelledby="rPer">${Object.entries(PERIODOS).map(([k, n]) => `<button type="button" class="ficha" data-per="${k}">${n}</button>`).join('')}</div></div>
    <div class="fil-mod"><span class="rot" id="rMod">Aula</span><div class="fx" role="group" aria-labelledby="rMod" id="fxMod"></div></div>`;
  montarCombo($('[data-combo]', f)); montarRegua($('[data-regua]', f));
  $('#todas').onchange = e => { st.todas = e.target.checked; st.sel = ''; atualizar(); };
}

const vagas = t => t.vagas === 0 ? '<span class="vg">Turma cheia, entrar na lista de espera</span>'
  : `<span class="vg ${t.vagas < 4 ? 'pouca' : ''}">${t.vagas < 4 ? 'Últimas ' : ''}${t.vagas} vagas</span>`;
const botaoHora = (t, comNome) => `<button type="button" class="hora ${t.vagas ? '' : 'cheia'}" data-turma="${t.id}" aria-pressed="${st.sel === t.id}">
  <span class="hh">${hora(t.ini)}<small>às ${hora(t.fim)}</small></span><strong>${comNome ? MODALIDADES[t.mod].nome : nomeDias(t.dias)}</strong><span>${faixa(t)}${comNome ? '' : `, ${t.local.toLowerCase()}`}</span>${vagas(t)}</button>`;

function desenharResultado() {
  const r = $('#resultado'), tit = $('#tituloTurmas');
  $('#filtros').hidden = !st.condo;
  if (!st.condo) {
    tit.textContent = 'Turmas por condomínio';
    r.innerHTML = `<div class="condos">${CONDOMINIOS.map(c => {
      const ts = TURMAS.filter(t => t.condo === c.id);
      const capa = c.capa || [...new Set(ts.map(t => t.mod))].slice(0, 2);
      return `<button type="button" class="condo surge" data-condo="${c.id}">${capa.map((m, i) => `<img class="f${i}" src="img/${MODALIDADES[m].foto}" alt="" loading="lazy" style="object-position:${MODALIDADES[m].foco}">`).join('')}<span class="bairro">${esc(c.bairro)}</span><span class="cd"><b>${esc(c.nome)}</b><small>${new Set(ts.map(t => t.mod)).size} modalidades, ${ts.length} turmas</small><span class="ver">Ver turmas ${ic('seta')}</span></span></button>`;
    }).join('')}</div>`;
    return;
  }
  const lista = filtradas(), base = doCondo(), mods = [...new Set(base.map(t => t.mod))];
  tit.textContent = `${lista.length || 'Nenhuma'} ${lista.length === 1 || !lista.length ? 'turma' : 'turmas'} ${st.todas ? 'no' : `para ${st.idade} anos no`} ${condo(st.condo).nome}`;
  $('#fxMod').innerHTML = `<button type="button" class="ficha" data-mod="" aria-pressed="${!st.mod}">Todas</button>` + mods.map(m => `<button type="button" class="ficha" data-mod="${m}" aria-pressed="${st.mod === m}"><img class="mini" src="img/${MODALIDADES[m].foto}" alt="" style="object-position:${MODALIDADES[m].foco}">${MODALIDADES[m].nome}</button>`).join('');
  $$('[data-dia]').forEach(b => b.setAttribute('aria-pressed', st.dias.includes(+b.dataset.dia)));
  $$('[data-per]').forEach(b => b.setAttribute('aria-pressed', st.per === b.dataset.per));
  $('#todas').checked = st.todas;
  const filtro = st.mod || st.dias.length || st.per;
  if (!lista.length) {
    r.innerHTML = `<div class="vazio-g"><h3>Nada com essa combinação</h3><p>${base.length ? `Há ${base.length} ${base.length > 1 ? 'turmas' : 'turma'} para ${st.todas ? 'este condomínio' : `${st.idade} anos`} em outros dias, períodos ou aulas.` : `Este condomínio ainda não tem turma para ${st.idade} anos. As barras da régua mostram as idades atendidas.`}</p>
      <div class="fx">${filtro ? '<button type="button" class="bt linha" data-acao="limpar">Limpar filtros</button>' : '<button type="button" class="bt linha" data-acao="todas">Ver todas as idades</button>'}<button type="button" class="bt solto" data-contato="espera">Avise quando abrir</button></div></div>`;
    return;
  }
  const barra = `<div class="barra"><div class="fx" role="group" aria-label="Forma de ver">
      <button type="button" class="ficha" data-modo="lista" aria-pressed="${st.modo === 'lista'}">${ic('lista')}Por aula</button>
      <button type="button" class="ficha" data-modo="semana" aria-pressed="${st.modo === 'semana'}">${ic('semana')}Por dia</button></div>
      ${filtro ? '<button type="button" class="bt solto" data-acao="limpar">Limpar filtros</button>' : ''}</div>`;
  if (st.modo === 'lista') {
    r.innerHTML = barra + mods.filter(m => lista.some(t => t.mod === m)).map(m => {
      const M = MODALIDADES[m];
      return `<div class="linha-mod"><div><div class="mod-foto"><img src="img/${M.foto}" alt="" loading="lazy" style="object-position:${M.foco}"></div><h3>${M.nome}</h3><p>${M.texto}</p></div>
        <div class="horas">${lista.filter(t => t.mod === m).map(t => botaoHora(t)).join('')}</div></div>`;
    }).join('');
  } else {
    r.innerHTML = barra + `<div class="semana">${DIAS.map((d, i) => {
      const ts = lista.filter(t => t.dias.includes(i)).sort((a, b) => a.ini.localeCompare(b.ini));
      return `<div><h3>${d}</h3>${ts.map(t => botaoHora(t, true)).join('') || '<p class="nada">Sem turma</p>'}</div>`;
    }).join('')}</div>`;
  }
}

function desenharBandeja() {
  const b = $('#bandeja'), t = turma(st.sel), on = !!t && $('#matricula').hidden;
  b.classList.toggle('on', on); b.inert = !on; b.setAttribute('aria-hidden', !on);
  if (t) b.innerHTML = `<div class="caixa"><p><b>${MODALIDADES[t.mod].nome}, ${nomeDias(t.dias).toLowerCase()} às ${hora(t.ini)}</b>${esc(condo(t.condo).nome)}, ${faixa(t)}</p>
    <button type="button" class="bt claro" data-acao="tirar">Trocar</button><button type="button" class="bt forte" data-acao="matricular">Fazer matrícula</button></div>`;
}

function previa() {
  const l = st.condo ? doCondo() : TURMAS.filter(naIdade), m = new Set(l.map(t => t.mod)).size;
  $('#previa').textContent = !l.length ? 'Sem turmas nessa idade.' : `${l.length} ${l.length > 1 ? 'turmas' : 'turma'} em ${m} ${m > 1 ? 'modalidades' : 'modalidade'}`;
}
function atualizar() {
  $$('.combo,.regua').forEach(e => e.atualizar?.());
  if (st.condo) $('#erroCondo').textContent = '';
  previa(); desenharResultado(); desenharBandeja(); if (typeof observar === 'function') observar();
}

/* ---------- modalidades e valores ---------- */
const ORDEM = ['futsal', 'natacao', 'judo', 'gr', 'skate', 'capoeira', 'basquete', 'ga', 'beach', 'street', 'circo', 'patinacao', 'tenis', 'parkour', 'bale', 'xadrez', 'handebol', 'tenismesa', 'funcional', 'voleiareia', 'volei'];
const ondeTem = m => CONDOMINIOS.filter(c => TURMAS.some(t => t.condo === c.id && t.mod === m));
function desenharMosaico() {
  $('#mosaico').innerHTML = ORDEM.map(m => `<button type="button" class="nome" data-vitrine="${m}" aria-pressed="${st.vitrine === m}">${MODALIDADES[m].nome}<sup>${ondeTem(m).length}</sup></button>`).join('');
}
function desenharOnde(m = st.vitrine) {
  $$('[data-vitrine]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vitrine === st.vitrine));
  const M = MODALIDADES[m], cs = ondeTem(m);
  $('#ondeTem').innerHTML = `<div class="vit-foto"><img src="img/${M.foto}" alt="Aula de ${M.nome}" style="object-position:${M.foco}"></div>
    <div class="vit-texto"><h3>${M.nome}</h3><p>${M.texto}</p><div class="onde"><span>Tem turma em ${cs.length} ${cs.length > 1 ? 'condomínios' : 'condomínio'}:</span>${cs.map(c => `<button type="button" class="ficha" data-ir="${c.id}" data-mod-ir="${m}">${esc(c.nome)}</button>`).join('')}</div></div>`;
}

/* calculadora da primeira cobrança: usa a mesma regra do resumo da matrícula */
let nCalc = 1;
function desenharCalc() {
  const n = nCalc, d = descontoPorMatriculas(n), men = n * MENSALIDADE, desc = men * d / 100, taxa = n * TAXA_MATRICULA;
  $('#planos').innerHTML = `<h3 id="calcT">Quantas matrículas?</h3>
    <div class="passo-n" role="group" aria-labelledby="calcT">${[1, 2, 3, 4].map(i => `<button type="button" class="ficha" data-calc="${i}" aria-pressed="${i === n}">${i}</button>`).join('')}</div>
    <p class="dica">Vale para irmãos e para o mesmo aluno em outra aula.</p>
    <dl class="conta"><dt>${n > 1 ? n + ' mensalidades' : 'Mensalidade'}</dt><dd>${reais(men)}</dd>
      <dt>Desconto${d ? ` de ${d}%` : ''}</dt><dd>${d ? '-' + reais(desc) : 'com 2 ou mais'}</dd>
      <dt>Taxa de matrícula, uma única vez</dt><dd>${reais(taxa)}</dd>
      <dt class="tot">Primeira cobrança</dt><dd class="tot">${reais(men - desc + taxa)}</dd>
      <dt>Nos meses seguintes</dt><dd>${reais(men - desc)}</dd></dl>`;
}
$('#preco').innerHTML = `<small>R$</small>${MENSALIDADE}`;
desenharCalc();

/* ---------- matrícula ---------- */
const UFS = ['DF', 'GO', 'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'ES', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
const PASSOS = ['Responsável', 'Aluno', 'Revisão', 'Pagamento'];
const so = v => (v || '').replace(/\D/g, '');
const MASCARA = {
  cpf: v => so(v).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/(\d{3})(\d{1,2})$/, (m, a, b, o, s) => s.length > 11 ? a + '-' + b : m),
  tel: v => { const d = so(v).slice(0, 11); return d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.slice(2, d.length > 10 ? 7 : 6)}${d.length > 6 ? '-' + d.slice(d.length > 10 ? 7 : 6) : ''}`; },
  cep: v => so(v).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2')
};
const cpfOk = v => { const d = so(v); if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false; const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += d[i] * (n + 1 - i); return s * 10 % 11 % 10; }; return dv(9) == d[9] && dv(10) == d[10]; };
const anos = iso => { const [a, m, d] = (iso || '').split('-').map(Number); if (!a || a < 1900) return null; const h = new Date(); let i = h.getFullYear() - a; if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) i--; return i; };
const TESTE = {
  nome: v => /\S+\s+\S+/.test((v || '').trim()) || 'Escreva nome e sobrenome.',
  cpf: v => cpfOk(v) || 'Confira o CPF, os números não batem.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || '') || 'Confira o e-mail.',
  tel: v => so(v).length >= 10 || 'Inclua o DDD e o número completo.',
  cep: v => so(v).length === 8 || 'O CEP tem 8 números.',
  maior: v => { const i = anos(v); return i === null ? 'Informe a data de nascimento.' : (i >= 18 && i < 110) || 'O responsável precisa ter 18 anos ou mais.'; },
  aluno: v => { const i = anos(v), t = turma(st.itens[st.atual].turma); return i === null || i < 0 ? 'Informe a data de nascimento.' : (i >= t.min && i <= t.max) || `Esta turma é de ${faixa(t)}, e o aluno tem ${i}.`; },
  cheio: v => !!(v || '').trim() || 'Preencha este campo.'
};
const ler = k => k.split('.').reduce((o, p) => o?.[p], st);
const gravar = (k, v) => { const p = k.split('.'), u = p.pop(); p.reduce((o, q) => o[q] ??= {}, st)[u] = v; };
function campo(k, rot, o = {}) {
  const id = 'f-' + k.replace(/\./g, '-'), v = ler(k) ?? '', at = `id="${id}" data-k="${k}" class="ent" ${o.t ? `data-t="${o.t}"` : ''} ${o.m ? `data-m="${o.m}"` : ''} aria-describedby="${id}-e" autocomplete="${o.ac || 'off'}"`;
  const e = o.ops ? `<select ${at}><option value="">Escolha</option>${o.ops.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select>`
    : o.area ? `<textarea ${at} placeholder="${o.ph || ''}">${esc(v)}</textarea>`
    : `<input ${at} type="${o.type || 'text'}" ${o.im ? `inputmode="${o.im}"` : ''} value="${esc(v)}" placeholder="${o.ph || ''}">`;
  return `<div class="c ${o.w || ''}"><label for="${id}">${rot}${o.t ? '' : ' <small>(opcional)</small>'}</label>${e}<p class="erro" id="${id}-e"></p>${o.dica ? `<p class="dica">${o.dica}</p>` : ''}</div>`;
}
const fichas = (k, rot, ops) => `<div class="c c6"><span class="rot" id="r-${k.replace(/\./g, '-')}">${rot}</span><div class="fx" role="radiogroup" aria-labelledby="r-${k.replace(/\./g, '-')}">${ops.map(([v, n]) => `<button type="button" class="ficha" role="radio" data-f="${k}" data-v="${v}" aria-checked="${ler(k) === v}">${n}</button>`).join('')}</div><p class="erro" data-e="${k}"></p></div>`;

function conta() {
  const n = st.itens.length, d = descontoPorMatriculas(n), men = n * MENSALIDADE, desc = men * d / 100, taxa = n * TAXA_MATRICULA;
  return { n, d, men, desc, taxa, total: men - desc + taxa };
}
function resumo() {
  const c = conta();
  return `<aside class="resumo" aria-label="Resumo da matrícula"><h3>Sua matrícula</h3><ul>${st.itens.map(i => { const t = turma(i.turma); return `<li><b>${MODALIDADES[t.mod].nome}</b>${nomeDias(t.dias)}, ${hora(t.ini)} às ${hora(t.fim)}<br>${esc(condo(t.condo).nome)}<br>${i.aluno.nome ? esc(i.aluno.nome) : faixa(t)}</li>`; }).join('')}</ul>
    <dl class="conta"><dt>1ª mensalidade</dt><dd>${reais(c.men)}</dd>${c.d ? `<dt>Desconto de ${c.d}%</dt><dd>-${reais(c.desc)}</dd>` : ''}<dt>Taxa de matrícula</dt><dd>${reais(c.taxa)}</dd><dt class="tot">Total hoje</dt><dd class="tot">${reais(c.total)}</dd></dl></aside>`;
}

const TELA = [
  () => `<h2 tabindex="-1">Quem é o responsável pelo aluno?</h2><div class="campos">
    ${campo('resp.nome', 'Nome completo', { t: 'nome', ac: 'name', w: 'c4' })}${campo('resp.parentesco', 'Parentesco', { t: 'cheio', ops: ['Mãe', 'Pai', 'Avó ou avô', 'Tia ou tio', 'Outro responsável legal'], w: 'c2' })}
    ${campo('resp.cpf', 'CPF', { t: 'cpf', m: 'cpf', im: 'numeric', ph: '000.000.000-00' })}${campo('resp.nasc', 'Data de nascimento', { t: 'maior', type: 'date', ac: 'bday' })}
    ${campo('resp.email', 'E-mail', { t: 'email', type: 'email', ac: 'email', dica: 'O comprovante vai para este endereço.' })}${campo('resp.tel', 'WhatsApp', { t: 'tel', m: 'tel', im: 'tel', ac: 'tel', ph: '(61) 90000-0000' })}</div>
    <h3>Endereço</h3><div class="campos" style="margin-top:0">${fichas('resp.mora', `Você mora no ${esc(condo(turma(st.itens[0].turma).condo).nome)}?`, [['sim', 'Sim'], ['nao', 'Não']])}
    ${st.resp.mora === 'sim' ? campo('resp.bloco', 'Bloco, torre ou quadra') + campo('resp.unidade', 'Apartamento ou casa', { t: 'cheio' })
      : campo('resp.cep', 'CEP', { t: 'cep', m: 'cep', im: 'numeric', ac: 'postal-code', w: 'c2' }) + campo('resp.rua', 'Endereço', { t: 'cheio', ac: 'street-address', w: 'c4' }) + campo('resp.num', 'Número', { t: 'cheio', w: 'c2' }) + campo('resp.complemento', 'Complemento', { w: 'c4' }) + campo('resp.bairro', 'Bairro', { t: 'cheio', w: 'c2' }) + campo('resp.cidade', 'Cidade', { t: 'cheio', w: 'c2' }) + campo('resp.uf', 'UF', { t: 'cheio', ops: UFS, w: 'c2' })}</div>
    <h3>Outra pessoa para emergências</h3><div class="campos" style="margin-top:0">${campo('resp.emNome', 'Nome', { t: 'cheio' })}${campo('resp.emTel', 'Telefone', { t: 'tel', m: 'tel', im: 'tel', ph: '(61) 90000-0000' })}</div>`,
  () => {
    const n = st.atual, p = `itens.${n}.aluno.`, t = turma(st.itens[n].turma), al = st.itens[n].aluno;
    const outros = st.itens.filter((x, i) => i !== n && x.aluno.nome);
    return `<h2 tabindex="-1">Quem vai fazer ${MODALIDADES[t.mod].nome}?</h2>
    ${outros.length && !al.nome ? `<div class="aviso">${ic('info')}<div>É alguém que você já cadastrou?<div class="fx">${outros.map(x => `<button type="button" class="ficha" data-copia="${st.itens.indexOf(x)}">${esc(x.aluno.nome)}</button>`).join('')}</div></div></div>` : ''}
    <div class="campos">${campo(p + 'nome', 'Nome completo do aluno', { t: 'nome', w: 'c4' })}${campo(p + 'nasc', 'Data de nascimento', { t: 'aluno', type: 'date', w: 'c2' })}</div><div id="idadeAluno"></div>
    <div class="campos">${campo(p + 'escola', 'Escola')}${campo(p + 'serie', 'Ano escolar', { ops: ['Educação infantil', '1º ano', '2º ano', '3º ano', '4º ano', '5º ano', '6º ano', '7º ano', '8º ano', '9º ano', 'Ensino médio'] })}
    ${fichas(p + 'exp', 'Já praticou essa modalidade?', [['nunca', 'Nunca'], ['pouco', 'Um pouco'], ['treina', 'Já treina']])}</div>
    <h3>Saúde e segurança</h3><div class="campos" style="margin-top:0">
    ${fichas(p + 'saude', 'Tem alergia, condição de saúde, uso de medicação ou necessidade de apoio?', [['nao', 'Não'], ['sim', 'Sim']])}
    ${al.saude === 'sim' ? campo(p + 'saudeTxt', 'O que o professor precisa saber', { t: 'cheio', area: 1, w: 'c6' }) : ''}
    ${fichas(p + 'saida', 'Quando a aula termina, o aluno:', [['sozinho', 'Pode voltar sozinho'], ['pessoa', 'Só sai com alguém autorizado']])}
    ${al.saida === 'pessoa' ? campo(p + 'saidaTxt', 'Quem pode buscar', { t: 'cheio', area: 1, w: 'c6', ph: 'Nome e parentesco de cada pessoa' }) : ''}</div>`;
  },
  () => {
    const r = st.resp, end = r.mora === 'sim' ? `${condo(turma(st.itens[0].turma).condo).nome}, ${[r.bloco, r.unidade].filter(Boolean).join(', ')}` : [r.rua, r.num, r.complemento, r.bairro, `${r.cidade}/${r.uf}`, r.cep].filter(Boolean).join(', ');
    return `<h2 tabindex="-1">Confira antes de pagar</h2><dl class="rev">${st.itens.map((i, n) => {
      const t = turma(i.turma); return `<div><dt>Turma${st.itens.length > 1 ? ' ' + (n + 1) : ''}</dt><dd>${MODALIDADES[t.mod].nome}, ${nomeDias(t.dias).toLowerCase()}, ${hora(t.ini)} às ${hora(t.fim)}<br>${esc(condo(t.condo).nome)}, ${t.local.toLowerCase()}</dd>${st.itens.length > 1 ? `<button type="button" class="bt solto" data-tira="${n}">Remover</button>` : '<button type="button" class="bt solto" data-acao="trocar">Trocar</button>'}</div>
      <div><dt>Aluno</dt><dd>${esc(i.aluno.nome)}, ${anos(i.aluno.nasc)} anos<br>${i.aluno.saida === 'sozinho' ? 'Volta sozinho' : 'Sai com pessoa autorizada'}</dd><button type="button" class="bt solto" data-aluno="${n}">Editar</button></div>`;
    }).join('')}<div><dt>Responsável</dt><dd>${esc(r.nome)} (${esc(r.parentesco.toLowerCase())})<br>${esc(r.tel)}, ${esc(r.email)}<br>${esc(end)}</dd><button type="button" class="bt solto" data-passo="0">Editar</button></div></dl>
    <div class="aviso">${ic('mais')}<div>Tem mais um filho ou quer outra aula? A segunda matrícula dá 5% de desconto e aproveita este cadastro.<div class="fx"><button type="button" class="bt linha" data-acao="outra">Adicionar matrícula</button></div></div></div>
    <h3>Autorizações</h3>
    <label class="aceite"><input type="checkbox" data-ok="dados" ${st.aceite.dados ? 'checked' : ''}><span>Sou responsável legal e autorizo o uso dos dados do aluno para a matrícula, as aulas e emergências.</span></label>
    <label class="aceite"><input type="checkbox" data-ok="regras" ${st.aceite.regras ? 'checked' : ''}><span>Li e aceito as regras da matrícula e da mensalidade.</span></label>
    <label class="aceite"><input type="checkbox" data-ok="imagem" ${st.aceite.imagem ? 'checked' : ''}><span>Autorizo fotos e vídeos do aluno nas aulas e nos festivais. (opcional)</span></label><p class="erro" id="erroOk" role="alert"></p>`;
  },
  () => `<h2 tabindex="-1">Como você prefere pagar?</h2><div class="escolha" style="margin-top:22px">
    <label class="op"><input type="radio" name="pg" value="pix" ${st.pg === 'pix' ? 'checked' : ''}><span><b>Pix</b><small>QR Code ou código para copiar.</small></span></label>
    <label class="op"><input type="radio" name="pg" value="cartao" ${st.pg === 'cartao' ? 'checked' : ''}><span><b>Cartão de crédito</b><small>Na página segura da empresa de pagamento.</small></span></label></div>
    ${st.pg === 'pix' ? `<div class="pagar"><img src="img/qr-demo.svg" width="190" height="190" alt="QR Code de demonstração"><div><p><b>${reais(conta().total)}</b> por Pix. Na versão final, o código é gerado para este pedido e a tela avança sozinha quando o pagamento cai.</p><button type="button" class="bt forte" data-acao="pagar">Simular Pix pago</button></div></div>`
      : `<div class="aviso">${ic('cartao')}<div><b>${reais(conta().total)}</b> no cartão. Na versão final, este botão abre o checkout da empresa de pagamento. Os dados do cartão são digitados lá e não passam por este site.<div class="fx"><button type="button" class="bt forte" data-acao="pagar">Simular pagamento no cartão</button></div></div></div>`}
    <p class="nota">Protótipo: nada é cobrado.</p>`
];

function desenharMatricula(focar = true) {
  const m = $('#matricula');
  if (st.pedido) {
    const i = st.itens[0], t = turma(i.turma), c = conta();
    m.innerHTML = `<div class="caixa"><div class="folha fim"><div class="selo"><svg viewBox="0 0 24 24"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg></div><h2 tabindex="-1">Matrícula confirmada</h2>
      <p>${esc(juntar([...new Set(st.itens.map(x => x.aluno.nome.split(' ')[0]))]))} já ${st.itens.length > 1 ? 'têm vaga reservada em ' + st.itens.length + ' turmas' : `tem vaga em ${MODALIDADES[t.mod].nome}, ${nomeDias(t.dias).toLowerCase()} às ${hora(t.ini)}`}, no ${esc(condo(t.condo).nome)}.</p>
      <p>Pedido de demonstração ${st.pedido}, ${reais(c.total)}. Na versão final, o comprovante segue para ${esc(st.resp.email)}.</p>
      <div class="fx"><a class="bt forte" target="_blank" rel="noopener" href="${zap(`Olá! Fiz uma matrícula pelo site: ${MODALIDADES[t.mod].nome}, ${nomeDias(t.dias).toLowerCase()} às ${hora(t.ini)}, ${condo(t.condo).nome}.`)}">${ic('zap')}Ir para o WhatsApp</a><button type="button" class="bt linha" data-acao="refazer">${ic('refaz')}Fazer nova matrícula</button></div></div></div>`;
  } else {
    m.innerHTML = `<div class="caixa"><div class="mt-topo"><button type="button" class="bt solto" data-acao="sair">${ic('volta')}Voltar às turmas</button>${st.passo < 2 ? '<button type="button" class="bt solto" data-acao="exemplo">Preencher com dados de exemplo</button>' : ''}</div>
      <ol class="passos">${PASSOS.map((p, i) => `<li class="${i < st.passo ? 'feito' : i === st.passo ? 'agora' : ''}" ${i === st.passo ? 'aria-current="step"' : ''}>${p}</li>`).join('')}</ol>
      <div class="mt-grade"><form class="folha" novalidate>${TELA[st.passo]()}
      <div class="pe">${st.passo ? `<button type="button" class="bt linha" data-acao="volta">Voltar</button>` : '<span></span>'}${st.passo < 3 ? `<button class="bt forte">${['Continuar para o aluno', 'Revisar matrícula', 'Ir para o pagamento'][st.passo]}</button>` : ''}</div></form>${resumo()}</div></div>`;
    if (st.passo === 1) checarIdade();
  }
  if (focar) { scrollTo({ top: 0, behavior: 'instant' }); $('h2', m).focus({ preventScroll: true }); }
}

/* a data de nascimento manda: se não bate com a turma, oferece as que batem */
function checarIdade() {
  const it = st.itens[st.atual], t = turma(it.turma), i = anos(it.aluno.nasc), el = $('#idadeAluno'); if (!el) return;
  if (i === null || i < 0) { el.innerHTML = ''; return; }
  if (i >= t.min && i <= t.max) { el.innerHTML = `<p class="dica bom">${i} anos, dentro da faixa da turma (${faixa(t)}).</p>`; return; }
  const alt = TURMAS.filter(x => x.condo === t.condo && x.vagas && i >= x.min && i <= x.max).sort((a, b) => (b.mod === t.mod) - (a.mod === t.mod)).slice(0, 4);
  el.innerHTML = `<div class="aviso">${ic('info')}<div>O aluno tem ${i} ${i === 1 ? 'ano' : 'anos'} e esta turma é de ${faixa(t)}. ${alt.length ? `No mesmo condomínio, estas aceitam ${i} anos:` : 'Não há outra turma para essa idade neste condomínio.'}
    <div class="fx">${alt.map(x => `<button type="button" class="ficha" data-troca="${x.id}">${MODALIDADES[x.mod].nome}, ${nomeDias(x.dias).toLowerCase()} às ${hora(x.ini)}</button>`).join('') || '<button type="button" class="ficha" data-contato="espera">Avise quando abrir</button>'}</div></div></div>`;
}

function validar() {
  let primeiro;
  $$('#matricula [data-t]').forEach(e => {
    const r = TESTE[e.dataset.t](e.value), ok = r === true;
    e.setAttribute('aria-invalid', !ok); $('#' + e.id + '-e').textContent = ok ? '' : r; if (!ok) primeiro ??= e;
  });
  if (st.passo === 1) for (const k of ['saude', 'saida']) {
    const q = `itens.${st.atual}.aluno.${k}`, ok = !!ler(q); $(`[data-e="${q}"]`).textContent = ok ? '' : 'Escolha uma opção.'; if (!ok) primeiro ??= $(`[data-f="${q}"]`);
  }
  if (st.passo === 2 && !(st.aceite.dados && st.aceite.regras)) { $('#erroOk').textContent = 'Marque as duas primeiras autorizações para continuar.'; primeiro ??= $('[data-ok]'); }
  primeiro?.focus(); return !primeiro;
}
function entrar() {
  $('#inicio').hidden = true; $('#matricula').hidden = false; if (location.hash !== '#matricula') history.pushState(null, '', '#matricula');
  desenharBandeja(); desenharMatricula();
}
function sair(alvo = '#turmas') {
  $('#inicio').hidden = false; $('#matricula').hidden = true; if (location.hash === '#matricula') history.replaceState(null, '', alvo);
  atualizar(); $(alvo)?.scrollIntoView({ behavior: 'instant' });
}
const iso = (idade, meses = 6) => { const d = new Date(); d.setMonth(d.getMonth() - meses); return `${d.getFullYear() - idade}-${String(d.getMonth() + 1).padStart(2, '0')}-10`; };
function exemplo() {
  if (st.passo === 0) Object.assign(st.resp, { nome: 'Responsável de Exemplo', parentesco: 'Mãe', cpf: '111.444.777-35', nasc: '1988-03-10', email: 'responsavel@example.com', tel: '(61) 90000-0000', mora: 'sim', bloco: 'Torre B', unidade: 'Apto 304', emNome: 'Contato de Exemplo', emTel: '(61) 90000-0001' });
  else { const it = st.itens[st.atual], t = turma(it.turma), i = st.idade >= t.min && st.idade <= t.max ? st.idade : t.min; Object.assign(it.aluno, { nome: st.atual ? 'Irmão de Exemplo' : 'Aluno de Exemplo', nasc: iso(i), escola: 'Escola de Exemplo', exp: 'nunca', saude: 'nao', saida: 'sozinho' }); }
  desenharMatricula(false);
}

const ACAO = {
  limpar() { st.mod = st.per = ''; st.dias = []; atualizar(); },
  todas() { st.todas = true; atualizar(); },
  tirar() { st.sel = ''; atualizar(); },
  matricular() {
    if (st.troca != null && st.itens[st.troca]) { st.itens[st.troca].turma = st.sel; st.atual = st.troca; }
    else { st.itens.push({ turma: st.sel, aluno: {} }); st.atual = st.itens.length - 1; }
    st.passo = st.resp.pronto ? 1 : 0; st.troca = null; st.sel = ''; entrar();
  },
  sair() { if (st.itens[st.atual] && !st.itens[st.atual].aluno.nome) { st.sel = st.itens[st.atual].turma; st.itens.splice(st.atual, 1); st.atual = 0; } else st.troca = st.atual; sair(); },
  trocar() { st.troca = 0; st.sel = ''; sair(); },
  outra() { st.troca = null; st.sel = ''; sair(); },
  volta() { st.passo--; if (st.passo === 1) st.atual = st.itens.length - 1; desenharMatricula(); },
  exemplo,
  pagar() { st.pedido = 'EX-' + String(Date.now()).slice(-5); desenharMatricula(); },
  refazer() { const c = st.condo; st = novo(); st.condo = c; sair(); }
};

/* ---------- formulário de contato, muda conforme as respostas ---------- */
const CT = {
  quem: { p: 'Como a gente pode ajudar?', ops: [['aula', 'Quero uma aula para meu filho'], ['levar', 'Quero levar a Performance para um condomínio'], ['aluno', 'Meu filho já é aluno'], ['espera', 'Quero entrar em uma lista de espera']] },
  papel: { p: 'Qual é a sua relação com o condomínio?', ops: [['Morador', 'Sou morador'], ['Síndico', 'Sou síndico ou conselheiro'], ['Administradora', 'Sou da administradora']] },
  condo: { p: 'Qual é o nome do condomínio?', ph: 'Nome e bairro' },
  espaco: { p: 'Que espaços existem para as aulas?', varios: 1, ops: [['Quadra', 'Quadra'], ['Piscina', 'Piscina'], ['Salão', 'Salão ou brinquedoteca'], ['Quadra de areia', 'Quadra de areia'], ['Quadra de tênis', 'Quadra de tênis'], ['Área externa', 'Área externa'], ['Não sei', 'Ainda não sei']] },
  idade: { p: 'Qual é a idade do aluno?', ops: [['3 a 5 anos', '3 a 5 anos'], ['6 a 9 anos', '6 a 9 anos'], ['10 a 13 anos', '10 a 13 anos'], ['14 a 17 anos', '14 a 17 anos']] },
  assunto: { p: 'Sobre o que você quer falar?', ops: [['Troca de turma', 'Troca de turma ou horário'], ['Pagamento', 'Pagamento'], ['Cancelamento', 'Cancelamento'], ['Outro assunto', 'Outro assunto']] },
  nome: { p: 'Como você se chama?', ph: 'Seu nome', ac: 'name' },
  tel: { p: 'Qual é o seu WhatsApp?', ph: '(61) 90000-0000', ac: 'tel', m: 'tel' }
};
const ROTA = { aula: ['condo', 'idade'], levar: ['papel', 'condo', 'espaco'], aluno: ['assunto'], espera: ['condo', 'idade'] };
const dlg = $('#contato'), rota = () => ['quem', ...(ROTA[st.ct.r.quem] || ['condo', 'idade']), 'nome', 'tel'];
function abrirContato(quem, extra = {}) {
  st.ct = { i: quem ? 1 : 0, r: { ...(quem ? { quem } : {}), ...(st.condo && quem !== 'levar' ? { condo: condo(st.condo).nome } : {}), ...extra } };
  desenharContato(); if (!dlg.open) dlg.showModal(); $('h2', dlg).focus();
}
function desenharContato() {
  const c = st.ct, r = rota(), fecha = `<button type="button" class="fecha" data-ct="fecha" aria-label="Fechar">${ic('x')}</button>`;
  if (c.i >= r.length) {
    const L = { quem: 'Assunto', papel: 'Perfil', condo: 'Condomínio', espaco: 'Espaços', idade: 'Idade do aluno', assunto: 'Assunto', turma: 'Turma', nome: 'Nome' };
    const msg = 'Olá! Vim pelo site da Performance.\n' + [...r, 'turma'].filter(k => L[k] && c.r[k]).map(k => `${L[k]}: ${k === 'quem' ? CT.quem.ops.find(o => o[0] === c.r.quem)[1] : [].concat(c.r[k]).join(', ')}`).join('\n');
    dlg.innerHTML = `<div class="ct">${fecha}<div class="fim"><div class="selo"><svg viewBox="0 0 24 24"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg></div><h2 id="ctTitulo" tabindex="-1">Tudo certo, ${esc(c.r.nome.split(' ')[0])}</h2><p>Suas respostas já vão escritas na mensagem. É só enviar no WhatsApp.</p>
      <div class="fx"><a class="bt forte" target="_blank" rel="noopener" href="${esc(zap(msg))}">${ic('zap')}Ir para o WhatsApp</a><button type="button" class="bt linha" data-ct="refaz">${ic('refaz')}Refazer</button></div></div></div>`;
    return;
  }
  const k = r[c.i], q = CT[k], v = c.r[k];
  dlg.innerHTML = `<form class="ct" novalidate>${fecha}<div class="prog"><i style="transform:scaleX(${(c.i + 1) / (r.length + 1)})"></i></div><h2 id="ctTitulo" tabindex="-1">${q.p}</h2>
    ${q.ops ? `<div class="ops">${q.ops.map(([a, b]) => `<button type="button" class="ficha" data-op="${a}" aria-pressed="${q.varios ? (v || []).includes(a) : v === a}">${b}</button>`).join('')}</div>`
      : `<input class="ent" id="ct-${k}" aria-labelledby="ctTitulo" aria-describedby="ctErro" placeholder="${q.ph}" autocomplete="${q.ac || 'off'}" ${q.m ? 'inputmode="tel" data-m="tel"' : ''} value="${esc(v)}">`}
    <p class="erro" id="ctErro" role="alert" style="margin-top:10px"></p>
    <div class="pe">${c.i ? '<button type="button" class="bt solto" data-ct="volta">Voltar</button>' : '<span></span>'}${!q.ops || q.varios ? '<button class="bt forte">Continuar</button>' : ''}</div></form>`;
}
const andar = d => { st.ct.i += d; desenharContato(); ($('input', dlg) || $('h2', dlg)).focus(); };
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const a = e.target.closest('[data-ct]')?.dataset.ct, o = e.target.closest('[data-op]');
  if (a === 'fecha') dlg.close(); if (a === 'volta') andar(-1); if (a === 'refaz') abrirContato('');
  if (o) {
    const k = rota()[st.ct.i], v = o.dataset.op;
    if (CT[k].varios) { const l = st.ct.r[k] || []; st.ct.r[k] = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; o.setAttribute('aria-pressed', st.ct.r[k].includes(v)); }
    else { st.ct.r[k] = v; andar(1); }
  }
});
dlg.addEventListener('input', e => { if (e.target.dataset.m) e.target.value = MASCARA.tel(e.target.value); st.ct.r[rota()[st.ct.i]] = e.target.value; });
dlg.addEventListener('submit', e => {
  e.preventDefault(); const k = rota()[st.ct.i], v = st.ct.r[k];
  const erro = k === 'tel' ? TESTE.tel(v) : CT[k].varios ? !!v?.length || 'Escolha pelo menos uma opção.' : TESTE.cheio(v);
  if (erro !== true) { $('#ctErro').textContent = erro; $('input', dlg)?.focus(); return; } andar(1);
});

/* ---------- eventos ---------- */
$('#achador').onsubmit = e => {
  e.preventDefault();
  if (!st.condo) { $('#erroCondo').textContent = 'Escolha o condomínio na lista para ver as turmas.'; $('#condoA').focus(); return; }
  $('#turmas').scrollIntoView(); $('#tituloTurmas').focus({ preventScroll: true });
};
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b || dlg.contains(b)) return; const d = b.dataset;
  if (b.matches('.topo nav a, .logo, footer a')) {
    $('#menu').classList.remove('on'); $('#btMenu').setAttribute('aria-expanded', 'false');
    if (!$('#matricula').hidden) { e.preventDefault(); if (st.pedido) st = novo(); sair(b.getAttribute('href')); }
    return;
  }
  if ('contato' in d) return abrirContato(d.contato);
  if (d.acao) return ACAO[d.acao]();
  if (d.condo) { st.condo = d.condo; atualizar(); $('#turmas').scrollIntoView(); return; }
  if (d.turma) { const t = turma(d.turma); if (!t.vagas) return abrirContato('espera', { condo: condo(t.condo).nome, turma: `${MODALIDADES[t.mod].nome}, ${nomeDias(t.dias).toLowerCase()} às ${hora(t.ini)}` }); st.sel = st.sel === t.id ? '' : t.id; $$('[data-turma]').forEach(x => x.setAttribute('aria-pressed', x.dataset.turma === st.sel)); return desenharBandeja(); }
  if (d.dia) { const n = +d.dia; st.dias = st.dias.includes(n) ? st.dias.filter(x => x !== n) : [...st.dias, n]; return atualizar(); }
  if (d.per) { st.per = st.per === d.per ? '' : d.per; return atualizar(); }
  if ('mod' in d) { st.mod = d.mod; return atualizar(); }
  if (d.modo) { st.modo = d.modo; return desenharResultado(); }
  if (d.vitrine) { st.vitrine = d.vitrine; desenharOnde(); if (matchMedia('(max-width: 900px)').matches) $('#ondeTem').scrollIntoView({ block: 'nearest' }); return; }
  if (d.calc) { nCalc = +d.calc; desenharCalc(); return $(`[data-calc="${nCalc}"]`).focus({ preventScroll: true }); }
  if (d.ir) { st.condo = d.ir; st.mod = d.modIr || st.vitrine; st.todas = true; st.dias = []; st.per = ''; atualizar(); $('#turmas').scrollIntoView(); return; }
  if (d.f) { gravar(d.f, d.v); const s = `[data-f="${d.f}"][data-v="${d.v}"]`; desenharMatricula(false); $(s)?.focus({ preventScroll: true }); return; }
  if (d.troca) { st.itens[st.atual].turma = d.troca; return desenharMatricula(); }
  if (d.copia) { Object.assign(st.itens[st.atual].aluno, st.itens[+d.copia].aluno); return desenharMatricula(false); }
  if (d.aluno) { st.atual = +d.aluno; st.passo = 1; return desenharMatricula(); }
  if (d.passo) { st.passo = +d.passo; return desenharMatricula(); }
  if (d.tira) { st.itens.splice(+d.tira, 1); st.atual = 0; return desenharMatricula(false); }
});
$('#btMenu').innerHTML = ic('menu');
$('#btMenu').onclick = e => { const on = $('#menu').classList.toggle('on'); e.currentTarget.setAttribute('aria-expanded', on); };
const mt = $('#matricula');
mt.addEventListener('input', e => {
  const t = e.target; if (t.dataset.m) t.value = MASCARA[t.dataset.m](t.value);
  if (t.dataset.k) { gravar(t.dataset.k, t.value); if (t.getAttribute('aria-invalid') === 'true' && TESTE[t.dataset.t](t.value) === true) { t.setAttribute('aria-invalid', 'false'); $('#' + t.id + '-e').textContent = ''; } if (t.dataset.t === 'aluno') checarIdade(); }
});
mt.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'pg') { st.pg = t.value; desenharMatricula(false); $(`[name=pg][value=${st.pg}]`).focus({ preventScroll: true }); }
  if (t.dataset.ok) { st.aceite[t.dataset.ok] = t.checked; $('#erroOk').textContent = ''; }
});
mt.addEventListener('submit', e => {
  e.preventDefault(); if (!validar()) return;
  if (st.passo === 0) st.resp.pronto = true;
  if (st.passo === 0 && st.itens.every(i => i.aluno.nome)) st.passo = 2;
  else st.passo++;
  desenharMatricula();
});
addEventListener('popstate', () => { if (location.hash === '#matricula' && st.itens.length) entrar(); else if (!mt.hidden) sair(location.hash || '#turmas'); });

function montarMural() {
  const col = l => { const t = l.map(m => `<figure><img src="img/${MODALIDADES[m].foto}" alt="" style="object-position:${MODALIDADES[m].foco}"><figcaption>${MODALIDADES[m].nome}</figcaption></figure>`).join(''); return `<div class="col"><div class="trilho">${t}${t}</div></div>`; };
  $('#mural').innerHTML = [0, 1, 2].map(k => col(ORDEM.filter((_, i) => i % 3 === k))).join('');
}
if (matchMedia('(hover: hover)').matches) $('#mosaico').addEventListener('pointerover', e => { const b = e.target.closest('[data-vitrine]'); if (b) desenharOnde(b.dataset.vitrine); });
$('#mosaico').addEventListener('pointerleave', () => desenharOnde());
const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); olho.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
const observar = () => $$('.surge:not(.visto)').forEach(e => olho ? olho.observe(e) : e.classList.add('visto'));
document.documentElement.classList.add('js');
addEventListener('scroll', () => $('#topo').classList.toggle('rolou', scrollY > 24), { passive: true });

function iniciar(d) {
  if (d?.st) st = Object.assign(novo(), d.st);
  montarCombo($('[data-combo=A]')); montarRegua($('[data-regua=A]')); montarMural(); desenharFiltros(); desenharMosaico(); desenharOnde(); atualizar();
  if (d?.naMatricula && st.itens.length) entrar();
}
window.claude?.hot?.ready ? window.claude.hot.ready(iniciar) : iniciar(window.claude?.hot?.data);
}
