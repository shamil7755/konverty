'use strict';
/* =====================================================================
   FinPulse 4.0 — быстрый ввод, платёжный календарь, графики, план целей,
   детализация чека, скрытие сумм, меню, иконки, тестовые данные
   ===================================================================== */
{ // словари v4: ключ¦ru¦en¦es¦uk¦tr¦ar¦zh
  const L = ['ru', 'en', 'es', 'uk', 'tr', 'ar', 'zh'];
  for (const line of I18N4.split('\n')) { const p = line.replace(/\r$/, '').split('¦'); if (p.length < 8) continue; L.forEach((l, i) => { I18N[l][p[0]] = p[i + 1]; }); }
}
const fmtIn = n => String(r2(n));
const COL = []; for (let i = 0; i < 41; i++) COL[(i * 5) % 41] = i < 13 ? PALETTE[1 + (i * 5) % 13] : `hsl(${Math.round(i * 137.5) % 360} 62% ${i % 2 ? 46 : 60}%)`;
const colOf = (f, i) => f?.color || COL[(i * 5) % COL.length];

/* ================= Скрытие сумм ================= */
const SUMSEL = '.hero .big,.hero .pill b,.fund .fb,.item .amt,.kpi b,h2 span:last-child,.pool b,.q-amt';
function toggleHide(v) { S.ui.hide = v === undefined ? !S.ui.hide : v; save(); render(); }
(() => { // свайп по сумме: слева направо — спрятать, справа налево — показать
  let s = null;
  document.addEventListener('touchstart', e => { const el = S.ui.swipeHide && e.touches.length === 1 && e.target.closest('main') && e.target.closest(SUMSEL); s = el ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true, capture: true });
  document.addEventListener('touchend', e => {
    if (!s || DR) return; const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y; s = null;
    if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx) * .7) return;
    e.stopPropagation(); if (e.cancelable) e.preventDefault(); toggleHide(dx > 0);
  }, { passive: false, capture: true });
  document.addEventListener('click', e => { if (S.ui.tapHide && e.target.closest('main') && e.target.closest('.hero .big,.hero .pill b,.kpi b')) { e.stopPropagation(); toggleHide(); } }, true);
})();

/* ================= Меню внизу ================= */
const NAVALL = { home: '🏠', quick: '⚡', ops: '📄', dist: '💸', report: '📊', goals: '🎯', calendar: '🗓️', funds: '🗂️', cushion: '🛟', recon: '🏦', debts: '🤝', achievements: '🏆', learn: '🎓', settings: '⚙️', more: '⋯' };
const NAVDEF = ['home', 'quick', 'ops', 'calendar', 'report', 'more'];
const SUB0 = { ...SUB, quick: 'more', goals: 'more', calendar: 'more', ops: 'more', dist: 'more', report: 'more', navset: 'settings', icons: 'settings', home: 'home' };
function applyNav() {
  let n = (S.nav || NAVDEF).filter(k => NAVALL[k]); for (const k of ['home', 'more']) if (!n.includes(k)) k === 'home' ? n.unshift(k) : n.push(k);
  TABS.length = 0; TABS.push(...n);
  for (const k of Object.keys(SUB)) delete SUB[k];
  for (const k of Object.keys(SUB0)) if (!n.includes(k) && k !== 'home') SUB[k] = SUB0[k];
}
const tabName = k => I18N.ru['tab.' + k] ? t('tab.' + k) : t('v.' + k);
render = function () {
  applyNav(); applyVisual(); document.body.classList.toggle('hide', !!S.ui.hide); document.body.dataset.view = view;
  let tab = view; while (SUB[tab] && !TABS.includes(tab)) tab = SUB[tab];
  $('#tabs').classList.toggle('many', TABS.length > 6);
  const sc = $('#tabs').scrollLeft;
  $('#tabs').innerHTML = TABS.map(k => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}" onclick="go('${k}')">${ICONS[k] ? `<svg viewBox="0 0 24 24">${ICONS[k]}</svg>` : `<span class="temo">${NAVALL[k]}</span>`}<span class="tn">${tabName(k)}</span></button>`).join('');
  $('#tabs').scrollLeft = sc;
  $('#top').innerHTML = (SUB[view] ? `<button class="back" onclick="goBack()">‹</button>` : '') + `<h1>${view === 'home' ? 'FinPulse' : t('v.' + view)}</h1>`
    + (view === 'home' ? `<button class="lvl" onclick="go('achievements')">⭐ ${level()}${S.game.streak > 1 ? ` · 🔥 ${S.game.streak}` : ''}</button>` : '')
    + `<button class="eye" onclick="toggleHide()" aria-label="${t('hide.t')}">${S.ui.hide ? '🙈' : '👁'}</button>`;
  $('#fab').style.display = ['home', 'ops'].includes(view) ? '' : 'none';
  $('#app').innerHTML = (S.demo && !['data', 'quick'].includes(view) ? `<div class="demobar"><span>🎬 ${t('dm.bar')}</span><button onclick="demoAsk()">🗑 ${t('dm.del')}</button></div>` : '') + VIEWS[view]();
  AFTER[view]?.(); bindDrag();
};
VIEWS.navset = () => {
  const on = [...TABS], off = Object.keys(NAVALL).filter(k => !on.includes(k));
  const row = (k, i) => `<div class="item"><div class="ic">${NAVALL[k]}</div><div class="mid"><div class="t">${tabName(k)}</div></div>${i >= 0 ? `<button class="btn sm" ${i === 0 ? 'disabled' : ''} onclick="navMove('${k}',-1)">↑</button><button class="btn sm" ${i === on.length - 1 ? 'disabled' : ''} onclick="navMove('${k}',1)">↓</button>` : ''}${['home', 'more'].includes(k) ? '🔒' : `<label class="sw nolabel"><input type="checkbox" ${i >= 0 ? 'checked' : ''} onchange="navSet('${k}',this.checked)"><span></span></label>`}</div>`;
  return `<div class="note">${t('nav.note')}</div><h2>${t('nav.shown')}</h2><div class="list">${on.map(row).join('')}</div>${off.length ? `<h2>${t('nav.hidden')}</h2><div class="list">${off.map(k => row(k, -1)).join('')}</div>` : ''}
  <div class="btns"><button class="btn" onclick="S.nav=Object.keys(NAVALL);save();render()">${t('nav.all')}</button><button class="btn" onclick="S.nav=null;save();render()">${t('nav.def')}</button></div>`;
};
function navSet(k, v) { const n = TABS.filter(x => x !== k); if (v) n.splice(n.length - (n[n.length - 1] === 'more' ? 1 : 0), 0, k); S.nav = n; save(); render(); }
function navMove(k, d) { const n = [...TABS], i = n.indexOf(k), j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; S.nav = n; save(); render(); }
const _more = VIEWS.more;
VIEWS.more = () => {
  const extra = [['quick', 'qk.s'], ['goals', 'gl.s'], ['calendar', 'pc.s'], ['ops', 'ops.all'], ['dist', 'home.distribute'], ['report', 'rp.s']].filter(([k]) => !TABS.includes(k));
  return (extra.length ? `<div class="list">${extra.map(([k, s]) => `<button class="item" onclick="go('${k}')"><div class="ic">${NAVALL[k]}</div><div class="mid"><div class="t">${tabName(k)}</div><div class="s">${t(s)}</div></div><div class="chev">›</div></button>`).join('')}</div>` : '') + _more();
};

/* ================= Иконка приложения ================= */
VIEWS.icons = () => {
  const cur = +(localStorage.getItem('fpIcon') || 0), url = location.origin + location.pathname + '?icon=' + cur;
  return `<div class="icgrid">${Array.from({ length: 10 }, (_, i) => `<button class="icn ${i === cur ? 'on' : ''}" onclick="pickIcon(${i})"><img src="icons/${i ? 'a' + i : 'fp'}-180.png" alt="${i}"></button>`).join('')}</div>
  <div class="card"><b>${t('ic.how')}</b><div class="note">${t('ic.steps')}</div><div class="inp sel">${esc(url)}</div><div class="btns"><button class="btn pri" onclick="navigator.clipboard.writeText('${url}').then(()=>toast(t('fb.copied')))">${t('ic.copy')}</button><button class="btn" onclick="exportJSON()">${t('data.save')}</button></div><div class="alert y">${t('ic.warn')}</div></div>`;
};
function pickIcon(i) {
  localStorage.setItem('fpIcon', i); S.ui.icon = i; save(); const n = i ? 'a' + i : 'fp';
  $('link[rel=apple-touch-icon]').href = `icons/${n}-180.png`; $('link[rel=icon]').href = `icons/${n}-192.png`; $('link[rel=manifest]').href = i ? `manifest-${i}.webmanifest` : 'manifest.webmanifest'; render();
}
const _set = VIEWS.settings;
VIEWS.settings = () => {
  const row = (v, e, n, s) => `<button class="item" onclick="go('${v}')"><div class="ic">${e}</div><div class="mid"><div class="t">${n}</div><div class="s">${s}</div></div><div class="chev">›</div></button>`;
  const sw = (k, n) => `<label class="sw"><input type="checkbox" ${S.ui[k] ? 'checked' : ''} onchange="S.ui.${k}=this.checked;save()"><span></span>${n}</label>`;
  return `<div class="list">${row('navset', '🔘', t('v.navset'), t('nav.s'))}${row('icons', '🖼️', t('v.icons'), t('ic.s'))}</div>
  <div class="card"><b>👁 ${t('hide.t')}</b><div class="note">${t('hide.note')}</div>${sw('swipeHide', t('hide.swipe'))}${sw('tapHide', t('hide.tap'))}</div>
  <div class="card"><b>⚡ ${t('v.quick')}</b>${sw('fabQuick', t('qk.fab'))}</div>` + _set();
};

/* ================= Быстрый ввод ================= */
const Q = { type: 'expense', amt: '', from: '' };
function fabTap() { S.ui.fabQuick ? go('quick') : openTx(); }
VIEWS.quick = () => {
  const { b, pool } = balances(), [a, z] = monthRange(ymOf(today())), td = today();
  const todayS = sum(S.tx.filter(x => x.date === td && x.type === Q.type), x => +x.amount);
  const tile = (id, e, n, s, c, on) => `<button class="qt ${on ? 'on' : ''}" onclick="quickTap('${id}')"><span class="qe" ${c ? `style="background:color-mix(in srgb,${c} 30%,var(--card2))"` : ''}>${esc(e)}</span><span class="qn">${esc(n)}</span><span class="qs">${s}</span></button>`;
  let tiles = '';
  if (Q.type === 'income') tiles = S.cats.filter(c => c.type === 'income').map(c => tile(c.id, '💵', cname(c), '', '')).join('');
  else tiles = active().filter(f => Q.type === 'transfer' || kindOf(f) === 'plan' || (b[f.id] || 0) > 0).map(f => tile(f.id, f.emoji, fname(f), money(Q.type === 'expense' ? expOf(f.id, a, z) : b[f.id] || 0), f.color || G(f.group)?.color, Q.from === f.id)).join('');
  if (Q.type === 'transfer' && Q.from) tiles = `<button class="qt" onclick="Q.from='';render()"><span class="qe">↩︎</span><span class="qn">${t('back')}</span></button>` + tiles;
  return `<div class="seg">${[['expense', 'tx.expense', 'e'], ['income', 'tx.income', 'i'], ['transfer', 'tx.transfer', 't']].map(([k, n, c]) => `<button class="${c} ${Q.type === k ? 'on' : ''}" onclick="Q.type='${k}';Q.from='';render()">${t(n)}</button>`).join('')}</div>
  <div class="q-amt"><b>${Q.amt || '0'}</b> ${esc(curSym())}<small>${t('rep.today')}: ${money(todayS)} · ${t('home.pool')}: ${money(pool)}</small></div>
  <div class="note center">${t(Q.type === 'income' ? 'qk.inc' : Q.type === 'expense' ? 'qk.exp' : Q.from ? 'qk.to' : 'qk.from')}</div>
  <div class="qgrid">${tiles}</div>
  <div class="qkeys noswipe">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(k => `<button onclick="quickKey('${k}')">${k}</button>`).join('')}</div>`;
};
function quickKey(k) { if (k === '⌫') Q.amt = Q.amt.slice(0, -1); else if (k === '.') { if (!Q.amt.includes('.')) Q.amt = (Q.amt || '0') + '.'; } else if (!/\.\d\d$/.test(Q.amt) && Q.amt.length < 11) Q.amt = (Q.amt === '0' ? '' : Q.amt) + k; const el = $('.q-amt b'); if (el) el.textContent = Q.amt || '0'; }
function quickTap(id) {
  const a = r2(num(Q.amt));
  if (Q.type === 'transfer' && !Q.from) { Q.from = id; return render(); }
  if (!(a > 0)) return toast(t('tx.errAmt'));
  if (Q.type === 'transfer' && Q.from === id) return toast(t('tx.errTr'));
  const snap = snapshot(), rec = { id: uid(), ts: Date.now(), type: Q.type, amount: a, date: today(), fundId: '', toFundId: '', catId: '', note: '', who: '' };
  if (Q.type === 'income') rec.catId = id; else if (Q.type === 'expense') { rec.fundId = id; rec.catId = S.cats.find(c => c.type === 'expense' && c.fundId === id)?.id || ''; } else { rec.fundId = Q.from; rec.toFundId = id; }
  S.tx.push(rec); onNewTx(rec); save(); Q.amt = ''; Q.from = ''; render();
  const el = $('#toast'); toast('✓ ' + money(a), 4500); el.innerHTML += ` <button onclick="S.tx=S.tx.filter(x=>x.id!=='${rec.id}');save();render();this.parentNode.classList.remove('on')">${t('qk.undo')}</button> <button onclick="openTx('${rec.id}');this.parentNode.classList.remove('on')">✎</button>`;
  fundEvents(snap);
}

/* ================= Перевод: остатки и подсказки ================= */
function fundOptionsBal(sel) { const { b } = balances(); return S.groups.map(g => { const fs = S.funds.filter(f => f.group === g.id && (!f.archived || f.id === sel)); return fs.length ? `<optgroup label="${esc(gname(g))}">${fs.map(f => `<option value="${f.id}" ${f.id === sel ? 'selected' : ''}>${esc(ffull(f))} · ${money(b[f.id] || 0)}</option>`).join('')}</optgroup>` : ''; }).join(''); }
function trHints() {
  const { b } = balances(), need = active().filter(f => (b[f.id] || 0) < 0), free = active().filter(f => (b[f.id] || 0) > 0 && !f.cushion).sort((x, y) => b[y.id] - b[x.id]).slice(0, 4);
  const chips = (l, k) => `<div class="chips">${l.map(f => `<button class="chip" onclick="TX.${k}='${f.id}';drawTx()">${esc(ffull(f))} ${money(b[f.id])}</button>`).join('')}</div>`;
  return (free.length ? `<div class="note">${t('tr.free')}</div>` + chips(free, 'fundId') : '') + (need.length ? `<div class="note">${t('tr.need')}</div>` + chips(need, 'toFundId') : '');
}

/* ================= Номенклатура (детализация чека) ================= */
const TPLS = ['groceries', 'restaurant', 'transport', 'housing', 'household', 'health', 'beauty', 'clothes', 'tech', 'fun', 'travel', 'sport'];
const TPL_OF = { groceries: 'groceries', restaurant: 'restaurant', transport: 'transport', car: 'transport', rent: 'housing', phone: 'housing', home: 'housing', household: 'household', health: 'health', vitamins: 'health', beauty: 'beauty', clothes: 'clothes', tech: 'tech', fun: 'fun', gifts: 'fun', personal: 'fun', vacation: 'travel', sport: 'sport' };
const RU_GUESS = [['продукт', 'groceries'], ['ресторан', 'restaurant'], ['транспорт', 'transport'], ['машин', 'transport'], ['аренд', 'housing'], ['связь', 'housing'], ['хоз', 'household'], ['здоров', 'health'], ['витамин', 'health'], ['красот', 'beauty'], ['одежд', 'clothes'], ['техн', 'tech'], ['развлеч', 'fun'], ['подар', 'fun'], ['личн', 'fun'], ['отпуск', 'travel'], ['спорт', 'sport']];
const tplList = tpl => (ITEMS[LANG] || ITEMS.en)[tpl] || [];
const itName = it => it.name || tplList(it.tpl)[it.n] || '—';
const mkItems = (tpl, n = 20) => Array.from({ length: n }, (_, i) => ({ id: tpl + i, tpl, n: i, name: '' }));
function guessTpl(f) { return TPL_OF[f.key] || RU_GUESS.find(([w]) => (f.name || '').toLowerCase().includes(w))?.[1] || ''; }
/** Фондам без настройки номенклатуры один раз подставляем подходящий список */
function ensureItems() { S.funds.forEach(f => { if (f.items !== undefined) return; const g = guessTpl(f); f.items = g ? mkItems(g) : []; f.useItems = !!g; }); }
function fundItemsDraw() {
  const e = FE, el = $('#fundItems'); if (!el) return; e.items ||= [];
  const tpl = e.tpl || e.items.find(x => x.tpl)?.tpl || guessTpl(e) || 'groceries', has = n => e.items.some(x => x.tpl === tpl && x.n === n), own = e.items.filter(x => !x.tpl);
  el.innerHTML = `<div class="goalbox"><label class="sw"><input type="checkbox" ${e.useItems ? 'checked' : ''} onchange="FE.useItems=this.checked;if(this.checked&&!FE.items.length)FE.items=mkItems('${tpl}');fundItemsDraw()"><span></span><b>🧾 ${t('it.on')}</b></label>
  ${e.useItems ? `<label class="f"><span>${t('it.tpl')}</span><select class="inp" onchange="FE.tpl=this.value;FE.items=[...mkItems(this.value),...FE.items.filter(x=>!x.tpl)];fundItemsDraw()">${TPLS.map(k => `<option value="${k}" ${k === tpl ? 'selected' : ''}>${t('tpl.' + k)}</option>`).join('')}</select></label>
  <div class="note">${t('it.pick')}</div><div class="chips">${tplList(tpl).map((n, i) => `<button class="chip ${has(i) ? 'on' : ''}" onclick="itTog('${tpl}',${i})">${esc(n)}</button>`).join('')}${own.map(x => `<button class="chip on" onclick="FE.items=FE.items.filter(y=>y.id!=='${x.id}');fundItemsDraw()">${esc(x.name)} ✕</button>`).join('')}</div>
  <div class="toolbar nowrap"><input class="inp grow" id="itNew" placeholder="${t('it.own')}"><button class="btn sm pri" onclick="itAdd()">+</button></div>` : `<div class="note">${t('it.note')}</div>`}</div>`;
}
function itTog(tpl, n) { const i = FE.items.findIndex(x => x.tpl === tpl && x.n === n); i >= 0 ? FE.items.splice(i, 1) : FE.items.push({ id: tpl + n, tpl, n, name: '' }); fundItemsDraw(); }
function itAdd() { const v = $('#itNew').value.trim(); if (!v) return; FE.items.push({ id: uid(), name: v }); fundItemsDraw(); }
let _itFund = null;
function txItemsSync() { const el = $('#txItems'); if (!el) return; if (_itFund !== TX.fundId + TX.type || !el.innerHTML) { if (_itFund !== null && _itFund !== TX.fundId + TX.type && el.innerHTML) TX.items = []; _itFund = TX.fundId + TX.type; txItemsDraw(); } else txItemsLeft(); }
function txItemsDraw() {
  const el = $('#txItems'), f = fundById(TX.fundId); if (TX.type !== 'expense' || !f?.useItems) { el.innerHTML = '<i hidden></i>'; return; }
  TX.items = (TX.items || []).map(x => ({ ...x }));
  el.innerHTML = `<details class="lesson" ${TX.items.length ? 'open' : ''}><summary>🧾 ${t('it.receipt')}</summary><div class="lbody">${TX.items.map((x, i) => `<div class="distrow"><div class="n">${esc(itemLabel(f, x.i))}</div><input class="inp" inputmode="decimal" value="${x.a || ''}" placeholder="0" oninput="TX.items[${i}].a=num(this.value);txItemsLeft()"><button class="btn sm" onclick="TX.items.splice(${i},1);txItemsDraw()">✕</button></div>`).join('')}
  <div id="itLeft" class="note"></div><div class="chips">${f.items.filter(q => !TX.items.some(x => x.i === q.id)).map(q => `<button class="chip" onclick="TX.items.push({i:'${q.id}',a:0});txItemsDraw();$$('#txItems .distrow input').at(-1).focus()">+ ${esc(itName(q))}</button>`).join('')}</div></div></details>`;
  txItemsLeft();
}
function itemLabel(f, id) { const q = f?.items?.find(x => x.id === id); if (q) return itName(q); const m = /^([a-z]+)(\d+)$/.exec(id); return (m && tplList(m[1])[m[2]]) || t('it.none'); }
function txItemsLeft() {
  const el = $('#itLeft'); if (!el) return; const s = r2(sum(TX.items, x => x.a || 0)), a = num(TX.amount);
  if (s > 0 && !a) { el.innerHTML = `${t('rep.total')}: <b>${NF.format(s)}</b> <button class="btn sm" onclick="TX.amount='${s}';$('#txAmt').value='${s}';txHint()">${t('it.use')}</button>`; return; }
  el.innerHTML = s ? `${t('it.left')}: <b class="${s > a + .009 ? 'neg' : ''}">${NF.format(r2(a - s))}</b>` : '';
}
function txItemsOk(a) { TX.items = TX.type === 'expense' ? (TX.items || []).filter(x => x.a > 0) : []; return sum(TX.items, x => x.a) <= a + .009; }
const _drawTx = drawTx; drawTx = function () { _itFund = null; _drawTx(); };
/** Сумма по позициям для фонда (или всех) за период */
function itemTotals(from, to, fid) {
  const m = {}; for (const x of S.tx) { if (x.type !== 'expense' || x.date < from || x.date > to || (fid && x.fundId !== fid)) continue; const f = fundById(x.fundId); let d = 0; for (const q of x.items || []) { const n = itemLabel(f, q.i); m[n] = (m[n] || 0) + q.a; d += q.a; } if (x.amount - d > .009 && (fid || x.items?.length)) m[t('it.none')] = (m[t('it.none')] || 0) + x.amount - d; }
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

/* ================= Графики ================= */
function donut(rows, title) {
  rows = rows.filter(r => r.v > 0).sort((a, b) => b.v - a.v); const tot = sum(rows, r => r.v); if (!tot) return `<div class="empty"><div class="e">📭</div>${t('rep.noExp')}</div>`;
  if (rows.length > 9) { const rest = sum(rows.slice(8), r => r.v); rows = [...rows.slice(0, 8), { n: t('c.other'), v: rest, c: '#64748b' }]; }
  let off = 0; const C = 2 * Math.PI * 40;
  return `<div class="dn"><svg viewBox="0 0 100 100">${rows.map((r, i) => { const p = r.v / tot, s = `<circle cx="50" cy="50" r="40" fill="none" stroke="${r.c || COL[i * 5 % COL.length]}" stroke-width="14" stroke-dasharray="${Math.max(.1, p * C - (rows.length > 1 ? 1 : 0))} ${C}" stroke-dashoffset="${-off * C}" transform="rotate(-90 50 50)"/>`; off += p; return s; }).join('')}</svg><div class="dnc"><small>${title || t('rep.total')}</small><b>${m0(tot)}</b></div></div>
  <div class="dleg">${rows.map((r, i) => `<div ${r.on ? `onclick="${r.on}"` : ''}><i style="background:${r.c || COL[i * 5 % COL.length]}"></i><span>${esc(r.n)}</span><b>${m0(r.v)}</b><em>${Math.round(r.v / tot * 100)}%</em></div>`).join('')}</div>`;
}
function barList(rows) { rows = rows.filter(r => Math.abs(r.v) > .009).sort((a, b) => b.v - a.v); const m = Math.max(1, ...rows.map(r => Math.abs(r.v))); return rows.length ? rows.map((r, i) => `<div class="hbar" ${r.on ? `onclick="${r.on}"` : ''}><div class="n">${esc(r.n)}</div><div class="b"><i style="width:${Math.abs(r.v) / m * 100}%;background:${r.v < 0 ? 'var(--red)' : r.c || COL[i * 5 % COL.length]}"></i></div><div class="v ${r.v < 0 ? 'neg' : ''}">${m0(r.v)}</div></div>`).join('') : `<div class="empty">${t('rep.noExp')}</div>`; }
/** Линии. series: [{n,c,v:[]}], labels: подписи точек. Палец по графику — значения в точке */
let CH = [];
function lines(series, labels, o = {}) {
  const all = series.flatMap(s => s.v), mx = Math.max(...all, 0), mn = Math.min(...all, 0), R = mx - mn || 1, W = 320, H = 140, n = labels.length, X = i => n > 1 ? i / (n - 1) * W : W / 2, Y = v => H - (v - mn) / R * H, id = CH.push({ series, labels }) - 1;
  return `<div class="chart noswipe" onpointermove="chTip(event,${id},this)" onpointerdown="chTip(event,${id},this)"><div class="cy"><span>${m0(mx)}</span><span>${m0(mn)}</span></div><svg viewBox="0 -4 ${W} ${H + 8}" preserveAspectRatio="none"><line class="z" x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}"/>
  ${series.map((s, k) => { const p = s.v.map((v, i) => X(i) + ',' + Y(v)).join(' '); return (o.area && !k ? `<polygon points="0,${Y(0)} ${p} ${W},${Y(0)}" fill="${s.c}" opacity=".16"/>` : '') + `<polyline points="${p}" stroke="${s.c}"/>`; }).join('')}<line class="cur" x1="-9" x2="-9" y1="0" y2="${H}"/></svg>
  <div class="cx"><span>${labels[0] || ''}</span><span>${labels[n >> 1] || ''}</span><span>${labels[n - 1] || ''}</span></div><div class="ctip2">${series.length > 1 ? series.map(s => `<i style="background:${s.c}"></i>${esc(s.n)}`).join(' ') : '&nbsp;'}</div></div>`;
}
function chTip(e, id, el) { const c = CH[id], sv = $('svg', el); if (!c) return; const r = sv.getBoundingClientRect(), n = c.labels.length, i = clamp(Math.round((e.clientX - r.left) / r.width * (n - 1)), 0, n - 1), x = n > 1 ? i / (n - 1) * 320 : 160, l = $('.cur', el); l.setAttribute('x1', x); l.setAttribute('x2', x); $('.ctip2', el).innerHTML = `<b>${c.labels[i]}</b> ` + c.series.map(s => `<i style="background:${s.c}"></i>${esc(s.n)} ${money(s.v[i])}`).join(' '); }
/** Столбцы: доходы вверх (зелёные), расходы вниз (красные), точка — разница */
function divBars(pts) {
  const m = Math.max(1, ...pts.map(p => Math.max(p.i, p.e)));
  return `<div class="div noswipe">${pts.map(p => `<div class="dc" title="${p.l}" onclick="toast('${p.l}: +${m0(p.i)} −${m0(p.e)} = ${m0(p.i - p.e)}',3500)"><div class="up"><i style="height:${p.i / m * 100}%"></i></div><div class="dw"><i style="height:${p.e / m * 100}%"></i></div><b class="${p.i >= p.e ? 'pos' : 'neg'}">${p.i || p.e ? (p.i >= p.e ? '▲' : '▼') : '·'}</b><span>${p.l}</span></div>`).join('')}</div>`;
}

/* ================= Отчёты: вкладки ================= */
Object.assign(REP, { tab: 'plan', gran: 'month', kind: {}, by: 'funds', fund: '', acc: '', span: 90 });
const kinds = (tab, list) => { const c = REP.kind[tab] || list[0][0]; return `<div class="seg mini">${list.map(([k, n]) => `<button class="${c === k ? 'on' : ''}" onclick="REP.kind['${tab}']='${k}';render()">${n}</button>`).join('')}</div>`; };
const kindOfTab = (tab, d) => REP.kind[tab] || d;
const periodBar = () => `<div class="seg">${['day', 'week', 'month'].map(k => `<button class="${REP.period === k ? 'on' : ''}" onclick="REP.period='${k}';render()">${t('rep.' + k)}</button>`).join('')}</div><div class="toolbar" style="margin-top:8px"><div class="mswitch wide"><button onclick="repShift(-1)">‹</button><span>${repRange().label}</span><button onclick="repShift(1)">›</button></div></div>`;
const _report = VIEWS.report;
const _unusedReport = () => {
  CH = [];
  return `<div class="chips tabsx noswipe">${['plan', 'flow', 'struct', 'funds', 'acc'].map(k => `<button class="chip ${REP.tab === k ? 'on' : ''}" onclick="REP.tab='${k}';render()">${t('rp.' + k)}</button>`).join('')}</div>` + RT[REP.tab]();
};
const RT = {
  plan: () => { const h = _report(), F = repFilter(); if (REP.mode !== 'chart') return h; return F.kind === 'fund' ? fundReport(F.id) + h : REP.period === 'month' && !F.kind ? h + insights() : h; },
  flow: () => {
    const td = today(), P = [];
    if (REP.gran === 'month') for (let k = -11; k <= 0; k++) { const ym = ymShift(ymOf(td), k), [a, z] = monthRange(ym); P.push({ a, z, l: monthShort(+ym.slice(5) - 1) }); }
    else if (REP.gran === 'week') for (let k = -11; k <= 0; k++) { const a = addDays(weekStart(td), 7 * k); P.push({ a, z: addDays(a, 6), l: +a.slice(8) + '.' + a.slice(5, 7) }); }
    else for (let k = -29; k <= 0; k++) { const a = addDays(td, k); P.push({ a, z: a, l: String(+a.slice(8)) }); }
    P.forEach(p => { const f = flow(p.a, p.z); p.i = f.income; p.e = f.expense; });
    let c = 0; const cum = P.map(p => c += p.i - p.e), I = sum(P, p => p.i), E = sum(P, p => p.e), k = kindOfTab('flow', 'bars');
    return `<div class="seg">${['day', 'week', 'month'].map(g => `<button class="${REP.gran === g ? 'on' : ''}" onclick="REP.gran='${g}';render()">${t('rp.by.' + g)}</button>`).join('')}</div>
    <div class="kpi"><div><span>${t('rep.inc')}</span><b class="pos">${money(I)}</b></div><div><span>${t('rep.exp')}</span><b class="neg">${money(E)}</b></div><div><span>${t('rp.net')}</span><b class="${I >= E ? 'pos' : 'neg'}">${money(I - E)}</b></div></div>
    <div class="card"><div class="ch"><b>${t('rp.ie')}</b>${kinds('flow', [['bars', '📊'], ['line', '📈'], ['donut', '🍩']])}</div>${k === 'bars' ? divBars(P) : k === 'line' ? lines([{ n: t('rep.inc'), c: '#22c55e', v: P.map(p => p.i) }, { n: t('rep.exp'), c: '#f43f5e', v: P.map(p => p.e) }], P.map(p => p.l)) : donut([{ n: t('rep.inc'), v: I, c: '#22c55e' }, { n: t('rep.exp'), v: E, c: '#f43f5e' }])}</div>
    <div class="card"><b>${t('rp.cum')}</b><div class="note">${t('rp.cumN')}</div>${lines([{ n: t('rp.net'), c: c >= 0 ? '#22c55e' : '#f43f5e', v: cum }], P.map(p => p.l), { area: 1 })}</div>`;
  },
  struct: () => {
    const { from, to } = repRange(), ex = S.tx.filter(x => x.type === 'expense' && x.date >= from && x.date <= to), agg = {}, k = kindOfTab('struct', 'donut');
    const add = (key, n, v, c, on) => { (agg[key] ||= { n, v: 0, c, on }).v += v; };
    if (REP.by === 'items') itemTotals(from, to).forEach(([n, v]) => add(n, n, v));
    else ex.forEach(x => { const f = fundById(x.fundId); if (REP.by === 'funds') add(x.fundId, ffull(f), +x.amount, f?.color, `REP.tab='plan';REP.filter='fund:${x.fundId}';render()`); else if (REP.by === 'groups') { const g = G(f?.group); add(g?.id, gname(g), +x.amount, g?.color); } else if (REP.by === 'people') add(x.who, pname(x.who) || x.who || t('tx.common'), +x.amount); else add(x.catId, cname(catById(x.catId)) || t('tx.noCat'), +x.amount); });
    const rows = Object.values(agg);
    return periodBar() + `<div class="chips noswipe">${['funds', 'cats', 'groups', 'items', 'people'].map(b => `<button class="chip ${REP.by === b ? 'on' : ''}" onclick="REP.by='${b}';render()">${t('rp.s.' + b)}</button>`).join('')}</div><div class="card"><div class="ch"><b>${t('rep.exp')}</b>${kinds('struct', [['donut', '🍩'], ['bars', '📊']])}</div>${k === 'donut' ? donut(rows) : barList(rows)}</div>` + insights();
  },
  funds: () => {
    const { b } = balances(), k = kindOfTab('funds', 'line'), fs = REP.fund ? [fundById(REP.fund)].filter(Boolean) : active(), td = today(), n = REP.span, step = Math.max(1, Math.round(n / 45)), ds = []; for (let i = n; i >= 0; i -= step) ds.push(addDays(td, -i)); if (ds.at(-1) !== td) ds.push(td);
    const series = fs.length > 1 ? [{ n: t('rep.total'), c: '#22d3ee', v: ds.map(d => { const q = balances(x => x.date <= d); return sum(fs, f => q.b[f.id] || 0); }) }] : fs.map(f => ({ n: fname(f), c: f.color || '#22d3ee', v: ds.map(d => balances(x => x.date <= d).b[f.id] || 0) }));
    return `<div class="toolbar"><select class="inp grow" onchange="REP.fund=this.value;render()"><option value="">${t('ops.allFunds')}</option>${fundOptions(REP.fund)}</select></div>
    <div class="card"><div class="ch"><b>${t('rp.fundState')}</b>${kinds('funds', [['line', '📈'], ['bars', '📊'], ['donut', '🍩']])}</div>${k === 'line' ? spans() + lines(series, ds.map(dateLabel), { area: 1 }) : k === 'donut' ? donut(active().map((f, i) => ({ n: ffull(f), v: b[f.id] || 0, c: colOf(f, i) }))) : REP.fund ? barList(Array.from({ length: 6 }, (_, i) => { const ym = ymShift(ymOf(td), -i); return { n: ymLabel(ym), v: balances(x => ymOf(x.date) <= ym).b[REP.fund] || 0, c: '#22d3ee' }; })) : barList(active().map((f, i) => ({ n: ffull(f), v: b[f.id] || 0, c: colOf(f, i) })))}</div>` + (REP.fund ? fundReport(REP.fund) : '');
  },
  acc: () => {
    const k = kindOfTab('acc', 'bars'), rows = S.accounts.map((a, i) => ({ n: aname(a), v: num(a.amount) * rateOf(a.currency), c: COL[i * 5 % COL.length], on: `REP.acc='${a.id}';REP.kind.acc='line';render()` }));
    const as = REP.acc ? S.accounts.filter(a => a.id === REP.acc) : S.accounts, td = today(), n = REP.span, step = Math.max(1, Math.round(n / 45)), ds = []; for (let i = n; i >= 0; i -= step) ds.push(addDays(td, -i)); if (ds.at(-1) !== td) ds.push(td);
    const at = (a, d) => { const h = (a.hist || []).filter(x => x.d <= d).at(-1); return (h ? h.v : a.hist?.length ? 0 : num(a.amount)) * rateOf(a.currency); };
    return `<div class="card hero"><div class="lbl">${t('rc.total')}</div><div class="big">${money(sum(rows, r => r.v))}</div></div><div class="toolbar"><select class="inp grow" onchange="REP.acc=this.value;render()"><option value="">${t('rp.allAcc')}</option>${S.accounts.map(a => `<option value="${a.id}" ${a.id === REP.acc ? 'selected' : ''}>${esc(aname(a))}</option>`).join('')}</select></div>
    <div class="card"><div class="ch"><b>${t('rp.accState')}</b>${kinds('acc', [['bars', '📊'], ['donut', '🍩'], ['line', '📈']])}</div>${k === 'bars' ? barList(rows) : k === 'donut' ? donut(rows) : spans() + lines([{ n: REP.acc ? aname(as[0] || {}) : t('rep.total'), c: '#22d3ee', v: ds.map(d => sum(as, a => at(a, d))) }], ds.map(dateLabel), { area: 1 })}<div class="note">${t('rp.accN')}</div></div>`;
  },
};
const spans = () => `<div class="seg" style="margin:8px 0">${[30, 90, 365].map(d => `<button class="${REP.span === d ? 'on' : ''}" onclick="REP.span=${d};render()">${tp('days', d)}</button>`).join('')}</div>`;
function insights() {
  const { from, to } = repRange(), td = today(), un = to < td ? to : td, ex = S.tx.filter(x => x.type === 'expense' && x.date >= from && x.date <= to); if (!ex.length) return '';
  const tot = sum(ex, x => +x.amount), days = Math.max(1, daysBetween(from, un) + 1), all = daysBetween(from, to) + 1, big = ex.reduce((a, x) => +x.amount > +a.amount ? x : a), c = {}; ex.forEach(x => c[x.fundId] = (c[x.fundId] || 0) + +x.amount); const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0], inc = flow(from, to).income, free = new Set(); for (let d = from; d <= un; d = addDays(d, 1)) if (!ex.some(x => x.date === d)) free.add(d);
  const it = [['💥', t('ins.big'), money(big.amount) + ' · ' + fname(fundById(big.fundId))], ['👑', t('ins.top'), ffull(fundById(top[0])) + ' · ' + money(top[1])], ['📆', t('ins.avg'), money(tot / days)], ['🧘', t('ins.free'), tp('days', free.size)], ['💰', t('ins.save'), money(inc - tot / days * all)]];
  return `<div class="card"><b>💡 ${t('ins.t')}</b>${it.map(([e, n, v]) => `<div class="insr"><span>${e} ${n}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
}
/** Подробный отчёт по одному фонду */
function fundReport(id) {
  const f = fundById(id); if (!f) return ''; const { from, to } = repRange(), { b } = balances(), td = today(), un = to < td ? to : td, days = Math.max(1, daysBetween(from, un) + 1), fact = expOf(id, from, to), len = daysBetween(from, to) + 1;
  const [pa, pz] = REP.period === 'month' ? monthRange(ymShift(ymOf(from), -1)) : [addDays(from, -len), addDays(from, -1)], cut = un < to ? addDays(pa, days - 1) : pz, prev = expOf(id, pa, cut < pz ? cut : pz), dp = prev ? Math.round((fact - prev) / prev * 100) : 0, plan = planFor(f, from, to);
  const ms = Array.from({ length: 6 }, (_, i) => ymShift(ymOf(td), i - 5)).map(m => ({ m, v: expOf(id, ...monthRange(m)) })), mx = Math.max(1, f.plan, ...ms.map(x => x.v)), its = itemTotals(from, to, id), bigs = S.tx.filter(x => x.type === 'expense' && x.fundId === id && x.date >= from && x.date <= to).sort((x, y) => y.amount - x.amount).slice(0, 3);
  return `<div class="card fr" ${tint(f.color)}><div class="frh"><span class="fre">${esc(f.emoji)}</span><div><b>${esc(fname(f))}</b><small>${t('recon.funds')}: ${money(b[id] || 0)}</small></div><div class="frv"><b>${money(fact)}</b>${prev ? `<small class="${dp > 0 ? 'neg' : 'pos'}">${dp > 0 ? '▲' : '▼'} ${Math.abs(dp)}%</small>` : ''}</div></div>
  ${plan ? `<div class="bar" style="height:10px"><i class="${fact > plan ? 'over' : ''}" style="width:${clamp(fact / plan * 100, 0, 100)}%"></i></div><div class="slegend"><span>${Math.round(fact / plan * 100)}% · ${money(plan)}</span><span>${fact <= plan ? t('fr.left') : t('rep.over')} ${money(Math.abs(plan - fact))}</span></div>` : ''}
  <div class="kpi"><div><span>${t('ins.avg')}</span><b>${money(fact / days)}</b></div><div><span>${t('fr.prev')}</span><b>${money(prev)}</b></div><div><span>${t('fr.perDay')}</span><b>${plan && un < to ? money(Math.max(0, plan - fact) / daysBetween(un, to)) : '—'}</b></div></div>
  <b>${t('fr.6m')}</b><div class="cols">${ms.map(x => `<div class="c"><div><i class="out ${f.plan && x.v > f.plan ? 'hi' : ''}" style="height:${x.v / mx * 100}%"></i></div><span>${monthShort(+x.m.slice(5) - 1)}</span></div>`).join('')}</div></div>
  ${its.length ? `<div class="card"><b>🧾 ${t('it.detail')}</b>${donut(its.map(([n, v]) => ({ n, v })))}</div>` : ''}${bigs.length ? `<h2>${t('fr.bigs')}</h2><div class="list">${bigs.map(txLine).join('')}</div>` : ''}`;
}

/* ================= План: сколько осталось до цели ================= */
const GLR = {};
/** Средняя скорость накопления фонда в месяц за последние 3 полных месяца (иначе — за текущий) */
function goalRate(f) { let s = 0, n = 0; const cur = ymOf(today()); for (let k = -3; k < 0; k++) { const ym = ymShift(cur, k), [a, z] = monthRange(ym); if (!S.tx.some(x => x.date <= z)) continue; const l = flow(a, z); s += (l.inn[f.id] || 0) - (l.out[f.id] || 0); n++; } if (!n) { const l = flow(...monthRange(cur)); s = (l.inn[f.id] || 0) - (l.out[f.id] || 0); n = 1; } return s / n; }
VIEWS.goals = () => {
  const { b } = balances(), gs = active().filter(f => f.goal > 0);
  return `<div class="note">${t('gl.note')}</div>` + (gs.length ? gs.map(f => {
    const have = b[f.id] || 0, left = Math.max(0, f.goal - have), p = clamp(have / f.goal * 100, 0, 100), rate = GLR[f.id] ?? f.goalRate ?? Math.max(0, r2(goalRate(f))), mon = rate > 0 ? left / rate : Infinity, C = 2 * Math.PI * 42, eta = isFinite(mon) && mon < 1200 ? addDays(today(), Math.ceil(mon * 30.44)) : '';
    const dl = f.goalDate && f.goalDate > today() ? daysBetween(today(), f.goalDate) : 0;
    const stage = [['🌱', 0], ['🌿', 25], ['🌳', 50], ['🏔️', 75], ['🏁', 100]].filter(x => p >= x[1]).at(-1)[0];
    return `<div class="card gl" ${tint(f.color)}><div class="glh"><div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="rb"/><circle cx="50" cy="50" r="42" stroke="${f.color || 'var(--acc)'}" stroke-dasharray="${p / 100 * C} ${C}" transform="rotate(-90 50 50)"/></svg><span>${esc(f.emoji)}</span></div><div><b class="glt">${esc(fname(f))} ${stage}</b><div class="note">${money(have)} / ${money(f.goal)} · ${Math.round(p)}%</div><div class="note">${t('gl.left')}: <b>${money(left)}</b></div></div></div>
    <div class="road"><i style="width:${p}%"></i>${[25, 50, 75].map(x => `<u style="inset-inline-start:${x}%" class="${p >= x ? 'on' : ''}"></u>`).join('')}<em style="inset-inline-start:${p}%">🚶</em><s>🏁</s></div>
    ${left <= 0 ? `<div class="alert g">${t('ev.goalT')}</div>` : eta ? `<div class="kpi"><div><span>${t('gl.mon')}</span><b>${NF.format(Math.ceil(mon * 10) / 10)}</b></div><div><span>${t('gl.week')}</span><b>${NF0.format(Math.ceil(mon * 4.345))}</b></div><div><span>${t('gl.eta')}</span><b>${dateLabel(eta)}</b></div></div>` : `<div class="alert y">${t('gl.norate')}</div>`}
    ${left > 0 ? `<label class="f"><span>${t('gl.rate')}</span><input class="inp" inputmode="decimal" value="${fmtIn(rate)}" onchange="fundById('${f.id}').goalRate=Math.max(0,num(this.value));save();render()"></label><div class="chips">${[.5, 1.5, 2].map(k => `<button class="chip" onclick="GLR['${f.id}']=${r2((rate || left / 12) * k)};render()">×${k}</button>`).join('')}<button class="chip" onclick="delete GLR['${f.id}'];delete fundById('${f.id}').goalRate;save();render()">${t('gl.auto')}</button></div>
    <label class="f"><span>${t('gl.date')}</span><input type="date" class="inp" value="${f.goalDate || ''}" onchange="fundById('${f.id}').goalDate=this.value;save();render()"></label>${dl ? `<div class="alert ${rate >= left / (dl / 30.44) ? 'g' : 'y'}">${t('gl.need', { m: money(left / (dl / 30.44)), w: money(left / (dl / 7)), d: money(left / dl) })}</div>` : ''}` : ''}</div>`;
  }).join('') : `<div class="empty"><div class="e">🎯</div>${t('gl.empty')}</div>`) + `<button class="btn pri" onclick="go('funds')">${t('gl.add')}</button>`;
};

/* ================= Платёжный календарь ================= */
let PC = { ym: ymOf(today()), day: '' };
function payOcc(p, from, to) {
  const r = []; if (!p.date) return r; const lim = p.end && p.end < to ? p.end : to;
  if (p.freq === 'once') { if (p.date >= from && p.date <= lim) r.push(p.date); return r; }
  const d0 = +p.date.slice(8);
  for (let i = 0; i < 800; i++) { let d; if (p.freq === 'weekly') d = addDays(p.date, 7 * i); else { const ym = ymShift(ymOf(p.date), i * (p.freq === 'yearly' ? 12 : 1)); d = ym + '-' + String(Math.min(d0, dim(ym))).padStart(2, '0'); } if (d > lim) break; if (d >= from) r.push(d); }
  return r;
}
/** Все события периода: платежи, ожидаемые доходы и долги со сроком */
function payEvents(from, to) {
  const e = []; for (const p of S.pays) for (const d of payOcc(p, from, to)) e.push({ p, d, a: +p.amount, dir: p.dir, n: p.name, who: p.who, fundId: p.fundId, done: p.done?.[d], k: p.id + ':' + d });
  for (const x of S.debts) if (!x.paid && x.due && x.due >= from && x.due <= to) e.push({ debt: x, d: x.due, a: +x.amount, dir: x.dir === 'owe' ? 'out' : 'in', n: x.name, who: x.name, fundId: '', k: 'debt:' + x.id + x.due });
  return e.sort((a, b) => a.d.localeCompare(b.d) || (a.dir === 'in' ? -1 : 1));
}
const payStart = p => p.freq === 'once' ? '' : iso(new Date(p.created || 0));
const overdue = () => payEvents(addDays(today(), -60), addDays(today(), -1)).filter(e => !e.done && (!e.p || e.d >= payStart(e.p)));
/** Кассовые разрывы на days дней: по каждому фонду и по всем деньгам сразу */
function cashGaps(days = 60) {
  const { b, pool } = balances(), q = { ...b }, td = today(); let tot = sum(S.funds, f => b[f.id] || 0) + pool, free = Math.max(0, pool); const out = [], seen = {}; let totSeen = false;
  for (const e of [...overdue().map(x => ({ ...x, d: td })), ...payEvents(td, addDays(td, days))]) {
    if (e.done) continue; const s = e.dir === 'in' ? 1 : -1; tot += s * e.a;
    if (s > 0 && !e.fundId) free += e.a;
    // Нехватку сначала закрываем нераспределёнными деньгами и ожидаемым доходом
    if (e.fundId && q[e.fundId] !== undefined) { q[e.fundId] += s * e.a; if (q[e.fundId] < 0) { const take = Math.min(free, -q[e.fundId]); free -= take; q[e.fundId] += take; } if (s < 0 && q[e.fundId] < -.009 && !seen[e.fundId]) { seen[e.fundId] = 1; out.push({ f: fundById(e.fundId), d: e.d, short: -q[e.fundId], n: e.n, k: e.fundId + e.d }); } }
    if (tot < -.009 && !totSeen) { totSeen = true; out.unshift({ f: null, d: e.d, short: -tot, n: e.n, k: 'all' + e.d }); }
  }
  return out;
}
const gapText = g => g.f ? t('pc.gapF', { f: fname(g.f), d: dateLabel(g.d), a: money(g.short), n: g.n }) : t('pc.gapAll', { d: dateLabel(g.d), a: money(g.short) });
const gapHTML = gs => gs.map(g => `<div class="alert r"><div class="grow">⚠️ <b>${t('pc.gap')}.</b> ${esc(gapText(g))}</div>${g.f ? `<button class="btn sm" onclick="openTx({type:'transfer',toFundId:'${g.f.id}',amount:'${r2(g.short)}'})">${t('tx.transfer')}</button>` : ''}</div>`).join('');
function payRow(e) {
  const f = fundById(e.fundId);
  return `<div class="item ${e.done ? 'dim' : ''}"><div class="ic">${e.debt ? '🤝' : e.dir === 'in' ? '💵' : f?.emoji || '💳'}</div><div class="mid" onclick="${e.debt ? `openDebt('${e.debt.id}')` : `openPay('${e.p.id}')`}"><div class="t">${esc(e.n)}</div><div class="s">${dateLabel(e.d)}${e.who && e.who !== e.n ? ' · ' + esc(e.who) : ''}${f ? ' · ' + esc(fname(f)) : ''}${e.p && e.p.freq !== 'once' ? ' · 🔁' : ''}</div></div><div class="amt ${e.dir === 'in' ? 'pos' : !e.done && e.d < today() ? 'neg' : ''}">${e.dir === 'in' ? '+' : '−'}${money(e.a)}</div>${e.p ? `<button class="btn sm ${e.done ? '' : 'pri'}" onclick="payDone('${e.p.id}','${e.d}')">${e.done ? '↩︎' : '✓'}</button>` : ''}</div>`;
}
VIEWS.calendar = () => {
  const [a, z] = monthRange(PC.ym), ev = payEvents(a, z), by = {}; ev.forEach(e => (by[e.d] ||= []).push(e)); const td = today(), od = overdue(), lead = wdOf(a);
  let cells = ''; for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = a; d <= z; d = addDays(d, 1)) { const l = by[d] || [], o = sum(l.filter(e => e.dir !== 'in'), e => e.a), n = sum(l.filter(e => e.dir === 'in'), e => e.a), late = l.some(e => !e.done && e.dir !== 'in' && e.d < td); cells += `<button class="cd ${d === td ? 'td' : ''} ${d === PC.day ? 'on' : ''}" onclick="PC.day=PC.day==='${d}'?'':'${d}';render()"><b>${+d.slice(8)}</b>${o ? `<i class="${late ? 'late' : l.every(e => e.done) ? 'ok' : ''}">−${short(o)}</i>` : ''}${n ? `<i class="in">+${short(n)}</i>` : ''}</button>`; }
  const out = ev.filter(e => e.dir !== 'in'), list = PC.day ? by[PC.day] || [] : ev;
  return gapHTML(cashGaps()) + (od.length ? `<h2><span class="neg">${t('pc.late')}</span><span>${money(sum(od, e => e.a))}</span></h2><div class="list">${od.map(payRow).join('')}</div>` : '') + `<div class="card"><div class="mswitch wide"><button onclick="PC.ym=ymShift(PC.ym,-1);PC.day='';render()">‹</button><span>${ymLabel(PC.ym)}</span><button onclick="PC.ym=ymShift(PC.ym,1);PC.day='';render()">›</button></div><div class="cal">${[0, 1, 2, 3, 4, 5, 6].map(i => `<em>${wdShort(i)}</em>`).join('')}${cells}</div></div>
  <div class="kpi"><div><span>${t('pc.topay')}</span><b>${money(sum(out.filter(e => !e.done), e => e.a))}</b></div><div><span>${t('pc.paid')}</span><b class="pos">${money(sum(out.filter(e => e.done), e => e.a))}</b></div><div><span>${t('pc.wait')}</span><b>${money(sum(ev.filter(e => e.dir === 'in' && !e.done), e => e.a))}</b></div></div>
  <h2>${PC.day ? dateLabel(PC.day) : t('pc.list')}</h2>${list.length ? `<div class="list">${list.map(payRow).join('')}</div>` : `<div class="note">${t('empty')}</div>`}
  <div class="btns"><button class="btn pri" onclick="openPay()">+ ${t('pc.add')}</button><button class="btn" onclick="go('notify')">🔔 ${t('v.notify')}</button></div>`;
};
const short = n => S.ui.hide ? '••' : new Intl.NumberFormat(loc(), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
let PE = null;
function openPay(id) {
  const p = id ? S.pays.find(x => x.id === id) : null; PE = p ? { ...p, remind: [...(p.remind || [])] } : { id: null, name: '', who: '', amount: '', dir: 'out', fundId: '', freq: 'monthly', date: PC.day || today(), end: '', remind: [1, 0], time: S.payN.time, on: true, gap: true, done: {} }; drawPay();
}
function drawPay() {
  const e = PE;
  openSheet(`<h3>${e.id ? t('pc.edit') : t('pc.add')}</h3><div class="seg">${[['out', 'pc.out'], ['in', 'pc.in']].map(([k, n]) => `<button class="${e.dir === k ? 'on' : ''}" onclick="PE.dir='${k}';drawPay()">${t(n)}</button>`).join('')}</div>
  <label class="f"><span>${t('f.name')}</span><input class="inp" value="${esc(e.name)}" oninput="PE.name=this.value"></label><div class="row2"><label class="f"><span>${t('debt.amount')}</span><input class="inp" inputmode="decimal" value="${e.amount}" oninput="PE.amount=this.value"></label><label class="f"><span>${t('pc.who')}</span><input class="inp" value="${esc(e.who)}" oninput="PE.who=this.value"></label></div>
  <label class="f"><span>${e.dir === 'in' ? t('tx.where') : t('tx.from')}</span><select class="inp" onchange="PE.fundId=this.value"><option value="">${e.dir === 'in' ? t('home.pool') : t('tx.pickFund')}</option>${fundOptionsBal(e.fundId)}</select></label>
  <label class="f"><span>${t('rem.freq')}</span><div class="seg">${['once', 'weekly', 'monthly', 'yearly'].map(k => `<button class="${e.freq === k ? 'on' : ''}" onclick="PE.freq='${k}';drawPay()">${t('pc.f.' + k)}</button>`).join('')}</div></label>
  <div class="row2"><label class="f"><span>${e.freq === 'once' ? t('tx.date') : t('pc.first')}</span><input type="date" class="inp" value="${e.date}" onchange="PE.date=this.value"></label>${e.freq !== 'once' ? `<label class="f"><span>${t('pc.end')}</span><input type="date" class="inp" value="${e.end}" onchange="PE.end=this.value"></label>` : ''}</div>
  <div class="h3s">🔔 ${t('v.notify')}</div><label class="sw"><input type="checkbox" ${e.on ? 'checked' : ''} onchange="PE.on=this.checked"><span></span>${t('pc.remind')}</label>
  <div class="chips">${[0, 1, 2, 3, 5, 7, 14, 30].map(d => `<button class="chip ${e.remind.includes(d) ? 'on' : ''}" onclick="PE.remind=PE.remind.includes(${d})?PE.remind.filter(x=>x!==${d}):[...PE.remind,${d}];drawPay()">${d ? tp('days', d) : t('pc.same')}</button>`).join('')}</div>
  <label class="f"><span>${t('nt.time')}</span><input type="time" class="inp" value="${e.time}" onchange="PE.time=this.value"></label><label class="sw"><input type="checkbox" ${e.gap !== false ? 'checked' : ''} onchange="PE.gap=this.checked"><span></span>${t('pc.gapN')}</label>
  <div class="btns"><button class="btn pri" onclick="paySave()">${t('save')}</button></div>${e.id ? `<div class="btns"><button class="btn red" onclick="if(confirm(t('delQ'))){S.pays=S.pays.filter(x=>x.id!==PE.id);save();closeSheet();render()}">${t('delete')}</button></div>` : ''}`);
}
function paySave() {
  PE.name = PE.name.trim(); PE.amount = r2(num(PE.amount)); if (!PE.name || !(PE.amount > 0)) return toast(t('err.fill')); if (!PE.date) return toast(t('tx.errDate')); delete PE.demo;
  if (PE.id) S.pays[S.pays.findIndex(x => x.id === PE.id)] = PE; else { PE.id = uid(); PE.created = Date.now(); S.pays.push(PE); }
  save(); closeSheet(); render(); toast(t('saved')); if (PE.on && 'Notification' in window && Notification.permission === 'default') askNotif();
}
function payDone(id, d) {
  const p = S.pays.find(x => x.id === id); p.done ||= {};
  if (p.done[d]) { if (!confirm(t('pc.undo'))) return; S.tx = S.tx.filter(x => x.id !== p.done[d]); delete p.done[d]; save(); return render(); }
  if (p.dir !== 'in' && !p.fundId) { openPay(id); return toast(t('tx.errFund')); }
  const snap = snapshot(), x = { id: uid(), ts: Date.now(), type: p.dir === 'in' ? 'income' : 'expense', amount: +p.amount, date: today(), fundId: p.fundId, toFundId: '', catId: S.cats.find(c => c.type === (p.dir === 'in' ? 'income' : 'expense') && (p.dir === 'in' || c.fundId === p.fundId))?.id || '', note: p.name, who: '' };
  S.tx.push(x); p.done[d] = x.id; onNewTx(x); save(); render(); toast('✓ ' + p.name); fundEvents(snap);
}
/** Список уведомлений по платежам: когда, что */
function payNotices() {
  const l = []; if (!S.payN.on) return l; const td = today(), at = (d, tm) => { const [h, m] = (tm || '10:00').split(':').map(Number), x = D0(d); x.setHours(h, m, 0, 0); return x.getTime(); };
  for (const e of payEvents(addDays(td, -1), addDays(td, 45))) { if (e.done || (e.p && !e.p.on)) continue; for (const k of e.p?.remind || [1, 0]) { const body = `${e.n}: ${e.dir === 'in' ? '+' : '−'}${money(e.a)} · ${dateLabel(e.d)}`; l.push({ at: at(addDays(e.d, -k), e.p?.time || S.payN.time), title: '🗓️ ' + t(e.dir === 'in' ? 'pc.in' : 'pc.soon'), body, key: e.k + ':' + k }); } }
  if (S.payN.gap) for (const g of cashGaps(30)) if (!g.f || !S.pays.some(p => p.fundId === g.f.id && p.gap === false)) l.push({ at: at(td, S.payN.time), title: '⚠️ ' + t('pc.gap'), body: gapText(g), key: 'gap:' + g.k });
  return l;
}
const _chk = checkReminders;
checkReminders = function (nr) {
  const now = Date.now(); let f = false;
  for (const x of payNotices()) if (now >= x.at && now - x.at < 1728e5 && !S.paySent[x.key]) { S.paySent[x.key] = now; S.inbox = [{ id: uid(), title: x.title, body: x.body, view: 'calendar', ts: now }, ...S.inbox].slice(0, 8); notifySys(x.title, x.body, x.key, 'calendar'); f = true; }
  if (f) { for (const k in S.paySent) if (now - S.paySent[k] > 60 * 864e5) delete S.paySent[k]; save(); if (!nr && view === 'home') render(); }
  _chk(nr);
};
const _sync = syncMeta;
syncMeta = async function () { await _sync(); try { const c = await caches.open('finpulse-meta'), r = await c.match('./__meta'); if (!r) return; const m = await r.json(); m.pay = payNotices(); await c.put('./__meta', new Response(JSON.stringify(m))); } catch (e) {} };
const _notify = VIEWS.notify;
VIEWS.notify = () => `<div class="card"><b>🗓️ ${t('v.calendar')}</b><label class="sw"><input type="checkbox" ${S.payN.on ? 'checked' : ''} onchange="S.payN.on=this.checked;save()"><span></span>${t('pc.nOn')}</label><label class="sw"><input type="checkbox" ${S.payN.gap ? 'checked' : ''} onchange="S.payN.gap=this.checked;save()"><span></span>${t('pc.gapN')}</label><label class="f"><span>${t('nt.time')}</span><input type="time" class="inp" value="${S.payN.time}" onchange="S.payN.time=this.value;save()"></label>${S.pays.length ? `<div class="h3s">${t('pc.each')}</div>` + S.pays.map(p => `<label class="sw"><input type="checkbox" ${p.on ? 'checked' : ''} onchange="S.pays.find(x=>x.id==='${p.id}').on=this.checked;save()"><span></span>${esc(p.name)}</label>`).join('') : ''}</div>` + _notify();
const _home = VIEWS.home;
VIEWS.home = () => {
  let h = _home(); const gs = cashGaps(30), up = payEvents(today(), addDays(today(), 7)).filter(e => !e.done).slice(0, 4);
  const add = gapHTML(gs.slice(0, 2)) + (up.length ? `<h2 onclick="go('calendar')"><span>🗓️ ${t('pc.week')}</span><span>›</span></h2><div class="list">${up.map(payRow).join('')}</div>` : '');
  const i = h.indexOf('<h2'); return i < 0 ? h + add : h.slice(0, i) + add + h.slice(i);
};

/* ================= Сверка: итог и история счетов ================= */
const _recon = VIEWS.recon;
VIEWS.recon = () => {
  const { b } = balances(), tot = sum(S.accounts, a => num(a.amount) * rateOf(a.currency)), res = sum(active().filter(f => kindOf(f) === 'goal'), f => b[f.id] || 0);
  return `<div class="card hero"><div class="lbl">${t('rc.total')}</div><div class="big">${money(tot)}</div><div class="row"><div class="pill"><span>${t('rc.res')}</span><b>${money(res)}</b></div><div class="pill"><span>${t('v.cushion')}</span><b>${money(sum(active().filter(f => f.cushion), f => b[f.id] || 0))}</b></div></div></div><button class="btn" onclick="REP.tab='acc';go('report')">📈 ${t('rp.accState')}</button>` + _recon();
};
accSet = function (id, v) { const a = S.accounts.find(x => x.id === id), d = today(); a.amount = num(v); a.hist = [...(a.hist || []).filter(x => x.d !== d), { d, v: a.amount }]; delete a.demoAmt; save(); render(); };

/* ================= Подушка: обучение, режимы, калькулятор ================= */
const mandSum = () => sum(active().filter(f => f.group === 'mandatory'), f => +f.plan || 0) || sum(active().filter(f => f.group === S.groups[0]?.id), f => +f.plan || 0);
const CUY = [6, 12, 36, 60];
const _cush = VIEWS.cushion;
VIEWS.cushion = () => {
  const M = mandSum(), cs = S.cushion, sel = cs.calc || 12, modes = [['🟢', 'cu.m1', 1], ['🟡', 'cu.m2', cs.mid], ['🔴', 'cu.m3', cs.danger]];
  return _cush() + `<div class="card"><b>🧮 ${t('cu.calc')}</b><div class="chips" style="margin:8px 0">${CUY.map(m => `<button class="chip ${sel === m ? 'on' : ''}" onclick="S.cushion.calc=${m};save();render()">${tp('months', m)}</button>`).join('')}</div><label class="f"><span>${t('cu.other')}</span><input class="inp" inputmode="numeric" value="${sel}" onchange="S.cushion.calc=clamp(Math.round(num(this.value)),1,600);save();render()"></label>
  ${modes.map(([e, n, k]) => `<div class="insr"><span>${e} ${t(n)}</span><b>${money(M * k * sel)}</b></div>`).join('')}<div class="note">${t('cu.calcN')}</div></div>
  <div class="card"><b>📊 ${t('cu.vars')}</b><div class="scroll noswipe"><table class="t"><tr><th>${t('debt.amount')}</th>${modes.map(m => `<th>${m[0]}</th>`).join('')}</tr>${[6, 12, 36].map(m => `<tr><td><b>${money(M * m)}</b></td>${modes.map(x => `<td>${tp('months', x[2] > 0 ? m / x[2] : 0)}</td>`).join('')}</tr>`).join('')}</table></div></div>` + cushionLearn();
};
const cushionLearn = () => `<h2>🎓 ${t('cu.learn')}</h2>` + [1, 2, 3, 4, 5].map(i => `<details class="lesson"><summary><span class="ln">${i}</span>${t('cu.l' + i + 't')}</summary><div class="lbody"><p>${t('cu.l' + i)}</p></div></details>`).join('');
let _cuAct = null;
function cushionGuard(act) { _cuAct = act; modal({ emoji: '🛟', title: t('cu.rmT'), text: t('cu.rm') + '<br><br>' + t('cu.l1'), warn: true, btn: [t('cu.still'), '_cuAct()'] }); }
const _fd = fundDel, _fs = fundSave;
fundDel = function () { FE.cushion && fundById(FE.id)?.cushion ? cushionGuard(_fd) : _fd(); };
fundSave = function () { const o = FE.id && fundById(FE.id); delete FE.tpl; o?.cushion && !o.archived && (FE.archived || !FE.cushion) ? cushionGuard(_fs) : _fs(); };

/* ================= Валюта: доп. суммы ================= */
function scaleExtra(k) { S.pays.forEach(p => p.amount = r2(p.amount * k)); S.funds.forEach(f => { if (f.goalRate) f.goalRate = r2(f.goalRate * k); }); }
const _conv = convertAll, _cc = currencyChange;
convertAll = async function (o, n, mode) {
  const old = {}; S.tx.forEach(x => old[x.id] = +x.amount); await _conv(o, n, mode); if (S.currency !== n || mode === 'none') return;
  S.tx.forEach(x => { if (x.items?.length && old[x.id]) { const k = x.amount / old[x.id]; x.items.forEach(q => q.a = r2(q.a * k)); } });
  try { const k = (await fetchRates(o))[n.toLowerCase()]; if (k) scaleExtra(k); } catch (e) {} save(); render();
};
currencyChange = function (n) { if (S.demo) return toast(t('dm.cur'), 3500); const o = S.currency, simple = !(S.tx.length || S.funds.some(f => f.start) || S.debts.length); if (simple && n !== o) scaleExtra((SCALE[n] ?? .011) / (SCALE[o] ?? .011)); _cc(n); };

/* ================= Тестовые данные ================= */
demoOn = function () { if (S.demo) return; localStorage.setItem(KEY_REAL, JSON.stringify(S)); makeDemo(); save(); toast(t('demo.started')); go('home'); };
/** Выход: тестовое удаляется, а всё внесённое пользователем (операции, платежи, долги, настройки) остаётся */
demoOff = function () {
  const raw = localStorage.getItem(KEY_REAL), r = raw ? migrate(JSON.parse(raw)) : seed({ lang: LANG, mode: S.mode, people: S.people, currency: S.currency, setupDone: true });
  const mine = l => l.filter(x => !x.demo), o = {}; r.funds.forEach(f => o[f.id] = f);
  if (raw) {
    r.funds = S.funds.map(f => { const q = o[f.id], x = { ...f }; if (q && f.demoStart !== undefined) { if (f.start === f.demoStart) x.start = q.start; x.pct = q.pct; } delete x.demoStart; return x; });
    r.groups = S.groups; r.cats = S.cats; r.people = S.people; r.mode = S.mode;
    r.accounts = S.accounts.map(a => { const q = r.accounts.find(z => z.id === a.id), x = { ...a }; if (a.demoAmt !== undefined) { x.amount = q?.amount || 0; x.hist = q?.hist || []; } delete x.demoAmt; return x; });
    r.tx = [...r.tx, ...mine(S.tx).filter(x => !r.tx.some(y => y.id === x.id))]; r.debts = [...r.debts, ...mine(S.debts).filter(x => !r.debts.some(y => y.id === x.id))]; r.pays = [...r.pays, ...mine(S.pays).filter(x => !r.pays.some(y => y.id === x.id))]; r.reminders = [...r.reminders, ...mine(S.reminders).filter(x => !r.reminders.some(y => y.id === x.id))];
    const ids = new Set(r.tx.map(x => x.id)); r.pays.forEach(p => { for (const d in p.done || {}) if (!ids.has(p.done[d])) delete p.done[d]; });
  }
  r.ui = S.ui; r.nav = S.nav; r.feed = S.feed; r.inact = S.inact; r.lang = LANG; r.cushion = S.cushion; r.payN = S.payN; r.demo = false; r.setupDone = true; r.paySent = {};
  S = r; localStorage.removeItem(KEY_REAL); save(); toast(t('demo.ended')); go('home');
};
function demoAsk() { const n = S.tx.filter(x => !x.demo).length; if (confirm(t('dm.ask', { n }))) demoOff(); }
makeDemo = function () {
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], clone = x => JSON.parse(JSON.stringify(x));
  S = clone(S); ensureItems(); const k = SCALE[S.currency] ?? .011, P = x => nice(x * k), td = today(), cur = ymOf(td), by = key => active().find(f => f.key === key), ck = fid => S.cats.find(c => c.type === 'expense' && c.fundId === fid)?.id || '';
  S.demo = true; S.setupDone = true; S.tx = []; S.debts = []; S.pays = []; S.inbox = []; S.resolved = {}; S.paySent = {}; S.ui.coach = false; S.lastBackup = Date.now();
  S.game = { ...clone(S.game), xp: 340, streak: 6, best: 12, lastDay: td, ach: { first: 1, tx10: 1, tx100: 1, dist: 1, streak3: 1, recon: 1, lesson1: 1 }, read: { 0: 1, 1: 1 } };
  const mark = (f, st, pct) => { if (f) { f.demoStart = st; f.start = st; if (pct !== undefined) f.pct = pct; } }; mark(by('cushion') || active().find(f => f.cushion), P(180000)); mark(by('vacation'), P(25000));
  const add = o => S.tx.push({ id: uid() + S.tx.length, ts: Date.now() + S.tx.length, note: '', who: '', catId: '', fundId: '', ...o });
  const MUL = { groceries: [.93, 13], transport: [.9, 8], restaurant: [1.22, 6], household: [.8, 3], health: [.7, 2], beauty: [.85, 3], fun: [.9, 3], vitamins: [.75, 1], gifts: [.5, 1], clothes: [.6, 1], personal: [.7, 2] };
  const planned = sum(planFunds(), f => f.plan), inc = Math.max(planned * 1.18, P(60000)), sal = S.cats.filter(c => c.type === 'income');
  for (let m = -5; m <= 0; m++) {
    const ym = ymShift(cur, m), last = m ? dim(ym) : +td.slice(8), dd = n => `${ym}-${String(clamp(n, 1, last)).padStart(2, '0')}`, w = .94 + rnd() * .16;
    [[1, .62, sal[0]], [5, .38, sal[1] || sal[0]]].forEach(([d, s, c]) => { if (d <= last) add({ type: 'income', amount: nice(inc * s * w), date: dd(d), catId: c?.id || '', who: c?.pid || '' }); });
    const { pool } = balances(); if (pool > 0) { D = { amount: String(pool), date: dd(5), catId: '', rows: planDist(pool) }; distCommit(true); }
    for (const f of planFunds()) {
      if (f.lump) { if (last >= 8) add({ type: 'expense', amount: r2(f.plan), date: dd(f.key === 'rent' ? 3 : 8), fundId: f.id, catId: ck(f.id) }); continue; }
      const [mul, cnt] = MUL[f.key] || [.8, 3], sh = m ? 1 : last / dim(ym), tot = f.plan * mul * (.95 + rnd() * .08) * sh, n = Math.max(1, Math.round(cnt * sh)), pr = Array.from({ length: n }, () => .5 + rnd()), ps = sum(pr);
      pr.forEach(p => { const a = Math.max(1, Math.round(tot * p / ps)), it = []; if (f.useItems && f.items.length > 3) { const q = [...f.items].sort(() => rnd() - .5).slice(0, 3); it.push({ i: q[0].id, a: r2(a * .45) }, { i: q[1].id, a: r2(a * .3) }, { i: q[2].id, a: r2(a * .15) }); } add({ type: 'expense', amount: a, date: dd(1 + Math.floor(rnd() * last)), fundId: f.id, catId: ck(f.id), who: pick(S.people)?.id || '', items: it }); });
    }
    const v = by('vacation'); if (m === -1 && v) { const a = r2(Math.max(0, balances(x => x.date <= dd(14)).b[v.id] || 0) * .5); if (a > 0) add({ type: 'expense', amount: a, date: dd(14), fundId: v.id, catId: ck(v.id) }); }
  }
  S.tx.forEach(x => x.demo = true);
  const { b, pool } = balances(), tot = sum(S.funds, f => b[f.id] || 0) + pool, sh = [.3, .2, .35, .05, .1];
  S.accounts.forEach((a, i) => { const v = a.currency === S.currency ? Math.round(tot * (sh[i] || 0)) : 0; a.demoAmt = v; a.amount = v; a.hist = Array.from({ length: 6 }, (_, j) => ({ d: addDays(td, (j - 5) * 18), v: Math.round(v * (.7 + j * .06)) })); });
  const pay = (f, name, amount, freq, date, dir = 'out') => S.pays.push({ id: uid() + S.pays.length, demo: true, name, who: '', amount, dir, fundId: f?.id || '', freq, date, end: '', remind: [1, 0], time: '10:00', on: false, gap: true, done: {}, created: Date.now() });
  const nx = n => { const d = addDays(td, n); return d; };
  const R = by('rent'), L = by('loan'), N = by('phone'); pay(R, R ? fname(R) : t('f.rent'), P(40000), 'monthly', nx(5)); pay(L, L ? fname(L) : t('f.loan'), P(3000), 'monthly', nx(9)); pay(N, N ? fname(N) : t('f.phone'), P(1200), 'monthly', nx(2)); pay(null, t('c.salary'), nice(inc * .62), 'monthly', nx(4), 'in');
  S.debts = [{ id: uid() + 1, demo: true, dir: 'owe', name: t('demo.debt1'), amount: P(15000), due: addDays(td, 12), note: '', paid: false }, { id: uid() + 2, demo: true, dir: 'owed', name: t('demo.debt2'), amount: P(7000), due: addDays(td, 8), note: '', paid: false }];
};
// После мастера приложение сразу заполнено тестовыми данными
const _wzf = wzFinish;
wzFinish = function () { _wzf(); ensureItems(); save(); if (!S.tx.length) demoOn(); };
const _load = load;
load = function () { const s = _load(); if (s) { s.pays ||= []; s.payN ||= { on: true, gap: true, time: '10:00' }; s.paySent ||= {}; } return s; };
S.pays ||= []; S.payN ||= { on: true, gap: true, time: '10:00' }; S.paySent ||= {};
ensureItems();
TOUR.forEach(s => { const m = /nth-child\((\d)\)/.exec(s.sel); if (m) s.sel = `[data-tab=${{ 3: 'dist', 4: 'report', 5: 'more' }[m[1]]}]`; });
$('#fab').setAttribute('onclick', 'fabTap()');
