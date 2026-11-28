'use strict';
/* =====================================================================
   FinPulse — личные и семейные финансы по системе фондов (конвертов)
   ===================================================================== */
const APP_VERSION = '3.0', APP_BUILD = '2026-11-28 12:00';
const KEY = 'konverty-v1', KEY_REAL = 'konverty-real-backup';
const LANGS = { ru: 'Русский', en: 'English', es: 'Español', uk: 'Українська', tr: 'Türkçe', ar: 'العربية', zh: '中文' };
const LOCALES = { ru: 'ru-RU', en: 'en-US', es: 'es-ES', ar: 'ar-u-nu-latn', uk: 'uk-UA', zh: 'zh-CN', tr: 'tr-TR' };
const LANG_CUR = { ru: 'RUB', en: 'USD', es: 'EUR', ar: 'AED', uk: 'UAH', zh: 'CNY', tr: 'TRY' };
let LANG = 'ru';
// Разбор словарей из i18n*.js (формат ключ=значение, @ — формы множественного числа)
const I18N = {};
for (const [l, raw] of Object.entries(typeof I18N_RAW !== 'undefined' ? I18N_RAW : {})) {
  const d = I18N[l] = {};
  for (const line of raw.split(String.fromCharCode(10))) {
    const i = line.indexOf('='); if (i < 1) continue;
    const k = line.slice(0, i).trim(), v = line.slice(i + 1).split(String.fromCharCode(13)).join('');
    if (v[0] === '@') { const o = {}; v.slice(1).split('|').forEach(x => { const j = x.indexOf(':'); o[x.slice(0, j)] = x.slice(j + 1); }); d[k] = o; } else d[k] = v;
  }
}

/* ================= Утилиты ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const r2 = n => Math.round(n * 100) / 100;
const sum = (a, f = x => x) => a.reduce((s, x) => s + f(x), 0);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const loc = () => LOCALES[LANG] || 'en-US';
let NF, NF0, _mf, _mfCur;
function setLocale() {
  NF = new Intl.NumberFormat(loc(), { maximumFractionDigits: 2 });
  NF0 = new Intl.NumberFormat(loc(), { maximumFractionDigits: 0 });
  _mf = null; _mfCur = null; _curList = null;
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
}
/** Перевод. Ключа нет в языке → английский → русский → сам ключ */
function t(k, p) {
  let s = I18N[LANG]?.[k] ?? I18N.en?.[k] ?? I18N.ru?.[k] ?? k;
  if (typeof s === 'object') s = s.other;
  return p ? s.replace(/\{(\w+)\}/g, (m, x) => p[x] ?? m) : s;
}
/** Перевод с числом и правильной формой множественного числа */
function tp(k, n, p = {}) {
  const v = I18N[LANG]?.[k] ?? I18N.en?.[k] ?? I18N.ru?.[k];
  const c = new Intl.PluralRules(loc()).select(Math.abs(Math.round(n)));
  const s = typeof v === 'object' ? (v[c] ?? v.other) : (v ?? k);
  return s.replace(/\{(\w+)\}/g, (m, x) => x === 'n' ? NF0.format(Math.abs(Math.round(n))) : (p[x] ?? m));
}
function money(n, cur) {
  const c = cur || S.currency || 'USD';
  if (!cur && _mfCur !== c) { _mfCur = c; _mf = mkMoneyFmt(c); }
  const f = cur ? mkMoneyFmt(cur) : _mf;
  const v = Math.abs(n) >= 1000 ? Math.round(n) : r2(n); return f ? f.format(v) : NF.format(v) + ' ' + c;
}
function mkMoneyFmt(c) { try { return new Intl.NumberFormat(loc(), { style: 'currency', currency: c, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 2, minimumFractionDigits: 0 }); } catch (e) { return null; } }
const curSym = () => { try { return mkMoneyFmt(S.currency).formatToParts(0).find(p => p.type === 'currency').value; } catch (e) { return S.currency; } };
const cap1 = s => s ? s[0].toLocaleUpperCase(loc()) + s.slice(1) : s;

// Даты — строки YYYY-MM-DD в местном времени
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const D0 = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = D0(s); d.setDate(d.getDate() + n); return iso(d); };
const daysBetween = (a, b) => Math.round((D0(b) - D0(a)) / 864e5);
const ymOf = d => d.slice(0, 7);
const dim = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const ymShift = (ym, k) => { let [y, m] = ym.split('-').map(Number); m += k; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + String(m).padStart(2, '0'); };
const ymDate = ym => D0(ym + '-01');
const ymLabel = ym => cap1(ymDate(ym).toLocaleDateString(loc(), { month: 'long', year: 'numeric' }));
const monthName = ym => ymDate(ym).toLocaleDateString(loc(), { month: 'long' });
const monthShort = i => new Date(2024, i, 1).toLocaleDateString(loc(), { month: 'short' }).replace('.', '');
const dateLabel = d => D0(d).toLocaleDateString(loc(), d.slice(0, 4) === today().slice(0, 4) ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
const wdShort = i => new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'short' });
const wdLong = i => new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'long' });
const weekStart = s => addDays(s, -((D0(s).getDay() + 6) % 7));
const wdOf = s => (D0(s).getDay() + 6) % 7;

/* ================= Валюты ================= */
const EXTRA_CUR = ['USDT', 'USDC', 'BTC', 'ETH', 'TON'];
let _curList = null;
function currencyList() {
  if (_curList) return _curList;
  let codes = []; try { codes = Intl.supportedValuesOf('currency'); } catch (e) {}
  if (!codes.length) codes = 'AED AMD AUD AZN BGN BRL BYN CAD CHF CNY CZK DKK EGP EUR GBP GEL HKD HUF IDR ILS INR JPY KGS KRW KZT MDL MXN NOK NZD PLN RON RSD RUB SAR SEK SGD THB TJS TMT TRY UAH USD UZS VND ZAR'.split(' ');
  let dn = null; try { dn = new Intl.DisplayNames([loc()], { type: 'currency' }); } catch (e) {}
  const names = { USDT: 'Tether (USDT)', USDC: 'USD Coin', BTC: 'Bitcoin', ETH: 'Ethereum', TON: 'Toncoin' };
  _curList = [...new Set([...codes, ...EXTRA_CUR])].map(c => ({ c, n: names[c] || (dn ? dn.of(c) : c) }));
  const top = ['USD', 'EUR', 'RUB', 'UAH', 'TRY', 'AED', 'CNY', 'USDT', 'KZT', 'AZN', 'GEL', 'GBP', 'SAR'];
  _curList.sort((a, b) => { const ia = top.indexOf(a.c), ib = top.indexOf(b.c); if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); return a.n.localeCompare(b.n, loc()); });
  return _curList;
}
const curOptions = sel => currencyList().map(x => `<option value="${x.c}" ${x.c === sel ? 'selected' : ''}>${x.c} — ${esc(x.n)}</option>`).join('');
const RATES_MIN_DATE = '2024-03-02';
const _rateCache = {};
async function fetchRates(base, date = 'latest') {
  const b = base.toLowerCase(), k = b + '@' + date;
  if (_rateCache[k]) return _rateCache[k];
  for (const u of [`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/${b}.min.json`, `https://${date}.currency-api.pages.dev/v1/currencies/${b}.min.json`]) {
    try { const r = await fetch(u); if (!r.ok) continue; const j = await r.json(); if (j[b]) return (_rateCache[k] = j[b]); } catch (e) {}
  }
  throw new Error(t('cur.noRate', { d: date }));
}
async function refreshRates(silent) {
  try {
    const base = S.currency, data = await fetchRates(base);
    for (const c of new Set([...S.accounts.map(a => a.currency), ...Object.keys(S.rates)])) { if (c === base) { S.rates[c] = 1; continue; } const v = data[c.toLowerCase()]; if (v) S.rates[c] = r2(1 / v * 1e6) / 1e6; }
    S.rates[base] = 1; S.ratesAt = Date.now(); save(); if (!silent) { toast(t('recon.ratesOk')); render(); }
  } catch (e) { if (!silent) toast(t('err.offline')); }
}
// Примерный пересчёт стартовых планов из рублей в выбранную валюту
const SCALE = { RUB: 1, USD: 0.011, EUR: 0.01, GBP: 0.0087, UAH: 0.45, TRY: 0.38, CNY: 0.08, AED: 0.04, SAR: 0.041, KZT: 5.5, AZN: 0.019, GEL: 0.03, BYN: 0.036, UZS: 140, USDT: 0.011, INR: 0.93, JPY: 1.7, PLN: 0.044 };
const nice = x => { if (x <= 0) return 0; const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };

/* ================= Данные ================= */
const ROLES = ['me', 'wife', 'husband', 'partner', 'son', 'daughter', 'mom', 'dad', 'brother', 'sister', 'other'];
const PALETTE = ['', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#84cc16', '#64748b'];
const BG = {
  none: '', aurora: 'radial-gradient(120% 80% at 10% 0%,#4f46e555,transparent 60%),radial-gradient(100% 70% at 100% 30%,#14b8a644,transparent 60%)',
  sunset: 'radial-gradient(120% 80% at 0% 0%,#f9731655,transparent 60%),radial-gradient(100% 80% at 100% 40%,#ec489944,transparent 60%)',
  ocean: 'radial-gradient(120% 80% at 50% 0%,#0ea5e955,transparent 60%),radial-gradient(100% 70% at 0% 70%,#1e3a8a55,transparent 60%)',
  forest: 'radial-gradient(120% 80% at 0% 0%,#16a34a44,transparent 60%),radial-gradient(100% 70% at 100% 60%,#065f4655,transparent 60%)',
  grape: 'radial-gradient(120% 80% at 100% 0%,#8b5cf655,transparent 60%),radial-gradient(100% 70% at 0% 60%,#d946ef33,transparent 60%)',
  gold: 'radial-gradient(120% 80% at 50% 0%,#eab30844,transparent 60%),radial-gradient(100% 70% at 100% 80%,#f9731633,transparent 60%)',
  rose: 'radial-gradient(120% 80% at 0% 0%,#f43f5e44,transparent 60%),radial-gradient(100% 70% at 100% 60%,#fb718533,transparent 60%)',
  mono: 'linear-gradient(180deg,#64748b22,transparent 50%)',
};
const HERO = {
  pulse: 'linear-gradient(135deg,#4f46e5,#0e7490 60%,#14b8a6)', emerald: 'linear-gradient(135deg,#065f46,#0e7490 70%,#1e3a8a)',
  sunset: 'linear-gradient(135deg,#be123c,#ea580c 60%,#f59e0b)', ocean: 'linear-gradient(135deg,#1e3a8a,#0284c7 60%,#06b6d4)',
  grape: 'linear-gradient(135deg,#581c87,#7c3aed 60%,#db2777)', gold: 'linear-gradient(135deg,#78350f,#b45309 55%,#eab308)',
  graphite: 'linear-gradient(135deg,#111827,#374151 60%,#4b5563)', forest: 'linear-gradient(135deg,#14532d,#15803d 60%,#65a30d)',
};
const DEF_GROUPS = () => [
  { id: 'mandatory', key: 'mandatory', name: '', emoji: '🏠', kind: 'plan', color: '' },
  { id: 'personal', key: 'personal', name: '', emoji: '🙋', kind: 'plan', color: '' },
  { id: 'life', key: 'life', name: '', emoji: '🎉', kind: 'plan', color: '' },
  { id: 'goal', key: 'goal', name: '', emoji: '🎯', kind: 'goal', color: '' },
];
const defNotify = () => ({ goal: true, step: 25, over: true, neg: true });
function defPeople(mode, lang = LANG) {
  const d = I18N[lang] || I18N.en;
  return mode === 'solo' ? [{ id: uid(), name: d['def.p1'] || 'Alex', role: 'me' }]
    : [{ id: uid(), name: d['def.p1'] || 'Alex', role: 'me' }, { id: uid(), name: d['def.p2'] || 'Emma', role: 'wife' }];
}
function seed(o = {}) {
  const lang = o.lang || LANG, currency = o.currency || LANG_CUR[lang] || 'USD', mode = o.mode || 'family';
  const people = o.people || defPeople(mode, lang), k = SCALE[currency] ?? 0.011, P = x => nice(x * k);
  const F = (key, group, plan = 0, x = {}) => ({ id: uid(), key, name: '', pid: '', group, plan: P(plan), start: 0, pct: 0, capMult: 0, goal: 0, emoji: '💰', color: '', archived: false, cushion: false, lump: false, showPct: false, showToday: false, notify: defNotify(), hit: {}, ...x });
  const funds = [
    F('groceries', 'mandatory', 30000, { emoji: '🛒', showToday: true, showPct: true }), F('phone', 'mandatory', 1200, { emoji: '📱', lump: true }),
    F('transport', 'mandatory', 3000, { emoji: '🚌', showToday: true }), F('rent', 'mandatory', 40000, { emoji: '🏠', lump: true }),
    F('household', 'mandatory', 3000, { emoji: '🧽' }), F('health', 'mandatory', 1500, { emoji: '🩺' }),
    F('beauty', 'mandatory', 4000, { emoji: '💄' }), F('loan', 'mandatory', 3000, { emoji: '💳', lump: true }),
  ];
  if (mode === 'solo') funds.push(F('clothes', 'personal', 8000, { emoji: '👕' }), F('personal', 'personal', 3000, { emoji: '🎯' }), F('tech', 'personal', 0, { emoji: '💻' }));
  else people.forEach((p, i) => funds.push(F('clothes', 'personal', i < 2 ? 8000 : 4000, { emoji: '👕', pid: p.id }), F('personal', 'personal', i < 2 ? 3000 : 1500, { emoji: '🎯', pid: p.id }), F('tech', 'personal', 0, { emoji: '💻', pid: p.id })));
  funds.push(
    F('fun', 'life', 5000, { emoji: '🎳', capMult: 1.5 }), F('vitamins', 'life', 2000, { emoji: '💊', capMult: 1.5 }),
    F('restaurant', 'life', 5000, { emoji: '🍣', capMult: 1.5, showToday: true, showPct: true }), F('gifts', 'life', 3000, { emoji: '🎁', capMult: 1.5 }),
    F('sport', 'life', 2500, { emoji: '🏋️', lump: true }),
    F('cushion', 'goal', 0, { emoji: '🛟', pct: 70, goal: P(1000000), cushion: true }), F('vacation', 'goal', 0, { emoji: '🏖️', pct: 15, goal: P(150000) }),
    F('invest', 'goal', 0, { emoji: '📈', pct: 15 }), F('debts', 'goal', 0, { emoji: '🧾' }), F('car', 'goal', 0, { emoji: '🚗' }),
    F('home', 'goal', 0, { emoji: '🏡' }), F('dream', 'goal', 0, { emoji: '✨' }),
  );
  const fk = (key, pid = '') => funds.find(f => f.key === key && f.pid === pid)?.id || '';
  const C = (key, type, fund, pid = '') => ({ id: uid(), key, name: '', pid, type, fundId: fund });
  const cats = [
    C('food', 'expense', fk('groceries')), C('phone', 'expense', fk('phone')), C('transport', 'expense', fk('transport')), C('rent', 'expense', fk('rent')),
    C('household', 'expense', fk('household')), C('meds', 'expense', fk('health')), C('vitamins', 'expense', fk('vitamins')), C('beauty', 'expense', fk('beauty')),
    C('loan', 'expense', fk('loan')),
  ];
  if (mode === 'solo') cats.push(C('clothes', 'expense', fk('clothes')), C('personal', 'expense', fk('personal')), C('tech', 'expense', fk('tech')));
  else people.forEach(p => cats.push(C('clothes', 'expense', fk('clothes', p.id), p.id), C('personal', 'expense', fk('personal', p.id), p.id), C('tech', 'expense', fk('tech', p.id), p.id)));
  cats.push(C('fun', 'expense', fk('fun')), C('restaurant', 'expense', fk('restaurant')), C('gifts', 'expense', fk('gifts')), C('gym', 'expense', fk('sport')),
    C('travel', 'expense', fk('vacation')), C('invest', 'expense', fk('invest')), C('debtpay', 'expense', fk('debts')), C('business', 'expense', ''), C('other', 'expense', ''));
  (mode === 'solo' ? [people[0]] : people.slice(0, 2)).forEach(p => cats.push(C('salary', 'income', '', mode === 'solo' ? '' : p.id)));
  cats.push(C('side', 'income', ''), C('investInc', 'income', ''), C('otherInc', 'income', ''));
  const A = (key, cur = currency) => ({ id: uid(), key, name: '', owner: '', currency: cur, amount: 0 });
  const accounts = [A('cardMain'), A('cardSalary'), A('savings'), A('cash'), A('broker'), A('crypto', 'USDT')];
  return {
    v: 3, lang, setupDone: !!o.setupDone, mode, people, currency, groups: DEF_GROUPS(), funds, cats, tx: [], accounts, debts: [],
    rates: { [currency]: 1 }, ratesAt: 0, cushion: { months: 6, infl: 1.2, mid: 0.7, danger: 0.3 },
    reminders: [], inbox: [], resolved: {},
    ui: { theme: 'auto', bg: 'aurora', hero: 'pulse', statusShow: true, statusCollapsed: false, coach: true },
    feed: { on: true, push: false, time: '09:00', types: { tips: true, hacks: true, philo: true, money: true, rich: true }, last: 0 },
    inact: { on: true, days: [2, 7, 14, 30] },
    game: { xp: 0, ach: {}, streak: 0, best: 0, lastDay: '', read: {}, monthEval: {}, txDay: '', txToday: 0 },
    lastBackup: null, lastRecon: null, demo: false, lastOpen: Date.now(),
  };
}
/** Перенос данных из прошлых версий */
function migrate(d) {
  if (d.v >= 3) { const base = seed({ lang: d.lang }); const s = { ...base, ...d }; s.ui = { ...base.ui, ...d.ui }; s.feed = { ...base.feed, ...d.feed }; s.game = { ...base.game, ...d.game }; s.inact = { ...base.inact, ...d.inact }; return s; }
  const s = seed({ lang: 'ru', currency: d.currency || 'RUB' });
  Object.assign(s, { tx: d.tx || [], debts: d.debts || [], rates: d.rates || s.rates, ratesAt: d.ratesAt || 0, cushion: d.cushion || s.cushion, reminders: d.reminders || [], inbox: d.inbox || [], resolved: d.resolved || {}, lastBackup: d.lastBackup, lastRecon: d.lastRecon, demo: !!d.demo, currency: d.currency || 'RUB' });
  s.people = (d.people || []).map(n => typeof n === 'string' ? { id: uid(), name: n, role: 'other' } : n);
  if (s.people[0]) s.people[0].role = 'me';
  s.mode = s.people.length > 1 ? 'family' : 'solo';
  s.funds = (d.funds || []).map(f => ({ key: '', pid: '', capMult: f.capType === 'mult' ? f.cap : 0, goal: f.capType === 'fixed' ? f.cap : 0, color: '', notify: defNotify(), hit: {}, lump: false, showPct: false, showToday: false, ...f }));
  s.funds.forEach(f => { delete f.capType; delete f.cap; });
  s.cats = (d.cats || []).map(c => ({ key: '', pid: '', ...c }));
  s.accounts = (d.accounts || []).map(a => ({ key: '', ...a }));
  s.setupDone = !!(d.tx && d.tx.length) || d.onboard === false;
  s.ui.coach = !!d.onboard;
  return s;
}
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.funds)) return migrate(d); } catch (e) {}
  return null;
}
let S = load();
if (S) LANG = S.lang || 'ru';
else { const nl = (navigator.language || 'en').slice(0, 2); LANG = LANGS[nl] ? nl : 'en'; S = seed({ lang: LANG }); }
setLocale();
let _metaT = null;
function save() { localStorage.setItem(KEY, JSON.stringify(S)); clearTimeout(_metaT); _metaT = setTimeout(syncMeta, 1500); }

const fundById = id => S.funds.find(f => f.id === id);
const catById = id => S.cats.find(c => c.id === id);
const G = id => S.groups.find(g => g.id === id);
const personById = id => S.people.find(p => p.id === id);
const kindOf = f => G(f.group)?.kind || 'plan';
const active = () => S.funds.filter(f => !f.archived);
const planFunds = () => active().filter(f => kindOf(f) === 'plan' && f.plan > 0);
/** Потолок пополнения фонда: ×N от плана и/или цель */
const capOf = f => Math.min(f.capMult > 0 && f.plan > 0 ? f.plan * f.capMult : Infinity, f.goal > 0 ? f.goal : Infinity);
const pname = pid => personById(pid)?.name || '';
const fname = f => !f ? '—' : f.name || t('f.' + f.key + (f.pid ? 'P' : ''), { name: pname(f.pid) });
const cname = c => !c ? '' : c.name || t('c.' + c.key + (c.pid ? 'P' : ''), { name: pname(c.pid) });
const gname = g => !g ? '' : g.name || t('g.' + g.key);
const aname = a => a.name || t('a.' + a.key);
const roleName = r => t('role.' + r);
const ffull = f => (f?.emoji || '') + ' ' + fname(f);

function balances(pred = () => true) {
  const b = {}; S.funds.forEach(f => b[f.id] = +f.start || 0); let pool = 0;
  for (const x of S.tx) {
    if (!pred(x)) continue; const a = +x.amount;
    if (x.type === 'expense') b[x.fundId] = (b[x.fundId] || 0) - a;
    else if (x.type === 'income') { if (x.fundId) b[x.fundId] = (b[x.fundId] || 0) + a; else pool += a; }
    else if (x.type === 'alloc') { pool -= a; b[x.fundId] = (b[x.fundId] || 0) + a; }
    else if (x.type === 'transfer') { b[x.fundId] = (b[x.fundId] || 0) - a; b[x.toFundId] = (b[x.toFundId] || 0) + a; }
  }
  return { b, pool: r2(pool) };
}
function flow(from, to) {
  const inn = {}, out = {}; let income = 0, expense = 0;
  for (const x of S.tx) {
    if (x.date < from || x.date > to) continue; const a = +x.amount;
    if (x.type === 'expense') { out[x.fundId] = (out[x.fundId] || 0) + a; expense += a; }
    else if (x.type === 'income') { income += a; if (x.fundId) inn[x.fundId] = (inn[x.fundId] || 0) + a; }
    else if (x.type === 'alloc') inn[x.fundId] = (inn[x.fundId] || 0) + a;
    else if (x.type === 'transfer') { out[x.fundId] = (out[x.fundId] || 0) + a; inn[x.toFundId] = (inn[x.toFundId] || 0) + a; }
  }
  return { inn, out, income, expense };
}
const monthRange = ym => [ym + '-01', ym + '-' + String(dim(ym)).padStart(2, '0')];
const expOf = (fid, from, to) => sum(S.tx.filter(x => x.type === 'expense' && x.fundId === fid && x.date >= from && x.date <= to), x => +x.amount);
function planFor(f, from, to) {
  if (!f || kindOf(f) !== 'plan' || !(f.plan > 0) || from > to) return 0;
  let s = 0, d = from;
  while (d <= to) { const ym = ymOf(d), last = monthRange(ym)[1], end = last < to ? last : to; s += f.plan / dim(ym) * (daysBetween(d, end) + 1); d = addDays(end, 1); }
  return s;
}
/** Сколько должно быть потрачено к дате. Разовый платёж раньше срока — не перерасход */
function planTDOf(f, from, until, to, fact) { const prop = planFor(f, from, until); return f.lump ? clamp(fact, prop, planFor(f, from, to)) : prop; }

/* ================= Статус бюджета ================= */
function budgetStatus() {
  const td0 = today(), ym = ymOf(td0), [from, to] = monthRange(ym), fs = planFunds(), ex = {};
  fs.forEach(f => ex[f.id] = expOf(f.id, from, td0));
  const td = f => planTDOf(f, from, td0, to, ex[f.id]);
  const monthPlan = sum(fs, f => f.plan), planTD = sum(fs, td), fact = sum(fs, f => ex[f.id]);
  const daily = monthPlan / dim(ym), diff = fact - planTD;
  const score = fact > 0 ? planTD / fact * 100 : 100;
  const level = fact <= planTD ? 'ok' : score >= 80 ? 'warn' : 'bad';
  const over = fs.map(f => ({ f, d: ex[f.id] - td(f) })).filter(x => x.d > 1).sort((a, b) => b.d - a.d);
  return { monthPlan, planTD, fact, diff, days: daily > 0 ? diff / daily : 0, score, level, over, day: +td0.slice(8), dimm: dim(ym) };
}

/* ================= Навигация ================= */
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  ops: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  dist: '<path d="M12 3v6m0 0l-6 6m6-6l6 6M6 15v5m12-5v5M12 9v11"/>',
  report: '<path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
};
const TABS = ['home', 'ops', 'dist', 'report', 'more'];
// Подразделы: ключ → родитель (куда ведёт «назад»)
const SUB = { funds: 'more', cats: 'more', cushion: 'more', recon: 'more', debts: 'more', settings: 'more', notify: 'settings', visual: 'settings', feedback: 'settings', data: 'more', help: 'more', achievements: 'more', learn: 'more' };
let view = 'home';
const OPS = { ym: ymOf(today()), fund: '', type: '', q: '' };
const REP = { period: 'month', anchor: today(), filter: '', mode: 'chart' };
const VIEWS = {}, AFTER = {};
let D = null;

function go(v, dir) {
  if (v === 'dist') D = null;
  const prev = view; view = v;
  try { history.replaceState(null, '', v === 'home' ? location.pathname : '#' + v); } catch (e) {}
  render();
  const m = $('#app'); m.classList.remove('slide-l', 'slide-r'); void m.offsetWidth;
  if (dir) m.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
  else if (SUB[v] && !SUB[prev]) m.classList.add('slide-l');
  window.scrollTo(0, 0);
}
function render() {
  applyVisual();
  const tab = SUB[view] ? (SUB[SUB[view]] ? 'more' : SUB[view]) : view;
  $('#tabs').innerHTML = TABS.map(k => `<button class="${tab === k ? 'on' : ''}" onclick="go('${k}')"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${t('tab.' + k)}</button>`).join('');
  const title = view === 'home' ? 'FinPulse' : t('v.' + view);
  const lv = level();
  $('#top').innerHTML = (SUB[view] ? `<button class="back" onclick="goBack()">‹</button>` : '') + `<h1>${title}</h1>`
    + (S.demo ? `<span class="demo-badge" onclick="go('data')">${t('demo.badge')}</span>` : '')
    + (view === 'home' ? `<button class="lvl" onclick="go('achievements')">⭐ ${lv}${S.game.streak > 1 ? ` · 🔥 ${S.game.streak}` : ''}</button>` : '');
  $('#fab').style.display = ['home', 'ops'].includes(view) ? '' : 'none';
  $('#fab').setAttribute('aria-label', t('tx.new'));
  $('#app').innerHTML = VIEWS[view]();
  AFTER[view]?.();
  bindDrag();
}
function goBack() { if (SUB[view]) go(SUB[view], -1); }

/* ================= Оформление ================= */
function applyVisual() {
  const ui = S.ui, th = ui.theme === 'auto' ? '' : ui.theme;
  if (th) document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme;
  document.body.style.setProperty('--appbg', BG[ui.bg] || 'none');
  document.body.style.setProperty('--hero', HERO[ui.hero] || HERO.pulse);
  const dark = th ? th === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('meta[name=theme-color]')?.setAttribute('content', dark ? '#0e1014' : '#f2f4f7');
}
const tint = c => c ? `style="--tint:${c}"` : '';

/* ================= Главная ================= */
function fundCard(f, b, spent) {
  const bal = b[f.id] || 0, td0 = today(), pDay = +td0.slice(8) / dim(ymOf(td0));
  let bar = '', sub = '', extra = '';
  if (kindOf(f) === 'plan' && f.plan > 0) {
    const p = clamp(spent / f.plan * 100, 0, 100), behind = f.showToday && !f.lump && spent > f.plan * pDay * 1.0001;
    bar = `<div class="bar ${f.showToday ? 'has-tick' : ''}"><i class="${spent > f.plan ? 'over' : behind ? 'warnb' : ''}" style="width:${p}%"></i>${f.showToday ? `<b class="tick" style="inset-inline-start:${pDay * 100}%"></b>` : ''}</div>`;
    sub = t('card.spentOf', { a: NF0.format(spent), b: NF0.format(f.plan) });
    if (f.showPct) extra = `<span class="pct ${spent > f.plan ? 'neg' : behind ? 'warn' : ''}">${Math.round(spent / f.plan * 100)}%</span>`;
    if (f.showToday && !f.lump) sub += ' · ' + (behind ? `<span class="warn">${t('card.ahead')}</span>` : t('card.onTrack'));
  }
  if (f.goal > 0) {
    const p = clamp(bal / f.goal * 100, 0, 100);
    if (!bar) { bar = `<div class="bar goalbar"><i style="width:${p}%"></i></div>`; sub = t('card.goal', { a: NF0.format(f.goal) }); if (f.showPct || true) extra = `<span class="pct">${Math.round(p)}%</span>`; }
    else sub += `<br>🎯 ${Math.round(p)}% · ${NF0.format(f.goal)}`;
  }
  if (!bar) sub = spent ? t('card.spent', { a: NF0.format(spent) }) : (f.pct ? t('card.pct', { p: f.pct }) : '&nbsp;');
  return `<button class="fund" data-drag="${f.id}" ${tint(f.color || G(f.group)?.color)} onclick="if(!dragJustEnded){OPS.fund='${f.id}';OPS.type='';OPS.ym=ymOf(today());go('ops')}"><div class="fe">${esc(f.emoji)}${extra}</div><div class="fn">${esc(fname(f))}</div><div class="fb ${bal < 0 ? 'neg' : ''}">${money(bal)}</div>${bar}<div class="fs">${sub}</div></button>`;
}
function statusCard() {
  if (!S.ui.statusShow) return '';
  const s = budgetStatus(); if (!s.monthPlan) return '';
  const face = { ok: '😊', warn: '😐', bad: '😟' }[s.level], title = t('st.' + s.level), col = S.ui.statusCollapsed;
  const head = `<div class="shead"><span class="sface">${face}</span><b>${title}</b><span class="sscore">${Math.round(Math.min(s.score, 999))}%</span><button class="stog" onclick="event.stopPropagation();S.ui.statusCollapsed=!S.ui.statusCollapsed;save();render()" aria-label="toggle">${col ? '▾' : '▴'}</button></div>`;
  if (col) return `<div class="status ${s.level} col">${head}</div>`;
  const txt = s.diff <= 0 ? t('st.txtOk', { d: s.day, plan: money(s.planTD), fact: money(s.fact), left: money(-s.diff), days: tp('days', s.days) })
    : t('st.txtOver', { d: s.day, plan: money(s.planTD), fact: money(s.fact), over: money(s.diff), days: tp('days', s.days), as: clamp(Math.round(s.day + s.days), 1, 99) });
  return `<div class="status ${s.level}" onclick="REP.period='month';REP.anchor=today();REP.filter='';REP.mode='chart';go('report')">${head}
    <div class="stxt">${txt}</div>
    <div class="bar has-tick" style="margin-top:8px"><i class="${s.level === 'ok' ? '' : s.level === 'warn' ? 'warnb' : 'over'}" style="width:${clamp(s.fact / s.monthPlan * 100, 0, 100)}%"></i><b class="tick" style="inset-inline-start:${s.day / s.dimm * 100}%"></b></div>
    <div class="slegend"><span>${t('st.spentOf', { a: NF0.format(s.fact), b: NF0.format(s.monthPlan) })}</span><span>● ${t('st.today')}</span></div>
    ${s.over.length ? `<div class="stxt" style="margin-top:6px">${t('st.top')}: ${s.over.slice(0, 3).map(x => esc(fname(x.f)) + ' +' + NF0.format(x.d)).join(', ')}</div>` : ''}</div>`;
}
function suggestions() {
  const pm = ymShift(ymOf(today()), -1), { b } = balances();
  const over = (f, ym) => { const [x, z] = monthRange(ym); return expOf(f.id, x, z) - f.plan; };
  const rank = x => x.cushion ? 3 : x.group === 'mandatory' ? 2 : kindOf(x) === 'goal' ? 1 : 0;
  const covers = [], plans = [];
  for (const f of planFunds()) {
    const o = over(f, pm);
    if (o > 1 && !S.resolved['cover:' + pm + ':' + f.id]) covers.push({ f, o });
    const ms = [pm, ymShift(pm, -1), ymShift(pm, -2)];
    if (ms.every(m => over(f, m) > 1) && !S.resolved['plan:' + pm + ':' + f.id]) { const avg = sum(ms, m => over(f, m) + f.plan) / 3; plans.push({ f, avg, np: nice(avg * 1.05) }); }
  }
  let h = '';
  if (covers.length) {
    const donors = f => active().filter(x => x.id !== f.id && (b[x.id] || 0) > 0).sort((x, y) => rank(x) - rank(y) || (b[y.id] || 0) - (b[x.id] || 0));
    h += `<div class="card sug"><b>${t('sug.overTitle', { m: monthName(pm), a: money(sum(covers, x => x.o)) })}</b><div class="note">${t('sug.overNote')}</div>
      ${covers.map(({ f, o }) => `<div class="sugrow"><div class="sugh"><span>${esc(ffull(f))}</span><b class="neg">+${money(o)}</b></div>
        <div class="toolbar nowrap"><select class="inp grow" id="don_${f.id}">${donors(f).map(x => `<option value="${x.id}">${t('sug.from')} ${esc(ffull(x))} · ${money(b[x.id])}</option>`).join('')}</select>
        <button class="btn sm pri" onclick="coverOver('${f.id}','${pm}',${r2(o)})">${t('sug.cover')}</button><button class="btn sm" onclick="S.resolved['cover:${pm}:${f.id}']=1;save();render()">✕</button></div></div>`).join('')}</div>`;
  }
  h += plans.map(({ f, avg, np }) => `<div class="card sug"><div>🔁 ${t('sug.3m', { f: '<b>' + esc(fname(f)) + '</b>', avg: money(avg), plan: money(f.plan) })}</div>
    <div class="btns"><button class="btn sm pri" onclick="setPlan('${f.id}',${np},'${pm}')">${t('sug.newPlan', { a: money(np) })}</button><button class="btn sm" onclick="S.resolved['plan:${pm}:${f.id}']=1;save();render()">${t('sug.keep')}</button></div></div>`).join('');
  return h;
}
function coverOver(fid, pm, amt) {
  const don = $('#don_' + fid)?.value; if (!don) return toast(t('sug.noDonor'));
  const { b } = balances(), a = r2(Math.min(amt, b[don] || 0)); if (!(a > 0)) return toast(t('sug.empty'));
  S.tx.push({ id: uid(), ts: Date.now(), type: 'transfer', amount: a, date: today(), fundId: don, toFundId: fid, catId: '', note: t('sug.coverNote', { m: monthName(pm) }), who: '' });
  S.resolved['cover:' + pm + ':' + fid] = 1; save(); render(); toast(t('sug.done', { a: money(a) }));
}
function setPlan(fid, p, pm) { fundById(fid).plan = p; S.resolved['plan:' + pm + ':' + fid] = 1; save(); render(); toast(t('saved')); }
function feedCard() {
  if (!S.feed.on) return '';
  const it = feedItem(today()); if (!it) return '';
  if (S.resolved['feed:' + today()]) return '';
  return `<div class="card feed"><div class="feedh"><span>${t('feed.t.' + it.type)}</span><button class="x" onclick="S.resolved['feed:${today()}']=1;save();render()">✕</button></div><div class="feedq">${esc(it.text)}</div>${it.author ? `<div class="feeda">— ${esc(it.author)}</div>` : ''}</div>`;
}
VIEWS.home = () => {
  checkReminders(true);
  const { b, pool } = balances(); const td0 = today(), ym = ymOf(td0), [from, to] = monthRange(ym), fl = flow(from, to);
  const funds = active(), total = sum(funds, f => b[f.id] || 0) + pool, negs = funds.filter(f => (b[f.id] || 0) < -0.009);
  const mn = cap1(monthName(ym));
  let h = `<div class="card hero"><div class="lbl">${t('home.total')}</div><div class="big">${money(total)}</div>
    <div class="row"><div class="pill"><span>${t('home.income')} · ${mn}</span><b>${money(fl.income)}</b></div><div class="pill"><span>${t('home.expense')} · ${mn}</span><b>${money(fl.expense)}</b></div></div>
    ${Math.abs(pool) > 0.009 ? `<div class="pool"><div><span>${t('home.pool')}</span><br><b>${money(pool)}</b></div>${pool > 0 ? `<button onclick="go('dist')">${t('home.distribute')}</button>` : ''}</div>` : ''}</div>`;
  h += statusCard();
  h += S.inbox.map(m => `<div class="alert g inbox"><div class="grow" onclick="${m.view ? `go('${m.view}')` : ''}"><b>${esc(m.title)}</b><br>${esc(m.body)}</div><button class="x" onclick="S.inbox=S.inbox.filter(x=>x.id!=='${m.id}');save();render()">✕</button></div>`).join('');
  if (S.ui.coach) h += `<div class="alert g"><div class="grow"><b>${t('coach.title')}</b> ${t('coach.text')}</div></div>
    <div class="btns" style="margin-top:-2px"><button class="btn sm pri" onclick="startTour()">${t('coach.tour')}</button><button class="btn sm" onclick="go('funds')">${t('coach.funds')}</button><button class="btn sm" onclick="demoOn()">${t('coach.demo')}</button><button class="btn sm" onclick="S.ui.coach=false;save();render();toast(t('coach.hidden'))">${t('coach.hide')}</button></div>`;
  const days = S.lastBackup ? (Date.now() - S.lastBackup) / 864e5 : Infinity;
  if (!S.demo && S.tx.length > 5 && days > 14) h += `<div class="alert y"><div class="grow">${t('home.backupWarn')}</div><button class="btn sm" onclick="exportJSON()">${t('save')}</button></div>`;
  if (negs.length) h += `<div class="alert r"><div class="grow">${t('home.neg')}: ${negs.map(f => esc(fname(f)) + ' ' + money(b[f.id])).join(', ')}</div><button class="btn sm" onclick="openTx({type:'transfer',toFundId:'${negs[0].id}'})">${t('tx.transfer')}</button></div>`;
  h += suggestions() + feedCard();
  for (const g of S.groups) {
    const fs = funds.filter(f => f.group === g.id); if (!fs.length) continue;
    h += `<h2 ${g.color ? `style="color:${g.color}"` : ''}><span>${esc(g.emoji)} ${esc(gname(g))}</span><span>${money(sum(fs, f => b[f.id] || 0))}</span></h2><div class="grid" data-drop="${g.id}">${fs.map(f => fundCard(f, b, expOf(f.id, from, to))).join('')}</div>`;
  }
  h += `<div class="note center">${t('home.dragHint')}</div>`;
  return h;
};

/* ================= Операции ================= */
function txLine(x) {
  const f = fundById(x.fundId), c = catById(x.catId);
  let ic = f?.emoji || '💰', title, sub, amt, cls = '';
  if (x.type === 'expense') { title = cname(c) || t('tx.expense'); sub = fname(f); amt = '−' + money(x.amount); }
  else if (x.type === 'income') { title = cname(c) || t('tx.income'); sub = f ? '→ ' + fname(f) : '→ ' + t('home.pool').toLowerCase(); amt = '+' + money(x.amount); cls = 'pos'; ic = '💵'; }
  else if (x.type === 'alloc') { title = t('tx.alloc'); sub = fname(f); amt = '+' + money(x.amount); cls = 'pos'; }
  else { title = t('tx.transfer'); sub = fname(f) + ' → ' + fname(fundById(x.toFundId)); amt = money(x.amount); ic = '🔁'; cls = 'warn'; }
  if (x.note) sub += ' · ' + x.note; if (x.who) sub += ' · ' + (pname(x.who) || x.who);
  return `<button class="item" onclick="openTx('${x.id}')"><div class="ic">${esc(ic)}</div><div class="mid"><div class="t">${esc(title)}</div><div class="s">${esc(sub)}</div></div><div class="amt ${cls}">${amt}</div></button>`;
}
function txListHTML(list) {
  let h = '', cur = '';
  for (const x of list) {
    if (x.date !== cur) {
      if (cur) h += '</div>'; cur = x.date;
      const de = sum(list.filter(y => y.date === cur && y.type === 'expense'), y => +y.amount);
      h += `<div class="day"><span>${dateLabel(cur)}, ${wdShort(wdOf(cur))}</span><span>${de ? '−' + money(de) : ''}</span></div><div class="list">`;
    }
    h += txLine(x);
  }
  return h + (cur ? '</div>' : '');
}
const sortTx = l => l.sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));
function opsList() {
  const q = OPS.q.trim().toLowerCase();
  return sortTx(S.tx.filter(x => ymOf(x.date) === OPS.ym && (!OPS.fund || x.fundId === OPS.fund || x.toFundId === OPS.fund) && (!OPS.type || x.type === OPS.type || (OPS.type === 'income' && x.type === 'alloc'))
    && (!q || [x.note, cname(catById(x.catId)), fname(fundById(x.fundId)), String(x.amount)].join(' ').toLowerCase().includes(q))));
}
VIEWS.ops = () => `<div class="toolbar"><div class="mswitch"><button onclick="OPS.ym=ymShift(OPS.ym,-1);render()">‹</button><span>${ymLabel(OPS.ym)}</span><button onclick="OPS.ym=ymShift(OPS.ym,1);render()">›</button></div>
    <select class="inp grow" onchange="OPS.fund=this.value;render()"><option value="">${t('ops.allFunds')}</option>${fundOptions(OPS.fund, true)}</select></div>
    <div class="chips noswipe">${[['', 'ops.all'], ['expense', 'ops.exp'], ['income', 'ops.inc'], ['transfer', 'ops.tr']].map(([k, n]) => `<button class="chip ${OPS.type === k ? 'on' : ''}" onclick="OPS.type='${k}';render()">${t(n)}</button>`).join('')}</div>
    <input class="inp" style="margin-top:8px" type="search" placeholder="${t('ops.search')}" value="${esc(OPS.q)}" oninput="OPS.q=this.value;clearTimeout(window._qt);window._qt=setTimeout(()=>{$('#opsList').innerHTML=opsListHTML(opsList())},250)">
    <div id="opsList">${opsListHTML(opsList())}</div>`;
function opsListHTML(list) {
  let h = '';
  if (OPS.fund) { const { b } = balances(); h += `<div class="note">${t('ops.balance', { f: esc(fname(fundById(OPS.fund))) })}: <b>${money(b[OPS.fund] || 0)}</b></div>`; }
  if (!list.length) return h + `<div class="empty"><div class="e">🗒️</div>${t('ops.empty')}</div>`;
  const exp = sum(list.filter(x => x.type === 'expense'), x => +x.amount), inc = sum(list.filter(x => x.type === 'income'), x => +x.amount);
  return h + `<div class="note">${t('ops.exp')}: <b>${money(exp)}</b> · ${t('ops.inc')}: <b class="pos">${money(inc)}</b> · ${list.length}</div>` + txListHTML(list);
}
function fundOptions(sel, withArchived) {
  return S.groups.map(g => { const fs = S.funds.filter(f => f.group === g.id && (withArchived || !f.archived || f.id === sel)); return fs.length ? `<optgroup label="${esc(gname(g))}">${fs.map(f => `<option value="${f.id}" ${f.id === sel ? 'selected' : ''}>${esc(ffull(f))}</option>`).join('')}</optgroup>` : ''; }).join('');
}

/* ================= Форма операции ================= */
let TX = null;
function openTx(arg) {
  const ex = typeof arg === 'string' ? S.tx.find(x => x.id === arg) : null;
  TX = ex ? { ...ex } : { id: null, type: 'expense', amount: '', date: today(), fundId: OPS.fund || '', toFundId: '', catId: '', note: '', who: '', ...(typeof arg === 'object' ? arg : {}) };
  drawTx();
}
function drawTx() {
  const x = TX, cats = S.cats.filter(c => c.type === (x.type === 'income' ? 'income' : 'expense'));
  let h = `<h3>${x.id ? t('tx.edit') : t('tx.new')}</h3>`;
  if (x.type !== 'alloc') h += `<div class="seg">${[['expense', 'tx.expense', 'e'], ['income', 'tx.income', 'i'], ['transfer', 'tx.transfer', 't']].map(([k, n, c]) => `<button class="${c} ${x.type === k ? 'on' : ''}" onclick="txSet('type','${k}')">${t(n)}</button>`).join('')}</div>`;
  else h += `<div class="note">${t('tx.allocNote')}</div>`;
  h += `<label class="f"><input id="txAmt" class="inp amount" inputmode="decimal" placeholder="0 ${esc(curSym())}" value="${x.amount}" oninput="TX.amount=this.value;txHint()"></label>`;
  if (x.orig) h += `<div class="note center">${t('tx.orig', { a: money(x.orig.amount, x.orig.cur), d: dateLabel(x.date) })}</div>`;
  if (x.type === 'expense' || x.type === 'income') h += `<label class="f"><span>${t('tx.cat')}</span><select class="inp" onchange="txCat(this.value)"><option value="">${t('tx.noCat')}</option>${cats.map(c => `<option value="${c.id}" ${c.id === x.catId ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</select></label>`;
  if (x.type === 'transfer') h += `<div class="row2"><label class="f"><span>${t('tx.from')}</span><select class="inp" onchange="TX.fundId=this.value;txHint()"><option value="">—</option>${fundOptions(x.fundId)}</select></label>
    <label class="f"><span>${t('tx.to')}</span><select class="inp" onchange="TX.toFundId=this.value;txHint()"><option value="">—</option>${fundOptions(x.toFundId)}</select></label></div>`;
  else h += `<label class="f"><span>${x.type === 'income' ? t('tx.where') : t('tx.from')}</span><select class="inp" id="txFund" onchange="TX.fundId=this.value;txHint()">${x.type === 'income' ? `<option value="">${t('tx.toPool')}</option>` : `<option value="">${t('tx.pickFund')}</option>`}${fundOptions(x.fundId)}</select></label>`;
  h += `<div class="row2"><label class="f"><span>${t('tx.date')}</span><input type="date" class="inp" value="${x.date}" onchange="TX.date=this.value"></label>
    <label class="f"><span>${t('tx.who')}</span><select class="inp" onchange="TX.who=this.value"><option value="">${t('tx.common')}</option>${S.people.map(p => `<option value="${p.id}" ${p.id === x.who || p.name === x.who ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label></div>
    <label class="f"><span>${t('tx.note')}</span><input class="inp" value="${esc(x.note)}" placeholder="${t('tx.notePh')}" oninput="TX.note=this.value"></label>
    <div id="txHint"></div><div class="btns"><button class="btn pri" onclick="txSave()">${x.id ? t('save') : t('add')}</button></div>
    ${x.id ? `<div class="btns"><button class="btn" onclick="txDup()">${t('tx.repeat')}</button><button class="btn red" onclick="txDel()">${t('delete')}</button></div>` : ''}`;
  openSheet(h); txHint();
  if (!x.id) setTimeout(() => $('#txAmt')?.focus(), 300);
}
function txSet(k, v) { TX[k] = v; if (k === 'type') { TX.catId = ''; if (v === 'income') TX.fundId = ''; } drawTx(); }
function txCat(id) { TX.catId = id; const c = catById(id); if (c?.fundId) { TX.fundId = c.fundId; const s = $('#txFund'); if (s) s.value = c.fundId; } txHint(); }
function txHint() {
  const x = TX, a = num(x.amount), el = $('#txHint'); if (!el) return; const m = [];
  const { b } = balances(y => y.id !== x.id);
  if (x.type === 'expense' && x.fundId && a > 0) {
    const left = (b[x.fundId] || 0) - a;
    m.push(left < 0 ? `<div class="alert r">${t('tx.willNeg', { a: money(left) })}</div>` : `<div class="note">${t('tx.left', { a: money(left) })}</div>`);
    const c = catById(x.catId); if (c?.fundId && c.fundId !== x.fundId) m.push(`<div class="alert y">${t('tx.catFund', { c: esc(cname(c)), f: esc(fname(fundById(c.fundId))) })}</div>`);
  }
  if (x.type === 'transfer' && x.fundId && a > 0) m.push(`<div class="note">${t('tx.leftIn', { f: esc(fname(fundById(x.fundId))), a: money((b[x.fundId] || 0) - a) })}</div>`);
  el.innerHTML = m.join('');
}
function txSave() {
  const x = TX, a = r2(num(x.amount));
  if (!(a > 0)) return toast(t('tx.errAmt'));
  if ((x.type === 'expense' || x.type === 'alloc') && !x.fundId) return toast(t('tx.errFund'));
  if (x.type === 'transfer' && (!x.fundId || !x.toFundId || x.fundId === x.toFundId)) return toast(t('tx.errTr'));
  if (!x.date) return toast(t('tx.errDate'));
  if (!x.id && S.tx.find(y => y.date === x.date && +y.amount === a && y.fundId === x.fundId && y.type === x.type) && !confirm(t('tx.dup'))) return;
  const snap = snapshot();
  const rec = { ...x, amount: a, note: (x.note || '').trim() };
  if (x.id) { const old = S.tx.find(y => y.id === x.id); if (old && +old.amount !== a) delete rec.orig; S.tx[S.tx.findIndex(y => y.id === x.id)] = rec; }
  else { rec.id = uid(); rec.ts = Date.now(); S.tx.push(rec); onNewTx(rec); }
  save(); closeSheet(); render(); toast(x.id ? t('saved') : t('added'));
  fundEvents(snap);
}
function txDup() { TX = { ...TX, id: null, date: today() }; delete TX.orig; drawTx(); }
function txDel() { if (!confirm(t('tx.delQ'))) return; S.tx = S.tx.filter(y => y.id !== TX.id); save(); closeSheet(); render(); toast(t('deleted')); }

/* ================= Уведомления фонда: цель, этапы, перерасход ================= */
function snapshot() { const { b } = balances(), [a, z] = monthRange(ymOf(today())), e = {}; S.funds.forEach(f => e[f.id] = expOf(f.id, a, z)); return { b, e }; }
function fundEvents(before) {
  const { b } = balances(), [a, z] = monthRange(ymOf(today())), q = [];
  for (const f of active()) {
    const n = f.notify || defNotify(), pb = before.b[f.id] || 0, pa = b[f.id] || 0;
    if (f.goal > 0) {
      if (pb < f.goal && pa >= f.goal) { if (n.goal) q.push({ emoji: '🎯', title: t('ev.goalT'), text: t('ev.goal', { f: fname(f), a: money(f.goal) }), confetti: true }); addXP(100, true); award('goal'); }
      else if (n.step > 0 && pa > pb) { const st = n.step / 100, kb = Math.floor(pb / f.goal / st), ka = Math.floor(pa / f.goal / st); if (ka > kb && pa < f.goal) q.push({ emoji: '🚀', title: t('ev.stepT'), text: t('ev.step', { f: fname(f), p: Math.min(99, ka * n.step), left: money(f.goal - pa) }), small: true }); }
    }
    if (kindOf(f) === 'plan' && f.plan > 0 && n.over) { const eb = before.e[f.id] || 0, ea = expOf(f.id, a, z); if (eb <= f.plan && ea > f.plan) q.push({ emoji: '⚠️', title: t('ev.overT'), text: t('ev.over', { f: fname(f), a: money(ea - f.plan), p: money(f.plan) }), warn: true, btn: [t('tx.transfer'), `openTx({type:'transfer',toFundId:'${f.id}'})`] }); }
    if (n.neg && pb >= 0 && pa < 0) q.push({ emoji: '🔻', title: t('ev.negT'), text: t('ev.neg', { f: fname(f), a: money(pa) }), warn: true, btn: [t('tx.transfer'), `openTx({type:'transfer',toFundId:'${f.id}'})`] });
  }
  q.forEach(m => m.small ? toast(m.emoji + ' ' + m.text, 3500) : modal(m));
}

/* ================= Распределение ================= */
function planDist(amount) {
  const { b } = balances(); let left = r2(amount); const rows = [];
  for (const g of S.groups.filter(g => g.kind === 'plan')) for (const f of active().filter(f => f.group === g.id && f.plan > 0)) {
    const room = Math.max(0, capOf(f) - (b[f.id] || 0)), give = r2(Math.max(0, Math.min(f.plan, room, left))); left = r2(left - give);
    let note = t('dist.plan', { a: NF.format(f.plan) });
    if (room < f.plan) note += room <= 0 ? ' · ' + t('dist.capReached') : ' · ' + t('dist.toCap', { a: NF.format(r2(room)) });
    else if (give < f.plan && amount > 0) note += ' · ' + t('dist.short');
    rows.push({ id: f.id, give, note });
  }
  const base = Math.max(0, left);
  for (const g of S.groups.filter(g => g.kind === 'goal')) for (const f of active().filter(f => f.group === g.id && f.pct > 0)) {
    const want = base * f.pct / 100, room = Math.max(0, capOf(f) - (b[f.id] || 0)), give = r2(Math.max(0, Math.min(want, room))); left = r2(left - give);
    rows.push({ id: f.id, give, note: t('dist.pct', { p: f.pct }) + (room < want ? ' · ' + t('dist.goalNear') : '') });
  }
  return rows;
}
const goalPct = () => sum(active().filter(f => kindOf(f) === 'goal'), f => +f.pct || 0);
VIEWS.dist = () => {
  const { pool } = balances();
  if (!D) D = { amount: pool > 0 ? String(pool) : '', date: today(), catId: S.cats.find(c => c.type === 'income')?.id || '', rows: planDist(pool > 0 ? pool : 0) };
  const amount = num(D.amount), total = r2(sum(D.rows, r => r.give)), left = r2(amount - total), extra = r2(amount - pool), pct = goalPct();
  let h = `<div class="card"><div class="note" style="margin-top:0">${t('dist.poolNow')}: <b>${money(pool)}</b></div>
    <label class="f"><span>${t('dist.amount')}</span><input class="inp amount" inputmode="decimal" value="${esc(D.amount)}" placeholder="0 ${esc(curSym())}" onchange="D.amount=this.value;D.rows=planDist(num(this.value));render()"></label>
    ${extra > 0.009 ? `<div class="alert y"><div class="grow">${t('dist.extra', { a: money(extra) })}<select class="inp" style="margin-top:6px" onchange="D.catId=this.value">${S.cats.filter(c => c.type === 'income').map(c => `<option value="${c.id}" ${c.id === D.catId ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</select></div></div>` : ''}
    <label class="f"><span>${t('tx.date')}</span><input type="date" class="inp" value="${D.date}" onchange="D.date=this.value"></label></div>`;
  if (Math.abs(pct - 100) > 0.01) h += `<div class="alert y">${t('dist.pctWarn', { p: NF.format(pct) })}</div>`;
  h += `<div class="note">${t('dist.how')}</div>`;
  for (const g of S.groups) {
    const rs = D.rows.filter(r => fundById(r.id).group === g.id); if (!rs.length) continue;
    h += `<h2><span>${esc(g.emoji)} ${esc(gname(g))}</span><span>${money(sum(rs, r => r.give))}</span></h2><div class="list">${rs.map(r => { const f = fundById(r.id); return `<div class="distrow"><div class="ic">${esc(f.emoji)}</div><div class="n">${esc(fname(f))}<small>${esc(r.note)}</small></div><input class="inp" inputmode="decimal" value="${r.give}" onchange="distEdit('${r.id}',this.value)"></div>`; }).join('')}</div>`;
  }
  h += `<div class="card"><div class="row2"><div>${t('dist.total')}<br><b class="big2">${money(total)}</b></div><div>${t('dist.left')}<br><b class="big2 ${left < -0.009 ? 'neg' : ''}">${money(left)}</b></div></div>
    ${left < -0.009 ? `<div class="alert r">${t('dist.tooMuch')}</div>` : ''}
    <div class="btns"><button class="btn" onclick="D.rows=planDist(num(D.amount));render()">${t('dist.recalc')}</button><button class="btn pri" onclick="distCommit()">${t('dist.go')}</button></div></div>`;
  return h;
};
function distEdit(id, v) { D.rows.find(r => r.id === id).give = r2(Math.max(0, num(v))); render(); }
function distCommit(silent) {
  const { pool } = balances(), amount = r2(num(D.amount)), total = r2(sum(D.rows, r => r.give));
  if (!(amount > 0) || !(total > 0)) return toast(t('dist.nothing'));
  if (total - amount > 0.009) return toast(t('dist.tooMuch'));
  const snap = silent ? null : snapshot(), extra = r2(Math.max(0, total - pool));
  if (extra > 0) S.tx.push({ id: uid(), ts: Date.now(), type: 'income', amount: extra, date: D.date, fundId: '', catId: D.catId, note: t('dist.incNote'), who: '' });
  D.rows.filter(r => r.give > 0).forEach(r => S.tx.push({ id: uid(), ts: Date.now(), type: 'alloc', amount: r.give, date: D.date, fundId: r.id, catId: '', note: t('dist.note'), who: '' }));
  S.ui.coach = false; D = null;
  if (silent) return save();
  addXP(20); award('dist'); save(); toast(t('dist.done', { a: money(total) })); go('home'); fundEvents(snap);
}

/* ================= Отчёт ================= */
function repRange() {
  const a = REP.anchor;
  if (REP.period === 'day') return { from: a, to: a, label: dateLabel(a) + ', ' + wdLong(wdOf(a)) };
  if (REP.period === 'week') { const f = weekStart(a), z = addDays(f, 6); return { from: f, to: z, label: `${dateLabel(f)} – ${dateLabel(z)}` }; }
  const ym = ymOf(a), [f, z] = monthRange(ym); return { from: f, to: z, label: ymLabel(ym) };
}
function repShift(k) { const a = REP.anchor; REP.anchor = REP.period === 'day' ? addDays(a, k) : REP.period === 'week' ? addDays(a, 7 * k) : ymShift(ymOf(a), k) + '-01'; render(); }
function repFilter() {
  const [kind, id] = (REP.filter || ':').split(':');
  return { kind, id, fundOk: f => kind !== 'fund' || f.id === id, txOk: x => kind === 'cat' ? x.catId === id : kind === 'fund' ? (x.fundId === id || x.toFundId === id) : true };
}
function overlayBar(x, scale) {
  const w = v => clamp(v / scale * 100, 0, 100), st = x.fact > x.planTD + 0.5 ? 'over' : 'okb';
  return `<div class="ov">${x.plan ? `<i class="ov-plan" style="width:${w(x.plan)}%"></i>` : ''}${x.forecast > x.fact ? `<i class="ov-fc ${x.plan && x.forecast > x.plan ? 'over' : ''}" style="width:${w(x.forecast)}%"></i>` : ''}<i class="ov-fact ${x.plan ? st : 'nop'}" style="width:${w(x.fact)}%"></i>${x.plan && x.planTD < x.plan - 0.5 ? `<b class="ov-tick" style="inset-inline-start:${w(x.planTD)}%"></b>` : ''}</div>`;
}
function devLabel(x) { if (!x.plan) return ''; const d = x.planTD - x.fact; return Math.abs(d) < 1 ? `<span class="dv">${t('rep.onTrack')}</span>` : d > 0 ? `<span class="dv pos">${t('rep.behind')} −${NF0.format(d)}</span>` : `<span class="dv neg">${t('rep.ahead')} +${NF0.format(-d)}</span>`; }
VIEWS.report = () => {
  const { from, to, label } = repRange(), td0 = today(), F = repFilter();
  const isCur = from <= td0 && td0 <= to, until = to < td0 ? to : td0, started = from <= td0;
  const totalDays = daysBetween(from, to) + 1, elapsed = started ? daysBetween(from, until) + 1 : 0;
  const txs = S.tx.filter(x => x.date >= from && x.date <= to && F.txOk(x));
  const income = sum(txs.filter(x => x.type === 'income'), x => +x.amount);
  const expense = sum(txs.filter(x => x.type === 'expense' && (F.kind !== 'fund' || x.fundId === F.id)), x => +x.amount);
  const rows = S.funds.filter(f => F.fundOk(f) && (!f.archived || txs.some(x => x.fundId === f.id))).map(f => {
    const fact = sum(txs.filter(x => x.type === 'expense' && x.fundId === f.id), x => +x.amount), plan = F.kind === 'cat' ? 0 : planFor(f, from, to);
    const planTD = started && F.kind !== 'cat' ? planTDOf(f, from, until, to, fact) : 0;
    const forecast = f.lump ? Math.max(fact, plan) : isCur && elapsed ? fact / elapsed * totalDays : fact;
    return { f, fact, plan, planTD, forecast };
  }).filter(x => x.fact > 0 || x.plan > 0);
  const P = { plan: sum(rows, x => x.plan), planTD: sum(rows, x => x.planTD), fact: sum(rows, x => x.fact), forecast: sum(rows, x => x.forecast) };
  const dev = P.planTD - P.fact;
  let h = `<div class="seg">${['day', 'week', 'month'].map(k => `<button class="${REP.period === k ? 'on' : ''}" onclick="REP.period='${k}';render()">${t('rep.' + k)}</button>`).join('')}</div>
    <div class="toolbar" style="margin-top:8px"><div class="mswitch wide"><button onclick="repShift(-1)">‹</button><span>${label}</span><button onclick="repShift(1)">›</button></div>${!isCur ? `<button class="btn sm" onclick="REP.anchor=today();render()">${t('rep.today')}</button>` : ''}</div>
    <div class="toolbar"><select class="inp grow" onchange="REP.filter=this.value;render()"><option value="">${t('rep.all')}</option>
      <optgroup label="${t('rep.fund')}">${active().map(f => `<option value="fund:${f.id}" ${REP.filter === 'fund:' + f.id ? 'selected' : ''}>${esc(ffull(f))}</option>`).join('')}</optgroup>
      <optgroup label="${t('rep.cat')}">${S.cats.map(c => `<option value="cat:${c.id}" ${REP.filter === 'cat:' + c.id ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</optgroup></select>
      <div class="seg mini">${[['chart', '📊'], ['table', '📋']].map(([k, n]) => `<button class="${REP.mode === k ? 'on' : ''}" onclick="REP.mode='${k}';render()">${n}</button>`).join('')}</div></div>
    <div class="kpi"><div><span>${t('rep.exp')}</span><b>${money(expense)}</b></div>${P.plan ? `<div><span>${isCur ? t('rep.planToday') : t('rep.planPeriod')}</span><b>${money(isCur ? P.planTD : P.plan)}</b></div><div><span>${dev >= 0 ? t('rep.saved') : t('rep.over')}</span><b class="${dev >= 0 ? 'pos' : 'neg'}">${money(Math.abs(dev))}</b></div>`
    : `<div><span>${t('rep.inc')}</span><b class="pos">${money(income)}</b></div><div><span>${t('rep.ops')}</span><b>${txs.length}</b></div>`}</div>`;
  if (P.plan && isCur && REP.period !== 'day') h += `<div class="note">${t('rep.forecast')}: <b class="${P.forecast > P.plan ? 'neg' : 'pos'}">${money(P.forecast)}</b> / ${money(P.plan)}</div>`;
  if (REP.mode === 'chart') {
    if (REP.period !== 'day') {
      const days = []; for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
      const ex = d => sum(txs.filter(x => x.type === 'expense' && x.date === d && (F.kind !== 'fund' || x.fundId === F.id) && (F.kind || !fundById(x.fundId)?.lump)), x => +x.amount);
      const pl = d => F.kind === 'cat' ? 0 : sum(rows.filter(x => !x.f.lump), x => planFor(x.f, d, d));
      const data = days.map(d => ({ d, e: ex(d), p: pl(d) })), mx = Math.max(1, ...data.map(x => Math.max(x.e, x.p)));
      h += `<div class="card"><b>${t('rep.byDay')}</b><div class="cols noswipe ${days.length > 10 ? 'dense' : ''}">${data.map(x => `<div class="c ${x.d === td0 ? 'cur' : ''} ${x.d > td0 ? 'fut' : ''}" onclick="REP.period='day';REP.anchor='${x.d}';render()"><div>${x.p ? `<i class="pl" style="height:${x.p / mx * 100}%"></i>` : ''}<i class="out ${x.p && x.e > x.p ? 'hi' : ''}" style="height:${x.e / mx * 100}%"></i></div><span>${REP.period === 'week' ? wdShort(wdOf(x.d)) : (+x.d.slice(8) % 5 === 1 || days.length <= 10 ? +x.d.slice(8) : '')}</span></div>`).join('')}</div>
        <div class="legend"><span><i style="background:var(--acc2)"></i>${t('rep.fact')}</span>${P.plan ? `<span><i class="lg-plan"></i>${t('rep.dayPlan')}</span><span><i style="background:var(--red)"></i>${t('rep.abovePlan')}</span>` : ''}</div></div>`;
      if (P.plan) {
        let cum = 0, cumP = 0; const pts = data.map(x => { cum += x.e; cumP += x.p; return { d: x.d, c: cum, p: cumP }; });
        const fc = sum(rows.filter(x => !x.f.lump), x => x.forecast), m2 = Math.max(1, ...pts.map(x => Math.max(x.c, x.p)), fc);
        const W = 300, H = 120, X = i => i / Math.max(1, pts.length - 1) * W, Y = v => H - v / m2 * H;
        const li0 = pts.findIndex(x => x.d >= until), li = li0 < 0 ? pts.length - 1 : li0, fp = started ? pts.slice(0, li + 1) : [];
        h += `<div class="card"><b>${t('rep.cumul')}</b><div class="note">${t('rep.noLump')}</div><svg class="line" viewBox="-4 -6 ${W + 8} ${H + 12}" preserveAspectRatio="none">
          <polyline class="lp" points="${pts.map((x, i) => X(i) + ',' + Y(x.p)).join(' ')}"/>
          ${fp.length ? `<polyline class="lf ${fp[fp.length - 1].c > fp[fp.length - 1].p ? 'bad' : ''}" points="${fp.map((x, i) => X(i) + ',' + Y(x.c)).join(' ')}"/>` : ''}
          ${isCur && fp.length ? `<line class="lfc" x1="${X(li)}" y1="${Y(fp[li].c)}" x2="${X(pts.length - 1)}" y2="${Y(fc)}"/>` : ''}</svg>
          <div class="legend"><span><i class="lg-plan"></i>${t('rep.plan')}</span><span><i style="background:var(--acc2)"></i>${t('rep.fact')}</span>${isCur ? `<span><i class="lg-fc"></i>${t('rep.fc')}</span>` : ''}</div></div>`;
      }
    }
    if (rows.length) {
      const sorted = [...rows].sort((a, b) => (b.fact - b.planTD) - (a.fact - a.planTD)), scale = Math.max(1, ...rows.map(x => Math.max(x.plan, x.fact, x.forecast)));
      h += `<div class="card"><b>${F.kind === 'cat' ? t('rep.fromFunds') : t('rep.fundsTitle')}</b>${F.kind !== 'cat' ? `<div class="note">${t('rep.legendText')}</div>` : ''}
        ${sorted.map(x => `<div class="ovrow" onclick="REP.filter='fund:${x.f.id}';render()"><div class="ovh"><span>${esc(ffull(x.f))}</span><span><b>${NF0.format(x.fact)}</b>${x.plan ? ' / ' + NF0.format(x.plan) : ''} ${devLabel(x)}</span></div>${overlayBar(x, scale)}</div>`).join('')}
        ${F.kind === 'fund' ? `<button class="linkbtn" onclick="REP.filter='';render()">← ${t('rep.all')}</button>` : ''}</div>`;
    } else h += `<div class="empty"><div class="e">📭</div>${t('rep.noExp')}</div>`;
    const byCat = {}; txs.filter(x => x.type === 'expense').forEach(x => byCat[x.catId || ''] = (byCat[x.catId || ''] || 0) + +x.amount);
    const cs = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    if (cs.length > 1 || (cs.length && F.kind !== 'cat')) h += `<div class="card"><b>${t('rep.byCat')}</b>${cs.map(([id, v]) => `<div class="hbar" onclick="${id ? `REP.filter='cat:${id}';render()` : ''}"><div class="n">${esc(cname(catById(id)) || t('tx.noCat'))}</div><div class="b"><i style="width:${v / cs[0][1] * 100}%"></i></div><div class="v">${NF0.format(v)}</div></div>`).join('')}</div>`;
    if (REP.period === 'month' && !F.kind) h += yearChart(ymOf(from));
  } else {
    if (rows.length) h += `<div class="card"><b>${t('rep.planFact')}</b><div class="scroll noswipe"><table class="t"><tr><th>${t('rep.fund')}</th><th>${t('rep.plan')}</th>${isCur ? `<th>${t('rep.today')}</th>` : ''}<th>${t('rep.fact')}</th><th>±</th><th>%</th></tr>
      ${rows.map(x => { const d = x.planTD - x.fact; return `<tr><td>${esc(ffull(x.f))}</td><td>${x.plan ? NF0.format(x.plan) : '—'}</td>${isCur ? `<td>${x.plan ? NF0.format(x.planTD) : '—'}</td>` : ''}<td><b>${NF0.format(x.fact)}</b></td><td class="${x.plan ? (d >= 0 ? 'pos' : 'neg') : ''}">${x.plan ? (d >= 0 ? '+' : '−') + NF0.format(Math.abs(d)) : ''}</td><td>${x.plan ? Math.round(x.fact / x.plan * 100) + '%' : ''}</td></tr>`; }).join('')}
      <tr class="tot"><td>${t('rep.total')}</td><td>${NF0.format(P.plan)}</td>${isCur ? `<td>${NF0.format(P.planTD)}</td>` : ''}<td>${NF0.format(P.fact)}</td><td class="${dev >= 0 ? 'pos' : 'neg'}">${(dev >= 0 ? '+' : '−') + NF0.format(Math.abs(dev))}</td><td>${P.plan ? Math.round(P.fact / P.plan * 100) + '%' : ''}</td></tr></table></div></div>`;
    if (REP.period === 'month' && !F.kind) {
      const st = balances(x => x.date < from).b, en = balances(x => x.date <= to).b, fl = flow(from, to), fs = S.funds.filter(f => !f.archived || st[f.id] || en[f.id]);
      h += `<div class="card"><b>${t('rep.balances')}</b><div class="scroll noswipe"><table class="t"><tr><th>${t('rep.fund')}</th><th>${t('rep.start')}</th><th>${t('rep.in')}</th><th>${t('rep.out')}</th><th>${t('rep.end')}</th></tr>
        ${S.groups.map(g => fs.filter(f => f.group === g.id).map(f => `<tr><td>${esc(ffull(f))}</td><td>${NF0.format(st[f.id] || 0)}</td><td class="pos">${fl.inn[f.id] ? NF0.format(fl.inn[f.id]) : ''}</td><td>${fl.out[f.id] ? NF0.format(fl.out[f.id]) : ''}</td><td class="${(en[f.id] || 0) < 0 ? 'neg' : ''}"><b>${NF0.format(en[f.id] || 0)}</b></td></tr>`).join('')).join('')}
        <tr class="tot"><td>${t('rep.total')}</td><td>${NF0.format(sum(fs, f => st[f.id] || 0))}</td><td></td><td></td><td>${NF0.format(sum(fs, f => en[f.id] || 0))}</td></tr></table></div></div>`;
    }
    h += `<h2>${t('rep.ops')}</h2>` + (txs.length ? txListHTML(sortTx([...txs])) : `<div class="note">${t('ops.empty')}</div>`);
  }
  return h + `<button class="btn" style="margin-top:12px" onclick="exportCSV('${from}','${to}')">${t('rep.csv')}</button>`;
};
function yearChart(ym) {
  const y = ym.slice(0, 4), plan = sum(planFunds(), f => f.plan);
  const ms = Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`).map(m => { const [a, z] = monthRange(m); return { m, ...flow(a, z) }; });
  const mx = Math.max(1, plan, ...ms.map(m => Math.max(m.income, m.expense)));
  return `<div class="card"><b>${y}</b><div class="cols noswipe">${ms.map((m, i) => `<div class="c ${m.m === ym ? 'cur' : ''}" onclick="REP.anchor='${m.m}-01';render()"><div><i class="in" style="height:${m.income / mx * 100}%"></i><span class="stack"><i class="pl" style="height:${plan / mx * 100}%"></i><i class="out ${m.expense > plan ? 'hi' : ''}" style="height:${m.expense / mx * 100}%"></i></span></div><span>${monthShort(i)}</span></div>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--acc)"></i>${t('rep.inc')}</span><span><i style="background:var(--acc2)"></i>${t('rep.exp')}</span><span><i class="lg-plan"></i>${t('rep.plan')}</span></div></div>`;
}

/* ================= Ещё ================= */
VIEWS.more = () => {
  const { b } = balances(), lv = level();
  const items = [
    ['achievements', '🏆', t('v.achievements'), t('more.ach', { l: lv, n: Object.keys(S.game.ach).length, m: ACH.length })],
    ['learn', '🎓', t('v.learn'), t('more.learn', { n: Object.keys(S.game.read).length, m: lessons().length })],
    ['funds', '🗂️', t('v.funds'), t('more.funds', { n: active().length, g: S.groups.length })],
    ['cats', '🏷️', t('v.cats'), t('more.cats', { n: S.cats.length })],
    ['cushion', '🛟', t('v.cushion'), money(sum(active().filter(f => f.cushion), f => b[f.id] || 0))],
    ['recon', '🏦', t('v.recon'), S.lastRecon ? t('more.lastRecon', { d: new Date(S.lastRecon).toLocaleDateString(loc()) }) : t('more.never')],
    ['debts', '🤝', t('v.debts'), t('more.debts', { n: S.debts.filter(d => !d.paid).length })],
    ['settings', '⚙️', t('v.settings'), t('more.settings')],
    ['data', '💾', t('v.data'), S.demo ? t('more.demoOn') : t('more.data')],
    ['help', '❓', t('v.help'), t('more.help')],
  ];
  return `<div class="list">${items.map(([k, i, n, s]) => `<button class="item" onclick="go('${k}')"><div class="ic">${i}</div><div class="mid"><div class="t">${n}</div><div class="s">${esc(s)}</div></div><div class="chev">›</div></button>`).join('')}</div>`;
};

/* --- Фонды и группы (перетаскивание удержанием) --- */
VIEWS.funds = () => {
  const { b } = balances(), pct = goalPct();
  let h = `<div class="note">${t('funds.intro')}</div>`;
  if (Math.abs(pct - 100) > 0.01) h += `<div class="alert y">${t('dist.pctWarn', { p: NF.format(pct) })}</div>`;
  S.groups.forEach((g, gi) => {
    const fs = S.funds.filter(f => f.group === g.id), act = fs.filter(f => !f.archived);
    h += `<h2 ${g.color ? `style="color:${g.color}"` : ''}><span>${esc(g.emoji)} ${esc(gname(g))}</span><span class="gtools">${g.kind === 'goal' ? NF.format(sum(act, f => +f.pct || 0)) + '%' : money(sum(act, f => +f.plan || 0))}
      <button onclick="openGroup('${g.id}')">✎</button></span></h2>
      <div class="list" data-drop="${g.id}">${fs.map(f => `<div class="item" data-drag="${f.id}" ${f.archived ? 'style="opacity:.45"' : ''} onclick="if(!dragJustEnded)openFund('${f.id}')"><div class="ic" ${tint(f.color)}>${esc(f.emoji)}</div><div class="mid"><div class="t">${esc(fname(f))}${f.archived ? ' · ' + t('funds.arch') : ''}</div><div class="s">${g.kind === 'goal' ? (f.pct || 0) + '%' : t('dist.plan', { a: NF.format(f.plan) })}${f.goal > 0 ? ' · 🎯 ' + NF0.format(f.goal) : ''}${f.capMult > 0 ? ' · ≤×' + f.capMult : ''}${f.cushion ? ' · 🛟' : ''}</div></div><div class="amt ${(b[f.id] || 0) < 0 ? 'neg' : ''}">${money(b[f.id] || 0)}</div><span class="grip">⋮⋮</span></div>`).join('') || `<div class="note pad">${t('funds.emptyGroup')}</div>`}</div>`;
  });
  return h + `<div class="card">${t('funds.allPlans')}: <b>${money(sum(planFunds(), f => +f.plan || 0))}</b></div>
    <div class="btns"><button class="btn pri" onclick="openFund()">+ ${t('funds.newFund')}</button><button class="btn" onclick="openGroup()">+ ${t('funds.newGroup')}</button></div>`;
};
let GE = null;
function openGroup(id) {
  const g = id ? G(id) : null; GE = g ? { ...g, name: gname(g) } : { id: null, key: '', name: '', emoji: '📁', kind: 'plan', color: '' };
  const i = S.groups.findIndex(x => x.id === id);
  openSheet(`<h3>${g ? t('grp.edit') : t('funds.newGroup')}</h3>
    <div class="row2 emo"><label class="f"><span>${t('f.icon')}</span><input class="inp emoji" value="${esc(GE.emoji)}" oninput="GE.emoji=this.value"></label><label class="f"><span>${t('f.name')}</span><input class="inp" value="${esc(GE.name)}" oninput="GE.name=this.value"></label></div>
    <label class="f"><span>${t('grp.kind')}</span><div class="seg">${['plan', 'goal'].map(k => `<button class="${GE.kind === k ? 'on' : ''}" onclick="GE.kind='${k}';$$('.sheet .seg button').forEach(b=>b.classList.toggle('on',b===this))">${t('grp.' + k)}</button>`).join('')}</div></label>
    <div class="note">${t('grp.kindNote')}</div>
    <label class="f"><span>${t('vis.color')}</span>${swatches(GE.color, 'GE.color')}</label>
    ${g ? `<div class="btns"><button class="btn" ${i <= 0 ? 'disabled' : ''} onclick="moveGroup('${id}',-1)">↑ ${t('grp.up')}</button><button class="btn" ${i >= S.groups.length - 1 ? 'disabled' : ''} onclick="moveGroup('${id}',1)">↓ ${t('grp.down')}</button></div>` : ''}
    <div class="btns"><button class="btn pri" onclick="groupSave()">${t('save')}</button></div>
    ${g ? `<div class="btns"><button class="btn red" onclick="groupDel()">${t('delete')}</button></div>` : ''}`);
}
function swatches(cur, target) { return `<div class="sw-row">${PALETTE.map(c => `<button class="swc ${c === (cur || '') ? 'on' : ''}" style="background:${c || 'var(--card2)'}" onclick="${target}='${c}';$$('.swc',this.parentNode).forEach(b=>b.classList.toggle('on',b===this))">${c ? '' : '∅'}</button>`).join('')}</div>`; }
function moveGroup(id, d) { const i = S.groups.findIndex(g => g.id === id), j = i + d; if (j < 0 || j >= S.groups.length) return; [S.groups[i], S.groups[j]] = [S.groups[j], S.groups[i]]; save(); closeSheet(); render(); }
function groupSave() {
  const e = GE; e.name = (e.name || '').trim(); if (!e.name) return toast(t('err.name'));
  if (e.id) { const g = G(e.id); if (g.key && e.name === t('g.' + g.key)) e.name = ''; Object.assign(g, e); }
  else { e.id = uid(); S.groups.push(e); }
  save(); closeSheet(); render(); toast(t('saved'));
}
function groupDel() {
  if (S.funds.some(f => f.group === GE.id)) return alert(t('grp.notEmpty'));
  if (!confirm(t('grp.delQ'))) return; S.groups = S.groups.filter(g => g.id !== GE.id); save(); closeSheet(); render();
}
let FE = null;
function openFund(id) {
  const f = id ? fundById(id) : null;
  FE = f ? { ...f, notify: { ...defNotify(), ...f.notify }, name: fname(f) } : { id: null, key: '', name: '', pid: '', group: S.groups[0]?.id, plan: 0, start: 0, pct: 0, capMult: 0, goal: 0, emoji: '💰', color: '', archived: false, cushion: false, lump: false, showPct: false, showToday: false, notify: defNotify(), hit: {} };
  FE._goalOn = FE.goal > 0;
  const e = FE;
  openSheet(`<h3>${f ? t('fe.edit') : t('funds.newFund')}</h3>
    <div class="row2 emo"><label class="f"><span>${t('f.icon')}</span><input class="inp emoji" value="${esc(e.emoji)}" oninput="FE.emoji=this.value"></label><label class="f"><span>${t('f.name')}</span><input class="inp" value="${esc(e.name)}" oninput="FE.name=this.value"></label></div>
    <label class="f"><span>${t('fe.group')}</span><select class="inp" onchange="FE.group=this.value;fundDyn()">${S.groups.map(g => `<option value="${g.id}" ${g.id === e.group ? 'selected' : ''}>${esc(g.emoji + ' ' + gname(g))}</option>`).join('')}</select></label>
    <div id="fundDyn"></div>
    <label class="f"><span>${t('fe.start')}</span><input class="inp" inputmode="decimal" value="${e.start}" oninput="FE.start=num(this.value)"></label>
    <label class="f"><span>${t('vis.color')}</span>${swatches(e.color, 'FE.color')}</label>
    <div class="h3s">${t('fe.notify')}</div>
    <label class="sw"><input type="checkbox" ${e.notify.over ? 'checked' : ''} onchange="FE.notify.over=this.checked"><span></span>${t('fe.nOver')}</label>
    <label class="sw"><input type="checkbox" ${e.notify.neg ? 'checked' : ''} onchange="FE.notify.neg=this.checked"><span></span>${t('fe.nNeg')}</label>
    <div class="h3s">${t('fe.card')}</div>
    <label class="sw"><input type="checkbox" ${e.showPct ? 'checked' : ''} onchange="FE.showPct=this.checked"><span></span>${t('fe.showPct')}</label>
    <label class="sw"><input type="checkbox" ${e.showToday ? 'checked' : ''} onchange="FE.showToday=this.checked"><span></span>${t('fe.showToday')}</label>
    <div class="h3s">${t('fe.other')}</div>
    <label class="sw"><input type="checkbox" ${e.cushion ? 'checked' : ''} onchange="FE.cushion=this.checked"><span></span>${t('fe.cushion')}</label>
    <label class="sw"><input type="checkbox" ${e.archived ? 'checked' : ''} onchange="FE.archived=this.checked"><span></span>${t('fe.archived')}</label>
    <div class="btns"><button class="btn pri" onclick="fundSave()">${t('save')}</button></div>
    ${f ? `<div class="btns"><button class="btn red" onclick="fundDel()">${t('delete')}</button></div>` : ''}`);
  fundDyn();
}
function fundDyn() {
  const e = FE, goalKind = G(e.group)?.kind === 'goal';
  $('#fundDyn').innerHTML = (goalKind
    ? `<label class="f"><span>${t('fe.pct')}</span><input class="inp" inputmode="decimal" value="${e.pct}" oninput="FE.pct=num(this.value)"></label>`
    : `<label class="f"><span>${t('fe.plan', { c: esc(curSym()) })}</span><input class="inp" inputmode="decimal" value="${e.plan}" oninput="FE.plan=num(this.value)"></label>
       <label class="sw"><input type="checkbox" ${e.lump ? 'checked' : ''} onchange="FE.lump=this.checked"><span></span>${t('fe.lump')}</label>
       <label class="f"><span>${t('fe.capMult')}</span><select class="inp" onchange="FE.capMult=num(this.value)">${[0, 1, 1.5, 2, 3].map(v => `<option value="${v}" ${+e.capMult === v ? 'selected' : ''}>${v ? '×' + v + ' ' + t('fe.ofPlan') : t('fe.noCap')}</option>`).join('')}</select></label>`)
    + `<div class="goalbox"><label class="sw"><input type="checkbox" ${e._goalOn ? 'checked' : ''} onchange="FE._goalOn=this.checked;fundDyn()"><span></span><b>🎯 ${t('fe.goalOn')}</b></label>
      ${e._goalOn ? `<label class="f"><span>${t('fe.goalAmt')}</span><input class="inp" inputmode="decimal" value="${e.goal || ''}" oninput="FE.goal=num(this.value)"></label>
        <label class="sw"><input type="checkbox" ${e.notify.goal ? 'checked' : ''} onchange="FE.notify.goal=this.checked"><span></span>${t('fe.nGoal')}</label>
        <label class="f"><span>${t('fe.nStep')}</span><div class="seg">${[0, 10, 25, 50].map(v => `<button class="${+e.notify.step === v ? 'on' : ''}" onclick="FE.notify.step=${v};$$('.goalbox .seg button').forEach(b=>b.classList.toggle('on',b===this))">${v ? v + '%' : t('off')}</button>`).join('')}</div></label>
        <div class="note">${t('fe.goalNote')}</div>` : ''}</div>`;
}
function fundSave() {
  const e = FE; e.name = (e.name || '').trim(); if (!e.name) return toast(t('err.name'));
  if (!e._goalOn) e.goal = 0; delete e._goalOn;
  if (G(e.group)?.kind === 'goal') { e.plan = 0; e.lump = false; e.capMult = 0; } else e.pct = 0;
  if (e.id) { const old = fundById(e.id); if (old.key && e.name === fname(old)) e.name = ''; S.funds[S.funds.findIndex(f => f.id === e.id)] = e; }
  else { e.id = uid(); S.funds.push(e); }
  save(); closeSheet(); render(); toast(t('saved'));
}
function fundDel() {
  if (S.tx.some(x => x.fundId === FE.id || x.toFundId === FE.id)) return alert(t('fe.hasTx'));
  if (!confirm(t('fe.delQ'))) return;
  S.funds = S.funds.filter(f => f.id !== FE.id); S.cats.forEach(c => { if (c.fundId === FE.id) c.fundId = ''; }); save(); closeSheet(); render();
}

/* Перетаскивание удержанием: элементы [data-drag] внутри контейнеров [data-drop] */
let dragJustEnded = false, DR = null;
function bindDrag() {
  $$('[data-drag]').forEach(el => {
    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || DR) return;
      const sx = e.clientX, sy = e.clientY;
      const tm = setTimeout(() => startDrag(el, sx, sy), 420);
      const cancel = ev => { if (!DR && (Math.abs(ev.clientX - sx) > 8 || Math.abs(ev.clientY - sy) > 8)) { clearTimeout(tm); off(); } };
      const up = () => { clearTimeout(tm); off(); };
      const off = () => { removeEventListener('pointermove', cancel); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', cancel); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    el.addEventListener('contextmenu', e => e.preventDefault());
  });
}
function startDrag(el, x, y) {
  const r = el.getBoundingClientRect(), ghost = el.cloneNode(true);
  ghost.classList.add('ghost'); Object.assign(ghost.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px' });
  document.body.appendChild(ghost); el.classList.add('placeholder'); navigator.vibrate?.(20);
  DR = { el, ghost, dx: x - r.left, dy: y - r.top };
  document.body.classList.add('dragging');
  const move = e => {
    e.preventDefault(); const px = e.touches ? e.touches[0].clientX : e.clientX, py = e.touches ? e.touches[0].clientY : e.clientY;
    ghost.style.left = px - DR.dx + 'px'; ghost.style.top = py - DR.dy + 'px';
    ghost.style.display = 'none'; const under = document.elementFromPoint(px, py); ghost.style.display = '';
    const tgt = under?.closest('[data-drag]'), drop = under?.closest('[data-drop]');
    if (tgt && tgt !== el && tgt.parentNode.matches('[data-drop]')) { const tr = tgt.getBoundingClientRect(), after = tgt.parentNode.classList.contains('grid') ? px > tr.left + tr.width / 2 : py > tr.top + tr.height / 2; tgt.parentNode.insertBefore(el, after ? tgt.nextSibling : tgt); }
    else if (drop && !drop.contains(el) && !drop.querySelector('[data-drag]')) { drop.innerHTML = ''; drop.appendChild(el); }
    if (py < 70) scrollBy(0, -12); if (py > innerHeight - 110) scrollBy(0, 12);
  };
  const end = () => {
    removeEventListener('pointermove', move); removeEventListener('touchmove', move); removeEventListener('pointerup', end); removeEventListener('touchend', end);
    ghost.remove(); el.classList.remove('placeholder'); document.body.classList.remove('dragging');
    const order = []; $$('[data-drop]').forEach(c => $$('[data-drag]', c).forEach(n => order.push([n.dataset.drag, c.dataset.drop])));
    const pos = {}; order.forEach(([id, g], i) => { pos[id] = i; const f = fundById(id); if (f && f.group !== g) { f.group = g; if (G(g)?.kind === 'goal') { f.plan = 0; } } });
    S.funds.sort((a, b) => (pos[a.id] ?? 1e9) - (pos[b.id] ?? 1e9)); save(); DR = null;
    dragJustEnded = true; setTimeout(() => dragJustEnded = false, 300); render();
  };
  addEventListener('pointermove', move, { passive: false }); addEventListener('touchmove', move, { passive: false });
  addEventListener('pointerup', end); addEventListener('touchend', end);
}

/* --- Статьи --- */
VIEWS.cats = () => {
  let h = `<div class="note">${t('cats.intro')}</div>`;
  for (const type of ['expense', 'income']) h += `<h2>${t(type === 'expense' ? 'ops.exp' : 'ops.inc')}</h2><div class="list">${S.cats.filter(c => c.type === type).map(c => { const f = fundById(c.fundId); return `<button class="item" onclick="openCat('${c.id}')"><div class="ic">${esc(f?.emoji || (type === 'income' ? '💵' : '🏷️'))}</div><div class="mid"><div class="t">${esc(cname(c))}</div><div class="s">${f ? '→ ' + esc(fname(f)) : t(type === 'income' ? 'cats.toPool' : 'cats.manual')}</div></div><div class="chev">›</div></button>`; }).join('')}</div>`;
  return h + `<button class="btn pri" onclick="openCat()">+ ${t('cats.new')}</button>`;
};
let CE = null;
function openCat(id) {
  const c = id ? catById(id) : null; CE = c ? { ...c, name: cname(c) } : { id: null, key: '', pid: '', name: '', type: 'expense', fundId: '' };
  openSheet(`<h3>${c ? t('cats.edit') : t('cats.new')}</h3>
    <label class="f"><span>${t('f.name')}</span><input class="inp" value="${esc(CE.name)}" oninput="CE.name=this.value"></label>
    <label class="f"><span>${t('cats.type')}</span><select class="inp" onchange="CE.type=this.value"><option value="expense" ${CE.type === 'expense' ? 'selected' : ''}>${t('tx.expense')}</option><option value="income" ${CE.type === 'income' ? 'selected' : ''}>${t('tx.income')}</option></select></label>
    <label class="f"><span>${t('cats.defFund')}</span><select class="inp" onchange="CE.fundId=this.value"><option value="">—</option>${fundOptions(CE.fundId)}</select></label>
    <div class="btns"><button class="btn pri" onclick="catSave()">${t('save')}</button></div>${c ? `<div class="btns"><button class="btn red" onclick="catDel()">${t('delete')}</button></div>` : ''}`);
}
function catSave() {
  CE.name = CE.name.trim(); if (!CE.name) return toast(t('err.name'));
  if (CE.id) { const old = catById(CE.id); if (old.key && CE.name === cname(old)) CE.name = ''; S.cats[S.cats.findIndex(c => c.id === CE.id)] = CE; } else { CE.id = uid(); S.cats.push(CE); }
  save(); closeSheet(); render();
}
function catDel() { const n = S.tx.filter(x => x.catId === CE.id).length; if (!confirm(n ? t('cats.delUsed', { n }) : t('cats.delQ'))) return; S.cats = S.cats.filter(c => c.id !== CE.id); S.tx.forEach(x => { if (x.catId === CE.id) x.catId = ''; }); save(); closeSheet(); render(); }

/* --- Подушка --- */
VIEWS.cushion = () => {
  const { b } = balances(), cs = S.cushion, have = sum(active().filter(f => f.cushion), f => b[f.id] || 0);
  const mand = sum(active().filter(f => f.group === 'mandatory' || (G(f.group)?.kind === 'plan' && f.group === S.groups[0]?.id)), f => +f.plan || 0);
  const target = mand * cs.months * cs.infl, p = target ? Math.min(100, have / target * 100) : 0, m = k => mand * k > 0 ? have / (mand * k) : 0;
  const fm = x => x >= 1 ? tp('months', Math.round(x * 10) / 10 >= 1 ? Math.floor(x) : 0) + (x % 1 >= 0.1 ? ' +' : '') : tp('days', x * 30);
  return `<div class="card hero"><div class="lbl">${t('cu.now')}</div><div class="big">${money(have)}</div>
    <div class="lbl">${t('cu.target', { a: money(target), m: cs.months, p: Math.round((cs.infl - 1) * 100) })}</div>
    <div class="bar" style="background:rgba(255,255,255,.2);height:8px;margin-top:8px"><i style="width:${p}%;background:#fff"></i></div><div class="lbl" style="margin-top:6px">${Math.round(p)}%${target > have ? ' · ' + t('cu.left', { a: money(target - have) }) : ''}</div></div>
    <div class="note">${t('cu.mand')}: <b>${money(mand)}</b></div>
    <div class="mode"><div class="h"><b>🟢 ${t('cu.m1')}</b><span class="m">${fm(m(1))}</span></div><p>${t('cu.m1t', { a: money(mand) })}</p></div>
    <div class="mode"><div class="h"><b>🟡 ${t('cu.m2')}</b><span class="m">${fm(m(cs.mid))}</span></div><p>${t('cu.m2t', { a: money(mand * cs.mid), p: Math.round((1 - cs.mid) * 100) })}</p></div>
    <div class="mode"><div class="h"><b>🔴 ${t('cu.m3')}</b><span class="m">${fm(m(cs.danger))}</span></div><p>${t('cu.m3t', { a: money(mand * cs.danger) })}</p></div>
    <div class="card"><b>${t('cu.params')}</b><div class="row2">
    <label class="f"><span>${t('cu.months')}</span><input class="inp" inputmode="decimal" value="${cs.months}" onchange="S.cushion.months=num(this.value)||6;save();render()"></label>
    <label class="f"><span>${t('cu.infl')}</span><input class="inp" inputmode="decimal" value="${Math.round((cs.infl - 1) * 100)}" onchange="S.cushion.infl=1+num(this.value)/100;save();render()"></label>
    <label class="f"><span>${t('cu.midP')}</span><input class="inp" inputmode="decimal" value="${Math.round(cs.mid * 100)}" onchange="S.cushion.mid=num(this.value)/100||.7;save();render()"></label>
    <label class="f"><span>${t('cu.dangerP')}</span><input class="inp" inputmode="decimal" value="${Math.round(cs.danger * 100)}" onchange="S.cushion.danger=num(this.value)/100||.3;save();render()"></label></div>
    <div class="note">${t('cu.note')}</div></div>`;
};
function cushionMonths() { const { b } = balances(), have = sum(active().filter(f => f.cushion), f => b[f.id] || 0), mand = sum(active().filter(f => f.group === 'mandatory'), f => +f.plan || 0); return mand > 0 ? have / mand : 0; }

/* --- Сверка --- */
const rateOf = c => c === S.currency ? 1 : +S.rates[c] || 0;
VIEWS.recon = () => {
  const { b, pool } = balances(), inFunds = r2(sum(S.funds, f => b[f.id] || 0) + pool), onAcc = r2(sum(S.accounts, a => num(a.amount) * rateOf(a.currency))), diff = r2(onAcc - inFunds);
  const noRate = [...new Set(S.accounts.filter(a => !rateOf(a.currency)).map(a => a.currency))];
  let h = `<div class="note">${t('recon.intro')}</div>
  <div class="kpi"><div><span>${t('recon.acc')}</span><b>${money(onAcc)}</b></div><div><span>${t('recon.funds')}</span><b>${money(inFunds)}</b></div><div><span>${t('recon.diff')}</span><b class="${Math.abs(diff) < 1 ? 'pos' : 'neg'}">${money(diff)}</b></div></div>
  ${noRate.length ? `<div class="alert y">${t('recon.noRate', { c: noRate.join(', ') })}</div>` : ''}
  ${Math.abs(diff) < 1 ? `<div class="alert g">${t('recon.ok')}</div>` : `<div class="alert ${diff > 0 ? 'y' : 'r'}">${t(diff > 0 ? 'recon.more' : 'recon.less')}</div>`}`;
  const owners = [...new Set(S.accounts.map(a => a.owner || ''))];
  for (const o of owners) {
    const as = S.accounts.filter(a => (a.owner || '') === o);
    h += `<h2><span>${esc(o ? (pname(o) || o) : t('recon.common'))}</span><span>${money(sum(as, a => num(a.amount) * rateOf(a.currency)))}</span></h2><div class="list">${as.map(a => `<div class="distrow"><div class="n">${esc(aname(a))}<small>${a.currency}${a.currency !== S.currency ? ' · ' + money(num(a.amount) * rateOf(a.currency)) : ''}</small></div><input class="inp" inputmode="decimal" value="${a.amount}" onchange="accSet('${a.id}',this.value)"><button class="btn sm" onclick="openAcc('${a.id}')">✎</button></div>`).join('')}</div>`;
  }
  const curs = [...new Set(S.accounts.map(a => a.currency))].filter(c => c !== S.currency);
  return h + `<div class="btns"><button class="btn" onclick="openAcc()">+ ${t('recon.addAcc')}</button><button class="btn pri" onclick="S.lastRecon=Date.now();addXP(30);award('recon');save();render();toast(t('recon.marked'))">${t('recon.done')}</button></div>
  ${curs.length ? `<div class="card"><b>${t('recon.rates', { c: S.currency })}</b><div class="row2">${curs.map(c => `<label class="f"><span>1 ${c} =</span><input class="inp" inputmode="decimal" value="${S.rates[c] || ''}" onchange="S.rates['${c}']=num(this.value);save();render()"></label>`).join('')}</div>
  <div class="btns"><button class="btn" onclick="refreshRates()">${t('recon.refresh')}</button></div><div class="note">${S.ratesAt ? new Date(S.ratesAt).toLocaleString(loc()) : ''}</div></div>` : ''}`;
};
function accSet(id, v) { S.accounts.find(a => a.id === id).amount = num(v); save(); render(); }
let AE = null;
function openAcc(id) {
  const a = id ? S.accounts.find(x => x.id === id) : null; AE = a ? { ...a, name: aname(a) } : { id: null, key: '', name: '', owner: '', currency: S.currency, amount: 0 };
  openSheet(`<h3>${a ? t('recon.acc1') : t('recon.addAcc')}</h3>
    <label class="f"><span>${t('f.name')}</span><input class="inp" value="${esc(AE.name)}" oninput="AE.name=this.value"></label>
    <label class="f"><span>${t('recon.owner')}</span><select class="inp" onchange="AE.owner=this.value"><option value="">${t('recon.common')}</option>${S.people.map(p => `<option value="${p.id}" ${p.id === AE.owner ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
    <label class="f"><span>${t('set.currency')}</span><select class="inp" onchange="AE.currency=this.value">${curOptions(AE.currency)}</select></label>
    <div class="btns"><button class="btn pri" onclick="accSave()">${t('save')}</button></div>
    ${a ? `<div class="btns"><button class="btn red" onclick="if(confirm(t('delQ'))){S.accounts=S.accounts.filter(x=>x.id!==AE.id);save();closeSheet();render()}">${t('delete')}</button></div>` : ''}`);
}
function accSave() { AE.name = AE.name.trim(); if (!AE.name) return toast(t('err.name')); if (AE.id) { const o = S.accounts.find(a => a.id === AE.id); if (o.key && AE.name === aname(o)) AE.name = ''; S.accounts[S.accounts.findIndex(a => a.id === AE.id)] = AE; } else { AE.id = uid(); S.accounts.push(AE); } save(); closeSheet(); render(); if (!rateOf(AE.currency)) refreshRates(); }

/* --- Долги --- */
VIEWS.debts = () => {
  const block = dir => { const ds = S.debts.filter(d => d.dir === dir); return `<h2><span>${t('debt.' + dir)}</span><span>${money(sum(ds.filter(d => !d.paid), d => +d.amount))}</span></h2>` + (ds.length ? `<div class="list">${ds.map(d => `<button class="item" onclick="openDebt('${d.id}')" ${d.paid ? 'style="opacity:.45"' : ''}><div class="ic">${d.paid ? '✅' : dir === 'owe' ? '📤' : '📥'}</div><div class="mid"><div class="t">${esc(d.name)}</div><div class="s">${d.due ? t('debt.until', { d: dateLabel(d.due) }) : t('debt.noDue')}${d.note ? ' · ' + esc(d.note) : ''}</div></div><div class="amt ${d.due && d.due < today() && !d.paid ? 'neg' : ''}">${money(d.amount)}</div></button>`).join('')}</div>` : `<div class="note">${t('empty')}</div>`); };
  return block('owe') + block('owed') + `<div class="btns"><button class="btn pri" onclick="openDebt()">+ ${t('debt.add')}</button></div><div class="card note">${t('debt.tip')}</div>`;
};
let DE = null;
function openDebt(id) {
  const d = id ? S.debts.find(x => x.id === id) : null; DE = d ? { ...d } : { id: null, dir: 'owe', name: '', amount: '', due: '', note: '', paid: false };
  openSheet(`<h3>${d ? t('debt.edit') : t('debt.add')}</h3>
    <div class="seg">${['owe', 'owed'].map(k => `<button class="${DE.dir === k ? 'on' : ''}" onclick="DE.dir='${k}';$$('.sheet .seg button').forEach(b=>b.classList.toggle('on',b===this))">${t('debt.' + k)}</button>`).join('')}</div>
    <label class="f"><span>${t('debt.who')}</span><input class="inp" value="${esc(DE.name)}" oninput="DE.name=this.value"></label>
    <div class="row2"><label class="f"><span>${t('debt.amount')}</span><input class="inp" inputmode="decimal" value="${DE.amount}" oninput="DE.amount=this.value"></label><label class="f"><span>${t('debt.due')}</span><input type="date" class="inp" value="${DE.due}" onchange="DE.due=this.value"></label></div>
    <label class="f"><span>${t('debt.deal')}</span><input class="inp" value="${esc(DE.note)}" oninput="DE.note=this.value"></label>
    <label class="sw"><input type="checkbox" ${DE.paid ? 'checked' : ''} onchange="DE.paid=this.checked"><span></span>${t('debt.closed')}</label>
    <div class="btns"><button class="btn pri" onclick="debtSave()">${t('save')}</button></div>${d ? `<div class="btns"><button class="btn red" onclick="if(confirm(t('delQ'))){S.debts=S.debts.filter(x=>x.id!==DE.id);save();closeSheet();render()}">${t('delete')}</button></div>` : ''}`);
}
function debtSave() { DE.name = DE.name.trim(); DE.amount = r2(num(DE.amount)); if (!DE.name || !(DE.amount > 0)) return toast(t('err.fill')); if (DE.id) S.debts[S.debts.findIndex(d => d.id === DE.id)] = DE; else { DE.id = uid(); S.debts.push(DE); } save(); closeSheet(); render(); }

/* --- Настройки --- */
VIEWS.settings = () => `
  <div class="list">
    <div class="item"><div class="ic">🌐</div><div class="mid"><div class="t">${t('set.lang')}</div></div><select class="inp mini" onchange="setLang(this.value)">${Object.entries(LANGS).map(([k, n]) => `<option value="${k}" ${k === LANG ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="item"><div class="ic">💱</div><div class="mid"><div class="t">${t('set.currency')}</div></div><select class="inp mini" onchange="currencyChange(this.value);this.value='${S.currency}'">${curOptions(S.currency)}</select></div>
    <div class="item"><div class="ic">🌓</div><div class="mid"><div class="t">${t('vis.theme')}</div></div><div class="seg mini">${['auto', 'dark', 'light'].map(k => `<button class="${S.ui.theme === k ? 'on' : ''}" onclick="S.ui.theme='${k}';save();render()">${{ auto: 'A', dark: '🌙', light: '☀️' }[k]}</button>`).join('')}</div></div>
  </div>
  <div class="list">
    <button class="item" onclick="go('visual')"><div class="ic">🎨</div><div class="mid"><div class="t">${t('v.visual')}</div><div class="s">${t('set.visualS')}</div></div><div class="chev">›</div></button>
    <button class="item" onclick="go('notify')"><div class="ic">🔔</div><div class="mid"><div class="t">${t('v.notify')}</div><div class="s">${t('set.notifyS')}</div></div><div class="chev">›</div></button>
    <button class="item" onclick="startTour()"><div class="ic">🧭</div><div class="mid"><div class="t">${t('set.tour')}</div><div class="s">${t('set.tourS')}</div></div><div class="chev">›</div></button>
    <button class="item" onclick="openWizard(true)"><div class="ic">👨‍👩‍👧</div><div class="mid"><div class="t">${t('set.people')}</div><div class="s">${S.mode === 'solo' ? t('wz.solo') : S.people.map(p => esc(p.name)).join(', ')}</div></div><div class="chev">›</div></button>
    <button class="item" onclick="go('feedback')"><div class="ic">💬</div><div class="mid"><div class="t">${t('v.feedback')}</div><div class="s">${t('set.feedbackS')}</div></div><div class="chev">›</div></button>
  </div>
  <h2>${t('set.home')}</h2>
  <div class="list">
    <div class="item"><div class="mid"><div class="t">${t('set.status')}</div><div class="s">${t('set.statusS')}</div></div><label class="sw nolabel"><input type="checkbox" ${S.ui.statusShow ? 'checked' : ''} onchange="S.ui.statusShow=this.checked;save()"><span></span></label></div>
    <div class="item"><div class="mid"><div class="t">${t('set.coach')}</div><div class="s">${t('set.coachS')}</div></div><label class="sw nolabel"><input type="checkbox" ${S.ui.coach ? 'checked' : ''} onchange="S.ui.coach=this.checked;save()"><span></span></label></div>
    <div class="item"><div class="mid"><div class="t">${t('set.feed')}</div><div class="s">${t('set.feedS')}</div></div><label class="sw nolabel"><input type="checkbox" ${S.feed.on ? 'checked' : ''} onchange="S.feed.on=this.checked;save()"><span></span></label></div>
  </div>
  <div class="btns"><button class="btn" onclick="checkUpdate()">${t('set.update')}</button></div>
  <div class="ver">FinPulse ${APP_VERSION} · ${t('set.updated')} ${new Date(APP_BUILD.replace(' ', 'T')).toLocaleString(loc(), { dateStyle: 'short', timeStyle: 'short' })}</div>`;
function setLang(l) { LANG = l; S.lang = l; setLocale(); save(); render(); }

/* --- Оформление --- */
VIEWS.visual = () => `
  <div class="card"><b>${t('vis.theme')}</b><div class="seg" style="margin-top:8px">${['auto', 'dark', 'light'].map(k => `<button class="${S.ui.theme === k ? 'on' : ''}" onclick="S.ui.theme='${k}';save();render()">${t('vis.' + k)}</button>`).join('')}</div></div>
  <div class="card"><b>${t('vis.appBg')}</b><div class="bg-row">${Object.keys(BG).map(k => `<button class="bgc ${S.ui.bg === k ? 'on' : ''}" style="background:${BG[k] || 'var(--card2)'},var(--bg)" onclick="S.ui.bg='${k}';save();render()">${k === 'none' ? '∅' : ''}</button>`).join('')}</div></div>
  <div class="card"><b>${t('vis.hero')}</b><div class="bg-row">${Object.keys(HERO).map(k => `<button class="bgc ${S.ui.hero === k ? 'on' : ''}" style="background:${HERO[k]}" onclick="S.ui.hero='${k}';save();render()"></button>`).join('')}</div></div>
  <div class="card"><b>${t('vis.groups')}</b>${S.groups.map(g => `<div class="vrow"><span>${esc(g.emoji + ' ' + gname(g))}</span>${swatchesLive(g.color, `G('${g.id}').color`)}</div>`).join('')}</div>
  <div class="card"><b>${t('vis.funds')}</b><div class="note">${t('vis.fundsNote')}</div>${active().map(f => `<div class="vrow"><span>${esc(ffull(f))}</span>${swatchesLive(f.color, `fundById('${f.id}').color`)}</div>`).join('')}</div>`;
function swatchesLive(cur, target) { return `<div class="sw-row small noswipe">${PALETTE.map(c => `<button class="swc ${c === (cur || '') ? 'on' : ''}" style="background:${c || 'var(--card2)'}" onclick="${target}='${c}';save();$$('.swc',this.parentNode).forEach(b=>b.classList.toggle('on',b===this))">${c ? '' : '∅'}</button>`).join('')}</div>`; }

/* --- Смена валюты --- */
function currencyChange(n) {
  const o = S.currency; if (n === o) return;
  if (!(S.tx.length || S.funds.some(f => f.start) || S.debts.length)) {
    const k = (SCALE[n] ?? 0.011) / (SCALE[o] ?? 0.011);
    S.funds.forEach(f => { f.plan = nice(f.plan * k); f.goal = nice(f.goal * k); }); S.currency = n; S.accounts.forEach(a => { if (a.currency === o) a.currency = n; }); S.rates = { [n]: 1 }; save(); refreshRates(true).then(render); render(); return;
  }
  const dates = [...new Set(S.tx.map(x => x.date))];
  openSheet(`<h3>${t('cur.title', { o, n })}</h3><div class="note">${t('cur.q', { o })}</div>
    <button class="btn pri" style="margin-top:8px" onclick="convertAll('${o}','${n}','hist')">${t('cur.hist')}</button><div class="note">${t('cur.histNote', { n: dates.length })}</div>
    <button class="btn" style="margin-top:8px" onclick="convertAll('${o}','${n}','now')">${t('cur.now')}</button>
    <button class="btn" style="margin-top:8px" onclick="convertAll('${o}','${n}','none')">${t('cur.none')}</button>
    <div class="note">${t('cur.backup')}</div><div id="convProg"></div>`);
}
async function convertAll(o, n, mode) {
  const setP = s => { const p = $('#convProg'); if (p) p.innerHTML = `<div class="alert g">${s}</div>`; };
  $$('.sheet .btn').forEach(b => b.disabled = true); localStorage.setItem('konverty-before-currency', JSON.stringify(S));
  try {
    if (mode !== 'none') {
      setP(t('cur.loading')); const now = await fetchRates(o), kNow = now[n.toLowerCase()]; if (!kNow) throw new Error(t('cur.noRate', { d: n }));
      if (mode === 'hist') {
        const td0 = today(), cl = d => d < RATES_MIN_DATE ? RATES_MIN_DATE : d > td0 ? td0 : d, dates = [...new Set(S.tx.map(x => cl(x.date)))], rate = {}, queue = [...dates]; let done = 0;
        const worker = async () => { while (queue.length) { const d = queue.shift(); let r; try { r = await fetchRates(o, d); } catch (e) { r = d === td0 ? now : null; } if (!r?.[n.toLowerCase()]) throw new Error(t('cur.noRate', { d })); rate[d] = r[n.toLowerCase()]; done++; setP(t('cur.progress', { a: done, b: dates.length })); } };
        await Promise.all([worker(), worker(), worker(), worker()]);
        S.tx.forEach(x => { x.orig ||= { amount: x.amount, cur: o }; x.amount = r2(x.amount * rate[cl(x.date)]); });
      } else S.tx.forEach(x => { x.orig ||= { amount: x.amount, cur: o }; x.amount = r2(x.amount * kNow); });
      S.funds.forEach(f => { f.plan = r2(f.plan * kNow); f.start = r2(f.start * kNow); f.goal = r2(f.goal * kNow); });
      S.debts.forEach(d => d.amount = r2(d.amount * kNow));
    }
    S.currency = n; S.rates = { [n]: 1 }; save(); await refreshRates(true); closeSheet(); render(); toast(n);
  } catch (e) { S = load(); setP('⚠️ ' + esc(e.message)); $$('.sheet .btn').forEach(b => b.disabled = false); }
}

/* --- Уведомления, напоминания, мотивация --- */
const R_TYPES = { log: ['✍️', 'ops'], status: ['📊', 'home'], week: ['🗓️', 'report'], month: ['📅', 'report'], dist: ['💸', 'dist'], recon: ['🏦', 'recon'], backup: ['💾', 'data'], debts: ['🤝', 'debts'], custom: ['💬', 'home'] };
function reminderMsg(type, r) {
  const td0 = today();
  if (type === 'custom') return r?.text || t('rem.customPh');
  if (type === 'log') { const n = S.tx.filter(x => x.date === td0 && x.type === 'expense').length; return n ? t('rem.logN', { n }) : t('rem.log0'); }
  if (type === 'status') { const s = budgetStatus(); return `${{ ok: '😊', warn: '😐', bad: '😟' }[s.level]} ${t('rem.status', { plan: money(s.planTD), fact: money(s.fact) })} ${s.diff <= 0 ? t('rem.left', { a: money(-s.diff) }) : t('rem.over', { a: money(s.diff) })}`; }
  if (type === 'week') { const from = addDays(td0, -7), to = addDays(td0, -1), fs = planFunds(), fact = sum(fs, f => expOf(f.id, from, to)), plan = sum(fs, f => planFor(f, from, to)); return t('rem.week', { a: money(fact), b: money(plan) }) + ' ' + (fact <= plan ? '👍' : t('rem.over', { a: money(fact - plan) })); }
  if (type === 'month') { const pm = ymShift(ymOf(td0), -1), [a, z] = monthRange(pm), fl = flow(a, z); return t('rem.month', { m: ymLabel(pm), i: money(fl.income), e: money(fl.expense) }); }
  if (type === 'dist') { const { pool } = balances(); return pool > 0 ? t('rem.dist', { a: money(pool) }) : t('rem.distNo'); }
  return t('rem.' + type + 'T');
}
function lastOccurrence(r, now = new Date()) {
  const [hh, mm] = (r.time || '20:00').split(':').map(Number), d = new Date(now); d.setHours(hh, mm, 0, 0);
  for (let i = 0; i < 70; i++) {
    const ok = r.freq === 'daily' || (r.freq === 'weekly' && (d.getDay() + 6) % 7 === +r.dow) || (r.freq === 'monthly' && d.getDate() === Math.min(+r.dom, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    if (ok && d <= now) return d.getTime(); d.setDate(d.getDate() - 1);
  }
  return 0;
}
function notifySys(title, body, tag, v) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  navigator.serviceWorker?.getRegistration().then(reg => reg ? reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag, data: { view: v } }) : new Notification(title, { body })).catch(() => {});
}
function fireReminder(r, test) {
  const [emo, v] = R_TYPES[r.type], title = emo + ' ' + (r.type === 'custom' ? 'FinPulse' : t('rem.t.' + r.type)), body = reminderMsg(r.type, r);
  S.inbox = [{ id: uid(), title, body, view: v, ts: Date.now() }, ...S.inbox.filter(m => m.title !== title)].slice(0, 6);
  if (!test) r.last = Date.now(); save(); notifySys(title, body, r.id, v);
}
function checkReminders(noRender) {
  let fired = false;
  for (const r of S.reminders) { if (!r.on || !R_TYPES[r.type]) continue; const occ = lastOccurrence(r); if (occ && occ > Math.max(r.last || 0, r.created || 0)) { fireReminder(r); fired = true; } }
  // Мотивация дня — системным уведомлением в заданное время
  if (S.feed.on && S.feed.push) { const occ = lastOccurrence({ freq: 'daily', time: S.feed.time }); if (occ && occ > (S.feed.last || 0)) { S.feed.last = Date.now(); const it = feedItem(today()); if (it) notifySys(t('feed.t.' + it.type), it.text + (it.author ? ' — ' + it.author : ''), 'feed', 'home'); save(); } }
  if (fired && !noRender && view === 'home') render();
}
const freqLabel = r => r.freq === 'daily' ? t('rem.daily') : r.freq === 'weekly' ? t('rem.weekly', { d: wdLong(+r.dow) }) : t('rem.monthly', { d: r.dom });
VIEWS.notify = () => {
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  return `${perm === 'default' ? `<div class="alert y"><div class="grow">${t('nt.off')}</div><button class="btn sm" onclick="askNotif()">${t('nt.allow')}</button></div>`
    : perm === 'denied' ? `<div class="alert r">${t('nt.denied')}</div>` : perm === 'unsupported' ? `<div class="alert y">${t('nt.unsup')}</div>` : `<div class="alert g">${t('nt.on')}</div>`}
  <h2>${t('nt.rem')}</h2>
  <div class="list">${S.reminders.length ? S.reminders.map(r => `<div class="item"><div class="ic">${R_TYPES[r.type][0]}</div><div class="mid" onclick="openRem('${r.id}')"><div class="t">${r.type === 'custom' ? esc(r.text || t('rem.t.custom')) : t('rem.t.' + r.type)}</div><div class="s">${freqLabel(r)} · ${r.time}</div></div><label class="sw nolabel"><input type="checkbox" ${r.on ? 'checked' : ''} onchange="remToggle('${r.id}',this.checked)"><span></span></label></div>`).join('') : `<div class="empty">${t('nt.none')}</div>`}</div>
  <div class="btns"><button class="btn pri" onclick="openRem()">+ ${t('nt.add')}</button>${!S.reminders.length ? `<button class="btn" onclick="remDefaults()">${t('nt.defaults')}</button>` : ''}</div>
  <h2>${t('nt.feed')}</h2>
  <div class="card"><label class="sw"><input type="checkbox" ${S.feed.on ? 'checked' : ''} onchange="S.feed.on=this.checked;save()"><span></span>${t('nt.feedOn')}</label>
    <label class="sw"><input type="checkbox" ${S.feed.push ? 'checked' : ''} onchange="S.feed.push=this.checked;save();if(this.checked)askNotif()"><span></span>${t('nt.feedPush')}</label>
    <label class="f"><span>${t('nt.time')}</span><input type="time" class="inp" value="${S.feed.time}" onchange="S.feed.time=this.value;save()"></label>
    <div class="h3s">${t('nt.types')}</div>${Object.keys(S.feed.types).map(k => `<label class="sw"><input type="checkbox" ${S.feed.types[k] ? 'checked' : ''} onchange="S.feed.types['${k}']=this.checked;save()"><span></span>${t('feed.t.' + k)}</label>`).join('')}
    <div class="btns"><button class="btn sm" onclick="const it=feedItem(today(),Math.random());modal({emoji:'💡',title:t('feed.t.'+it.type),text:it.text+(it.author?' — '+it.author:'')})">${t('nt.preview')}</button></div></div>
  <h2>${t('nt.inact')}</h2>
  <div class="card"><label class="sw"><input type="checkbox" ${S.inact.on ? 'checked' : ''} onchange="S.inact.on=this.checked;save()"><span></span>${t('nt.inactOn')}</label>
    <div class="chips">${[1, 2, 3, 7, 14, 30].map(d => `<button class="chip ${S.inact.days.includes(d) ? 'on' : ''}" onclick="toggleInact(${d})">${tp('days', d)}</button>`).join('')}</div></div>
  <div class="card note">ℹ️ ${t('nt.limits')}</div>`;
};
function toggleInact(d) { const a = S.inact.days; S.inact.days = a.includes(d) ? a.filter(x => x !== d) : [...a, d].sort((x, y) => x - y); save(); render(); registerPeriodic(); }
function remToggle(id, on) { const r = S.reminders.find(x => x.id === id); r.on = on; if (on) r.created = Date.now(); save(); }
function mkRem(type, freq, time, o = {}) { return { id: uid(), type, freq, time, dow: 6, dom: 1, text: '', on: true, created: Date.now(), last: 0, ...o }; }
function remDefaults() { S.reminders = [mkRem('log', 'daily', '21:00'), mkRem('status', 'daily', '12:00'), mkRem('week', 'weekly', '19:00'), mkRem('month', 'monthly', '10:00'), mkRem('recon', 'monthly', '11:00'), mkRem('backup', 'weekly', '20:00')]; save(); render(); askNotif(); }
async function askNotif() { if (!('Notification' in window)) return toast(t('nt.unsup')); const p = await Notification.requestPermission(); toast(p === 'granted' ? t('nt.on') : t('nt.off')); registerPeriodic(); render(); }
let RE = null;
function openRem(id) { const r = id ? S.reminders.find(x => x.id === id) : null; RE = r ? { ...r } : mkRem('status', 'daily', '20:00', { id: null }); drawRem(!!r); }
function drawRem(ex) {
  openSheet(`<h3>${ex ? t('rem.edit') : t('nt.add')}</h3>
    <label class="f"><span>${t('rem.what')}</span><select class="inp" onchange="RE.type=this.value;drawRem(${ex})">${Object.keys(R_TYPES).map(k => `<option value="${k}" ${k === RE.type ? 'selected' : ''}>${R_TYPES[k][0]} ${t('rem.t.' + k)}</option>`).join('')}</select></label>
    ${RE.type === 'custom' ? `<label class="f"><span>${t('rem.text')}</span><textarea class="inp" rows="3" oninput="RE.text=this.value" placeholder="${t('rem.customPh')}">${esc(RE.text)}</textarea></label>` : `<div class="note">${t('rem.example')}: «${esc(reminderMsg(RE.type, RE))}»</div>`}
    <label class="f"><span>${t('rem.freq')}</span><div class="seg">${['daily', 'weekly', 'monthly'].map(k => `<button class="${RE.freq === k ? 'on' : ''}" onclick="RE.freq='${k}';drawRem(${ex})">${t('rem.f.' + k)}</button>`).join('')}</div></label>
    ${RE.freq === 'weekly' ? `<div class="chips">${[0, 1, 2, 3, 4, 5, 6].map(i => `<button class="chip ${+RE.dow === i ? 'on' : ''}" onclick="RE.dow=${i};drawRem(${ex})">${wdShort(i)}</button>`).join('')}</div>` : ''}
    ${RE.freq === 'monthly' ? `<label class="f"><span>${t('rem.dom')}</span><input class="inp" type="number" min="1" max="31" value="${RE.dom}" onchange="RE.dom=clamp(Math.round(num(this.value)),1,31)"></label>` : ''}
    <label class="f"><span>${t('nt.time')}</span><input class="inp" type="time" value="${RE.time}" onchange="RE.time=this.value"></label>
    <div class="btns"><button class="btn pri" onclick="remSave()">${t('save')}</button><button class="btn" onclick="fireReminder(RE,true);toast(t('rem.sent'))">${t('rem.test')}</button></div>
    ${ex ? `<div class="btns"><button class="btn red" onclick="S.reminders=S.reminders.filter(x=>x.id!==RE.id);save();closeSheet();render()">${t('delete')}</button></div>` : ''}`);
}
function remSave() {
  if (!/^\d\d:\d\d$/.test(RE.time || '')) return toast(t('rem.errTime'));
  if (RE.type === 'custom' && !(RE.text || '').trim()) return toast(t('rem.errText'));
  if (RE.id) S.reminders[S.reminders.findIndex(r => r.id === RE.id)] = RE; else { RE.id = uid(); RE.created = Date.now(); S.reminders.push(RE); }
  save(); closeSheet(); render(); if ('Notification' in window && Notification.permission === 'default') askNotif();
}
/** Сообщение дня: по дате выбирается тип и фраза (каждый день новая) */
function feedItem(day, rnd) {
  const C = CONTENT[LANG] || CONTENT.en, types = Object.keys(S.feed.types).filter(k => S.feed.types[k] && C.feed[k]?.length);
  if (!types.length) return null;
  const n = rnd !== undefined ? Math.floor(rnd * 1e6) : Math.floor(D0(day) / 864e5), type = types[n % types.length], list = C.feed[type], it = list[Math.floor(n / types.length) % list.length];
  return Array.isArray(it) ? { type, text: it[0], author: it[1] } : { type, text: it };
}
/** Данные для фоновых уведомлений (service worker не видит localStorage) */
async function syncMeta() {
  try {
    if (!('caches' in window)) return;
    const C = CONTENT[LANG] || CONTENT.en, q = [];
    for (let i = 0; i < 14; i++) { const it = feedItem(addDays(today(), i)); if (it) q.push({ title: t('feed.t.' + it.type), body: it.text + (it.author ? ' — ' + it.author : '') }); }
    const meta = { lastOpen: S.lastOpen, inact: S.inact.on ? S.inact.days : [], inactText: S.inact.days.reduce((o, d) => (o[d] = t('inact.msg', { d: tp('days', d) }), o), {}), inactTitle: t('inact.title'), feed: S.feed.on && S.feed.push ? { time: S.feed.time, q } : null };
    const c = await caches.open('finpulse-meta'), old = await c.match('./__meta'); if (old) { try { meta.sent = (await old.json()).sent || {}; } catch (e) {} } await c.put('./__meta', new Response(JSON.stringify(meta)));
  } catch (e) {}
}
async function registerPeriodic() {
  try { const r = await navigator.serviceWorker?.ready; if (r?.periodicSync) await r.periodicSync.register('finpulse', { minInterval: 6 * 3600e3 }); } catch (e) {}
}

/* --- Обратная связь в Telegram --- */
let FB = { type: 'idea', text: '', contact: '' };
VIEWS.feedback = () => {
  const cfg = window.FINPULSE_CONFIG || {};
  return `<div class="note">${t('fb.intro')}</div>
  <div class="chips">${['idea', 'bug', 'ads', 'other'].map(k => `<button class="chip ${FB.type === k ? 'on' : ''}" onclick="FB.type='${k}';render()">${t('fb.' + k)}</button>`).join('')}</div>
  <label class="f"><span>${t('fb.text')}</span><textarea class="inp" rows="6" oninput="FB.text=this.value" placeholder="${t('fb.ph')}">${esc(FB.text)}</textarea></label>
  <label class="f"><span>${t('fb.contact')}</span><input class="inp" value="${esc(FB.contact)}" oninput="FB.contact=this.value" placeholder="@username / email"></label>
  <div class="btns"><button class="btn pri" id="fbBtn" onclick="sendFeedback()">${t('fb.send')}</button></div>
  ${!cfg.tgToken || !cfg.tgChat ? `<div class="note">${t('fb.notCfg')}</div>` : ''}`;
};
async function sendFeedback() {
  const cfg = window.FINPULSE_CONFIG || {}, text = FB.text.trim(); if (text.length < 3) return toast(t('fb.short'));
  const msg = `📨 FinPulse · ${t('fb.' + FB.type)}\n\n${text}\n\n👤 ${FB.contact || '—'}\n🌐 ${LANG} · v${APP_VERSION} · ${navigator.userAgent.slice(0, 120)}`;
  if (!cfg.tgToken || !cfg.tgChat) { try { await navigator.clipboard.writeText(msg); } catch (e) {} if (cfg.fallbackUrl) open(cfg.fallbackUrl, '_blank'); return toast(t('fb.copied')); }
  const b = $('#fbBtn'); b.disabled = true;
  try {
    const r = await fetch(`https://api.telegram.org/bot${cfg.tgToken}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: cfg.tgChat, text: msg }) });
    if (!r.ok) throw 0; FB = { type: 'idea', text: '', contact: '' }; modal({ emoji: '🙏', title: t('fb.thanks'), text: t('fb.thanksT') }); go('settings');
  } catch (e) { b.disabled = false; toast(t('fb.err')); }
}

/* --- Геймификация --- */
const ACH = [['first', '✍️'], ['tx10', '📒'], ['tx100', '📚'], ['streak3', '🔥'], ['streak7', '⚡'], ['streak30', '🌋'], ['dist', '💸'], ['recon', '🏦'], ['monthOk', '🏆'], ['nospend', '🧘'], ['cushion1', '🛟'], ['cushion3', '🛡️'], ['cushion6', '🏰'], ['goal', '🎯'], ['lesson1', '🎓'], ['lessonsAll', '🧠'], ['backup', '💾'], ['tour', '🧭'], ['level5', '⭐'], ['level10', '👑']];
const level = () => Math.floor(Math.sqrt((S.game.xp || 0) / 40)) + 1;
const xpFor = l => 40 * (l - 1) * (l - 1);
function addXP(n, quiet) {
  const l0 = level(); S.game.xp = (S.game.xp || 0) + n; const l1 = level();
  if (l1 > l0 && !quiet) setTimeout(() => modal({ emoji: '⭐', title: t('gm.lvlUp', { l: l1 }), text: t('gm.title.' + Math.min(7, Math.ceil(l1 / 2))), confetti: true }), 300);
  if (l1 >= 5) award('level5', true); if (l1 >= 10) award('level10', true);
}
function award(id, quiet) {
  if (S.game.ach[id] || S.demo) return; S.game.ach[id] = Date.now(); S.game.xp += 25; save();
  const a = ACH.find(x => x[0] === id); if (!quiet && a) setTimeout(() => modal({ emoji: a[1], title: t('gm.got'), text: `<b>${t('ach.' + id)}</b><br>${t('ach.' + id + '.d')}`, confetti: true }), 400);
  else if (a) toast(a[1] + ' ' + t('ach.' + id), 3000);
}
function markActive(day = today()) {
  const g = S.game; if (g.lastDay === day) return;
  g.streak = g.lastDay === addDays(day, -1) ? (g.streak || 0) + 1 : 1; g.best = Math.max(g.best || 0, g.streak); g.lastDay = day; addXP(5, true);
  if (g.streak >= 3) award('streak3'); if (g.streak >= 7) award('streak7'); if (g.streak >= 30) award('streak30');
}
function onNewTx(x) {
  const g = S.game, td0 = today(); if (g.txDay !== td0) { g.txDay = td0; g.txToday = 0; }
  if (g.txToday++ < 10) addXP(5, true);
  if (x.date === td0) markActive(td0);
  award('first'); if (S.tx.length >= 10) award('tx10'); if (S.tx.length >= 100) award('tx100');
}
function gameTick() {
  if (S.demo) return; const pm = ymShift(ymOf(today()), -1), g = S.game;
  if (!g.monthEval[pm]) {
    g.monthEval[pm] = 1; const [a, z] = monthRange(pm), fs = planFunds(), fact = sum(fs, f => expOf(f.id, a, z)), plan = sum(fs, f => f.plan);
    if (fact > 0 && fact <= plan) { addXP(50, true); award('monthOk'); }
  }
  const cm = cushionMonths(); if (cm >= 1) award('cushion1', true); if (cm >= 3) award('cushion3', true); if (cm >= 6) award('cushion6', true);
  save();
}
VIEWS.achievements = () => {
  const g = S.game, l = level(), a = xpFor(l), b = xpFor(l + 1), p = (g.xp - a) / (b - a) * 100, got = ACH.filter(x => g.ach[x[0]]).length, nsToday = g.lastDay === today();
  return `<div class="card hero"><div class="lbl">${t('gm.level')}</div><div class="big">⭐ ${l} · ${t('gm.title.' + Math.min(7, Math.ceil(l / 2)))}</div>
    <div class="bar" style="background:rgba(255,255,255,.2);height:8px"><i style="width:${p}%;background:#fff"></i></div><div class="lbl" style="margin-top:6px">${NF0.format(g.xp)} XP · ${t('gm.toNext', { n: NF0.format(b - g.xp) })}</div>
    <div class="row" style="margin-top:12px"><div class="pill"><span>${t('gm.streak')}</span><b>🔥 ${tp('days', g.streak || 0)}</b></div><div class="pill"><span>${t('gm.best')}</span><b>🏅 ${tp('days', g.best || 0)}</b></div></div></div>
    <div class="card"><b>${t('gm.howXp')}</b><div class="note">${t('gm.howXpT')}</div>
      <button class="btn ${nsToday ? '' : 'pri'}" ${nsToday ? 'disabled' : ''} onclick="noSpend()">🧘 ${nsToday ? t('gm.checked') : t('gm.nospend')}</button></div>
    <h2><span>${t('gm.ach')}</span><span>${got} / ${ACH.length}</span></h2>
    <div class="achgrid">${ACH.map(([id, e]) => `<div class="ach ${g.ach[id] ? 'on' : ''}" onclick="modal({emoji:'${e}',title:t('ach.${id}'),text:t('ach.${id}.d')+(S.game.ach['${id}']?'<br><br>✅ '+new Date(S.game.ach['${id}']).toLocaleDateString(loc()):'')})"><div class="ae">${e}</div><div class="an">${t('ach.' + id)}</div></div>`).join('')}</div>`;
};
function noSpend() { const td0 = today(); if (S.tx.some(x => x.date === td0 && x.type === 'expense') && !confirm(t('gm.hasExp'))) return; markActive(td0); award('nospend'); save(); render(); toast('🧘 +5 XP'); }

/* --- Финансовая грамотность --- */
const lessons = () => (CONTENT[LANG] || CONTENT.en).lessons;
VIEWS.learn = () => {
  const L = lessons(), done = Object.keys(S.game.read).length;
  return `<div class="card"><b>${t('learn.title')}</b><div class="note">${t('learn.intro')}</div><div class="bar" style="margin-top:8px"><i style="width:${done / L.length * 100}%"></i></div><div class="note">${t('learn.progress', { a: done, b: L.length })}</div></div>
  ${L.map((l, i) => `<details class="lesson ${S.game.read[i] ? 'read' : ''}"><summary><span class="ln">${S.game.read[i] ? '✓' : i + 1}</span>${esc(l.t)}</summary><div class="lbody">${l.b.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}
    ${S.game.read[i] ? `<div class="note">✅ ${t('learn.done')}</div>` : `<button class="btn pri" onclick="readLesson(${i})">${t('learn.mark')} +15 XP</button>`}</div></details>`).join('')}`;
};
function readLesson(i) { S.game.read[i] = Date.now(); addXP(15); award('lesson1'); if (Object.keys(S.game.read).length >= lessons().length) award('lessonsAll'); save(); render(); }

/* --- Данные и демо --- */
VIEWS.data = () => `${S.demo ? `<div class="alert y"><div class="grow">${t('demo.on')}</div></div><button class="btn pri" onclick="demoOff()">${t('demo.exit')}</button>`
  : `<div class="card"><b>🎬 ${t('demo.title')}</b><div class="note">${t('demo.text')}</div><button class="btn pri" onclick="demoOn()">${t('demo.start')}</button></div>`}
  <div class="card"><b>${t('data.backup')}</b><div class="note">${t('data.backupT')}</div>
  <div class="btns"><button class="btn pri" onclick="exportJSON()">${t('data.save')}</button><button class="btn" onclick="$('#imp').click()">${t('data.load')}</button></div>
  <input type="file" id="imp" accept=".json,application/json" hidden onchange="importJSON(this.files[0])">
  <div class="note">${S.lastBackup ? t('data.last', { d: new Date(S.lastBackup).toLocaleString(loc()) }) : t('data.never')}</div>
  ${localStorage.getItem('konverty-before-currency') ? `<button class="linkbtn" onclick="if(confirm(t('data.undoCurQ'))){S=migrate(JSON.parse(localStorage.getItem('konverty-before-currency')));save();go('home')}">↩︎ ${t('data.undoCur')}</button>` : ''}</div>
  <div class="card"><b>${t('data.export')}</b><div class="btns"><button class="btn" onclick="exportCSV()">${t('data.csv')}</button></div></div>
  ${!S.demo ? `<div class="card"><b>${t('data.reset')}</b><div class="note">${t('data.resetT')}</div><div class="btns"><button class="btn red" onclick="if(confirm(t('data.resetQ'))&&confirm(t('data.resetQ2'))){localStorage.removeItem(KEY);location.reload()}">${t('data.resetBtn')}</button></div></div>` : ''}
  <div class="note center">${t('data.stats', { a: S.tx.length, b: S.funds.length, c: S.cats.length })}</div>`;
function demoOn() { if (S.demo) return; localStorage.setItem(KEY_REAL, JSON.stringify(S)); makeDemo(); save(); toast(t('demo.started')); go('home'); }
function demoOff() { const r = localStorage.getItem(KEY_REAL); S = r ? migrate(JSON.parse(r)) : seed({ setupDone: true }); S.demo = false; localStorage.removeItem(KEY_REAL); save(); toast(t('demo.ended')); go('home'); }
function makeDemo() {
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const keep = { ui: S.ui, game: S.game };
  S = seed({ lang: LANG, currency: S.currency, mode: 'family', setupDone: true }); S.demo = true; S.ui = { ...keep.ui, coach: false }; S.game = { ...S.game, xp: 340, streak: 6, best: 12, lastDay: today(), ach: { first: 1, tx10: 1, tx100: 1, dist: 1, streak3: 1, recon: 1, lesson1: 1 }, read: { 0: 1, 1: 1 } };
  const k = SCALE[S.currency] ?? 0.011, P = x => nice(x * k), fk = key => S.funds.find(f => f.key === key && !f.pid)?.id, ck = key => S.cats.find(c => c.key === key)?.id;
  S.funds.find(f => f.key === 'cushion').start = P(180000); S.funds.find(f => f.key === 'vacation').start = P(25000);
  const td0 = today(), cur = ymOf(td0), N = LANG === 'ru' ? ['Лента', 'Пятёрочка', 'рынок', 'ВкусВилл'] : ['store', 'market', 'supermarket', 'shop'];
  const add = o => S.tx.push({ id: uid(), ts: Date.now() + S.tx.length, note: '', who: '', catId: '', fundId: '', ...o });
  const T = [['groceries', 'food', .97, 13], ['phone', 'phone', 1, 1], ['transport', 'transport', 1.05, 8], ['rent', 'rent', 1, 1], ['household', 'household', .8, 3], ['health', 'meds', .7, 2], ['beauty', 'beauty', .85, 3], ['loan', 'loan', 1, 1], ['fun', 'fun', .9, 3], ['vitamins', 'vitamins', .75, 1], ['restaurant', 'restaurant', 1.32, 6], ['gifts', 'gifts', .5, 1], ['sport', 'gym', 1, 1]];
  const p1 = S.people[0], p2 = S.people[1];
  for (let m = -3; m <= 0; m++) {
    const ym = ymShift(cur, m), last = m === 0 ? +td0.slice(8) : dim(ym), dd = n => `${ym}-${String(clamp(n, 1, last)).padStart(2, '0')}`;
    for (const [d, a, who] of [[dd(1), P(92000 + rnd() * 8000), p1], [dd(5), P(58000), p2]]) if (d <= td0) add({ type: 'income', amount: a, date: d, catId: S.cats.find(c => c.key === 'salary' && c.pid === who.id)?.id || '', who: who.id });
    const { pool } = balances(); if (pool > 0) { D = { amount: String(pool), date: dd(5) > td0 ? td0 : dd(5), catId: '', rows: planDist(pool) }; distCommit(true); }
    for (const [fkey, ckey, mul, cnt] of T) {
      const f = S.funds.find(x => x.key === fkey && !x.pid), share = m === 0 ? last / dim(ym) : 1;
      if (f.lump) { if (m === 0 && last < 10) continue; add({ type: 'expense', amount: Math.round(f.plan * mul), date: dd(fkey === 'rent' ? 3 : 10), fundId: f.id, catId: ck(ckey) }); continue; }
      const total = f.plan * mul * (0.92 + rnd() * 0.16) * share, n = Math.max(1, Math.round(cnt * share)), parts = Array.from({ length: n }, () => 0.5 + rnd()), ps = sum(parts);
      parts.forEach(p => add({ type: 'expense', amount: Math.max(1, Math.round(total * p / ps)), date: dd(1 + Math.floor(rnd() * last)), fundId: f.id, catId: ck(ckey), note: fkey === 'groceries' ? pick(N) : '', who: rnd() > .5 ? p1.id : p2.id }));
    }
    const pc = S.funds.find(f => f.key === 'clothes' && f.pid === p2.id); if (m === -1) add({ type: 'expense', amount: Math.round(pc.plan * .8), date: dd(12), fundId: pc.id, catId: S.cats.find(c => c.key === 'clothes' && c.pid === p2.id)?.id, who: p2.id });
    if (m === -2) add({ type: 'transfer', amount: P(1500), date: dd(20), fundId: fk('fun'), toFundId: fk('restaurant') });
    if (m === -1) add({ type: 'expense', amount: P(38000), date: dd(14), fundId: fk('vacation'), catId: ck('travel') });
  }
  add({ type: 'expense', amount: P(6200), date: ymShift(cur, -1) + '-27', fundId: fk('groceries'), catId: ck('food') });
  const { b, pool } = balances(), total = sum(S.funds, f => b[f.id] || 0) + pool, A = S.accounts;
  A[0].amount = Math.round(total * .3); A[1].amount = Math.round(total * .2); A[2].amount = Math.round(total * .35); A[3].amount = Math.round(total * .05); A[4].amount = Math.round(total * .1) - Math.round(total * .02); A[5].amount = r2(total * .02 / (rateOf('USDT') || 1 / (SCALE.USDT / k)));
  S.debts = [{ id: uid(), dir: 'owe', name: t('demo.debt1'), amount: P(15000), due: addDays(td0, 5), note: '', paid: false }, { id: uid(), dir: 'owed', name: t('demo.debt2'), amount: P(7000), due: addDays(td0, -3), note: '', paid: false }];
  S.reminders = [mkRem('log', 'daily', '21:00', { last: Date.now() }), mkRem('status', 'daily', '12:00', { last: Date.now() }), mkRem('week', 'weekly', '19:00', { last: Date.now() })];
  S.inbox = [{ id: uid(), title: '📊 ' + t('rem.t.status'), body: reminderMsg('status'), view: 'home', ts: Date.now() }];
  S.lastRecon = Date.now() - 20 * 864e5; S.lastBackup = Date.now();
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
async function exportJSON() {
  const text = JSON.stringify(S, null, 1), name = `finpulse-${today()}.json`;
  try { const file = new File([text], name, { type: 'application/json' }); if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'FinPulse' }); else download(name, text, 'application/json'); }
  catch (e) { if (e.name === 'AbortError') return; download(name, text, 'application/json'); }
  S.lastBackup = Date.now(); award('backup'); save(); render(); toast(t('data.saved'));
}
function importJSON(file) {
  if (!file) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!Array.isArray(d.funds) || !Array.isArray(d.tx)) throw 0; if (!confirm(t('data.loadQ', { n: d.tx.length }))) return; S = migrate(d); S.setupDone = true; LANG = S.lang || LANG; setLocale(); save(); go('home'); toast(t('data.loaded')); } catch (e) { alert(t('data.bad')); } };
  r.readAsText(file);
}
function exportCSV(from, to) {
  const T = { expense: t('tx.expense'), income: t('tx.income'), alloc: t('tx.alloc'), transfer: t('tx.transfer') };
  const rows = [[t('tx.date'), t('cats.type'), t('debt.amount') + ' (' + S.currency + ')', t('rep.fund'), t('tx.to'), t('tx.cat'), t('tx.who'), t('tx.note')]];
  S.tx.filter(x => !from || (x.date >= from && x.date <= to)).sort((a, b) => a.date.localeCompare(b.date)).forEach(x => rows.push([x.date, T[x.type], String(x.amount).replace('.', ','), fname(fundById(x.fundId)), x.toFundId ? fname(fundById(x.toFundId)) : '', cname(catById(x.catId)), pname(x.who) || x.who || '', x.note || '']));
  download(`finpulse-${from ? from + '_' + to : 'all'}.csv`, '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n'), 'text/csv');
}
VIEWS.help = () => [1, 2, 3, 4, 5, 6, 7, 8].map(i => `<div class="card"><b>${t('help.' + i + 't')}</b><p class="note">${t('help.' + i)}</p></div>`).join('') + `<button class="btn pri" onclick="startTour()">🧭 ${t('set.tour')}</button>`;

/* ================= Мастер первого запуска ================= */
let WZ = null;
function openWizard(edit) {
  WZ = { step: edit ? 1 : 0, edit: !!edit, lang: LANG, mode: S.mode || 'family', people: (edit ? S.people : defPeople('family')).map(p => ({ ...p })), currency: S.currency };
  drawWizard();
}
function drawWizard() {
  const w = WZ, el = $('#wizard'); el.classList.add('on');
  const steps = w.edit ? [1, 2] : [0, 1, 2, 3, 4];
  const dots = `<div class="wdots">${steps.map(s => `<i class="${s === w.step ? 'on' : s < w.step ? 'done' : ''}"></i>`).join('')}</div>`;
  let h = '';
  if (w.step === 0) h = `<div class="wlogo"><img src="icons/icon-192.png" alt=""></div><h2 class="wt">FinPulse</h2><p class="wsub">${t('wz.lang')}</p>
    <div class="wlist">${Object.entries(LANGS).map(([k, n]) => `<button class="witem ${k === LANG ? 'on' : ''}" onclick="LANG='${k}';setLocale();WZ.lang='${k}';WZ.currency=LANG_CUR['${k}'];WZ.people=defPeople(WZ.mode);drawWizard()">${n}</button>`).join('')}</div>
    <button class="btn pri" onclick="WZ.step=1;drawWizard()">${t('next')}</button>`;
  if (w.step === 1) h = `<h2 class="wt">${t('wz.modeQ')}</h2><p class="wsub">${t('wz.modeSub')}</p>
    <button class="wcard ${w.mode === 'solo' ? 'on' : ''}" onclick="WZ.mode='solo';WZ.people=WZ.people.slice(0,1);WZ.people[0].role='me';drawWizard()"><span>🙋</span><div><b>${t('wz.solo')}</b><small>${t('wz.soloT')}</small></div></button>
    <button class="wcard ${w.mode === 'family' ? 'on' : ''}" onclick="WZ.mode='family';if(WZ.people.length<2)WZ.people.push({id:uid(),name:'',role:'wife'});drawWizard()"><span>👨‍👩‍👧</span><div><b>${t('wz.family')}</b><small>${t('wz.familyT')}</small></div></button>
    <div class="btns">${!w.edit ? `<button class="btn" onclick="WZ.step=0;drawWizard()">${t('back')}</button>` : `<button class="btn" onclick="closeWizard()">${t('cancel')}</button>`}<button class="btn pri" onclick="WZ.step=2;drawWizard()">${t('next')}</button></div>`;
  if (w.step === 2) h = `<h2 class="wt">${w.mode === 'solo' ? t('wz.nameQ') : t('wz.whoQ')}</h2><p class="wsub">${w.mode === 'solo' ? t('wz.nameSub') : t('wz.whoSub')}</p>
    ${w.people.map((p, i) => `<div class="wperson"><input class="inp" placeholder="${t('wz.namePh')}" value="${esc(p.name)}" oninput="WZ.people[${i}].name=this.value">
      ${i === 0 ? `<span class="wrole">${t('role.me')}</span>` : `<select class="inp" onchange="WZ.people[${i}].role=this.value">${ROLES.filter(r => r !== 'me').map(r => `<option value="${r}" ${p.role === r ? 'selected' : ''}>${roleName(r)}</option>`).join('')}</select><button class="btn sm" onclick="WZ.people.splice(${i},1);drawWizard()">✕</button>`}</div>`).join('')}
    ${w.mode === 'family' ? `<button class="linkbtn" onclick="WZ.people.push({id:uid(),name:'',role:'son'});drawWizard()">+ ${t('wz.addPerson')}</button>` : ''}
    <div class="btns"><button class="btn" onclick="WZ.step=1;drawWizard()">${t('back')}</button><button class="btn pri" onclick="wzPeopleNext()">${w.edit ? t('save') : t('next')}</button></div>`;
  if (w.step === 3) h = `<h2 class="wt">${t('wz.curQ')}</h2><p class="wsub">${t('wz.curSub')}</p><select class="inp" onchange="WZ.currency=this.value">${curOptions(w.currency)}</select>
    <div class="btns"><button class="btn" onclick="WZ.step=2;drawWizard()">${t('back')}</button><button class="btn pri" onclick="wzFinish()">${t('next')}</button></div>`;
  if (w.step === 4) h = `<div class="wlogo big">🎉</div><h2 class="wt">${t('wz.ready')}</h2><p class="wsub">${t('wz.readySub')}</p>
    <button class="wcard on" onclick="closeWizard();startTour()"><span>🧭</span><div><b>${t('wz.tour')}</b><small>${t('wz.tourT')}</small></div></button>
    <button class="wcard" onclick="closeWizard();demoOn()"><span>🎬</span><div><b>${t('wz.demo')}</b><small>${t('wz.demoT')}</small></div></button>
    <button class="wcard" onclick="closeWizard();go('funds')"><span>✍️</span><div><b>${t('wz.own')}</b><small>${t('wz.ownT')}</small></div></button>`;
  el.innerHTML = `<div class="wbox">${dots}${h}</div>`;
}
function wzPeopleNext() {
  const w = WZ; w.people.forEach((p, i) => { p.name = (p.name || '').trim(); });
  if (w.people.some(p => !p.name)) return toast(t('wz.errName'));
  if (w.edit) {
    // Обновляем людей; для новых участников создаём личные фонды
    const old = new Set(S.people.map(p => p.id)); S.mode = w.mode; S.people = w.people;
    for (const p of w.people.filter(p => !old.has(p.id))) for (const [key, emo] of [['clothes', '👕'], ['personal', '🎯'], ['tech', '💻']]) S.funds.push({ id: uid(), key, name: '', pid: p.id, group: 'personal', plan: 0, start: 0, pct: 0, capMult: 0, goal: 0, emoji: emo, color: '', archived: false, cushion: false, lump: false, showPct: false, showToday: false, notify: defNotify(), hit: {} });
    save(); closeWizard(); render(); return toast(t('saved'));
  }
  w.step = 3; drawWizard();
}
function wzFinish() {
  const w = WZ, keep = S.tx.length ? S : null;
  if (!keep) S = seed({ lang: w.lang, mode: w.mode, people: w.people, currency: w.currency });
  S.setupDone = true; S.lang = w.lang; S.lastOpen = Date.now(); save(); w.step = 4; drawWizard(); render();
}
function closeWizard() { $('#wizard').classList.remove('on'); $('#wizard').innerHTML = ''; }

/* ================= Обучение (подсказки поверх интерфейса) ================= */
const TOUR = [
  { v: 'home', sel: '.hero', k: 'tour.1' }, { v: 'home', sel: '.status', k: 'tour.2' }, { v: 'home', sel: '.grid', k: 'tour.3' },
  { v: 'home', sel: '#fab', k: 'tour.4' }, { v: 'dist', sel: '#tabs button:nth-child(3)', k: 'tour.5' }, { v: 'report', sel: '#tabs button:nth-child(4)', k: 'tour.6' },
  { v: 'more', sel: '#tabs button:nth-child(5)', k: 'tour.7' }, { v: 'home', sel: '#app', k: 'tour.8' },
];
let TI = -1;
function startTour() { closeSheet(); TI = 0; S.ui.coach = false; save(); tourStep(); }
function tourStep() {
  const s = TOUR[TI], el0 = $('#coach'); if (!s) return endTour(true);
  if (view !== s.v) go(s.v);
  setTimeout(() => {
    const tg = $(s.sel); if (!tg) { TI++; return tourStep(); }
    tg.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = tg.getBoundingClientRect(), pad = 6, below = r.bottom < innerHeight * 0.55;
    el0.classList.add('on');
    el0.innerHTML = `<button class="cskip" onclick="endTour()">${t('tour.skip')}</button>
      <div class="chole" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${Math.min(r.height, innerHeight * 0.6) + pad * 2}px"></div>
      <div class="ctip" style="${below ? `top:${Math.min(r.bottom + 14, innerHeight - 220)}px` : `bottom:${Math.max(innerHeight - r.top + 14, 20)}px`}">
        <div class="cstep">${TI + 1} / ${TOUR.length}</div><div>${t(s.k)}</div>
        <div class="btns">${TI > 0 ? `<button class="btn sm" onclick="TI--;tourStep()">${t('back')}</button>` : ''}<button class="btn sm pri" onclick="TI++;tourStep()">${TI === TOUR.length - 1 ? t('tour.done') : t('next')}</button></div></div>`;
  }, 120);
}
function endTour(done) { $('#coach').classList.remove('on'); $('#coach').innerHTML = ''; TI = -1; go('home'); if (done) { addXP(20, true); award('tour'); } }

/* ================= Шторка, окна, тосты, жесты ================= */
function openSheet(html) {
  $('#sheetBody').innerHTML = `<div class="sgrab"><span></span><button class="sclose" onclick="closeSheet()" aria-label="close">✕</button></div>` + html;
  $('#sheet').classList.add('on'); document.body.classList.add('noscroll');
}
function closeSheet() { $('#sheet').classList.remove('on'); document.body.classList.remove('noscroll'); $('#sheetBody').style.transform = ''; }
// Шторку можно смахнуть вниз за верхнюю полоску
(() => {
  let sy = null, dy = 0; const b = () => $('#sheetBody');
  document.addEventListener('touchstart', e => { const g = e.target.closest('.sgrab'); if (g || (e.target.closest('#sheetBody') && b().scrollTop <= 0 && e.target.closest('h3'))) { sy = e.touches[0].clientY; dy = 0; } }, { passive: true });
  document.addEventListener('touchmove', e => { if (sy === null) return; dy = Math.max(0, e.touches[0].clientY - sy); b().style.transform = `translateY(${dy}px)`; }, { passive: true });
  document.addEventListener('touchend', () => { if (sy === null) return; sy = null; if (dy > 90) closeSheet(); else b().style.transform = ''; });
})();
const MQ = [];
function modal(m) {
  MQ.push(m); if (MQ.length > 1) return; showModal();
}
function showModal() {
  const m = MQ[0]; if (!m) return; const el = $('#modal');
  el.innerHTML = `<div class="mbox ${m.warn ? 'warn' : ''}"><div class="memo">${m.emoji || '✨'}</div><div class="mt">${m.title || ''}</div><div class="mx">${m.text || ''}</div>
    <div class="btns">${m.btn ? `<button class="btn" onclick="closeModal();${m.btn[1]}">${m.btn[0]}</button>` : ''}<button class="btn pri" onclick="closeModal()">${t('ok')}</button></div></div>`;
  el.classList.add('on'); if (m.confetti) confetti();
}
function closeModal() { $('#modal').classList.remove('on'); MQ.shift(); if (MQ.length) setTimeout(showModal, 200); }
function confetti() {
  const c = document.createElement('div'); c.className = 'confetti';
  c.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;background:${PALETTE[1 + Math.floor(Math.random() * 12)]};animation-delay:${Math.random() * .4}s;animation-duration:${1.6 + Math.random()}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
}
function toast(m, ms = 2200) { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('on'), ms); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) closeModal(); else closeSheet(); } });
// Запрет масштабирования двойным тапом и щипком
let _lastTouch = 0;
document.addEventListener('touchend', e => { const n = Date.now(); if (n - _lastTouch < 350 && !e.target.closest('input,textarea,select')) e.preventDefault(); _lastTouch = n; }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
// Свайпы: от левого края / вправо — назад из подраздела; влево-вправо — между вкладками
(() => {
  let x0, y0, tm, edge;
  document.addEventListener('touchstart', e => {
    x0 = null; if (e.touches.length > 1 || DR || $('#sheet').classList.contains('on') || $('#wizard').classList.contains('on') || $('#coach').classList.contains('on') || $('#modal').classList.contains('on')) return;
    if (e.target.closest('input,select,textarea,.noswipe,.chips,.scroll,.cols,.sw-row,.bg-row,[data-drag]')) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; tm = Date.now(); edge = x0 < 28;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 == null || DR) return; const t1 = e.changedTouches[0], dx = t1.clientX - x0, dy = t1.clientY - y0; x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - tm > 700) return;
    const rtl = LANG === 'ar', fwd = rtl ? dx > 0 : dx < 0;
    if (SUB[view]) { if (!fwd || edge) goBack(); return; }
    const i = TABS.indexOf(view), j = i + (fwd ? 1 : -1);
    if (i >= 0 && j >= 0 && j < TABS.length) go(TABS[j], fwd ? 1 : -1);
  }, { passive: true });
})();

/* ================= Обновления ================= */
if ('serviceWorker' in navigator) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded || $('#sheet').classList.contains('on')) return; reloaded = true; location.reload(); });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update(); registerPeriodic(); }).catch(() => {}));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => {}); });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.view && VIEWS[e.data.view]) go(e.data.view); });
}
async function checkUpdate() {
  toast(t('upd.check'));
  try {
    const r = await fetch('app.js?check=' + Date.now(), { cache: 'no-store' }), v = ((await r.text()).match(/APP_VERSION = '([^']+)'/) || [])[1];
    if (v && v !== APP_VERSION) { toast(t('upd.found', { v })); const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); const ks = await caches.keys(); await Promise.all(ks.filter(k => k !== 'finpulse-meta').map(k => caches.delete(k))); setTimeout(() => location.reload(), 800); }
    else toast(t('upd.latest', { v: APP_VERSION }));
  } catch (e) { toast(t('err.offline')); }
}

/* ================= Старт ================= */
{ const h = location.hash.slice(1); if (VIEWS[h]) view = h; }
S.lastOpen = Date.now(); save();
render();
if (!S.setupDone) openWizard(false);
else gameTick();
setInterval(() => checkReminders(), 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { S.lastOpen = Date.now(); save(); checkReminders(); if (view === 'home' && !$('#sheet').classList.contains('on')) render(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => S.ui.theme === 'auto' && applyVisual());
if (navigator.storage?.persist) navigator.storage.persist();
if (S.accounts.some(a => a.currency !== S.currency) && Date.now() - (S.ratesAt || 0) > 864e5 && navigator.onLine) refreshRates(true);
