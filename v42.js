'use strict';
/* FinPulse 4.2 — 100 законов, книги, насыщенные тестовые данные */
const L7 = ['ru', 'en', 'es', 'uk', 'tr', 'ar', 'zh'];
for (const l of I18N6.split('\n')) { const p = l.replace(/\r$/, '').split('¦'); if (p.length === 8) L7.forEach((x, i) => I18N[x][p[0]] = p[i + 1]); }
const rows7 = raw => raw.split('\n').map(l => l.replace(/\r$/, '')).filter(Boolean).map(l => { const h = l[0] === '#', p = (h ? l.slice(1) : l).split('¦'); return { h, p }; });
const LAWS = rows7(LAWS_RAW), BOOKS = rows7(BOOKS_RAW), LAW_ONLY = LAWS.filter(x => !x.h);
const tr7 = x => x.p[L7.indexOf(LANG)] || x.p[1];

/* ---------- Финансовая грамотность ---------- */
let LNT = 'les';
const _learn = VIEWS.learn;
VIEWS.learn = () => {
  const g = S.game; g.laws ||= {}; g.books ||= {};
  const tabs = `<div class="chips" style="margin:8px 0">${['les', 'laws', 'books'].map(k => `<button class="chip ${LNT === k ? 'on' : ''}" onclick="LNT='${k}';render()">${{ les: '🎓', laws: '📜', books: '📚' }[k]} ${t('ln.' + k)}</button>`).join('')}</div>`;
  if (LNT === 'les') return tabs + _learn();
  if (LNT === 'books') return tabs + Array.from({ length: 5 }, (_, i) => `<div class="card bk"><span>${['📘', '📗', '📕', '📙', '📓'][i]}</span><div><b>${i + 1}. ${esc(tr7(BOOKS[i * 2]))}</b><p>${esc(tr7(BOOKS[i * 2 + 1]))}</p><label class="sw"><input type="checkbox" ${g.books[i] ? 'checked' : ''} onchange="if(this.checked){S.game.books[${i}]=1;addXP(20)}else delete S.game.books[${i}];save()"><span></span>${t('ln.bt')}</label></div></div>`).join('');
  const n = Math.floor(D0(today()) / 864e5) % LAW_ONLY.length, done = Object.keys(g.laws).length; let i = -1, h = '', open = false;
  for (const x of LAWS) {
    if (x.h) { const a = i + 1, d = Array.from({ length: 10 }, (_, k) => g.laws[a + k]).filter(Boolean).length; h += (open ? '</div></details>' : '') + `<details class="lesson" ${a <= n && n < a + 10 ? 'open' : ''}><summary><span style="flex:1">${esc(tr7(x))}</span><small>${d}/10</small></summary><div class="lbody">`; open = true; }
    else { i++; h += `<button class="law ${g.laws[i] ? 'on' : ''}" onclick="lawTap(${i},this)"><span class="ln">${g.laws[i] ? '✓' : i + 1}</span><span>${esc(tr7(x))}</span></button>`; }
  }
  return tabs + `<div class="card feed"><div class="feedh"><span>⭐ ${t('ln.day')} №${n + 1}</span></div><div class="feedq">${esc(tr7(LAW_ONLY[n]))}</div></div><div class="note">${t('ln.tap')}</div><div class="bar"><i style="width:${done}%"></i></div><div class="note">${done} / 100</div>` + h + '</div></details>';
};
function lawTap(i, el) { const l = S.game.laws; if (l[i]) delete l[i]; else { l[i] = 1; S.game.lawXP ||= {}; if (!S.game.lawXP[i]) { S.game.lawXP[i] = 1; addXP(2); } } save(); el.classList.toggle('on', !!l[i]); $('.ln', el).textContent = l[i] ? '✓' : i + 1; }

/* ---------- Тестовые данные: год жизни семьи ---------- */
const DEMO_VER = 2;
makeDemo = function () {
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], clone = x => JSON.parse(JSON.stringify(x));
  S = clone(S); ensureItems(); const k = SCALE[S.currency] ?? .011, P = x => nice(x * k), td = today(), cur = ymOf(td), by = key => active().find(f => f.key === key), big = P(1000) >= 100, rd = v => big ? Math.max(1, Math.round(v)) : Math.max(.1, r2(v)), ck = fid => S.cats.find(c => c.type === 'expense' && c.fundId === fid)?.id || '';
  Object.assign(S, { demo: true, demoVer: DEMO_VER, setupDone: true, tx: [], debts: [], pays: [], inbox: [], resolved: {}, paySent: {}, lastBackup: Date.now(), lastRecon: Date.now() - 6 * 864e5 }); S.ui.coach = false;
  S.game = { ...clone(S.game), xp: 1180, streak: 9, best: 21, lastDay: td, ach: Object.fromEntries(['first', 'tx10', 'tx100', 'dist', 'streak3', 'streak7', 'recon', 'lesson1', 'monthOk', 'nospend', 'cushion1', 'goal', 'backup', 'tour', 'level5'].map(x => [x, Date.now() - 864e5 * 20])), read: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }, laws: Object.fromEntries([0, 1, 2, 4, 10, 11, 12, 20, 21, 30, 31, 40, 50].map(i => [i, 1])), books: { 0: 1 } };
  // demoSet хранит подставленные значения: при удалении теста они вернутся к исходным
  const set = (f, o) => { if (f) { f.demoSet = { ...f.demoSet, ...o }; Object.assign(f, o); } };
  const cush = by('cushion') || active().find(f => f.cushion), gf = active().filter(f => kindOf(f) === 'goal');
  set(cush, { start: P(150000), goal: P(600000), pct: 35, color: '#14b8a6' }); set(by('vacation'), { start: P(20000), goal: P(150000), pct: 20, color: '#f97316', goalDate: addDays(td, 200) }); set(by('invest'), { start: P(30000), pct: 15, color: '#6366f1', goal: P(500000) }); set(by('car'), { pct: 12, goal: P(900000), color: '#f43f5e', goalDate: addDays(td, 900) }); set(by('home'), { pct: 12, goal: P(3000000), color: '#8b5cf6' }); set(by('dream'), { pct: 4, goal: P(60000), color: '#eab308' }); set(by('debts'), { pct: 2 });
  const SH = { groceries: '#22c55e', rent: '#3b82f6', restaurant: '#f43f5e', transport: '#eab308', beauty: '#ec4899', fun: '#8b5cf6', health: '#14b8a6' }; for (const key in SH) set(by(key), { color: SH[key], showPct: true, showToday: !by(key)?.lump });
  if (!gf.some(f => f.goal > 0) && gf[0]) set(gf[0], { goal: P(300000), pct: 100 });
  const add = o => S.tx.push({ id: uid() + S.tx.length, ts: Date.now() + S.tx.length, note: '', who: '', catId: '', fundId: '', toFundId: '', ...o });
  const MUL = { groceries: [.9, 20], transport: [.92, 14], restaurant: [.97, 9], household: [.85, 6], health: [.8, 4], beauty: [.85, 5], fun: [.9, 6], vitamins: [.85, 2], gifts: [.8, 3], clothes: [.75, 3], personal: [.85, 5], tech: [.6, 1] };
  const SEAS = { restaurant: [1.2, .8, 1, 1.15, .85, 1.1, 1.25, .9, 1, 1.12, 1.15, 1.18, 1.1], gifts: [.4, 1.5, .5, 1.2, .6, .8, .4, 1, .7, 1.1, .5, 1.3, 1.6], groceries: [.95, 1, .9, 1.04, .97, 1.02, .88, .95, 1.05, 1, .93, 1.08, 1], clothes: [.3, 1.6, .5, 1, .7, 1.5, .4, .8, 1.3, .6, 1, .9, 1.4] };
  const plan0 = sum(planFunds(), f => f.plan), inc = Math.max(plan0 * 1.22, P(90000)), cats = S.cats.filter(c => c.type === 'income'), sal = cats.filter(c => c.key === 'salary'), side = cats.find(c => c.key === 'side') || cats.at(-1), invI = cats.find(c => c.key === 'investInc') || side, oth = cats.find(c => c.key === 'otherInc') || side;
  const s1 = sal[0] || cats[0], s2 = sal[1] || cats[1] || s1;
  for (let m = -12; m <= 0; m++) {
    const ym = ymShift(cur, m), j = m + 12, last = m ? dim(ym) : +td.slice(8), dd = n => `${ym}-${String(clamp(Math.round(n), 1, last)).padStart(2, '0')}`, g = .86 + j * .018, w = [1, .94, 1.06, .98, 1.1, .92, 1.03, 1.12, .96, 1.05, .99, 1.14, 1.02][j];
    const I = [[1, .5, s1], [1, .06, oth], [5, .2, s2], [12, .1, side], [20, .16, s2], [25, j % 3 ? .04 : .1, invI]]; I.forEach(([d, sh, c]) => { if (d <= last || d === 1) add({ type: 'income', amount: rd(inc * sh * g * w), date: dd(d), catId: c?.id || '', who: c?.pid || '' }); });
    if (j === 6 || j === 11) add({ type: 'income', amount: rd(inc * .3), date: dd(18), catId: oth?.id || '' });
    for (const [d, lim] of [[6, 1], [26, 2]]) { const q = balances(x => x.date <= dd(d)).pool; if (q > 0 && (m || last >= (lim > 1 ? 26 : 1))) { D = { amount: String(q), date: dd(d), catId: '', rows: planDist(q) }; distCommit(true); } }
    for (const f of planFunds().concat(active().filter(x => x.key === 'tech'))) {
      const base = f.plan || P(1500); if (f.key === 'tech' && (f.plan > 0 || j % 4 !== (f.pid ? S.people.findIndex(p => p.id === f.pid) : 1))) { if (f.plan > 0 && !MUL.tech) continue; if (!f.plan) continue; }
      if (f.key === 'tech' && !f.plan && (balances().b[f.id] || 0) < base) add({ type: 'transfer', amount: rd(base), date: dd(9), fundId: (active().find(x => x.key === 'clothes' && x.pid === f.pid) || planFunds()[0]).id, toFundId: f.id });
      if (f.lump) { add({ type: 'expense', amount: r2(f.plan * (f.key === 'phone' ? .85 + rnd() * .15 : 1)), date: dd({ rent: 3, loan: 10, phone: 7, sport: 2 }[f.key] || 8), fundId: f.id, catId: ck(f.id), who: S.people[0]?.id || '' }); continue; }
      const [mul, cnt] = MUL[f.key] || [.85, 5], sh = m ? 1 : Math.max(last / dim(ym), .09), tot = base * mul * (SEAS[f.key]?.[j] ?? .85 + rnd() * .25) * sh, n = Math.max(m ? 1 : Math.min(2, cnt), Math.round(cnt * sh)), pr = Array.from({ length: n }, () => .35 + rnd() * rnd() * 2.2), ps = sum(pr);
      pr.forEach((p, q) => {
        const a = rd(tot * p / ps), it = []; if (f.useItems && f.items.length > 3) { const pool = f.items.slice(0, 14), c = 2 + Math.floor(rnd() * 4), us = [...pool].sort(() => rnd() - .55).slice(0, c); let left = a * (.85 + rnd() * .15); us.forEach((u, z) => { const v = z === us.length - 1 ? left : left * (.25 + rnd() * .35); left -= v; if (r2(v) > 0) it.push({ i: u.id, a: r2(v) }); }); }
        add({ type: 'expense', amount: a, date: m ? dd(1 + Math.floor((q + rnd()) / n * last)) : dd(last - q % Math.max(1, last)), fundId: f.id, catId: ck(f.id), who: f.pid || (rnd() > .25 ? pick(S.people)?.id || '' : ''), items: it, note: it.length && rnd() > .5 ? itemLabel(f, it[0].i) : '' });
      });
    }
    const spend = (key, d, sh) => { const f = by(key); if (!f || d > last) return; const h = balances(x => x.date <= dd(d)).b[f.id] || 0; if (h > P(2000)) { let left = h * sh; [.5, .3, .2].forEach((z, q) => add({ type: 'expense', amount: rd(left * z), date: dd(d + q), fundId: f.id, catId: ck(f.id), items: f.useItems && f.items[q] ? [{ i: f.items[q].id, a: r2(rd(left * z)) }] : [] })); } };
    if (j === 5 || j === 11) spend('vacation', 14, .45); if (j % 4 === 2) spend('dream', 21, .4); if (j % 3 === 1) spend('debts', 16, .7); if (j % 2) spend('invest', 23, .15);
    // Минусы прошлых месяцев закрываем переводом, как делает пользователь
    if (m) { const { b } = balances(); active().filter(f => (b[f.id] || 0) < -.01).forEach(f => { const don = active().filter(x => x.id !== f.id && !x.cushion && kindOf(x) === 'plan').sort((x, y) => b[y.id] - b[x.id])[0]; if (don && b[don.id] > -b[f.id]) { add({ type: 'transfer', amount: r2(-b[f.id]), date: dd(dim(ym)), fundId: don.id, toFundId: f.id, note: t('sug.coverNote', { m: monthName(ym) }) }); b[don.id] += b[f.id]; b[f.id] = 0; } }); }
  }
  S.tx.forEach(x => x.demo = true);
  // Счета: итог совпадает с фондами, история за год
  const W = [.24, .18, .33, .05, .2], ac = S.accounts.filter(a => a.currency === S.currency), fx = S.accounts.filter(a => a.currency !== S.currency), totAt = d => { const q = balances(x => x.date <= d); return sum(S.funds, f => q.b[f.id] || 0) + q.pool; };
  fx.forEach(a => { a.demoAmt = 0; a.amount = 0; a.hist = []; });
  const ds = Array.from({ length: 27 }, (_, i) => addDays(td, (i - 26) * 14)); ac.forEach(a => { a.demoAmt = 0; a.hist = []; });
  ds.forEach((d, n) => { const T = Math.max(0, totAt(d)), ws = ac.map((_, i) => (W[i] ?? .08) * (n === 26 ? 1 : 1 + .35 * Math.sin(n * .55 + i * 1.7))), z = sum(ws); let rest = r2(T); ac.forEach((a, i) => { const v = i === ac.length - 1 ? r2(rest) : r2(T * ws[i] / z); rest -= v; a.hist.push({ d, v }); a.amount = v; a.demoAmt = v; }); });
  const pay = (key, name, amount, freq, off, o = {}) => { const f = typeof key === 'string' ? by(key) : key; S.pays.push({ id: uid() + S.pays.length, demo: true, name, who: '', amount, dir: 'out', fundId: f?.id || '', freq, date: addDays(td, off), end: '', remind: [3, 1, 0], time: '10:00', on: false, gap: true, done: {}, created: Date.now() - 864e5 * 25, ...o }); return S.pays.at(-1); };
  const nm = key => by(key) ? fname(by(key)) : t('f.' + key), C = key => t('c.' + key), pl = (key, x) => by(key)?.plan || P(x);
  pay('rent', nm('rent'), r2(pl('rent', 40000)), 'monthly', 4); pay('loan', nm('loan'), r2(pl('loan', 3000)), 'monthly', 9); pay('phone', nm('phone'), r2(pl('phone', 1200)), 'monthly', 2); pay('sport', nm('sport'), r2(pl('sport', 2500)), 'monthly', 6); pay('household', tplList('household')[6] || nm('household'), P(600), 'weekly', 1); pay('beauty', tplList('beauty')[2], P(1200), 'monthly', 11); pay('health', tplList('health')[4], P(1000), 'once', 13); pay('transport', tplList('transport')[13], P(1500), 'yearly', 18); pay('gifts', tplList('fun')[14], P(1500), 'once', 8); pay('vacation', tplList('travel')[0], P(9000), 'once', 22); pay('restaurant', tplList('restaurant')[17 - 14] || C('restaurant'), P(1000), 'weekly', 3);
  pay(null, C('salary'), rd(inc * .5), 'monthly', 5, { dir: 'in' }); pay(null, C('side'), rd(inc * .1), 'monthly', 14, { dir: 'in' }); pay(null, C('salary') + ' 2', rd(inc * .36), 'monthly', 20, { dir: 'in' });
  S.pays.filter(p => p.freq === 'weekly').forEach(p => { p.date = addDays(p.date, -21); payOcc(p, p.date, td).forEach(d => { const x = S.tx.find(q => q.fundId === p.fundId && q.type === 'expense'); if (x) p.done[d] = x.id; }); });
  S.pays.filter(p => p.freq === 'monthly').forEach(p => { p.date = ymShift(ymOf(p.date), -1) + '-' + String(Math.min(+p.date.slice(8), dim(ymShift(ymOf(p.date), -1)))).padStart(2, '0'); if (p.date <= td) { const x = S.tx.find(q => q.type === (p.dir === 'in' ? 'income' : 'expense')); if (x) p.done[p.date] = x.id; } });
  S.debts = [['owe', t('demo.debt1'), 15000, 12], ['owe', t('a.cardMain'), 8000, 24], ['owe', t('role.mom'), 10000, 45], ['owed', t('demo.debt2'), 7000, 8], ['owed', t('role.sister'), 4000, 30], ['owed', t('role.brother'), 2500, -40, 1]].map(([dir, name, a, d, paid], i) => ({ id: uid() + i, demo: true, dir, name, amount: P(a), due: addDays(td, d), note: '', paid: !!paid }));
  S.reminders = [...S.reminders, ...[['log', 'daily', '21:00'], ['status', 'daily', '12:00'], ['week', 'weekly', '19:00'], ['month', 'monthly', '10:00']].filter(([ty]) => !S.reminders.some(r => r.type === ty)).map(([ty, fr, tm]) => mkRem(ty, fr, tm, { demo: true, on: false }))];
  S.inbox = [{ id: uid(), title: '🗓️ ' + t('rem.t.week'), body: reminderMsg('week'), view: 'report', ts: Date.now() }];
  if (+td.slice(8) <= 10) setPeriod('month', ymShift(cur, -1) + '-01'); else setPeriod('month', td);
};
const _off42 = demoOff;
demoOff = function () {
  const raw = localStorage.getItem(KEY_REAL);
  if (raw) { const o = {}; migrate(JSON.parse(raw)).funds.forEach(f => o[f.id] = f); S.funds.forEach(f => { if (!f.demoSet) return; const q = o[f.id]; if (q) for (const k in f.demoSet) if (f[k] === f.demoSet[k]) { if (q[k] === undefined) delete f[k]; else f[k] = q[k]; } delete f.demoSet; }); }
  delete S.demoVer; _off42(); setPeriod('month', today()); render();
};
/** Старый тест обновляем на новый; то, что пользователь внёс сам, сохраняем */
function demoUpgrade() {
  if (!S.demo || S.demoVer === DEMO_VER || !localStorage.getItem(KEY_REAL)) return; const mine = k => S[k].filter(x => !x.demo), T = mine('tx').filter(x => !JSON.parse(localStorage.getItem(KEY_REAL)).tx.some(y => y.id === x.id)), B = mine('debts'), Y = mine('pays');
  const v = view; demoOff(); localStorage.setItem(KEY_REAL, JSON.stringify(S)); makeDemo(); S.tx.push(...T); S.debts.push(...B); S.pays.push(...Y); save(); go(v);
}
