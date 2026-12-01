'use strict';
/* ключ¦ru¦en¦es¦uk¦tr¦ar¦zh */
const I18N4 = `
v.quick¦Быстрый ввод¦Quick entry¦Entrada rápida¦Швидке введення¦Hızlı giriş¦إدخال سريع¦快速记账
v.goals¦План целей¦Goal plan¦Plan de metas¦План цілей¦Hedef planı¦خطة الأهداف¦目标计划
v.calendar¦Календарь платежей¦Payment calendar¦Calendario de pagos¦Календар платежів¦Ödeme takvimi¦تقويم المدفوعات¦付款日历
v.navset¦Кнопки меню¦Menu buttons¦Botones del menú¦Кнопки меню¦Menü düğmeleri¦أزرار القائمة¦菜单按钮
v.icons¦Иконка приложения¦App icon¦Icono de la app¦Іконка застосунку¦Uygulama simgesi¦أيقونة التطبيق¦应用图标
tab.quick¦Быстро¦Quick¦Rápido¦Швидко¦Hızlı¦سريع¦快记
tab.goals¦План¦Plan¦Plan¦План¦Plan¦الخطة¦计划
tab.calendar¦Платежи¦Payments¦Pagos¦Платежі¦Ödemeler¦المدفوعات¦付款
hide.t¦Скрыть суммы¦Hide amounts¦Ocultar importes¦Приховати суми¦Tutarları gizle¦إخفاء المبالغ¦隐藏金额
hide.note¦Глазик вверху прячет все суммы всегда. Дополнительно:¦The eye at the top always hides all amounts. Also:¦El ojo de arriba siempre oculta los importes. Además:¦Око вгорі завжди ховає всі суми. Додатково:¦Üstteki göz tüm tutarları her zaman gizler. Ayrıca:¦العين في الأعلى تخفي كل المبالغ دائمًا. وأيضًا:¦顶部眼睛随时隐藏所有金额。另外：
hide.swipe¦Свайп по сумме: вправо — спрятать, влево — показать¦Swipe an amount: right to hide, left to show¦Desliza un importe: derecha oculta, izquierda muestra¦Свайп по сумі: вправо — сховати, вліво — показати¦Tutarı kaydır: sağa gizle, sola göster¦اسحب المبلغ: يمينًا للإخفاء ويسارًا للإظهار¦滑动金额：右滑隐藏，左滑显示
hide.tap¦Нажатие на крупную сумму¦Tap a large amount¦Tocar un importe grande¦Натискання на велику суму¦Büyük tutara dokunma¦الضغط على المبلغ الكبير¦点击大号金额
nav.s¦что видно в нижнем меню¦what the bottom menu shows¦qué muestra el menú inferior¦що видно в нижньому меню¦alt menüde ne görünür¦ما يظهر في القائمة السفلية¦底部菜单显示内容
nav.note¦Включайте и переставляйте кнопки. Если их больше шести, меню прокручивается. Скрытые разделы остаются в «Ещё».¦Enable and reorder buttons. With more than six the menu scrolls. Hidden sections stay under “More”.¦Activa y ordena los botones. Con más de seis el menú se desplaza. Lo oculto queda en «Más».¦Вмикайте й переставляйте кнопки. Якщо їх понад шість, меню гортається. Приховані розділи лишаються в «Ще».¦Düğmeleri aç ve sırala. Altıdan fazlaysa menü kayar. Gizlenenler «Daha» içinde kalır.¦فعّل الأزرار ورتبها. إذا زادت عن ستة تصبح القائمة قابلة للتمرير. تبقى المخفية في «المزيد».¦启用并排序按钮。超过六个可滚动。隐藏的仍在「更多」里。
nav.shown¦В меню¦In the menu¦En el menú¦У меню¦Menüde¦في القائمة¦菜单中
nav.hidden¦Скрыты¦Hidden¦Ocultos¦Приховані¦Gizli¦مخفية¦已隐藏
nav.all¦Показать все¦Show all¦Mostrar todos¦Показати всі¦Hepsini göster¦إظهار الكل¦全部显示
nav.def¦По умолчанию¦Default¦Predeterminado¦За замовчуванням¦Varsayılan¦افتراضي¦恢复默认
ic.s¦10 вариантов логотипа¦10 logo options¦10 opciones de logo¦10 варіантів логотипа¦10 logo seçeneği¦10 خيارات للشعار¦10 款图标
ic.how¦Как сменить иконку на экране¦How to change the Home Screen icon¦Cómo cambiar el icono¦Як змінити іконку на екрані¦Ana ekran simgesi nasıl değişir¦كيف تغيّر الأيقونة¦如何更换主屏图标
ic.steps¦1) Выберите иконку. 2) Сохраните копию данных. 3) Скопируйте ссылку и откройте её в браузере (Safari / Chrome). 4) Добавьте сайт на экран «Домой». 5) Загрузите копию: Данные → «Загрузить копию».¦1) Pick an icon. 2) Save a backup. 3) Copy the link and open it in the browser (Safari / Chrome). 4) Add to Home Screen. 5) Load the backup in Data.¦1) Elige icono. 2) Guarda una copia. 3) Copia el enlace y ábrelo en el navegador. 4) Añade a inicio. 5) Carga la copia en Datos.¦1) Оберіть іконку. 2) Збережіть копію. 3) Скопіюйте посилання й відкрийте в браузері. 4) Додайте на екран «Додому». 5) Завантажте копію в «Дані».¦1) Simge seç. 2) Yedek kaydet. 3) Bağlantıyı kopyalayıp tarayıcıda aç. 4) Ana ekrana ekle. 5) Verilerden yedeği yükle.¦1) اختر أيقونة. 2) احفظ نسخة. 3) انسخ الرابط وافتحه في المتصفح. 4) أضف إلى الشاشة الرئيسية. 5) حمّل النسخة من البيانات.¦1) 选择图标。2) 保存备份。3) 复制链接并在浏览器打开。4) 添加到主屏幕。5) 在「数据」载入备份。
ic.copy¦Скопировать ссылку¦Copy link¦Copiar enlace¦Скопіювати посилання¦Bağlantıyı kopyala¦نسخ الرابط¦复制链接
ic.warn¦Телефон не меняет иконку уже добавленного сайта, а у новой иконки данные отдельные. Старую удаляйте только после загрузки копии.¦The phone can't change an already added icon, and the new one has separate data. Delete the old one only after loading the backup.¦El teléfono no cambia un icono ya añadido y el nuevo tiene datos aparte. Borra el antiguo solo tras cargar la copia.¦Телефон не змінює вже додану іконку, а в нової дані окремі. Стару видаляйте лише після завантаження копії.¦Telefon eklenmiş simgeyi değiştirmez; yenisinin verisi ayrıdır. Eskisini yedeği yükledikten sonra sil.¦لا يغيّر الهاتف أيقونة مضافة، وللجديدة بيانات منفصلة. احذف القديمة بعد تحميل النسخة فقط.¦手机不会更改已添加的图标，新图标的数据是独立的。载入备份后再删除旧的。
qk.s¦сумма → нажать на фонд¦amount → tap a fund¦importe → toca un fondo¦сума → натиснути на фонд¦tutar → fona dokun¦المبلغ ← اضغط الصندوق¦输入金额→点基金
qk.fab¦Кнопка «+» открывает быстрый ввод¦“+” opens quick entry¦«+» abre la entrada rápida¦Кнопка «+» відкриває швидке введення¦«+» hızlı girişi açar¦زر «+» يفتح الإدخال السريع¦「+」打开快速记账
qk.exp¦Введите сумму и нажмите на фонд¦Enter an amount and tap a fund¦Escribe el importe y toca un fondo¦Введіть суму й натисніть на фонд¦Tutarı gir ve fona dokun¦أدخل المبلغ واضغط الصندوق¦输入金额后点基金
qk.inc¦Введите сумму и нажмите источник дохода¦Enter an amount and tap the source¦Escribe el importe y toca la fuente¦Введіть суму й натисніть джерело¦Tutarı gir ve kaynağa dokun¦أدخل المبلغ واضغط المصدر¦输入金额后点收入来源
qk.from¦Из какого фонда?¦From which fund?¦¿De qué fondo?¦З якого фонду?¦Hangi fondan?¦من أي صندوق؟¦从哪个基金转出？
qk.to¦В какой фонд? Введите сумму и нажмите¦To which fund? Enter an amount and tap¦¿A qué fondo? Escribe el importe y toca¦У який фонд? Введіть суму й натисніть¦Hangi fona? Tutarı gir ve dokun¦إلى أي صندوق؟ أدخل المبلغ واضغط¦转入哪个基金？输入金额后点击
qk.undo¦Отменить¦Undo¦Deshacer¦Скасувати¦Geri al¦تراجع¦撤销
tr.free¦Где есть свободные деньги:¦Funds with free money:¦Fondos con dinero libre:¦Де є вільні гроші:¦Boşta parası olan fonlar:¦صناديق فيها مال متاح:¦有余额的基金：
tr.need¦Где не хватает:¦Funds short of money:¦Fondos con falta:¦Де бракує:¦Eksikte olan fonlar:¦صناديق ينقصها مال:¦缺钱的基金：
it.on¦Указывать, на что потрачено (номенклатура)¦Track items (what exactly was bought)¦Detallar artículos comprados¦Вказувати, на що витрачено (номенклатура)¦Alınan kalemleri belirt¦تحديد الأصناف المشتراة¦记录明细（买了什么）
it.note¦Можно вносить детали чека и видеть в отчёте, на что уходит больше всего.¦Enter receipt details and see in reports where most money goes.¦Anota el detalle del recibo y mira en qué se va más dinero.¦Можна вносити деталі чека й бачити, на що йде найбільше.¦Fiş detayını gir, raporda en çok nereye gittiğini gör.¦أدخل تفاصيل الإيصال لترى أين يذهب المال.¦可录入小票明细，在报表里看钱花在哪。
it.tpl¦Подборка¦Set¦Conjunto¦Добірка¦Liste¦المجموعة¦模板
it.pick¦20 популярных позиций. Нажмите, чтобы убрать или вернуть.¦20 popular items. Tap to remove or restore.¦20 artículos populares. Toca para quitar o añadir.¦20 популярних позицій. Натисніть, щоб прибрати чи повернути.¦20 popüler kalem. Kaldırmak/eklemek için dokun.¦20 صنفًا شائعًا. اضغط للإزالة أو الإرجاع.¦20 个常用项，点击移除或恢复。
it.own¦Своя позиция¦Your own item¦Tu artículo¦Своя позиція¦Kendi kalemin¦صنف خاص بك¦自定义项
it.receipt¦Детализация чека (необязательно)¦Receipt details (optional)¦Detalle del recibo (opcional)¦Деталізація чека (необов'язково)¦Fiş detayı (isteğe bağlı)¦تفاصيل الإيصال (اختياري)¦小票明细（可选）
it.left¦Не расписано¦Unassigned¦Sin asignar¦Не розписано¦Dağıtılmayan¦غير مفصّل¦未分配
it.none¦Без детализации¦No details¦Sin detalle¦Без деталізації¦Detaysız¦دون تفاصيل¦无明细
it.use¦Взять как сумму¦Use as amount¦Usar como importe¦Взяти як суму¦Tutar yap¦استخدم كمبلغ¦作为金额
it.tooMuch¦Позиции чека больше суммы операции¦Items exceed the transaction amount¦Los artículos superan el importe¦Позиції чека більші за суму операції¦Kalemler tutarı aşıyor¦الأصناف أكبر من المبلغ¦明细超过总金额
it.detail¦На что ушли деньги¦What the money went on¦En qué se fue el dinero¦На що пішли гроші¦Para neye gitti¦على ماذا ذهب المال¦钱花在哪里
tpl.groceries¦Продукты¦Groceries¦Supermercado¦Продукти¦Market¦البقالة¦食品
tpl.restaurant¦Кафе и рестораны¦Cafes & restaurants¦Cafés y restaurantes¦Кафе та ресторани¦Kafe ve restoran¦المطاعم¦餐饮
tpl.transport¦Транспорт и авто¦Transport & car¦Transporte y coche¦Транспорт і авто¦Ulaşım ve araba¦المواصلات والسيارة¦交通与汽车
tpl.housing¦Жильё и связь¦Housing & telecom¦Vivienda y telefonía¦Житло та зв'язок¦Konut ve iletişim¦السكن والاتصالات¦住房与通讯
tpl.household¦Хозтовары¦Household¦Hogar¦Госптовари¦Ev ihtiyaçları¦مستلزمات المنزل¦家居
tpl.health¦Здоровье¦Health¦Salud¦Здоров'я¦Sağlık¦الصحة¦健康
tpl.beauty¦Красота¦Beauty¦Belleza¦Краса¦Güzellik¦الجمال¦美容
tpl.clothes¦Одежда¦Clothes¦Ropa¦Одяг¦Giyim¦الملابس¦服装
tpl.tech¦Техника¦Gadgets¦Tecnología¦Техніка¦Teknoloji¦الأجهزة¦数码
tpl.fun¦Развлечения и подарки¦Leisure & gifts¦Ocio y regalos¦Розваги й подарунки¦Eğlence ve hediye¦الترفيه والهدايا¦娱乐与礼物
tpl.travel¦Путешествия¦Travel¦Viajes¦Подорожі¦Seyahat¦السفر¦旅行
tpl.sport¦Спорт¦Sport¦Deporte¦Спорт¦Spor¦الرياضة¦运动
rp.s¦графики и сравнения¦charts and comparisons¦gráficos y comparaciones¦графіки й порівняння¦grafikler ve karşılaştırma¦رسوم ومقارنات¦图表与对比
rp.plan¦План / факт¦Plan / actual¦Plan / real¦План / факт¦Plan / gerçek¦خطة / فعلي¦计划/实际
rp.flow¦Доходы и расходы¦Income vs spending¦Ingresos y gastos¦Доходи й витрати¦Gelir-gider¦الدخل والمصروف¦收入与支出
rp.struct¦Структура¦Breakdown¦Estructura¦Структура¦Dağılım¦التوزيع¦结构
rp.funds¦Фонды¦Funds¦Fondos¦Фонди¦Fonlar¦الصناديق¦基金
rp.acc¦Счета¦Accounts¦Cuentas¦Рахунки¦Hesaplar¦الحسابات¦账户
rp.by.day¦30 дней¦30 days¦30 días¦30 днів¦30 gün¦30 يومًا¦30 天
rp.by.week¦12 недель¦12 weeks¦12 semanas¦12 тижнів¦12 hafta¦12 أسبوعًا¦12 周
rp.by.month¦12 месяцев¦12 months¦12 meses¦12 місяців¦12 ay¦12 شهرًا¦12 个月
rp.net¦Разница¦Net¦Diferencia¦Різниця¦Fark¦الفرق¦差额
rp.ie¦Доходы относительно расходов¦Income relative to spending¦Ingresos frente a gastos¦Доходи відносно витрат¦Giderlere göre gelir¦الدخل مقابل المصروف¦收支对比
rp.cum¦Накопленная разница¦Cumulative difference¦Diferencia acumulada¦Накопичена різниця¦Birikimli fark¦الفرق التراكمي¦累计差额
rp.cumN¦Выше нуля — зарабатываем больше, чем тратим. Проведите пальцем по графику.¦Above zero — you earn more than you spend. Slide along the chart.¦Por encima de cero ganas más de lo que gastas. Desliza por el gráfico.¦Вище нуля — заробляємо більше, ніж витрачаємо. Проведіть пальцем.¦Sıfırın üstü: kazanç giderden fazla. Grafikte kaydır.¦فوق الصفر: تكسب أكثر مما تنفق. مرر على الرسم.¦零以上表示收入大于支出。滑动图表查看。
rp.s.funds¦Фонды¦Funds¦Fondos¦Фонди¦Fonlar¦الصناديق¦基金
rp.s.cats¦Статьи¦Categories¦Categorías¦Статті¦Kategoriler¦الفئات¦类别
rp.s.groups¦Группы¦Groups¦Grupos¦Групи¦Gruplar¦المجموعات¦分组
rp.s.items¦Позиции чека¦Items¦Artículos¦Позиції чека¦Kalemler¦الأصناف¦明细
rp.s.people¦Люди¦People¦Personas¦Люди¦Kişiler¦الأشخاص¦成员
rp.fundState¦Состояние фондов¦Fund balances¦Estado de fondos¦Стан фондів¦Fon durumu¦حالة الصناديق¦基金状况
rp.accState¦Состояние счетов¦Account balances¦Estado de cuentas¦Стан рахунків¦Hesap durumu¦حالة الحسابات¦账户状况
rp.allAcc¦Все счета¦All accounts¦Todas las cuentas¦Усі рахунки¦Tüm hesaplar¦كل الحسابات¦全部账户
rp.accN¦История строится по остаткам, которые вы вносите в сверке.¦History is built from balances you enter in the account check.¦El historial usa los saldos que introduces en la revisión.¦Історія будується за залишками зі звірки.¦Geçmiş, hesap kontrolüne girdiğin bakiyelerden oluşur.¦يُبنى السجل من الأرصدة التي تدخلها في المطابقة.¦历史来自核对时录入的余额。
ins.t¦Главное за период¦Highlights¦Lo destacado¦Головне за період¦Öne çıkanlar¦أبرز ما في الفترة¦本期要点
ins.big¦Самая крупная трата¦Biggest expense¦Mayor gasto¦Найбільша витрата¦En büyük gider¦أكبر مصروف¦最大支出
ins.top¦Больше всего ушло¦Top fund¦Donde más se gastó¦Найбільше пішло¦En çok harcanan¦الأكثر إنفاقًا¦花费最多
ins.avg¦В среднем в день¦Daily average¦Media diaria¦У середньому на день¦Günlük ortalama¦المتوسط اليومي¦日均
ins.free¦Дней без трат¦No-spend days¦Días sin gastos¦Днів без витрат¦Harcamasız gün¦أيام بلا إنفاق¦无消费天数
ins.save¦Прогноз сбережений¦Projected savings¦Ahorro previsto¦Прогноз заощаджень¦Tahmini tasarruf¦الادخار المتوقع¦预计结余
fr.left¦Осталось¦Left¦Queda¦Залишилось¦Kalan¦المتبقي¦剩余
fr.prev¦Прошлый период¦Previous period¦Periodo anterior¦Минулий період¦Önceki dönem¦الفترة السابقة¦上期
fr.perDay¦Можно в день¦Per day allowed¦Por día¦Можна на день¦Günlük limit¦المتاح يوميًا¦每日可花
fr.6m¦Последние 6 месяцев¦Last 6 months¦Últimos 6 meses¦Останні 6 місяців¦Son 6 ay¦آخر 6 أشهر¦近 6 个月
fr.bigs¦Самые крупные траты¦Biggest expenses¦Mayores gastos¦Найбільші витрати¦En büyük giderler¦أكبر المصاريف¦最大支出
gl.s¦сколько осталось до целей¦how long until your goals¦cuánto falta para tus metas¦скільки лишилось до цілей¦hedeflere ne kadar kaldı¦كم بقي لأهدافك¦距离目标还有多久
gl.note¦Срок считается по средней скорости накопления за последние 3 месяца. Поменяйте сумму и посмотрите, как сдвинется дата.¦Time is based on your average saving pace over 3 months. Change the amount to see the date move.¦El plazo usa tu ritmo medio de 3 meses. Cambia el importe y verás moverse la fecha.¦Строк рахується за середньою швидкістю за 3 місяці. Змініть суму й подивіться, як зсунеться дата.¦Süre son 3 ayın ortalama hızına göre. Tutarı değiştir, tarih değişsin.¦تُحسب المدة بمتوسط 3 أشهر. غيّر المبلغ لترى التاريخ يتغير.¦按近 3 个月平均速度计算。修改金额看日期变化。
gl.left¦Осталось накопить¦Left to save¦Falta ahorrar¦Залишилось накопичити¦Biriktirilecek¦المتبقي¦还需存
gl.mon¦Месяцев¦Months¦Meses¦Місяців¦Ay¦أشهر¦月
gl.week¦Недель¦Weeks¦Semanas¦Тижнів¦Hafta¦أسابيع¦周
gl.eta¦Дата цели¦Goal date¦Fecha¦Дата цілі¦Hedef tarihi¦تاريخ الهدف¦达成日期
gl.norate¦Пока в фонд ничего не откладывается. Укажите сумму в месяц.¦Nothing is being saved yet. Enter a monthly amount.¦Aún no se ahorra nada. Indica un importe mensual.¦Поки нічого не відкладається. Вкажіть суму на місяць.¦Henüz birikim yok. Aylık tutar gir.¦لا ادخار بعد. أدخل مبلغًا شهريًا.¦尚未存入，请填写每月金额。
gl.rate¦Откладываю в месяц¦Saving per month¦Ahorro al mes¦Відкладаю на місяць¦Aylık birikim¦الادخار شهريًا¦每月存入
gl.auto¦Авто¦Auto¦Auto¦Авто¦Otomatik¦تلقائي¦自动
gl.date¦Хочу к дате (необязательно)¦Target date (optional)¦Fecha deseada (opcional)¦Хочу до дати (необов'язково)¦Hedef tarih (isteğe bağlı)¦التاريخ المطلوب (اختياري)¦目标日期（可选）
gl.need¦Чтобы успеть: {m} в месяц, {w} в неделю или {d} в день¦To make it: {m} a month, {w} a week or {d} a day¦Para llegar: {m} al mes, {w} a la semana o {d} al día¦Щоб встигнути: {m} на місяць, {w} на тиждень або {d} на день¦Yetişmek için: ayda {m}, haftada {w} veya günde {d}¦لتحقيقه: {m} شهريًا أو {w} أسبوعيًا أو {d} يوميًا¦如期达成：每月 {m}、每周 {w} 或每天 {d}
gl.empty¦Целей пока нет. Откройте фонд и включите «Поставить цель».¦No goals yet. Open a fund and set a goal.¦Aún no hay metas. Abre un fondo y pon una.¦Цілей поки немає. Відкрийте фонд і поставте ціль.¦Henüz hedef yok. Bir fonu açıp hedef koy.¦لا أهداف بعد. افتح صندوقًا وحدد هدفًا.¦还没有目标。打开基金设置目标。
gl.add¦Поставить цель фонду¦Set a fund goal¦Poner meta a un fondo¦Поставити ціль фонду¦Fona hedef koy¦حدد هدفًا لصندوق¦为基金设目标
pc.s¦кому, сколько и когда платить¦who, how much and when to pay¦a quién, cuánto y cuándo pagar¦кому, скільки й коли платити¦kime, ne kadar, ne zaman¦لمن وكم ومتى تدفع¦付给谁、多少、何时
pc.gap¦Кассовый разрыв¦Cash gap¦Falta de liquidez¦Касовий розрив¦Nakit açığı¦عجز نقدي¦资金缺口
pc.gapF¦{d}: в фонде «{f}» не хватит {a} на «{n}»¦{d}: “{f}” will be {a} short for “{n}”¦{d}: a «{f}» le faltarán {a} para «{n}»¦{d}: у фонді «{f}» не вистачить {a} на «{n}»¦{d}: «{f}» fonunda «{n}» için {a} eksik¦{d}: ينقص «{f}» مبلغ {a} لدفع «{n}»¦{d}：「{f}」付「{n}」还差 {a}
pc.gapAll¦{d}: не хватит {a} во всех фондах вместе¦{d}: {a} short across all funds¦{d}: faltarán {a} en todos los fondos¦{d}: не вистачить {a} в усіх фондах разом¦{d}: tüm fonlarda {a} eksik¦{d}: ينقص {a} في كل الصناديق¦{d}：所有基金合计还差 {a}
pc.gapN¦Сообщать о нехватке денег¦Warn about cash gaps¦Avisar de falta de dinero¦Повідомляти про нестачу грошей¦Nakit açığını bildir¦التنبيه عند نقص المال¦资金不足时提醒
pc.late¦Просрочено¦Overdue¦Vencido¦Прострочено¦Gecikmiş¦متأخر¦已逾期
pc.topay¦Заплатить¦To pay¦Por pagar¦Заплатити¦Ödenecek¦للدفع¦待付
pc.paid¦Оплачено¦Paid¦Pagado¦Сплачено¦Ödendi¦مدفوع¦已付
pc.wait¦Ждём дохода¦Expected income¦Ingreso previsto¦Чекаємо доходу¦Beklenen gelir¦دخل متوقع¦待收入
pc.list¦События месяца¦This month¦Este mes¦Події місяця¦Bu ay¦هذا الشهر¦本月事项
pc.week¦Ближайшие 7 дней¦Next 7 days¦Próximos 7 días¦Найближчі 7 днів¦Önümüzdeki 7 gün¦الأيام السبعة القادمة¦未来 7 天
pc.add¦Добавить платёж¦Add payment¦Añadir pago¦Додати платіж¦Ödeme ekle¦إضافة دفعة¦添加付款
pc.edit¦Платёж¦Payment¦Pago¦Платіж¦Ödeme¦دفعة¦付款
pc.out¦Я плачу¦I pay¦Yo pago¦Я плачу¦Ben öderim¦أنا أدفع¦我付款
pc.in¦Мне придут деньги¦Money comes in¦Me pagan¦Мені прийдуть гроші¦Bana gelecek¦سأستلم مالًا¦收款
pc.soon¦Скоро платёж¦Payment soon¦Pago próximo¦Скоро платіж¦Ödeme yaklaşıyor¦دفعة قريبة¦即将付款
pc.who¦Кому / от кого¦To / from whom¦A / de quién¦Кому / від кого¦Kime / kimden¦إلى / من¦对方
pc.f.once¦Разово¦Once¦Una vez¦Разово¦Bir kez¦مرة¦一次
pc.f.weekly¦Неделя¦Weekly¦Semanal¦Тиждень¦Haftalık¦أسبوعي¦每周
pc.f.monthly¦Месяц¦Monthly¦Mensual¦Місяць¦Aylık¦شهري¦每月
pc.f.yearly¦Год¦Yearly¦Anual¦Рік¦Yıllık¦سنوي¦每年
pc.first¦Первая дата¦First date¦Primera fecha¦Перша дата¦İlk tarih¦أول تاريخ¦首次日期
pc.end¦До (необязательно)¦Until (optional)¦Hasta (opcional)¦До (необов'язково)¦Bitiş (isteğe bağlı)¦حتى (اختياري)¦截止（可选）
pc.remind¦Напоминать заранее за:¦Remind in advance:¦Avisar con antelación:¦Нагадувати заздалегідь за:¦Önceden hatırlat:¦التذكير قبل:¦提前提醒：
pc.same¦В этот день¦Same day¦El mismo día¦Цього дня¦Aynı gün¦في اليوم نفسه¦当天
pc.undo¦Отменить оплату и удалить её операцию?¦Undo payment and delete its transaction?¦¿Deshacer el pago y borrar su movimiento?¦Скасувати оплату й видалити її операцію?¦Ödeme geri alınsın ve işlemi silinsin mi?¦التراجع عن الدفعة وحذف عمليتها؟¦撤销付款并删除流水？
pc.nOn¦Напоминать о платежах¦Payment reminders¦Recordar pagos¦Нагадувати про платежі¦Ödeme hatırlatmaları¦تذكير بالمدفوعات¦付款提醒
pc.each¦По каждому платежу¦Per payment¦Por cada pago¦За кожним платежем¦Her ödeme için¦لكل دفعة¦按付款设置
rc.total¦Итого на всех счетах¦Total in all accounts¦Total en todas las cuentas¦Разом на всіх рахунках¦Tüm hesaplarda toplam¦الإجمالي في كل الحسابات¦所有账户合计
rc.res¦В целях и резервах¦Goals & reserves¦Metas y reservas¦У цілях і резервах¦Hedef ve yedekler¦أهداف واحتياطيات¦目标与储备
cu.calc¦На сколько времени хочу подушку¦How long should it last¦Cuánto tiempo debe durar¦На скільки часу хочу подушку¦Ne kadar yetsin¦كم يجب أن يكفي¦希望支撑多久
cu.other¦Свой срок, месяцев¦Custom, months¦Otro plazo, meses¦Свій строк, місяців¦Özel süre, ay¦مدة أخرى بالأشهر¦自定义月数
cu.calcN¦Нужная сумма для трёх режимов. Обычный — не отказывая себе в привычных обязательных тратах.¦Amount needed in three modes. Normal means no cuts to your usual essentials.¦Importe para tres modos. Normal: sin recortar tus gastos básicos.¦Потрібна сума для трьох режимів. Звичайний — без відмови від звичних обов'язкових витрат.¦Üç mod için gereken tutar. Normal: zorunlu giderleri kısmadan.¦المبلغ لثلاثة أوضاع. العادي دون تقليص الأساسيات.¦三种模式所需金额。正常模式不压缩必要开支。
cu.vars¦На сколько хватит¦How long it lasts¦Cuánto dura¦На скільки вистачить¦Ne kadar yeter¦كم تكفي¦能撑多久
cu.learn¦Как устроена подушка¦How an emergency fund works¦Cómo funciona¦Як влаштована подушка¦Acil fon nasıl işler¦كيف يعمل صندوق الطوارئ¦应急基金说明
cu.l1t¦Зачем она нужна¦Why you need it¦Para qué sirve¦Навіщо вона¦Neden gerekli¦لماذا تحتاجه¦为什么需要
cu.l1¦Подушка — деньги на жизнь, если доход пропал: увольнение, болезнь, кризис. С ней вы спокойно ищете решение, без неё берёте дорогие кредиты и соглашаетесь на любые условия.¦It is money to live on when income stops: layoff, illness, crisis. With it you look for a solution calmly; without it you take expensive loans.¦Es dinero para vivir si se corta el ingreso: despido, enfermedad, crisis. Sin él acabas en préstamos caros.¦Подушка — гроші на життя, якщо дохід зник: звільнення, хвороба, криза. Без неї берете дорогі кредити.¦Gelir kesilirse yaşamak için paradır: işten çıkarma, hastalık, kriz. Yoksa pahalı krediye mecbur kalırsın.¦مال للعيش إذا انقطع الدخل: فصل أو مرض أو أزمة. دونه تلجأ إلى قروض مكلفة.¦收入中断（失业、生病、危机）时的生活费。没有它就只能借高价贷款。
cu.l2t¦Как считать¦How to calculate¦Cómo calcular¦Як рахувати¦Nasıl hesaplanır¦كيف تُحسب¦如何计算
cu.l2¦Обязательные расходы в месяц × 12 месяцев + запас на инфляцию. Развлечения и рестораны не считаем. Двигайтесь ступенями: 1 месяц, 3, 6, потом 12.¦Monthly essentials × 12 months + an inflation buffer. Leisure is excluded. Go step by step: 1 month, 3, 6, then 12.¦Gastos básicos × 12 meses + margen de inflación. Sin ocio. Por etapas: 1, 3, 6 y 12 meses.¦Обов'язкові витрати × 12 місяців + запас на інфляцію. Без розваг. Ступенями: 1, 3, 6, потім 12.¦Aylık zorunlu gider × 12 ay + enflasyon payı. Eğlence hariç. Adım adım: 1, 3, 6, 12 ay.¦الأساسيات × 12 شهرًا + هامش تضخم. دون ترفيه. تدرّج: 1 ثم 3 ثم 6 ثم 12.¦每月必要开支×12 + 通胀缓冲，不含娱乐。分步：1、3、6、12 个月。
cu.l3t¦Три режима¦Three modes¦Tres modos¦Три режими¦Üç mod¦ثلاثة أوضاع¦三种模式
cu.l3¦🟢 Живём как обычно. 🟡 Доход пропал надолго: режем расходы. 🔴 Тяжёлый кризис: только еда, жильё и лекарства. Одна и та же сумма в жёстком режиме держит в несколько раз дольше.¦🟢 Live as usual. 🟡 No income for long: cut costs. 🔴 Severe crisis: only food, housing, medicine. The same sum lasts several times longer.¦🟢 Vida normal. 🟡 Sin ingresos mucho tiempo: recortes. 🔴 Crisis grave: solo comida, techo y medicinas. La misma suma dura mucho más.¦🟢 Живемо як зазвичай. 🟡 Доходу немає довго: скорочуємо. 🔴 Важка криза: лише їжа, житло, ліки. Та сама сума тримає в кілька разів довше.¦🟢 Her zamanki gibi. 🟡 Uzun süre gelir yok: kıs. 🔴 Ağır kriz: yalnız gıda, barınma, ilaç. Aynı para çok daha uzun yeter.¦🟢 كالمعتاد. 🟡 انقطاع طويل: تقليص. 🔴 أزمة شديدة: طعام وسكن ودواء فقط. المبلغ نفسه يدوم أضعافًا.¦🟢 照常。🟡 长期无收入：缩减。🔴 严重危机：只保吃住医。同样的钱能撑数倍时间。
cu.l4t¦Где хранить¦Where to keep it¦Dónde guardarlo¦Де зберігати¦Nerede saklanır¦أين تحفظه¦存放在哪
cu.l4¦Наличные выручают, когда не работают банки и карты, поэтому часть подушки держат физически дома. Но наличные могут украсть, они горят и обесцениваются: используйте сейф, никому не говорите и не держите всё в одном месте. Частый вариант: запас на 1–3 месяца наличными в двух валютах, остальное на надёжном счёте с быстрым доступом. Акции и криптовалюта для подушки не подходят.¦Cash helps when banks and cards fail, so keep part of it physically at home. But cash can be stolen, burn and lose value: use a safe, tell nobody, don't keep it all in one place. A common split: 1–3 months in cash in two currencies, the rest in a safe instant-access account. No stocks or crypto.¦El efectivo sirve si fallan bancos y tarjetas: guarda una parte en casa. Pero se roba, se quema y pierde valor: usa caja fuerte y no lo tengas todo junto. Habitual: 1–3 meses en efectivo en dos monedas y el resto en cuenta segura. Nada de acciones ni cripto.¦Готівка рятує, коли не працюють банки, тож частину тримають удома. Але її можуть вкрасти, вона горить і знецінюється: сейф, нікому не кажіть, не все в одному місці. Часто: 1–3 місяці готівкою у двох валютах, решта на надійному рахунку. Акції та крипта не підходять.¦Nakit, banka ve kart çalışmadığında işe yarar; bir kısmını evde tut. Ama çalınır, yanar, değer kaybeder: kasa kullan, hepsini bir yerde tutma. Yaygın: 1–3 ay iki para biriminde nakit, kalanı güvenli hesapta. Hisse ve kripto uygun değil.¦النقد ينفع عند تعطل البنوك فاحتفظ بجزء في البيت. لكنه يُسرق ويحترق ويفقد قيمته: استخدم خزنة ولا تضعه كله في مكان واحد. الشائع: 1–3 أشهر نقدًا بعملتين والباقي في حساب آمن. لا أسهم ولا عملات رقمية.¦银行和刷卡失灵时现金管用，可在家放一部分。但现金会被盗、被烧、贬值：用保险箱、别放一处。常见：1–3 个月现金（两种货币），其余放安全活期。股票和加密货币不合适。
cu.l5t¦Когда тратить¦When to use it¦Cuándo usarlo¦Коли витрачати¦Ne zaman harcanır¦متى تستخدمه¦何时动用
cu.l5¦Только если пропал доход или случилось непредвиденное. Скидка на телефон — не повод. Потратили — сразу начинайте восполнять.¦Only when income stops or something unforeseen happens. A phone sale is not a reason. Refill it right after use.¦Solo si se corta el ingreso o hay un imprevisto. Una oferta no es motivo. Repónlo enseguida.¦Лише якщо зник дохід чи сталося непередбачене. Знижка — не привід. Витратили — одразу поповнюйте.¦Yalnız gelir kesilince veya beklenmedik durumda. İndirim sebep değil. Kullanınca hemen tamamla.¦فقط عند انقطاع الدخل أو طارئ. التخفيضات ليست سببًا. عوّضه فورًا.¦仅在收入中断或突发时。打折不是理由。用后立即补足。
cu.rmT¦Убрать подушку безопасности?¦Remove the emergency fund?¦¿Quitar el fondo de emergencia?¦Прибрати подушку безпеки?¦Acil fon kaldırılsın mı?¦إزالة صندوق الطوارئ؟¦移除应急基金？
cu.rm¦Прежде чем убрать, вспомните, для чего она.¦Before removing it, remember what it is for.¦Antes de quitarlo, recuerda para qué sirve.¦Перш ніж прибрати, згадайте, для чого вона.¦Kaldırmadan önce ne işe yaradığını hatırla.¦قبل إزالته تذكّر فائدته.¦移除前先想想它的用途。
cu.still¦Всё равно убрать¦Remove anyway¦Quitar igualmente¦Все одно прибрати¦Yine de kaldır¦إزالة رغم ذلك¦仍然移除
dm.bar¦Тестовые данные: посмотрите возможности¦Sample data: explore the app¦Datos de prueba: explora la app¦Тестові дані: подивіться можливості¦Örnek veriler: uygulamayı keşfet¦بيانات تجريبية: استكشف التطبيق¦示例数据：体验功能
dm.del¦Удалить тест¦Delete sample¦Borrar prueba¦Видалити тест¦Örneği sil¦حذف التجريبي¦删除示例
dm.ask¦Удалить тестовое заполнение? Ваши собственные записи ({n}) останутся.¦Delete sample data? Your own entries ({n}) will stay.¦¿Borrar los datos de prueba? Tus registros ({n}) se quedan.¦Видалити тестове заповнення? Ваші записи ({n}) залишаться.¦Örnek veriler silinsin mi? Kendi kayıtların ({n}) kalır.¦حذف البيانات التجريبية؟ ستبقى سجلاتك ({n}).¦删除示例数据？你自己的记录（{n}）会保留。
dm.cur¦Сначала удалите тестовые данные, потом меняйте валюту¦Delete sample data first, then change the currency¦Borra primero los datos de prueba¦Спершу видаліть тестові дані¦Önce örnek verileri sil¦احذف البيانات التجريبية أولًا¦请先删除示例数据再换货币
`;
