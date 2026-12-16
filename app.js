/* Ciclo TJSP: app de estudos (PWA). Progresso salvo no aparelho (localStorage). */
const QV = 'Questões Vunesp';
const LS = 'ciclo-tjsp-v1';
const SUBJ = DATA.subjects;
const BY = Object.fromEntries(SUBJ.map(s => [s.name, s]));
const COLOR = n => (BY[n] ? BY[n].color : n === RV ? '#1F7A6F' : DATA.qv.color);
const ABBR = n => (BY[n] ? BY[n].abbr : n === RV ? 'REV' : DATA.qv.abbr);
const ON = n => (n === QV ? '#1B1405' : '#FFFFFF');

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((a - b) / 864e5);
const dm = d => pad(d.getDate()) + '/' + pad(d.getMonth() + 1);
const dmy = d => dm(d) + '/' + d.getFullYear();
const today = () => parse(ymd(new Date()));

function defaults() {
  return { v: 2, t: 0, pos: 0, done: {}, rev: {}, log: [], meta: {},
    notif: { on: false, time: '06:00', last: '' },
    cfg: { start: '2026-11-16', prova: '2027-03-14', dias: 6, h1: 1, h2: 2, h3: 3, hPost: 3, f2: 5, f3: 9 } };
}
let S = defaults();
let ui = { tab: 'hoje', subj: null };
let storeNote = '';

function migrate(n) {
  const d = defaults();
  const m = Object.assign(d, n, { cfg: Object.assign(d.cfg, (n && n.cfg) || {}), notif: Object.assign(d.notif, (n && n.notif) || {}) });
  if (!n || !n.v || n.v < 2) {
    /* ciclo passou de 22 para 24 blocos (2 revisões inseridas): reposiciona o ponto atual e o registro */
    const mp = i => (i <= 5 ? i : i <= 16 ? i + 1 : i + 2);
    m.pos = mp(m.pos || 0);
    m.log = (m.log || []).map(e => Object.assign({}, e, { c: mp((e.c || 1) - 1) + 1 }));
    m.v = 2;
  }
  return m;
}
try { const raw = localStorage.getItem(LS); if (raw) S = migrate(JSON.parse(raw)); } catch (e) {}

function save(keepT) {
  if (!keepT) S.t = Date.now();
  try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { storeNote = 'Não consegui salvar neste aparelho (armazenamento cheio ou bloqueado).'; }
  syncSnap();
  syncSoon();
}

/* ---------- sincronização entre aparelhos (Gist privado do GitHub) ---------- */
const SYNC_LS = 'ciclo-sync', SYNC_FILE = 'ciclo-tjsp.json';
let SY = (() => { try { return JSON.parse(localStorage.getItem(SYNC_LS) || 'null') || {}; } catch (e) { return {}; } })();
let syncMsg = '', syncBusy = false, syncAgain = false, syncTimer = null;
const syncOn = () => !!(SY.token && SY.gist);
const saveSY = () => { try { localStorage.setItem(SYNC_LS, JSON.stringify(SY)); } catch (e) {} };
const shared = s => ({ v: s.v, t: s.t, pos: s.pos, done: s.done, rev: s.rev, log: s.log, meta: s.meta, cfg: s.cfg });
async function gh(path, method, body) {
  const r = await fetch('https://api.github.com' + path, {
    method: method || 'GET', cache: 'no-store',
    headers: Object.assign({ Authorization: 'Bearer ' + SY.token, Accept: 'application/vnd.github+json' }, body ? { 'Content-Type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
  return r.json();
}
const syncErr = e => (e && (e.status === 401 || e.status === 403) ? 'O GitHub recusou o token. Gere outro (com permissão "gist") e ligue de novo.' : 'Sem conexão com o GitHub agora. Tento de novo depois.');
function applyRemote(r) {
  try { localStorage.setItem('ciclo-tjsp-prev', JSON.stringify(S)); } catch (e) {}
  const notif = S.notif;
  S = migrate(Object.assign({}, r, { notif })); S.t = r.t || 0;
  save(true); ui.keepScroll = true; render();
}
async function syncNow() {
  if (!syncOn()) return;
  if (syncBusy) { syncAgain = true; return; }
  syncBusy = true;
  try {
    const g = await gh('/gists/' + SY.gist), f = g.files && g.files[SYNC_FILE];
    const remote = f && f.content ? JSON.parse(f.content) : null;
    if (remote && (remote.t || 0) > (S.t || 0)) { applyRemote(remote); syncMsg = 'Dados mais novos baixados da nuvem.'; }
    else if (!remote || (S.t || 0) > (remote.t || 0)) {
      await gh('/gists/' + SY.gist, 'PATCH', { files: { [SYNC_FILE]: { content: JSON.stringify(shared(S)) } } });
      syncMsg = 'Salvo na nuvem.';
    } else syncMsg = 'Tudo em dia.';
    SY.last = Date.now(); saveSY();
  } catch (e) { syncMsg = syncErr(e); }
  syncBusy = false;
  if (ui.tab === 'cic') { ui.keepScroll = true; render(); }
  if (syncAgain) { syncAgain = false; syncSoon(); }
}
function syncSoon() { if (!syncOn()) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 1500); }
async function syncSetup(token) {
  token = (token || '').trim();
  if (!token) { syncMsg = 'Cole o token do GitHub primeiro.'; render(); return; }
  SY = { token };
  try {
    let gist = null;
    for (let p = 1; p <= 5 && !gist; p++) {
      const list = await gh('/gists?per_page=100&page=' + p);
      gist = list.find(g => g.files && g.files[SYNC_FILE]) || null;
      if (list.length < 100) break;
    }
    if (!gist) {
      if (!S.t) S.t = Date.now();
      gist = await gh('/gists', 'POST', { description: 'Ciclo TJSP: progresso (não apague)', public: false, files: { [SYNC_FILE]: { content: JSON.stringify(shared(S)) } } });
      SY.gist = gist.id; SY.last = Date.now(); saveSY(); save(true);
      syncMsg = 'Sincronização ligada. Seu progresso foi enviado para a nuvem.'; render(); return;
    }
    const g = await gh('/gists/' + gist.id), f = g.files[SYNC_FILE];
    const remote = f && f.content ? JSON.parse(f.content) : null;
    SY.gist = gist.id; SY.last = Date.now(); saveSY();
    const nr = remote && remote.log ? remote.log.length : 0, nl = S.log.length;
    if (remote && nr && nl && JSON.stringify(shared(remote).log) !== JSON.stringify(S.log)) {
      const useCloud = confirm('Já existe progresso na nuvem (' + nr + ' blocos registrados). Neste aparelho há ' + nl + '.\n\nOK = usar o da nuvem (o deste aparelho é guardado como cópia).\nCancelar = enviar o deste aparelho e substituir o da nuvem.');
      if (useCloud) { applyRemote(remote); syncMsg = 'Sincronização ligada. Usando o progresso da nuvem.'; }
      else { S.t = Date.now(); save(true); await syncNow(); syncMsg = 'Sincronização ligada. O progresso deste aparelho foi para a nuvem.'; }
    } else if (remote && nr && !nl) { applyRemote(remote); syncMsg = 'Sincronização ligada. Progresso baixado da nuvem.'; }
    else { if (!S.t) S.t = Date.now(); save(); await syncNow(); syncMsg = 'Sincronização ligada.'; }
    render();
  } catch (e) { SY = {}; saveSY(); syncMsg = syncErr(e); render(); }
}
function syncOff() { SY = {}; saveSY(); syncMsg = 'Sincronização desligada neste aparelho. Seus dados continuam aqui.'; render(); }
const fmtT = t => { const d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function syncCard() {
  const msg = syncMsg ? '<div class="note" style="margin-bottom:10px">' + esc(syncMsg) + '</div>' : '';
  if (syncOn()) return msg + '<p style="margin:0 0 10px;font-size:13px"><b>Ligada.</b> Cada marcação é salva na nuvem e aparece nos seus outros aparelhos' + (SY.last ? ' · última vez: ' + fmtT(SY.last) : '') + '.</p>' +
    '<div class="actions"><button class="btn plain" style="flex:1" data-act="syncnow">Sincronizar agora</button><button class="btn plain" style="flex:1" data-act="syncoff">Desligar</button></div>';
  return msg + '<p class="mut" style="margin:0 0 10px;font-size:13px">Ligue uma vez em cada aparelho e o progresso fica igual no celular e no PC. Ele é guardado num Gist privado da sua conta do GitHub.</p>' +
    '<ol style="margin:0 0 10px 18px;padding:0;font-size:13px"><li><a href="https://github.com/settings/tokens/new?scopes=gist&description=Ciclo+TJSP" target="_blank" rel="noopener">Abra esta página do GitHub</a> e gere o token (classic) com só a permissão <b>gist</b>.</li><li>Copie o token e cole abaixo. Ele fica só neste aparelho.</li></ol>' +
    '<div class="field"><label for="stoken">Token do GitHub</label><input id="stoken" type="password" autocomplete="off" placeholder="ghp_..."></div>' +
    '<button class="btn solid" style="width:100%" data-act="syncon">Ligar sincronização</button>';
}

/* ---------- cálculos ---------- */
const CYC = DATA.cycle;
const doneSet = k => new Set(S.done[k] || []);
const subjMeta = k => S.meta[k] || BY[k].meta;
function nextIdx(k, n) {
  const ds = doneSet(k), out = [];
  for (let i = 0; i < BY[k].items.length && out.length < n; i++) if (!ds.has(i)) out.push(i);
  return out;
}
function stats(k) {
  const s = BY[k], d = (S.done[k] || []).length;
  const lg = S.log.filter(e => e.s === k && e.y !== 'skip');
  const q = lg.reduce((a, e) => a + (e.q || 0), 0), a = lg.reduce((x, e) => x + (e.a || 0), 0);
  return { d, n: s.items.length, pct: s.items.length ? d / s.items.length : 0, q, a, acc: q >= 10 ? a / q : null, blocks: lg.length };
}
function worstSubject() {
  let best = null;
  for (const s of SUBJ) { const st = stats(s.name); if (st.acc !== null && (!best || st.acc < best.acc)) best = { name: s.name, acc: st.acc }; }
  return best;
}
const provaWeek = () => Math.floor(diffDays(parse(S.cfg.prova), parse(S.cfg.start)) / 7) + 1;
function hoursFor(n) { const c = S.cfg; return n > provaWeek() ? c.hPost : n >= c.f3 ? c.h3 : n >= c.f2 ? c.h2 : c.h1; }
const weekMeta = n => hoursFor(n) * S.cfg.dias;
const weekOf = ds => Math.floor(diffDays(parse(ds), parse(S.cfg.start)) / 7) + 1;
const phaseOf = n => n > provaWeek() ? 'Pós-prova' : n >= S.cfg.f3 ? 'Fase 3' : n >= S.cfg.f2 ? 'Fase 2' : 'Fase 1';
const blocksIn = n => S.log.filter(e => e.y !== 'skip' && weekOf(e.d) === n).length;
const curWeek = () => Math.floor(diffDays(today(), parse(S.cfg.start)) / 7) + 1;
const pctTxt = x => Math.round(x * 100) + '%';

/* ---------- telas ---------- */
const ICON = {
  hoje: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
  mat: '<svg viewBox="0 0 24 24"><path d="M5 6h14M5 12h14M5 18h9"/></svg>',
  sem: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  cic: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M20 4v5h-5M4 20v-5h5"/></svg>'
};
const TABS = [['hoje', 'Hoje', ICON.hoje], ['mat', 'Matérias', ICON.mat], ['sem', 'Semanas', ICON.sem], ['cic', 'Ciclo', ICON.cic], ['rot', 'Rotina', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>']];

function planItem(o) {
  const name = CYC[(S.pos + o) % CYC.length];
  if (name === RV) return { name, t: 'Revisão da semana: erros e itens marcados' };
  if (name === QV) { const w = worstSubject(); return { name, t: w ? 'Questões de ' + w.name : 'Questões de qualquer matéria' }; }
  let before = 0; for (let j = 0; j < o; j++) if (CYC[(S.pos + j) % CYC.length] === name) before++;
  const ix = nextIdx(name, before + 1)[before];
  return { name, t: ix === undefined ? 'Fila concluída: revisão' : BY[name].items[ix][0] };
}
function upcoming() {
  let r = '';
  for (let o = (ui.off || 0) + 1; o <= (ui.off || 0) + 6; o++) {
    if (o >= CYC.length) break;
    const p = planItem(o);
    r += '<button class="sub-card" data-act="goto" data-o="' + o + '"><span class="chip" style="--c:' + COLOR(p.name) + ';--on:' + ON(p.name) + '">' + esc(ABBR(p.name)) + '</span>' +
      '<span class="grow"><b>' + esc(p.name) + '</b><div class="nx">' + esc(p.t) + '</div></span><span class="mut">+' + o + '</span></button>';
  }
  return r ? '<div class="card"><h3>Próximos blocos</h3><div class="list">' + r + '</div></div>' : '';
}
function viewHoje() {
  const o = Math.min(ui.off || 0, CYC.length - 1), idx = (S.pos + o) % CYC.length, name = CYC[idx], isQ = name === QV;
  const lab = o ? 'Previsto' : 'Faça agora';
  const t = today(), left = diffDays(parse(S.cfg.prova), t);
  const stOf = i => { if (i >= S.pos) return ''; for (let j = S.log.length - 1; j >= 0; j--) if (S.log[j].c === i + 1) return S.log[j].y === 'skip' ? 'k' : 'd'; return 'd'; };
  const dots = CYC.map((_, i) => { const st = stOf(i); const lab = st === 'k' ? ' (pulado)' : st === 'd' ? ' (já passou)' : ''; return '<button class="dt" data-act="dot" data-o="' + ((i - S.pos + CYC.length) % CYC.length) + '" aria-label="Bloco ' + (i + 1) + ': ' + esc(CYC[i]) + lab + '" title="' + (i + 1) + ' · ' + esc(CYC[i]) + lab + '"><i class="' + st + (i === idx ? ' n' : '') + '"></i></button>'; }).join('');
  let now = '', how = DATA.como[name] || '', goK = name, goI = '';
  if (name === RV) {
    goK = '';
    now = '<small>' + lab + '</small><p>Revisão semanal</p><span class="src">Caderno de erros · itens marcados · sem aula nova</span>';
  } else if (isQ) {
    const w = worstSubject(); goK = w ? w.name : '';
    now = '<small>' + lab + '</small><p>' + (w ? 'Questões de ' + esc(w.name) + ' (acerto ' + pctTxt(w.acc) + ')' : 'Questões Vunesp de qualquer matéria que você já viu') + '</p>';
  } else {
    let before = 0; for (let j = 0; j < o; j++) if (CYC[(S.pos + j) % CYC.length] === name) before++;
    const ix = nextIdx(name, before + 2).slice(before), s = BY[name]; goI = ix.length ? ix[0] : '';
    if (!ix.length) now = '<small>Fila concluída</small><p>Revise os itens marcados em "Revisar" e resolva questões desta matéria.</p>';
    else {
      now = '<small>' + lab + '</small><p>' + esc(s.items[ix[0]][0]) + '</p><span class="src">' + esc(s.items[ix[0]][2] || s.items[ix[0]][1]) + '</span>' + (s.items[ix[0]][3] ? '<span class="src"><a class="al" href="' + esc(s.items[ix[0]][3]) + '" target="_blank" rel="noopener">Abrir a aula no AlfaCon ›</a></span>' : '');
      if (ix[1] !== undefined) now += '<p class="then">Se der tempo: ' + esc(s.items[ix[1]][0]) + '</p>';
    }
  }
  const goAttr = ' data-act="gosubj" data-k="' + esc(goK) + '"' + (goI !== '' ? ' data-i="' + goI + '"' : '') + ' data-o="' + o + '" role="button" tabindex="0"';
  const goHint = (isQ || name === RV) ? 'Ver matérias ›' : 'Abrir na fila ›';
  const wk = curWeek(), meta = weekMeta(wk), feitos = blocksIn(wk);
  const todayN = S.log.filter(e => e.y !== 'skip' && e.d === ymd(new Date())).length;
  const last = S.log.slice(-5).reverse();
  const totalDone = SUBJ.reduce((a, s) => a + (S.done[s.name] || []).length, 0), total = SUBJ.reduce((a, s) => a + s.items.length, 0);
  let wkCard;
  if (wk < 1) wkCard = '<div class="card"><h3>O plano começa em ' + dmy(parse(S.cfg.start)) + '</h3><p class="mut" style="margin:0">Faltam ' + (-diffDays(t, parse(S.cfg.start))) + ' dias. Você já pode abrir as filas em Matérias.</p></div>';
  else wkCard = '<div class="card"><div class="row"><div class="grow"><h3>Semana ' + wk + ' · ' + phaseOf(wk) + '</h3>' +
    '<div class="bar" style="--c:var(--accent)"><i style="width:' + Math.min(100, meta ? feitos / meta * 100 : 0) + '%"></i></div>' +
    '<div class="kv"><span><b>' + feitos + '</b> de ' + meta + ' blocos</span><span>hoje: <b>' + todayN + '</b></span></div></div></div></div>';
  return '<header class="top"><div><small>TJSP Escrevente · 2ª a 10ª RAJ</small><h1>Hoje, ' + dm(t) + '</h1></div>' +
    '<div class="count"><b>' + (left >= 0 ? left : 0) + '</b><span>dias para a prova</span></div></header>' +
    '<section class="block" style="--c:' + COLOR(name) + ';--on:' + ON(name) + '">' +
    '<div class="blk-top"><span>Bloco ' + (idx + 1) + ' de ' + CYC.length + (o ? ' · daqui a ' + o + (idx < S.pos ? ' (próxima volta)' : '') : ' · agora') + '</span><span class="pager"><button data-act="prev" aria-label="Bloco anterior"' + (o ? '' : ' disabled') + '>‹</button><button data-act="next" aria-label="Próximo bloco"' + (o >= CYC.length - 1 ? ' disabled' : '') + '>›</button></span></div>' +
    '<h2 class="go"' + goAttr + '>' + esc(name) + ' <span aria-hidden="true">›</span></h2><div class="dots" role="group" aria-label="Blocos do ciclo">' + dots + '</div><div class="leg" aria-hidden="true">● já passou · ○ pulado · ◎ este bloco</div>' +
    '<div class="now go"' + goAttr + '>' + now + '<span class="src">' + goHint + '</span></div><p class="how">' + esc(how) + '</p>' +
    (o ? '<div class="actions"><button class="btn pri" data-act="off0">Voltar ao bloco de agora</button></div></section>'
       : '<div class="actions"><button class="btn pri" data-act="finish">Concluí este bloco</button><button class="btn ghost" data-act="skip">Pular</button></div></section>') +
    upcoming() + wkCard +
    '<div class="card"><h3>Visão geral</h3><div class="bar" style="--c:var(--good)"><i style="width:' + (total ? totalDone / total * 100 : 0) + '%"></i></div>' +
    '<div class="kv"><span><b>' + totalDone + '</b> de ' + total + ' itens das filas</span><span>' + pctTxt(total ? totalDone / total : 0) + '</span></div></div>' +
    (last.length ? '<div class="card"><h3>Últimos blocos</h3>' + last.map(e => '<div class="row" style="padding:6px 0"><span class="chip" style="--c:' + COLOR(e.s) + ';--on:' + ON(e.s) + ';width:32px;height:32px">' + esc(ABBR(e.s)) + '</span><div class="grow"><b style="font-size:14px">' + esc(e.s) + '</b><div class="mut" style="font-size:12px">' + dm(parse(e.d)) + ' · ' + (e.y === 'skip' ? 'pulado' : e.y === 'q' ? 'questões' : 'aula/leitura') + (e.q ? ' · ' + e.a + '/' + e.q + ' acertos' : '') + '</div></div></div>').join('') +
      '<div style="margin-top:8px"><button class="btn plain" data-act="undo">Desfazer o último</button></div></div>' : '');
}

function viewMat() {
  if (ui.subj) return viewSubj(ui.subj);
  return '<header class="top"><div><small>' + SUBJ.length + ' filas de estudo</small><h1>Matérias</h1></div></header><div class="list">' +
    SUBJ.map(s => {
      const st = stats(s.name), nx = nextIdx(s.name, 1);
      return '<button class="sub-card" data-act="open" data-k="' + esc(s.name) + '"><span class="chip" style="--c:' + s.color + '">' + esc(s.abbr) + '</span>' +
        '<span class="grow"><b>' + esc(s.name) + '</b><div class="bar" style="--c:' + s.color + ';margin-top:6px"><i style="width:' + st.pct * 100 + '%"></i></div>' +
        '<div class="nx">' + (nx.length ? 'Próximo: ' + esc(s.items[nx[0]][0]) : 'Fila concluída') + '</div></span>' +
        '<span class="pct">' + st.d + '/' + st.n + '</span></button>';
    }).join('') + '</div>';
}

function viewSubj(k) {
  const s = BY[k], st = stats(k), ds = doneSet(k), rv = new Set(S.rev[k] || []);
  let first = -1; for (let j = 0; j < s.items.length; j++) if (!ds.has(j)) { first = j; break; }
  const plan = ui.focus != null && ui.focus !== first && ui.focus < s.items.length && !ds.has(ui.focus) ? ui.focus : -1;
  const scrollTo = plan >= 0 ? plan : first;
  const meta = subjMeta(k), wl = Math.max(diffDays(parse(meta), today()) / 7, 1), left = st.n - st.d;
  const pace = left > 0 && parse(meta) > today() ? (Math.round(left / wl * 10) / 10) : null;
  return '<button class="back" data-act="back">‹ Matérias</button>' +
    '<header class="top" style="padding-top:4px"><div><small>' + st.d + ' de ' + st.n + ' itens</small><h1>' + esc(k) + '</h1></div><span class="chip" style="--c:' + s.color + '">' + esc(s.abbr) + '</span></header>' +
    '<div class="card"><div class="bar" style="--c:' + s.color + '"><i style="width:' + st.pct * 100 + '%"></i></div>' +
    '<div class="kv"><span>Blocos feitos <b>' + st.blocks + '</b></span><span>Acerto <b>' + (st.acc === null ? (st.q ? st.q + ' questões (mín. 10)' : '—') : pctTxt(st.acc)) + '</b></span></div>' +
    '<div class="grid2" style="margin-top:12px"><div class="field"><label for="metaD">Meta de conclusão</label><input id="metaD" type="date" value="' + meta + '" data-act="meta" data-k="' + esc(k) + '"></div>' +
    '<div class="field"><label>Ritmo necessário</label><div style="padding:11px 0;font-weight:600">' + (left === 0 ? 'Concluída' : pace === null ? 'Meta já passou' : pace + ' itens/semana') + '</div></div></div></div>' +
    '<div class="card">' + s.items.map((it, i) =>
      '<div class="item' + (ds.has(i) ? ' done' : '') + (i === first ? ' target' : i === plan ? ' plan' : '') + '"' + (i === scrollTo ? ' id="nextItem"' : '') + '><button class="tick' + (ds.has(i) ? ' on' : '') + '" data-act="tick" data-k="' + esc(k) + '" data-i="' + i + '" aria-label="' + (ds.has(i) ? 'Desmarcar' : 'Marcar como feito') + ': ' + esc(it[0]) + '">' + (ds.has(i) ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + '</button>' +
      '<div class="tx"><p><span class="mut">' + (i + 1) + '.</span> ' + esc(it[0]) + '</p><small>' + esc(it[2] || it[1]) + '</small>' + (it[3] ? '<div style="margin-top:4px"><a class="al" href="' + esc(it[3]) + '" target="_blank" rel="noopener">Abrir no AlfaCon ›</a></div>' : '') + (i === first ? '<div style="margin-top:6px"><span class="pill good">Estudar agora</span></div>' : i === plan ? '<div style="margin-top:6px"><span class="pill warn">Previsto para daqui a ' + (ui.focusO || 0) + (ui.focusO === 1 ? ' bloco' : ' blocos') + '</span></div>' : '') + '</div>' +
      '<button class="flag' + (rv.has(i) ? ' on' : '') + '" data-act="rev" data-k="' + esc(k) + '" data-i="' + i + '" aria-pressed="' + rv.has(i) + '">Revisar</button></div>').join('') + '</div>';
}

function chart() {
  const N = 52, cm = [], cd = []; let a = 0, b = 0;
  for (let n = 1; n <= N; n++) { a += weekMeta(n); b += blocksIn(n); cm.push(a); cd.push(b); }
  const pw = provaWeek(), top = Math.max(cm[Math.min(pw, N) - 1] * 1.05, 10);
  const X = n => 28 + (n - 1) / (N - 1) * 280, Y = v => 104 - v / top * 92;
  const pm = cm.map((v, i) => (i ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(Math.min(v, top)).toFixed(1)).join('');
  const cw = Math.max(1, Math.min(curWeek(), N));
  const pd = cd.slice(0, cw).map((v, i) => (i ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const ticks = [0, .5, 1].map(f => { const v = Math.round(top * f); return '<line class="g" x1="28" x2="308" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="24" y="' + (Y(v) + 3) + '" text-anchor="end">' + v + '</text>'; }).join('');
  return '<svg class="chart" viewBox="0 0 320 128" role="img" aria-label="Meta acumulada contra blocos feitos">' + ticks +
    '<path d="' + pm + '" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"/>' +
    '<path d="' + pd + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<line x1="' + X(Math.min(pw, N)) + '" x2="' + X(Math.min(pw, N)) + '" y1="12" y2="104" stroke="var(--bad)" stroke-width="1" stroke-dasharray="2 3"/>' +
    '<text x="' + X(Math.min(pw, N)) + '" y="10" text-anchor="middle">prova</text><text x="28" y="120">semana 1</text><text x="308" y="120" text-anchor="end">52</text></svg>';
}
function viewSem() {
  const cw = curWeek(), pw = provaWeek(); let metaPast = 0, feitoPast = 0;
  for (let n = 1; n < cw; n++) { metaPast += weekMeta(n); feitoPast += blocksIn(n); }
  const saldo = feitoPast - metaPast, all = S.log.filter(e => e.y !== 'skip').length;
  let rows = '';
  for (let n = 1; n <= 52; n++) {
    const st = addDays(parse(S.cfg.start), (n - 1) * 7), en = addDays(st, 5), m = weekMeta(n), f = blocksIn(n);
    const past = n < cw, sd = f - m;
    rows += '<div class="week' + (n === cw ? ' now' : '') + (n === pw ? ' prova' : '') + '" ' + (n === cw ? 'id="curW"' : '') + '><b>S' + n + '</b>' +
      '<span>' + dm(st) + ' a ' + dm(en) + ' · ' + phaseOf(n) + (n === pw ? ' · <b>PROVA dom ' + dm(addDays(st, 6)) + '</b>' : '') + '</span>' +
      '<span>' + f + '/' + m + (past ? ' <span class="pill ' + (sd >= 0 ? 'good' : 'bad') + '">' + (sd >= 0 ? '+' : '') + sd + '</span>' : '') + '</span></div>';
  }
  return '<header class="top"><div><small>52 semanas · rampa de 1, 2 e 3 h por dia</small><h1>Semanas</h1></div></header>' +
    '<div class="card"><div class="grid2"><div><small>Blocos feitos</small><div style="font:700 28px var(--font-head)">' + all + '</div></div>' +
    '<div><small>Saldo até a semana passada</small><div style="font:700 28px var(--font-head);color:var(--' + (saldo >= 0 ? 'good' : 'bad') + ')">' + (saldo >= 0 ? '+' : '') + saldo + '</div></div></div>' +
    '<div style="margin-top:12px">' + chart() + '</div><div class="kv"><span>— — meta acumulada</span><span><b>——</b> feito</span></div></div><div class="list">' + rows + '</div>';
}

/* ---------- notificações ---------- */
const NSUP = 'Notification' in window && 'serviceWorker' in navigator;
function notifCard() {
  const n = S.notif;
  if (!NSUP) return '<div class="note">Este navegador não suporta notificações.</div>';
  const perm = Notification.permission;
  let st = n.on && perm === 'granted' ? '<span class="pill good">ligadas</span>' : perm === 'denied' ? '<span class="pill bad">bloqueadas no navegador</span>' : '<span class="pill">desligadas</span>';
  return '<div class="row"><div class="grow"><h3 style="margin:0">Aviso diário</h3></div>' + st + '</div>' +
    '<p class="mut" style="margin:8px 0 12px;font-size:13px">Uma notificação por dia com o bloco da vez e o resumo da rotina de hoje. No Android, o Chrome pode atrasar o aviso, principalmente se o app ficar dias sem ser aberto.</p>' +
    '<div class="grid2"><div class="field"><label for="nTime">Horário</label><input id="nTime" type="time" value="' + esc(n.time) + '" data-act="ntime"></div>' +
    '<div class="field"><label>&nbsp;</label>' + (n.on && perm === 'granted' ? '<button class="btn plain" style="width:100%" data-act="noff">Desligar</button>' : '<button class="btn solid" style="width:100%" data-act="non">Ligar avisos</button>') + '</div></div>' +
    (n.on && perm === 'granted' ? '<div style="margin-top:10px"><button class="btn plain" data-act="ntest">Enviar um aviso de teste</button></div>' : '') +
    (n.on && perm === 'granted' ? pushBox() : '') +
    (perm === 'denied' ? '<div class="note" style="margin-top:10px">Para liberar: toque no cadeado ao lado do endereço, Permissões, Notificações, Permitir.</div>' : '');
}
/* Envio por GitHub Actions (Web Push). As chaves são geradas aqui no aparelho; a chave privada só vai para o seu segredo no GitHub. */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const u8 = b => { const p = '='.repeat((4 - b.length % 4) % 4), r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function pushKeys() {
  try { const k = JSON.parse(localStorage.getItem('ciclo-push') || 'null'); if (k && k.pub && k.priv) return k; } catch (e) {}
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const k = { pub: b64u(await crypto.subtle.exportKey('raw', kp.publicKey)), priv: (await crypto.subtle.exportKey('jwk', kp.privateKey)).d };
  localStorage.setItem('ciclo-push', JSON.stringify(k)); return k;
}
async function pushSetup() {
  try {
    if (!NSUP || !('PushManager' in window)) throw new Error('Este navegador não suporta push.');
    const reg = await navigator.serviceWorker.ready, k = await pushKeys();
    const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe();
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(k.pub) });
    ui.pushCode = JSON.stringify({ sub: sub.toJSON(), pub: k.pub, priv: k.priv }); ui.pushErr = '';
  } catch (e) { ui.pushCode = ''; ui.pushErr = String(e && e.message || e); }
  ui.keepScroll = true; render();
}
async function pushOff() {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) {}
  ui.pushCode = ''; ui.keepScroll = true; render();
}
function pushBox() {
  if (!('PushManager' in window)) return '';
  return '<div class="sec" style="margin:16px 0 6px">Horário exato (opcional)</div>' +
    '<p class="mut" style="margin:0 0 10px;font-size:13px">O GitHub manda o aviso todo dia às 06:00 (Brasília), mesmo com o app fechado. Precisa colar um código uma vez no repositório.</p>' +
    (ui.pushErr ? '<div class="note">' + esc(ui.pushErr) + '</div>' : '') +
    (ui.pushCode ? '<div class="field"><label for="pcode">Código (cole inteiro no segredo PUSH_CONFIG)</label><textarea id="pcode" readonly rows="4" style="width:100%;font:12px monospace;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);color:var(--fg);padding:8px">' + esc(ui.pushCode) + '</textarea></div>' +
      '<div class="actions" style="margin-top:8px"><button class="btn solid" style="flex:1" data-act="pushcopy">Copiar código</button><button class="btn plain" data-act="pushoff">Cancelar envio</button></div>' +
      '<ol style="font-size:13px;padding-left:18px;margin:12px 0 0"><li>No GitHub: repositório ciclo-tjsp, Settings, Secrets and variables, Actions, New repository secret.</li><li>Nome: <b>PUSH_CONFIG</b>. Valor: o código copiado.</li><li>Em Actions, workflow "Aviso diário", Run workflow, para testar.</li></ol>'
     : '<button class="btn plain" data-act="pushsetup">Gerar código do envio</button>');
}
function rotSummary(dow) {
  if (dow === 0) return 'Domingo: descanso de estudo. Às 18:00, 30 min para planejar a semana.';
  if (dow === 6) return 'Sábado: 9:00 revisão semanal · 10:15 mais um bloco · depois treino.';
  return 'Seg a sex: 6:30 bloco 1 · 7:35 bloco 2 · 9:00 às 17:30 trabalho · 17:45 treino · 20:00 revisão rápida (opcional).';
}
function blockLine() {
  const name = CYC[S.pos % CYC.length];
  if (name === RV) return 'Bloco da vez: Revisão semanal (caderno de erros e itens marcados).';
  if (name === QV) { const w = worstSubject(); return 'Bloco da vez: Questões' + (w ? ' de ' + w.name : '') + '.'; }
  const ix = nextIdx(name, 1)[0];
  return 'Bloco da vez: ' + name + (ix === undefined ? ' (fila concluída: revisão)' : ' · ' + BY[name].items[ix][0]) + '.';
}
const SNAP = './__estado.json';
function snapObj() {
  return { on: !!(S.notif.on && NSUP && Notification.permission === 'granted'), time: S.notif.time, last: S.notif.last, block: blockLine(), rot: [0, 1, 2, 3, 4, 5, 6].map(rotSummary), agenda: [0, 1, 2, 3, 4, 5, 6].map(d => ROT[d === 0 ? 'dom' : d === 6 ? 'sab' : 'sem'].map(r => [r[0], r[2]])), prova: S.cfg.prova };
}
async function syncSnap() {
  if (!('caches' in window)) return;
  try { const c = await caches.open('ciclo-estado'); await c.put(SNAP, new Response(JSON.stringify(snapObj()), { headers: { 'content-type': 'application/json' } })); } catch (e) {}
}
function dueNow() {
  const n = new Date(), hm = pad(n.getHours()) + ':' + pad(n.getMinutes());
  return S.notif.on && S.notif.last !== ymd(n) && hm >= S.notif.time;
}
async function showDaily(test) {
  if (!NSUP || Notification.permission !== 'granted') return false;
  const n = new Date(), left = diffDays(parse(S.cfg.prova), today());
  const reg = await navigator.serviceWorker.ready;
  const ps = partes(snapObj(), n);
  for (const p of ps) await reg.showNotification((test ? 'Teste: ' : '') + p.title, { body: p.body, tag: p.tag, icon: './icon-192.png', badge: './icon-192.png', renotify: true });
  if (!test) { S.notif.last = ymd(n); save(); }
  return true;
}
async function enableNotif() {
  if (!NSUP) return;
  let p = Notification.permission;
  if (p === 'default') p = await Notification.requestPermission();
  if (p !== 'granted') { storeNote = 'A permissão de notificação não foi concedida.'; render(); return; }
  S.notif.on = true; storeNote = ''; save();
  try { const reg = await navigator.serviceWorker.ready; if (reg.periodicSync) await reg.periodicSync.register('aviso-diario', { minInterval: 6 * 3600 * 1000 }); } catch (e) {}
  render();
}
async function checkDue() { try { if (dueNow()) await showDaily(false); } catch (e) {} }

function viewCic() {
  const c = S.cfg;
  const num = (id, lab, v, min, max) => '<div class="field"><label for="' + id + '">' + lab + '</label><input id="' + id + '" type="number" inputmode="numeric" min="' + min + '" max="' + max + '" value="' + v + '" data-act="cfg" data-f="' + id + '"></div>';
  return '<header class="top"><div><small>' + CYC.length + ' blocos que se repetem</small><h1>Ciclo</h1></div></header>' +
    '<p class="mut" style="margin:0 0 10px">Cada bloco concluído avança um passo. Se faltar um dia, você retoma do ponto em que parou. Toque em um passo para começar dali.</p>' +
    CYC.map((n, i) => '<button class="step' + (i === S.pos % CYC.length ? ' cur' : '') + '" style="--c:' + COLOR(n) + '" data-act="setpos" data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span class="sw"></span><span class="grow">' + esc(n) + '</span>' + (i === S.pos % CYC.length ? '<span class="pill good">agora</span>' : '') + '</button>').join('') +
    '<div class="sec">Notificações</div><div class="card">' + notifCard() + '</div>' +
    '<div class="sec">Datas e horas por dia</div><div class="card"><div class="grid2">' +
    '<div class="field"><label for="cStart">Início do plano (segunda)</label><input id="cStart" type="date" value="' + c.start + '" data-act="cfg" data-f="start"></div>' +
    '<div class="field"><label for="cProva">Data da prova</label><input id="cProva" type="date" value="' + c.prova + '" data-act="cfg" data-f="prova"></div>' +
    num('dias', 'Dias de estudo por semana', c.dias, 1, 7) + num('h1', 'Horas/dia, fase 1', c.h1, 0, 12) + num('h2', 'Horas/dia, fase 2', c.h2, 0, 12) + num('h3', 'Horas/dia, fase 3', c.h3, 0, 12) +
    num('hPost', 'Horas/dia, pós-prova', c.hPost, 0, 12) + num('f2', 'Fase 2 começa na semana', c.f2, 1, 52) + num('f3', 'Fase 3 começa na semana', c.f3, 1, 52) + '</div></div>' +
    '<div class="sec">Siglas das fontes</div><div class="card" style="font-size:13px"><b>PF-ESC</b> curso Escrivão PF · <b>DIR</b> Matérias de Direito comuns · <b>COM</b> Matérias comuns · <b>PCSP</b> Escrivão PC SP · <b>GRATIS</b> fora do AlfaCon (Planalto e site do TJSP).</div>' +
    '<div class="sec">Sincronizar aparelhos</div><div class="card">' + syncCard() + '</div>' +
    '<div class="sec">Dados</div><div class="card">' + (storeNote ? '<div class="note">' + esc(storeNote) + '</div>' : '') +
    '<p class="mut" style="margin:0 0 10px;font-size:13px">' + (syncOn() ? 'O progresso fica neste aparelho e também na nuvem. O backup abaixo é uma cópia extra.' : 'Seu progresso fica salvo só neste aparelho. Se trocar de celular ou limpar os dados do navegador, ele se perde: ligue a sincronização acima ou use o backup abaixo.') + '</p>' +
    '<div class="actions" style="margin-bottom:12px"><button class="btn plain" style="flex:1" data-act="export">Exportar backup</button><button class="btn plain" style="flex:1" data-act="import">Importar backup</button></div>' +
    (ui.confirmReset ? '<div class="note">Isso apaga todo o progresso e o registro. Tem certeza?</div><div class="actions"><button class="btn danger" data-act="reset2">Apagar tudo</button><button class="btn plain" data-act="reset0">Cancelar</button></div>' : '<button class="btn danger" data-act="reset1">Apagar progresso e recomeçar</button>') + '</div>';
}

const ROT_T = { sem: 'Seg a sex', sab: 'Sábado', dom: 'Domingo' };
const ROT = {
  sem: [
    ['06:00', '6:00', 'Acordar, banho e dentes (até 6:30)'],
    ['06:30', '6:30 – 7:25', 'Bloco 1: aula nova + exercícios'],
    ['07:25', '7:25 – 7:35', 'Pausa: água e alongar'],
    ['07:35', '7:35 – 8:20', 'Bloco 2: questões ou lei seca'],
    ['08:20', '8:20 – 8:55', 'Café da manhã e se arrumar'],
    ['08:55', '8:55', 'Sair para o trabalho'],
    ['09:00', '9:00 – 17:30', 'Trabalho. No almoço: caderno de erros (15 min)'],
    ['17:30', '17:30 – 17:45', 'Ir para a academia'],
    ['17:45', '17:45 – 19:05', 'Treino (1h) + cardio (20 min)'],
    ['19:05', '19:05 – 19:20', 'Voltar para casa'],
    ['19:20', '19:20 – 20:00', 'Banho e jantar'],
    ['20:00', '20:00 – 20:30', 'Revisão rápida ou 10 a 15 questões (opcional)'],
    ['20:30', '20:30 – 22:00', 'Livre'],
    ['22:00', '22:00', 'Telas desligadas'],
    ['22:30', '22:30', 'Dormir']
  ],
  sab: [
    ['07:30', '7:30 ou 8:00', 'Acordar mais tarde'],
    ['09:00', '9:00 – 10:00', 'Revisão semanal'],
    ['10:15', '10:15 – 11:15', 'Mais um bloco de estudo'],
    ['11:30', 'Depois', 'Treino na academia'],
    ['14:00', 'Tarde', 'Livre']
  ],
  dom: [
    ['08:00', 'Dia todo', 'Descanso de estudo. Treino leve ou descanso'],
    ['18:00', 'Fim do dia', '30 min: olhar o app e planejar a semana']
  ]
};
function viewRot() {
  const n = new Date(), dow = n.getDay(), tm = dow === 0 ? 'dom' : dow === 6 ? 'sab' : 'sem';
  const k = ui.rot || tm, rows = ROT[k], mins = n.getHours() * 60 + n.getMinutes();
  let cur = -1;
  if (k === tm) rows.forEach((r, i) => { const p = r[0].split(':').map(Number); if (p[0] * 60 + p[1] <= mins) cur = i; });
  return '<header class="top"><div><small>Seu dia a dia</small><h1>Rotina</h1></div></header>' +
    '<div class="actions" style="margin-bottom:10px">' + Object.keys(ROT_T).map(x => '<button class="btn ' + (x === k ? 'solid' : 'plain') + '" style="flex:1" data-act="rotday" data-d="' + x + '">' + ROT_T[x] + '</button>').join('') + '</div>' +
    '<div class="card" style="padding:4px 16px">' + rows.map((r, i) => '<div style="display:flex;gap:12px;align-items:baseline;padding:10px 0;' + (i ? 'border-top:1px solid var(--line);' : '') + '"><span class="mut" style="min-width:96px;font-size:13px;font-variant-numeric:tabular-nums">' + esc(r[1]) + '</span><span style="flex:1;' + (i === cur ? 'font-weight:600;color:var(--accent)' : '') + '">' + esc(r[2]) + '</span>' + (i === cur ? '<span class="pill good">agora</span>' : '') + '</div>').join('') + '</div>' +
    '<div class="sec">Lembretes</div><div class="card" style="font-size:13px">Treino: segunda, terça, quinta e sexta, mais um no sábado. Quarta sem treino.<br>Sono: hoje você dorme à meia-noite. Antecipe 15 minutos por semana até 22:30.<br>Se o dia apertar, proteja nesta ordem: sono, estudo da manhã, caderno de erros, estudo da noite, treino (encurte para 30 min).<br>A partir de 11/01 (3 h por dia), estenda o estudo da noite.</div>';
}
function render() {
  const y = window.scrollY;
  const v = ui.tab === 'hoje' ? viewHoje() : ui.tab === 'mat' ? viewMat() : ui.tab === 'sem' ? viewSem() : ui.tab === 'rot' ? viewRot() : viewCic();
  const banner = storeNote && ui.tab !== 'cic' ? '<div class="note" style="margin-top:12px">' + esc(storeNote) + '</div>' : '';
  $('#app').innerHTML = banner + v;
  $('#nav').innerHTML = TABS.map(t => '<button data-act="tab" data-t="' + t[0] + '"' + (ui.tab === t[0] ? ' aria-current="page"' : '') + '>' + t[2] + '<span>' + t[1] + '</span></button>').join('');
  const tg = ui.scrollTo ? $('#nextItem') : null;
  if (tg) tg.scrollIntoView({ block: 'center' }); else window.scrollTo(0, ui.keepScroll ? y : 0);
  ui.keepScroll = false; ui.scrollTo = false;
}

/* ---------- concluir bloco ---------- */
function openFinish() {
  const name = CYC[S.pos % CYC.length], isQ = name === QV;
  let body = '';
  if (name === RV) {
    body += '<div class="note">Marque como concluído depois de rever o caderno de erros e os itens marcados da semana.</div>';
  } else if (isQ) {
    const w = worstSubject();
    body += '<fieldset><legend>Matéria das questões</legend><div class="field"><select id="qsubj">' + SUBJ.map(s => '<option value="' + esc(s.name) + '"' + (w && w.name === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</select></div></fieldset>';
  } else {
    const ix = nextIdx(name, 2), s = BY[name];
    if (ix.length) body += '<fieldset><legend>O que você concluiu?</legend>' + ix.map((i, n) => '<label class="opt"><input type="checkbox" name="it" value="' + i + '"' + (n === 0 ? ' checked' : '') + '><span>' + esc(s.items[i][0]) + '<br><small>' + esc(s.items[i][2] || s.items[i][1]) + '</small></span></label>').join('') + '</fieldset>';
    else body += '<div class="note">A fila desta matéria acabou. Este bloco conta como revisão.</div>';
  }
  if (name !== 'Redação' && name !== RV) body += '<fieldset><legend>Questões (opcional)</legend><div class="nums"><div class="field"><label for="qn">Feitas</label><input id="qn" type="number" inputmode="numeric" min="0" value="0"></div><div class="field"><label for="qa">Acertos</label><input id="qa" type="number" inputmode="numeric" min="0" value="0"></div></div></fieldset>';
  $('#sheet').innerHTML = '<h3>Concluir bloco ' + (S.pos % CYC.length + 1) + '</h3><p class="mut" style="margin:4px 0 0">' + esc(name) + '</p>' + body +
    '<div class="actions"><button class="btn solid" style="flex:1" data-act="commit">Salvar e avançar</button><button class="btn plain" data-act="close">Cancelar</button></div>';
  $('#sheet').dataset.name = name; $('#shade').hidden = false;
  const f = $('#sheet input,#sheet select,#sheet button'); if (f) f.focus();
}
const closeSheet = () => { $('#shade').hidden = true; };
function commit() {
  const name = $('#sheet').dataset.name, isQ = name === QV;
  const subj = isQ ? $('#qsubj').value : name;
  const items = [...document.querySelectorAll('#sheet input[name=it]:checked')].map(i => +i.value);
  const q = Math.max(0, +($('#qn') && $('#qn').value) || 0), a = Math.min(q, Math.max(0, +($('#qa') && $('#qa').value) || 0));
  if (items.length) S.done[subj] = [...new Set([...(S.done[subj] || []), ...items])].sort((x, y) => x - y);
  S.log.push({ d: ymd(new Date()), s: subj, c: S.pos % CYC.length + 1, y: isQ ? 'q' : 'a', n: items, q, a });
  S.pos = (S.pos + 1) % CYC.length; ui.off = 0; save(); closeSheet(); render();
}
function undo() {
  const e = S.log.pop(); if (!e) return;
  if (e.n && e.n.length) S.done[e.s] = (S.done[e.s] || []).filter(i => !e.n.includes(i));
  S.pos = (e.c - 1 + CYC.length) % CYC.length; ui.off = 0; save(); render();
}
function exportBackup() {
  const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ciclo-tjsp-backup-' + ymd(new Date()) + '.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importBackup() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
  i.onchange = async () => {
    try { const f = i.files[0]; if (!f) return; S = migrate(JSON.parse(await f.text())); save(); storeNote = 'Backup importado.'; render(); }
    catch (e) { storeNote = 'Arquivo de backup inválido.'; render(); }
  };
  i.click();
}

/* ---------- eventos ---------- */
document.addEventListener('click', ev => {
  if (ev.target.closest('a[href]')) return;
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'tab') { ui.tab = b.dataset.t; ui.subj = null; ui.confirmReset = false; storeNote = ''; render(); if (ui.tab === 'sem') { const c = $('#curW'); if (c) c.scrollIntoView({ block: 'center' }); } }
  else if (act === 'dot') { ui.off = Math.min(CYC.length - 1, +b.dataset.o || 0); ui.keepScroll = true; render(); }
  else if (act === 'prev') { ui.off = Math.max(0, (ui.off || 0) - 1); ui.keepScroll = true; render(); }
  else if (act === 'next') { ui.off = Math.min(CYC.length - 1, (ui.off || 0) + 1); ui.keepScroll = true; render(); }
  else if (act === 'off0') { ui.off = 0; render(); }
  else if (act === 'goto') { ui.off = +b.dataset.o; render(); }
  else if (act === 'finish') openFinish();
  else if (act === 'close') closeSheet();
  else if (act === 'commit') commit();
  else if (act === 'skip') { S.log.push({ d: ymd(new Date()), s: CYC[S.pos % CYC.length], c: S.pos % CYC.length + 1, y: 'skip', n: [], q: 0, a: 0 }); S.pos = (S.pos + 1) % CYC.length; ui.off = 0; save(); render(); }
  else if (act === 'rotday') { ui.rot = b.dataset.d; ui.keepScroll = true; render(); }
  else if (act === 'undo') undo();
  else if (act === 'gosubj') {
    ui.tab = 'mat'; ui.confirmReset = false;
    if (!b.dataset.k) { ui.subj = null; ui.focus = null; }
    else { ui.subj = b.dataset.k; ui.focus = b.dataset.i === undefined ? null : +b.dataset.i; ui.focusO = +b.dataset.o || 0; ui.scrollTo = true; }
    render();
  }
  else if (act === 'open') { ui.subj = b.dataset.k; ui.focus = null; ui.scrollTo = true; render(); }
  else if (act === 'back') { ui.subj = null; ui.focus = null; render(); }
  else if (act === 'tick') {
    const k = b.dataset.k, i = +b.dataset.i, set = doneSet(k);
    if (set.has(i)) set.delete(i); else set.add(i);
    S.done[k] = [...set].sort((x, y) => x - y); ui.focus = null; save(); ui.keepScroll = true; render();
  }
  else if (act === 'rev') {
    const k = b.dataset.k, i = +b.dataset.i, set = new Set(S.rev[k] || []);
    if (set.has(i)) set.delete(i); else set.add(i);
    S.rev[k] = [...set]; save(); ui.keepScroll = true; render();
  }
  else if (act === 'setpos') { S.pos = +b.dataset.i; ui.off = 0; save(); render(); }
  else if (act === 'reset1') { ui.confirmReset = true; render(); }
  else if (act === 'reset0') { ui.confirmReset = false; render(); }
  else if (act === 'reset2') { S = defaults(); ui.confirmReset = false; save(); render(); }
  else if (act === 'non') enableNotif();
  else if (act === 'noff') { S.notif.on = false; save(); pushOff(); }
  else if (act === 'ntest') showDaily(true);
  else if (act === 'pushsetup') pushSetup();
  else if (act === 'pushoff') pushOff();
  else if (act === 'pushcopy') { const t = $('#pcode'); if (t) { t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(() => document.execCommand('copy')); b.textContent = 'Copiado'; } }
  else if (act === 'syncon') { const t = $('#stoken'); syncSetup(t && t.value); }
  else if (act === 'syncnow') { syncMsg = 'Sincronizando...'; render(); syncNow(); }
  else if (act === 'syncoff') syncOff();
  else if (act === 'export') exportBackup();
  else if (act === 'import') importBackup();
});
document.addEventListener('change', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'meta' && b.value) { S.meta[b.dataset.k] = b.value; save(); ui.keepScroll = true; render(); }
  if (b.dataset.act === 'ntime' && b.value) { S.notif.time = b.value; save(); checkDue(); }
  if (b.dataset.act === 'cfg') {
    const f = b.dataset.f; let v = b.value;
    if (f === 'start' || f === 'prova') { if (!v) return; } else { v = Math.max(+b.min, Math.min(+b.max, +v || 0)); }
    S.cfg[f] = v; save(); ui.keepScroll = true; render();
  }
});
let tx = null;
document.addEventListener('touchstart', ev => { const b = ev.target.closest('.block'); tx = b ? ev.touches[0].clientX : null; }, { passive: true });
document.addEventListener('touchend', ev => {
  if (tx === null) return;
  const dx = ev.changedTouches[0].clientX - tx; tx = null;
  if (Math.abs(dx) < 50) return;
  ui.off = Math.max(0, Math.min(CYC.length - 1, (ui.off || 0) + (dx < 0 ? 1 : -1))); ui.keepScroll = true; render();
}, { passive: true });
$('#shade').addEventListener('click', ev => { if (ev.target.id === 'shade') closeSheet(); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') closeSheet();
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('[role=button][data-act]')) { ev.preventDefault(); ev.target.click(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkDue(); syncNow(); } });
window.addEventListener('online', () => syncNow());

/* ---------- início ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').then(() => { syncSnap(); checkDue(); }).catch(() => {});
render();
syncNow();
