'use strict';
/* FinPulse 4.1 — отчёты (структура, динамика, остатки, доходы и расходы), план с бюджетами, счета по группам */
const I18N5 = `
rp.dyn¦Динамика¦Dynamics¦Dinámica¦Динаміка¦Dinamik¦الحركة¦趋势
rp.bal¦Остатки¦Balances¦Saldos¦Залишки¦Bakiyeler¦الأرصدة¦余额
h.struct¦Из чего складываются расходы или доходы. Нажмите на сектор или строку.¦What your spending or income consists of. Tap a slice or a row.¦De qué se componen tus gastos o ingresos. Toca un sector o fila.¦З чого складаються витрати чи доходи. Натисніть сектор або рядок.¦Gider veya gelirin neden oluştuğu. Dilime ya da satıra dokun.¦مما تتكون مصاريفك أو دخلك. اضغط على قطاع أو سطر.¦支出或收入的构成。点击扇区或行。
h.dyn¦Как расходы или доходы меняются со временем. Нажмите на столбец, чтобы увидеть день.¦How spending or income changes over time. Tap a column for details.¦Cómo cambian gastos o ingresos. Toca una columna para ver el día.¦Як витрати чи доходи змінюються. Натисніть стовпець.¦Gider veya gelirin değişimi. Ayrıntı için sütuna dokun.¦كيف تتغير المصاريف أو الدخل. اضغط على عمود للتفاصيل.¦收支随时间的变化。点击柱子看详情。
h.bal¦Как менялись остатки: росли ли накопления и когда были крупные траты.¦How balances changed: did savings grow and when were big expenses.¦Cómo cambiaron los saldos: si creció el ahorro y cuándo hubo grandes gastos.¦Як мінялися залишки: чи росли заощадження й коли були великі витрати.¦Bakiyelerin değişimi: birikim arttı mı, büyük harcamalar ne zaman.¦كيف تغيرت الأرصدة: هل نمت المدخرات ومتى حدثت نفقات كبيرة.¦余额变化：储蓄是否增长、何时有大额支出。
h.flow¦Сколько удаётся откладывать и когда расходы обгоняют доходы.¦How much you save and when spending overtakes income.¦Cuánto ahorras y cuándo el gasto supera al ingreso.¦Скільки вдається відкладати й коли витрати обганяють доходи.¦Ne kadar birikiyor ve gider geliri ne zaman geçiyor.¦كم تدخر ومتى تتجاوز المصاريف الدخل.¦能存多少、何时入不敷出。
r5.period¦Период¦Period¦Periodo¦Період¦Dönem¦الفترة¦周期
r5.filter¦Фильтр¦Filter¦Filtro¦Фільтр¦Filtre¦تصفية¦筛选
r5.inc¦Включить¦Include¦Incluir¦Включити¦Dahil et¦تضمين¦包含
r5.exc¦Исключить¦Exclude¦Excluir¦Виключити¦Hariç tut¦استبعاد¦排除
r5.reset¦Сбросить¦Reset¦Restablecer¦Скинути¦Sıfırla¦إعادة ضبط¦重置
r5.apply¦Применить¦Apply¦Aplicar¦Застосувати¦Uygula¦تطبيق¦应用
r5.q¦Квартал¦Quarter¦Trimestre¦Квартал¦Çeyrek¦ربع سنة¦季度
r5.y¦Год¦Year¦Año¦Рік¦Yıl¦سنة¦年
r5.own¦Свой период¦Custom¦Personalizado¦Свій період¦Özel¦مخصص¦自定义
r5.from¦С¦From¦Desde¦Від¦Başlangıç¦من¦从
r5.to¦По¦To¦Hasta¦До¦Bitiş¦إلى¦到
r5.days¦Дни¦Days¦Días¦Дні¦Günler¦أيام¦按天
r5.weeks¦Недели¦Weeks¦Semanas¦Тижні¦Haftalar¦أسابيع¦按周
r5.months¦Месяцы¦Months¦Meses¦Місяці¦Aylar¦أشهر¦按月
r5.allE¦Все расходы¦All expenses¦Todos los gastos¦Усі витрати¦Tüm giderler¦كل المصاريف¦全部支出
r5.allI¦Все доходы¦All income¦Todos los ingresos¦Усі доходи¦Tüm gelirler¦كل الدخل¦全部收入
r5.one¦Одна линия¦One line¦Una línea¦Одна лінія¦Tek çizgi¦خط واحد¦单线
r5.byF¦По фондам¦By fund¦Por fondos¦За фондами¦Fonlara göre¦حسب الصناديق¦按基金
r5.byA¦По счетам¦By account¦Por cuentas¦За рахунками¦Hesaplara göre¦حسب الحسابات¦按账户
r5.ops¦Все операции¦All transactions¦Todos los movimientos¦Усі операції¦Tüm işlemler¦كل العمليات¦全部流水
r5.sum¦Всего¦Total¦Total¦Усього¦Toplam¦الإجمالي¦合计
r5.goals¦Цели¦Goals¦Metas¦Цілі¦Hedefler¦الأهداف¦目标
r5.bud¦Бюджеты¦Budgets¦Presupuestos¦Бюджети¦Bütçeler¦الميزانيات¦预算
r5.left¦Остаётся {m}¦{m} left¦Quedan {m}¦Залишається {m}¦{m} kaldı¦بقي {m}¦还剩 {m}
r5.perM¦{a} / месяц¦{a} / month¦{a} / mes¦{a} / місяць¦{a} / ay¦{a} / شهر¦{a} / 月
r5.newGoal¦Новая цель¦New goal¦Nueva meta¦Нова ціль¦Yeni hedef¦هدف جديد¦新目标
r5.track¦Фонд, в котором копим¦Fund to save in¦Fondo para ahorrar¦Фонд, у якому накопичуємо¦Birikim fonu¦صندوق الادخار¦存入的基金
r5.newFund¦+ новый фонд¦+ new fund¦+ fondo nuevo¦+ новий фонд¦+ yeni fon¦+ صندوق جديد¦+ 新基金
r5.rmGoal¦Убрать цель (фонд и деньги останутся)¦Remove goal (fund and money stay)¦Quitar meta (el fondo queda)¦Прибрати ціль (фонд залишиться)¦Hedefi kaldır (fon kalır)¦إزالة الهدف (يبقى الصندوق)¦移除目标（基金保留）
r5.type¦Вид счёта¦Account type¦Tipo de cuenta¦Вид рахунку¦Hesap türü¦نوع الحساب¦账户类型
at.cash¦Наличные¦Cash¦Efectivo¦Готівка¦Nakit¦نقد¦现金
at.card¦Банковские карты¦Bank cards¦Tarjetas¦Банківські картки¦Banka kartları¦بطاقات بنكية¦银行卡
at.save¦Накопления¦Savings¦Ahorros¦Заощадження¦Birikimler¦مدخرات¦储蓄
at.inv¦Инвестиции и крипта¦Investments & crypto¦Inversiones y cripto¦Інвестиції та крипта¦Yatırım ve kripto¦استثمار وعملات¦投资与加密
at.other¦Другое¦Other¦Otros¦Інше¦Diğer¦أخرى¦其他
`;
{ const L = ['ru', 'en', 'es', 'uk', 'tr', 'ar', 'zh']; for (const l of I18N5.split('\n')) { const p = l.replace(/\r$/, '').split('¦'); if (p.length === 8) L.forEach((x, i) => I18N[x][p[0]] = p[i + 1]); } }

/* ---------- Период, фильтр ---------- */
const RP = { kind: 'month', from: monthRange(ymOf(today()))[0], to: monthRange(ymOf(today()))[1], type: 'expense', by: 'funds', gran: 'day', pick: null, bal: 'one', f: { mode: 'inc', funds: [], cats: [], people: [] } };
REP.tab = 'struct';
function setPeriod(k, a) {
  a = a || RP.from; RP.kind = k; RP.pick = null; const ym = ymOf(a), y = a.slice(0, 4);
  [RP.from, RP.to] = k === 'day' ? [a, a] : k === 'week' ? [weekStart(a), addDays(weekStart(a), 6)] : k === 'month' ? monthRange(ym) : k === 'q' ? (() => { const m = Math.floor((+ym.slice(5) - 1) / 3) * 3 + 1, s = y + '-' + String(m).padStart(2, '0'); return [s + '-01', monthRange(ymShift(s, 2))[1]]; })() : k === 'y' ? [y + '-01-01', y + '-12-31'] : [RP.from, RP.to];
  if (k === 'y') RP.gran = 'month'; else if (k === 'q') RP.gran = 'week'; else RP.gran = 'day';
  REP.anchor = RP.from; if (['day', 'week', 'month'].includes(k)) REP.period = k;
}
function periodLabel() { return RP.kind === 'month' ? ymLabel(ymOf(RP.from)) : RP.kind === 'y' ? RP.from.slice(0, 4) : RP.from === RP.to ? dateLabel(RP.from) : dateLabel(RP.from) + ' – ' + dateLabel(RP.to); }
function strip() {
  const cur = ymOf(today()); let list = [];
  if (RP.kind === 'month') { const lim = cur > ymOf(RP.from) ? cur : ymOf(RP.from); for (let k = -17; k <= 0; k++) list.push([ymShift(lim, k) + '-01', cap1(monthName(ymShift(lim, k))) + (ymShift(lim, k).slice(0, 4) !== cur.slice(0, 4) ? ' ' + ymShift(lim, k).slice(2, 4) : '')]); if (!list.some(x => x[0] === RP.from)) list.unshift([RP.from, periodLabel()]); }
  else list = [[RP.from, periodLabel()]];
  const shift = RP.kind !== 'own' && RP.kind !== 'month', st = { day: 1, week: 7 };
  return `<div class="pstrip noswipe"><button class="pill2" onclick="openPeriod()">${t('r5.period')} ›</button><div class="scroll2">${shift ? `<button onclick="moveP(-1)">‹</button>` : ''}${list.map(([d, n]) => `<button class="${d === RP.from ? 'on' : ''}" onclick="setPeriod('${RP.kind}','${d}');render()">${n}</button>`).join('')}${shift ? `<button onclick="moveP(1)">›</button>` : ''}</div></div>`;
}
function moveP(k) { const n = { day: () => addDays(RP.from, k), week: () => addDays(RP.from, 7 * k), q: () => ymShift(ymOf(RP.from), 3 * k) + '-01', y: () => ymShift(ymOf(RP.from), 12 * k) + '-01' }[RP.kind]; if (n) { setPeriod(RP.kind, n()); render(); } }
function openPeriod() {
  openSheet(`<h3>${t('r5.period')}</h3><div class="list">${[['day', 'rep.day'], ['week', 'rep.week'], ['month', 'rep.month'], ['q', 'r5.q'], ['y', 'r5.y']].map(([k, n]) => `<button class="item" onclick="setPeriod('${k}',today());closeSheet();render()"><div class="mid">${t(n)}</div>${RP.kind === k ? '✓' : ''}</button>`).join('')}</div>
  <div class="h3s">${t('r5.own')}</div><div class="row2"><label class="f"><span>${t('r5.from')}</span><input id="pf" type="date" class="inp" value="${RP.from}"></label><label class="f"><span>${t('r5.to')}</span><input id="pt" type="date" class="inp" value="${RP.to}"></label></div>
  <button class="btn pri" onclick="ownPeriod()">${t('r5.apply')}</button>`);
}
function ownPeriod() { let a = $('#pf').value, b = $('#pt').value; if (!a || !b) return toast(t('tx.errDate')); if (a > b) [a, b] = [b, a]; RP.kind = 'own'; RP.from = a; RP.to = b; RP.pick = null; const n = daysBetween(a, b); RP.gran = n > 180 ? 'month' : n > 45 ? 'week' : 'day'; closeSheet(); render(); }
const fCount = () => RP.f.funds.length + RP.f.cats.length + RP.f.people.length;
function fOk(x) {
  const f = RP.f, m = [f.funds.length ? f.funds.includes(x.fundId) : null, f.cats.length ? f.cats.includes(x.catId) : null, f.people.length ? f.people.includes(x.who) : null].filter(v => v !== null);
  return !m.length || (f.mode === 'inc' ? m.every(Boolean) : !m.some(Boolean));
}
function openFilter() {
  const ch = (k, id, n) => `<button class="chip ${RP.f[k].includes(id) ? 'on' : ''}" onclick="RP.f.${k}=RP.f.${k}.includes('${id}')?RP.f.${k}.filter(x=>x!=='${id}'):[...RP.f.${k},'${id}'];this.classList.toggle('on')">${esc(n)}</button>`;
  openSheet(`<h3>${t('r5.filter')}</h3><div class="seg">${['inc', 'exc'].map(m => `<button class="${RP.f.mode === m ? 'on' : ''}" onclick="RP.f.mode='${m}';openFilter()">${t('r5.' + m)}</button>`).join('')}</div>
  <div class="h3s">${t('rp.s.funds')}</div><div class="chips">${active().map(f => ch('funds', f.id, ffull(f))).join('')}</div><div class="h3s">${t('rp.s.cats')}</div><div class="chips">${S.cats.map(c => ch('cats', c.id, cname(c))).join('')}</div><div class="h3s">${t('rp.s.people')}</div><div class="chips">${ch('people', '', t('tx.common'))}${S.people.map(p => ch('people', p.id, p.name)).join('')}</div>
  <div class="btns"><button class="btn" onclick="RP.f={mode:'inc',funds:[],cats:[],people:[]};closeSheet();render()">${t('r5.reset')}</button><button class="btn pri" onclick="RP.pick=null;closeSheet();render()">${t('r5.apply')}</button></div>`);
}
const psel = (k, opts) => `<select class="pill2" onchange="RP.${k}=this.value;RP.pick=null;render()">${opts.map(([v, n]) => `<option value="${v}" ${RP[k] === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const fBtn = () => `<button class="pill2 ${fCount() ? 'on' : ''}" onclick="openFilter()">☰${fCount() ? ' ' + fCount() : ''}</button>`;
const tSel = () => psel('type', [['expense', t('rep.exp')], ['income', t('rep.inc')]]);
const bySel = () => psel('by', ['funds', 'cats', 'groups', 'items', 'people'].map(b => [b, t('rp.s.' + b)]));
const gSel = () => psel('gran', [['day', t('r5.days')], ['week', t('r5.weeks')], ['month', t('r5.months')]]);
const hint = k => S.ui['h_' + k] ? '' : `<div class="hintc"><span>${t('h.' + k)}</span><button class="x" onclick="S.ui.h_${k}=1;save();render()">✕</button></div>`;

/* ---------- Данные ---------- */
const txIn = (a, z, type = RP.type) => S.tx.filter(x => x.type === type && x.date >= a && x.date <= z && fOk(x));
/** Разбивка операций по выбранной группировке: [{k,n,e,c,v,plan}] */
function slices(txs) {
  const m = {}, add = (k, n, e, c, v) => { (m[k] ||= { k, n, e, c, v: 0 }).v += v; };
  for (const x of txs) {
    const f = fundById(x.fundId), v = +x.amount;
    if (RP.by === 'items' && x.type === 'expense') { let d = 0; for (const q of x.items || []) { const n = itemLabel(f, q.i); add('i:' + n, n, f?.emoji, '', q.a); d += q.a; } if (v - d > .009) add('i:', t('it.none'), '▫️', '#64748b', v - d); }
    else if (RP.by === 'cats' || (x.type === 'income' && ['funds', 'items', 'groups'].includes(RP.by))) { const c = catById(x.catId); add('c:' + (x.catId || ''), cname(c) || t('tx.noCat'), x.type === 'income' ? '💵' : fundById(c?.fundId)?.emoji || '🏷️', '', v); }
    else if (RP.by === 'groups') { const g = G(f?.group); add('g:' + g?.id, gname(g), g?.emoji, g?.color, v); }
    else if (RP.by === 'people') add('p:' + (x.who || ''), pname(x.who) || x.who || t('tx.common'), '🙂', '', v);
    else add('f:' + x.fundId, fname(f), f?.emoji, f?.color, v);
  }
  const r = Object.values(m).sort((a, b) => b.v - a.v);
  r.forEach(s => { if (!s.c) { const i = s.k[0] === 'f' ? S.funds.findIndex(f => 'f:' + f.id === s.k) : r.indexOf(s); s.c = COL[(Math.max(0, i) * 5) % COL.length]; } });
  return r;
}
const planOfKey = (k, a, z) => k[0] === 'f' ? planFor(fundById(k.slice(2)), a, z) : k[0] === 'g' ? sum(planFunds().filter(f => f.group === k.slice(2)), f => planFor(f, a, z)) : 0;
function buckets(a, z, g) {
  const r = []; let d = a;
  while (d <= z && r.length < 400) { let e = g === 'day' ? d : g === 'week' ? addDays(weekStart(d), 6) : monthRange(ymOf(d))[1]; if (e > z) e = z; r.push({ a: d, z: e, l: g === 'month' ? monthShort(+d.slice(5, 7) - 1) : dateLabel(d) }); d = addDays(e, 1); }
  return r;
}
function ticks(mx, mn = 0) { const R = mx - mn || 1, p = Math.pow(10, Math.floor(Math.log10(R / 3))), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => R / k <= 4) || R, o = []; for (let v = Math.ceil(mn / s) * s; v <= mx + s * .001; v += s) o.push(Math.abs(v) < s * 1e-6 ? 0 : v); return o; }
const lrow = (s, o = {}) => `<button class="lr ${o.dim ? 'dim' : ''}" ${o.on ? `onclick="${o.on}"` : ''}><span class="le" ${s.c ? `style="background:color-mix(in srgb,${s.c} 28%,var(--card2))"` : ''}>${esc(s.e || 'Σ')}</span><span class="lm"><span class="lt"><span>${esc(s.n)}</span><b class="${o.cls || ''}">${o.txt ?? money(s.v)}</b></span>${o.bar !== undefined ? `<span class="lb"><i class="${o.bar > 100.5 ? 'over' : ''}" style="width:${clamp(o.bar, 0, 100)}%"></i>${o.tick !== undefined ? `<u style="inset-inline-start:${o.tick}%"></u>` : ''}</span>` : ''}${o.sub ? `<small>${o.sub}</small>` : ''}</span></button>`;
function listRows(rows, tot) {
  const pl = RP.type === 'expense', P = pl && !fCount() ? sum(planFunds(), f => planFor(f, RP.from, RP.to)) : 0;
  return `<div class="card">${lrow({ n: t(pl ? 'r5.allE' : 'r5.allI'), e: 'Σ', v: tot }, { bar: P ? tot / P * 100 : undefined, on: 'openOps()' })}</div><div class="card">${rows.map(s => { const p = pl ? planOfKey(s.k, RP.from, RP.to) : 0; return lrow(s, { bar: p ? s.v / p * 100 : tot ? s.v / tot * 100 : 0, sub: p ? `${Math.round(s.v / p * 100)}% · ${money(p)}` : `${Math.round(s.v / (tot || 1) * 100)}%`, on: `openDetail('${encodeURIComponent(s.k).replace(/'/g, '%27')}')` }); }).join('') || `<div class="empty">${t('rep.noExp')}</div>`}</div>`;
}

/* ---------- Вкладки ---------- */
function bigDonut(rows, tot) {
  if (!tot) return `<div class="empty"><div class="e">📭</div>${t('rep.noExp')}</div>`;
  let a0 = 0; const P = (r, a) => [150 + r * Math.sin(a), 150 - r * Math.cos(a)], sel = rows.find(s => s.k === RP.pick);
  const arcs = rows.map((s, i) => {
    const p = s.v / tot, a1 = a0 + Math.min(p, .9999) * 2 * Math.PI, R = s === sel ? 146 : 134, [x0, y0] = P(R, a0), [x1, y1] = P(R, a1), [x2, y2] = P(72, a1), [x3, y3] = P(72, a0), big = a1 - a0 > Math.PI ? 1 : 0, [tx, ty] = P(104, (a0 + a1) / 2); a0 += p * 2 * Math.PI;
    return `<g onclick="RP.pick=RP.pick===RPK[${i}]?null:RPK[${i}];render()"><path d="M${x0} ${y0}A${R} ${R} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A72 72 0 ${big} 0 ${x3} ${y3}Z" fill="${s.c}" stroke="var(--card)" stroke-width="1.5"/>${p > .045 ? `<text x="${tx}" y="${ty + 4}">${NF.format(Math.round(p * 1000) / 10)}%</text>` : ''}</g>`;
  }).join('');
  RPK = rows.map(s => s.k);
  return `<div class="bd"><svg viewBox="0 0 300 300">${arcs}</svg><div class="bdc"><small>${sel ? esc(sel.n) : t('r5.sum')}</small><b>${money(sel ? sel.v : tot)}</b>${sel ? `<small>${NF.format(Math.round(sel.v / tot * 1000) / 10)}%</small>` : ''}</div></div>${sel ? lrow(sel, { on: `openDetail('${encodeURIComponent(sel.k).replace(/'/g, '%27')}')`, sub: t('r5.ops') + ' ›' }) : ''}`;
}
let RPK = [];
/** Столбцы из цветных частей; нажатие выбирает столбец */
function stackBars(bs, pick, fn) {
  const mx = Math.max(1, ...bs.map(b => b.t)), tk = ticks(mx), top = Math.max(mx, tk.at(-1) || 1), n = bs.length, every = Math.max(1, Math.ceil(n / 6));
  return `<div class="sb noswipe"><div class="sby">${tk.map(v => `<span style="bottom:${v / top * 100}%"><em>${short(v || 0)}</em></span>`).join('')}</div><div class="sbx">${bs.map((b, i) => `<button class="${i === pick ? 'on' : ''}" onclick="${fn}(${i})"><span class="st" style="height:${b.t / top * 100}%">${b.s.map(s => `<i style="flex:${s.v};background:${s.c}"></i>`).join('')}</span></button>`).join('')}</div><div class="sbl">${bs.map((b, i) => `<span>${i % every === 0 ? b.l : ''}</span>`).join('')}</div></div>`;
}
function dynPick(i) { RP.pick = RP.pick === i ? null : i; render(); }
/** Плавные линии без выбросов (монотонная кубическая интерполяция) */
function smooth(p) {
  const n = p.length; if (n < 2) return n ? `M${p[0][0]} ${p[0][1]}h0` : ''; const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  let s = `M${p[0][0]} ${p[0][1]}`; for (let i = 0; i < n - 1; i++) { const h = (p[i + 1][0] - p[i][0]) / 3; s += `C${p[i][0] + h} ${p[i][1] + m[i] * h} ${p[i + 1][0] - h} ${p[i + 1][1] - m[i + 1] * h} ${p[i + 1][0]} ${p[i + 1][1]}`; } return s;
}
function curves(series, labels, o = {}) {
  const all = series.flatMap(s => s.v), mx = Math.max(...all, o.zero ? 0 : -Infinity), mn = Math.min(...all, o.zero ? 0 : Infinity), pad = (mx - mn || Math.abs(mx) || 1) * .06, hi = mx + pad, lo = o.zero && mn >= 0 ? 0 : mn - pad, W = 320, H = 190, n = labels.length, X = i => n > 1 ? i / (n - 1) * W : W / 2, Y = v => H - (v - lo) / (hi - lo || 1) * H, id = CH.push({ series, labels }) - 1, every = Math.max(1, Math.ceil(n / 5));
  return `<div class="chart cv noswipe" onpointermove="chTip(event,${id},this)" onpointerdown="chTip(event,${id},this)"><div class="sby">${ticks(hi, lo).map(v => `<span style="bottom:${(v - lo) / (hi - lo || 1) * 100}%"><em>${short(v || 0)}</em></span>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${series.map((s, k) => { const p = s.v.map((v, i) => [X(i), Y(v)]), d = smooth(p); return (o.area && !k ? `<path d="${d}L${X(n - 1)} ${H}L${X(0)} ${H}Z" fill="${s.c}" opacity=".18" stroke="none"/>` : '') + `<path d="${d}" stroke="${s.c}"/>` + (o.dots ? p.map(q => `<path class="dot" d="M${q[0]} ${q[1]}h0" stroke="${s.c}"/>`).join('') : ''); }).join('')}<line class="cur" x1="-9" x2="-9" y1="0" y2="${H}"/></svg><div class="sbl">${labels.map((l, i) => `<span>${i % every === 0 ? l : ''}</span>`).join('')}</div><div class="ctip2">${series.length > 1 ? series.map(s => `<i style="background:${s.c}"></i>${esc(s.n)}`).join(' ') : '&nbsp;'}</div></div>`;
}
Object.assign(RT, {
  struct: () => { const txs = txIn(RP.from, RP.to), rows = slices(txs), tot = sum(rows, s => s.v); return hint('struct') + strip() + `<div class="pills noswipe">${fBtn()}${tSel()}${bySel()}${kinds('struct', [['donut', '🍩'], ['bars', '📊']])}</div><div class="card">${kindOfTab('struct', 'donut') === 'donut' ? bigDonut(rows, tot) : barList(rows.map(s => ({ n: s.e + ' ' + s.n, v: s.v, c: s.c })))}</div>` + listRows(rows, tot) + (RP.type === 'expense' && ['day', 'week', 'month'].includes(RP.kind) ? insights() : ''); },
  dyn: () => {
    const all = slices(txIn(RP.from, RP.to)), cm = {}; all.forEach(s => cm[s.k] = s.c);
    const bs = buckets(RP.from, RP.to, RP.gran).map(b => { const s = slices(txIn(b.a, b.z)); s.forEach(q => q.c = cm[q.k] || q.c); return { ...b, s, t: sum(s, q => q.v) }; }), p = typeof RP.pick === 'number' ? bs[RP.pick] : null;
    return hint('dyn') + strip() + `<div class="pills noswipe">${fBtn()}${tSel()}${bySel()}${gSel()}</div><div class="card">${stackBars(bs, p ? RP.pick : -1, 'dynPick')}</div>` + (p ? `<div class="card">${lrow({ n: p.a === p.z ? D0(p.a).toLocaleDateString(loc(), { day: 'numeric', month: 'long', year: 'numeric' }) : dateLabel(p.a) + ' – ' + dateLabel(p.z), e: '🗓️', v: p.t }, { on: `openOps('','${p.a}','${p.z}')` })}</div><div class="card">${all.map(s => { const q = p.s.find(x => x.k === s.k); return lrow({ ...s, v: q?.v || 0 }, { dim: !q, on: q ? `openOps('${encodeURIComponent(s.k).replace(/'/g, '%27')}','${p.a}','${p.z}')` : '' }); }).join('')}</div>` : listRows(all, sum(all, s => s.v)));
  },
  bal: () => {
    const td = today(), end = RP.to < td ? RP.to : td, k = kindOfTab('bal', 'line'), byA = RP.bal === 'acc';
    const bar = strip() + `<div class="pills noswipe">${psel('bal', [['one', t('r5.one')], ['fund', t('r5.byF')], ['acc', t('r5.byA')]])}${gSel()}${kinds('bal', [['line', '📈'], ['donut', '🍩'], ['bars', '📊']])}</div>`;
    if (RP.from > td) return hint('bal') + bar + `<div class="empty">${t('empty')}</div>`;
    const ds = [...new Set([RP.from, ...buckets(RP.from, end, RP.gran).map(b => b.z)])], bal = ds.map(d => balances(x => x.date <= d));
    const accAt = (a, d) => { const h = (a.hist || []).filter(x => x.d <= d).at(-1); return (h ? h.v : a.hist?.length ? 0 : num(a.amount)) * rateOf(a.currency); };
    const S1 = byA ? S.accounts.map((a, i) => ({ n: aname(a), c: COL[i * 5 % COL.length], v: ds.map(d => accAt(a, d)) })) : active().map((f, i) => ({ n: fname(f), id: f.id, c: colOf(f, i), v: bal.map(q => q.b[f.id] || 0) })).filter(s => s.v.some(v => Math.abs(v) > .009));
    const tot = ds.map((d, i) => byA ? sum(S1, s => s.v[i]) : sum(S.funds, f => bal[i].b[f.id] || 0) + bal[i].pool), top = [...S1].sort((a, b) => b.v.at(-1) - a.v.at(-1)).slice(0, 8), lastR = S1.map(s => ({ n: s.n, v: s.v.at(-1), c: s.c }));
    return hint('bal') + bar + `<div class="card">${k === 'donut' ? donut(lastR) : k === 'bars' ? barList(lastR) : RP.bal === 'one' ? curves([{ n: t('r5.sum'), c: '#10b981', v: tot }], ds.map(dateLabel), { area: 1 }) : curves(top, ds.map(dateLabel), {})}${byA ? `<div class="note">${t('rp.accN')}</div>` : ''}</div>` + (RP.bal === 'one' ? `<div class="card">${ds.map((d, i) => `<div class="insr"><span>${dateLabel(d)}</span><b class="${tot[i] < 0 ? 'neg' : 'pos'}">${money(tot[i])}</b></div>`).reverse().join('')}</div>` : `<div class="card">${[...S1].sort((a, b) => b.v.at(-1) - a.v.at(-1)).map(s => { const d = s.v.at(-1) - s.v[0]; return `<div class="insr"><span><i class="dotc" style="background:${s.c}"></i>${esc(s.n)}</span><b>${money(s.v.at(-1))} <small class="${d < 0 ? 'neg' : 'pos'}">${d >= 0 ? '+' : '−'}${money(Math.abs(d))}</small></b></div>`; }).join('')}</div>`);
  },
  flow: () => {
    const P = buckets(RP.from, RP.to, RP.gran).map(b => ({ ...b, i: sum(txIn(b.a, b.z, 'income'), x => +x.amount), e: sum(txIn(b.a, b.z, 'expense'), x => +x.amount) })), I = sum(P, p => p.i), E = sum(P, p => p.e), k = kindOfTab('flow', 'line'), L = P.map(p => p.l); let c = 0; const cum = P.map(p => c += p.i - p.e);
    return hint('flow') + strip() + `<div class="pills noswipe">${fBtn()}${gSel()}${kinds('flow', [['line', '📈'], ['bars', '📊'], ['donut', '🍩']])}</div><div class="card">${k === 'line' ? curves([{ n: t('rep.inc'), c: '#10b981', v: P.map(p => p.i) }, { n: t('rep.exp'), c: '#f43f5e', v: P.map(p => p.e) }], L, { zero: 1, dots: P.length < 16 }) : k === 'bars' ? divBars(P.map(p => ({ ...p, l: P.length > 14 ? String(+p.a.slice(8)) : p.l }))) : donut([{ n: t('rep.inc'), v: I, c: '#10b981' }, { n: t('rep.exp'), v: E, c: '#f43f5e' }])}</div>
    <div class="card"><div class="f3 b"><span>${t('r5.sum')}</span><b class="pos">+${money(I)}</b><b>−${money(E)}</b></div><div class="f3"><span>${t('rp.net')}</span><b></b><b class="${I >= E ? 'pos' : 'neg'}">${I >= E ? '+' : '−'}${money(Math.abs(I - E))}</b></div></div><div class="card"><b>${t('rp.cum')}</b>${curves([{ n: t('rp.net'), c: c >= 0 ? '#10b981' : '#f43f5e', v: cum }], L, { zero: 1, area: 1 })}</div>
    <div class="card">${[...P].reverse().filter(p => p.i || p.e).map(p => `<div class="f3" onclick="openOps('','${p.a}','${p.z}',1)"><span>${p.a === p.z ? dateLabel(p.a) : dateLabel(p.a) + ' – ' + dateLabel(p.z)}</span><b class="pos">${p.i ? '+' + money(p.i) : ''}</b><b class="${p.e > p.i ? 'neg' : ''}">${p.e ? '−' + money(p.e) : ''}</b></div>`).join('') || t('empty')}</div>`;
  },
});
VIEWS.report = () => {
  CH = []; if (!['struct', 'dyn', 'bal', 'flow', 'plan'].includes(REP.tab)) { if (REP.tab === 'acc') RP.bal = 'acc'; REP.tab = 'bal'; }
  const E = { struct: '🍩', dyn: '📊', bal: '📈', flow: '⚖️', plan: '🎯' };
  return `<div class="rtabs noswipe">${Object.keys(E).map(k => `<button class="${REP.tab === k ? 'on' : ''}" onclick="REP.tab='${k}';RP.pick=null;render()">${E[k]} ${t('rp.' + k)}</button>`).join('')}<button onclick="exportCSV(RP.from,RP.to)">⤴︎ CSV</button></div>` + RT[REP.tab]();
};
AFTER.report = () => { const s = $('.scroll2 .on'); if (s) { const p = s.parentNode; p.scrollLeft = s.offsetLeft - p.offsetLeft - p.clientWidth / 2 + s.clientWidth / 2; } const r = $('.rtabs .on'); if (r) r.parentNode.scrollLeft = r.offsetLeft - 60; };
AFTER.goals = AFTER.report;

/* ---------- Провал: фонд → позиция → операции ---------- */
let DT = { k: '', g: 'day', from: '', to: '' };
function inKey(x, k) { const f = fundById(x.fundId), v = k.slice(2); return !k || (k[0] === 'f' ? x.fundId === v : k[0] === 'c' ? (x.catId || '') === v : k[0] === 'g' ? f?.group === v : k[0] === 'p' ? (x.who || '') === v : v ? (x.items || []).some(q => itemLabel(f, q.i) === v) : sum(x.items || [], q => q.a) < x.amount - .009); }
const keyAmt = (x, k) => k[0] !== 'i' ? +x.amount : k.length > 2 ? sum((x.items || []).filter(q => itemLabel(fundById(x.fundId), q.i) === k.slice(2)), q => q.a) : x.amount - sum(x.items || [], q => q.a);
function openDetail(ek, a, z) { DT = { k: decodeURIComponent(ek), g: 'day', from: a || RP.from, to: z || RP.to }; drawDetail(); }
function drawDetail() {
  const k = DT.k, txs = txIn(DT.from, DT.to).filter(x => inKey(x, k)), head = slices(txs).find(s => s.k === k) || { n: k[0] === 'f' ? fname(fundById(k.slice(2))) : '', e: fundById(k.slice(2))?.emoji, c: '#f97316' }, tot = sum(txs, x => keyAmt(x, k)), p = RP.type === 'expense' ? planOfKey(k, DT.from, DT.to) : 0;
  const bs = buckets(DT.from, DT.to, DT.g).map(b => { const v = sum(txs.filter(x => x.date >= b.a && x.date <= b.z), x => keyAmt(x, k)); return { ...b, t: v, s: v ? [{ v, c: head.c }] : [] }; }), sub = {};
  if (k[0] === 'f' || k[0] === 'c') txs.forEach(x => { const f = fundById(x.fundId); let d = 0; for (const q of x.items || []) { const n = itemLabel(f, q.i); sub[n] = (sub[n] || 0) + q.a; d += q.a; } if (x.amount - d > .009) sub[''] = (sub[''] || 0) + x.amount - d; });
  else if (k[0] === 'g') txs.forEach(x => sub['f:' + x.fundId] = (sub['f:' + x.fundId] || 0) + +x.amount);
  const rows = Object.entries(sub).sort((x, y) => y[1] - x[1]);
  openSheet(`<h3>${esc((head.e || '') + ' ' + head.n)}</h3><div class="note">${dateLabel(DT.from)} – ${dateLabel(DT.to)}</div><div class="seg">${['day', 'week', 'month'].map(g => `<button class="${DT.g === g ? 'on' : ''}" onclick="DT.g='${g}';drawDetail()">${t('r5.' + g + 's')}</button>`).join('')}</div><div class="card">${stackBars(bs, -1, 'detPick')}</div>
  <div class="card">${lrow({ n: t(RP.type === 'expense' ? 'r5.allE' : 'r5.allI'), e: 'Σ', v: tot }, { bar: p ? tot / p * 100 : undefined, sub: p ? `${Math.round(tot / p * 100)}% · ${money(p)}` : '', on: 'detOps()' })}</div>
  ${rows.length ? `<div class="card">${rows.map(([n, v], i) => { const f = n.startsWith('f:') ? fundById(n.slice(2)) : null; return lrow({ n: f ? fname(f) : n || t('it.none'), e: f?.emoji || (n ? '🧾' : '▫️'), v, c: COL[i * 5 % COL.length] }, { bar: v / (tot || 1) * 100, sub: Math.round(v / (tot || 1) * 100) + '%', on: f ? `openDetail('${encodeURIComponent(n)}',DT.from,DT.to)` : `detOps('${encodeURIComponent(n).replace(/'/g, '%27')}')` }); }).join('')}</div>` : ''}<button class="btn" onclick="detOps()">${t('r5.ops')}</button>`);
  DT.bs = bs;
}
function detPick(i) { const b = DT.bs[i]; toast(`${b.l}: ${money(b.t)}`); }
function opsSheet(title, list, back) { openSheet(`<h3>${back ? `<button class="btn sm" onclick="drawDetail()">‹</button> ` : ''}${esc(title)}</h3>` + (list.length ? txListHTML(sortTx(list)) : `<div class="empty">${t('ops.empty')}</div>`)); }
function detOps(en) { const n = en === undefined ? null : decodeURIComponent(en); opsSheet(n === null ? t('r5.ops') : n || t('it.none'), txIn(DT.from, DT.to).filter(x => inKey(x, DT.k) && (n === null || inKey(x, 'i:' + n))), 1); }
function openOps(ek = '', a = RP.from, z = RP.to, both) { const k = decodeURIComponent(ek); opsSheet(a === z ? dateLabel(a) : dateLabel(a) + ' – ' + dateLabel(z), both ? [...txIn(a, z, 'income'), ...txIn(a, z, 'expense')] : txIn(a, z).filter(x => inKey(x, k))); }

/* ---------- План: цели и бюджеты ---------- */
let PLM = ymOf(today());
const monLeft = f => f.goalDate && f.goalDate > today() ? Math.max(1, Math.ceil(daysBetween(today(), f.goalDate) / 30.44)) : 0;
const _goals = VIEWS.goals;
VIEWS.goals = () => {
  const { b } = balances(), gs = active().filter(f => f.goal > 0), td = today(), [a, z] = monthRange(PLM), cur = ymOf(td) === PLM, tick = cur ? +td.slice(8) / dim(PLM) * 100 : undefined, fs = planFunds(), ex = f => expOf(f.id, a, z), T = sum(fs, ex), P = sum(fs, f => f.plan), det = S.ui.gDet, months = []; for (let k = -8; k <= 0; k++) months.push(ymShift(ymOf(td), k));
  const goal = f => { const h = b[f.id] || 0, left = Math.max(0, f.goal - h), rate = f.goalRate ?? Math.max(0, goalRate(f)), m = monLeft(f) || (rate > 0 ? Math.ceil(left / rate) : 0); return `<button class="lr" onclick="openGoal('${f.id}')"><span class="le" ${f.color ? `style="background:color-mix(in srgb,${f.color} 28%,var(--card2))"` : ''}>${esc(f.emoji)}</span><span class="lm"><span class="lt"><span>${esc(fname(f))}</span><b class="pos">${money(f.goal)}</b></span><span class="lt sm"><b class="pos">${money(h)}</b><span>${left ? (m ? t('r5.left', { m: tp('months', m) }) + ' · ' : '') + `<b>${money(left)}</b>` : '🏁'}</span></span><span class="lb"><i style="width:${clamp(h / f.goal * 100, 0, 100)}%;${f.color ? `background:${f.color}` : ''}"></i></span></span></button>`; };
  return `<h2><span>🎯 ${t('r5.goals')}</span><span class="gtools"><button onclick="S.ui.gDet=!S.ui.gDet;save();render()">${det ? '▴' : '▾'}</button><button onclick="openGoal()">＋</button></span></h2>` + (det ? _goals() : `<div class="card">${gs.map(goal).join('') || `<div class="empty">${t('gl.empty')}</div>`}</div>`) + `<h2><span>📊 ${t('r5.bud')}</span><span class="gtools"><button onclick="openFund()">＋</button></span></h2><div class="pstrip noswipe"><div class="scroll2">${months.map(m => `<button class="${m === PLM ? 'on' : ''}" onclick="PLM='${m}';render()">${cap1(monthName(m))}</button>`).join('')}</div></div>
  <div class="card">${lrow({ n: t('r5.allE'), e: 'Σ', v: T }, { txt: `${money(T)} <small>/ ${money(P)}</small>`, bar: P ? T / P * 100 : 0, tick })}${[...fs].sort((x, y) => ex(y) / y.plan - ex(x) / x.plan).map(f => { const v = ex(f); return lrow({ n: fname(f), e: f.emoji, c: f.color, v }, { txt: `${money(v)} <small>/ ${money(f.plan)}</small>`, bar: v / f.plan * 100, tick: f.lump ? undefined : tick, on: `budDet('${f.id}')` }); }).join('')}</div>`;
};
function budDet(id) { RP.type = 'expense'; RP.f = { mode: 'inc', funds: [], cats: [], people: [] }; openDetail('f:' + id, ...monthRange(PLM)); }
let GL = null;
function openGoal(id) { const f = id && fundById(id); GL = f ? { id, name: fname(f), emoji: f.emoji, color: f.color, goal: f.goal, date: f.goalDate || '', edit: true } : { id: '', name: '', emoji: '🏡', color: '#ec4899', goal: '', date: '' }; drawGoal(); }
function drawGoal() {
  const g = GL; openSheet(`<h3>${g.edit ? esc(g.name) : t('r5.newGoal')}</h3>${g.edit ? '' : `<label class="f"><span>${t('r5.track')}</span><select class="inp" onchange="GL.id=this.value;const f=fundById(GL.id);if(f){GL.name=fname(f);GL.emoji=f.emoji;GL.color=f.color}drawGoal()"><option value="">${t('r5.newFund')}</option>${fundOptionsBal(g.id)}</select></label>`}
  <div class="row2 emo"><label class="f"><span>${t('f.icon')}</span><input class="inp emoji" value="${esc(g.emoji)}" oninput="GL.emoji=this.value"></label><label class="f"><span>${t('f.name')}</span><input class="inp" value="${esc(g.name)}" oninput="GL.name=this.value"></label></div><label class="f"><span>${t('vis.color')}</span>${swatches(g.color, 'GL.color')}</label>
  <label class="f"><span>${t('fe.goalAmt')}</span><input class="inp" inputmode="decimal" value="${g.goal}" oninput="GL.goal=this.value;goalCalc()"></label><label class="f"><span>${t('gl.date')}</span><input type="date" class="inp" value="${g.date}" onchange="GL.date=this.value;goalCalc()"></label><div id="gcalc"></div>
  <div class="btns"><button class="btn pri" onclick="goalSave()">${t('save')}</button></div>${g.edit ? `<div class="btns"><button class="btn red" onclick="goalRm()">${t('r5.rmGoal')}</button></div>` : ''}`); goalCalc();
}
function goalCalc() {
  const el = $('#gcalc'), f = fundById(GL.id), h = f ? balances().b[f.id] || 0 : 0, G0 = num(GL.goal), left = Math.max(0, G0 - h); if (!el) return; if (!G0) { el.innerHTML = ''; return; }
  const m = monLeft({ goalDate: GL.date }), rate = f ? f.goalRate ?? Math.max(0, goalRate(f)) : 0, mm = m || (rate ? Math.ceil(left / rate) : 0);
  el.innerHTML = `<div class="card"><div class="lt sm"><b class="pos">${money(h)}</b><span>${mm ? t('r5.left', { m: tp('months', mm) }) + ' · ' : ''}<b>${money(left)}</b></span></div><span class="lb"><i style="width:${clamp(h / G0 * 100, 0, 100)}%"></i></span>${m ? `<div class="note" style="text-align:end"><b>${t('r5.perM', { a: money(left / m) })}</b></div>` : ''}</div>`;
}
function goalSave() {
  const g = GL; g.name = g.name.trim(); if (!g.name) return toast(t('err.name')); if (!(num(g.goal) > 0)) return toast(t('err.fill'));
  let f = fundById(g.id); if (!f) { f = { id: uid(), key: '', name: g.name, pid: '', group: (S.groups.find(x => x.kind === 'goal') || S.groups[0]).id, plan: 0, start: 0, pct: 0, capMult: 0, goal: 0, emoji: g.emoji, color: '', archived: false, cushion: false, lump: false, showPct: true, showToday: false, notify: defNotify(), hit: {}, items: [], useItems: false }; S.funds.push(f); }
  else if (g.name !== fname(f)) f.name = g.name;
  Object.assign(f, { emoji: g.emoji, color: g.color, goal: num(g.goal), goalDate: g.date }); save(); closeSheet(); render(); toast(t('saved'));
}
function goalRm() { if (!confirm(t('r5.rmGoal') + '?')) return; const f = fundById(GL.id); f.goal = 0; delete f.goalDate; save(); closeSheet(); render(); }

/* ---------- Счета по группам ---------- */
const ATYPES = ['cash', 'card', 'save', 'inv', 'other'];
function accType(a) { return a.type || { cardMain: 'card', cardSalary: 'card', savings: 'save', cash: 'cash', broker: 'inv', crypto: 'inv' }[a.key] || (/налич|cash/i.test(a.name) ? 'cash' : /крипт|binance|инвест|брокер|wallet/i.test(a.name) ? 'inv' : 'card'); }
VIEWS.recon = () => {
  const { b, pool } = balances(), inF = r2(sum(S.funds, f => b[f.id] || 0) + pool), val = a => num(a.amount) * rateOf(a.currency), on = r2(sum(S.accounts, val)), df = r2(on - inF), ok = Math.abs(df) < 1, curs = [...new Set(S.accounts.map(a => a.currency))].filter(c => c !== S.currency), no = curs.filter(c => !rateOf(c));
  return `<div class="card hero"><div class="lbl">${t('rc.total')}</div><div class="big">${money(on)}</div><div class="row"><div class="pill"><span>${t('rc.res')}</span><b>${money(sum(active().filter(f => kindOf(f) === 'goal'), f => b[f.id] || 0))}</b></div><div class="pill"><span>${t('v.cushion')}</span><b>${money(sum(active().filter(f => f.cushion), f => b[f.id] || 0))}</b></div></div></div>
  ${ATYPES.map(k => { const l = S.accounts.filter(a => accType(a) === k); return l.length ? `<details class="lesson acg" ${S.ui['ag_' + k] ? '' : 'open'} ontoggle="S.ui.ag_${k}=!this.open;save()"><summary><span>${t('at.' + k)}</span><b class="${sum(l, val) < 0 ? 'neg' : 'pos'}">${money(sum(l, val))}</b></summary>${l.map(a => `<div class="distrow"><div class="ic">${{ cash: '💵', card: '💳', save: '🏦', inv: '📈', other: '👛' }[k]}</div><div class="n">${esc(aname(a))}<small>${a.owner ? esc(pname(a.owner) || a.owner) + ' · ' : ''}${a.currency}${a.currency !== S.currency ? ' · ' + money(val(a)) : ''}</small></div><input class="inp" inputmode="decimal" value="${a.amount}" onchange="accSet('${a.id}',this.value)"><button class="btn sm" onclick="openAcc('${a.id}')">✎</button></div>`).join('')}</details>` : ''; }).join('')}
  <div class="kpi"><div><span>${t('recon.acc')}</span><b>${money(on)}</b></div><div><span>${t('recon.funds')}</span><b>${money(inF)}</b></div><div><span>${t('recon.diff')}</span><b class="${ok ? 'pos' : 'neg'}">${money(df)}</b></div></div>${no.length ? `<div class="alert y">${t('recon.noRate', { c: no.join(', ') })}</div>` : ''}<div class="alert ${ok ? 'g' : df > 0 ? 'y' : 'r'}">${t(ok ? 'recon.ok' : df > 0 ? 'recon.more' : 'recon.less')}</div><div class="note">${t('recon.intro')}</div>
  <div class="btns"><button class="btn" onclick="openAcc()">+ ${t('recon.addAcc')}</button><button class="btn pri" onclick="S.lastRecon=Date.now();addXP(30);award('recon');save();render();toast(t('recon.marked'))">${t('recon.done')}</button></div><button class="btn" style="margin-top:8px" onclick="RP.bal='acc';REP.tab='bal';go('report')">📈 ${t('rp.accState')}</button>
  ${curs.length ? `<div class="card"><b>${t('recon.rates', { c: S.currency })}</b><div class="row2">${curs.map(c => `<label class="f"><span>1 ${c} =</span><input class="inp" inputmode="decimal" value="${S.rates[c] || ''}" onchange="S.rates['${c}']=num(this.value);save();render()"></label>`).join('')}</div><div class="btns"><button class="btn" onclick="refreshRates()">${t('recon.refresh')}</button></div></div>` : ''}`;
};
const _oa = openAcc;
openAcc = function (id) { _oa(id); AE.type = accType(AE); $('#sheetBody .btns').insertAdjacentHTML('beforebegin', `<label class="f"><span>${t('r5.type')}</span><select class="inp" onchange="AE.type=this.value">${ATYPES.map(k => `<option value="${k}" ${k === AE.type ? 'selected' : ''}>${t('at.' + k)}</option>`).join('')}</select></label>`); };
