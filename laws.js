'use strict';
/* 100 законов финансовой грамотности: 10 тем по 10. ru¦en¦es¦uk¦tr¦ar¦zh. Строка с # — тема */
const LAWS_RAW = `
#🧠 Мышление¦🧠 Mindset¦🧠 Mentalidad¦🧠 Мислення¦🧠 Zihniyet¦🧠 العقلية¦🧠 思维
Вы отвечаете за свои деньги сами.¦You alone are responsible for your money.¦Tú eres responsable de tu dinero.¦Ви самі відповідаєте за свої гроші.¦Paranızdan siz sorumlusunuz.¦أنت المسؤول عن مالك.¦你的钱由你自己负责。
Богатство — то, что вы сохранили, а не потратили.¦Wealth is what you keep, not what you spend.¦La riqueza es lo que conservas, no lo que gastas.¦Багатство — те, що ви зберегли, а не витратили.¦Zenginlik harcadığınız değil, sakladığınızdır.¦الثروة ما تحتفظ به لا ما تنفقه.¦财富是留下的，不是花掉的。
Тратьте меньше, чем зарабатываете.¦Spend less than you earn.¦Gasta menos de lo que ganas.¦Витрачайте менше, ніж заробляєте.¦Kazandığınızdan az harcayın.¦أنفق أقل مما تكسب.¦花的要比赚的少。
Время важнее денег: его не вернуть.¦Time beats money: you can't get it back.¦El tiempo vale más que el dinero: no vuelve.¦Час важливіший за гроші: його не повернути.¦Zaman paradan değerlidir, geri gelmez.¦الوقت أثمن من المال فهو لا يعود.¦时间比钱贵，一去不返。
Сравнивайте себя с собой вчерашним.¦Compare yourself with who you were yesterday.¦Compárate con quien eras ayer.¦Порівнюйте себе з собою вчорашнім.¦Kendinizi dünkü halinizle kıyaslayın.¦قارن نفسك بما كنت عليه أمس.¦只和昨天的自己比。
Маленькие шаги каждый день сильнее рывка раз в год.¦Small daily steps beat one yearly sprint.¦Pequeños pasos diarios vencen a un gran esfuerzo anual.¦Малі щоденні кроки сильніші за ривок раз на рік.¦Her gün küçük adım, yılda bir hamleden güçlüdür.¦خطوات يومية صغيرة أقوى من قفزة سنوية.¦每天一小步胜过每年一大步。
Не принимайте решений о деньгах на эмоциях.¦Never make money decisions on emotion.¦No decidas sobre dinero con emociones.¦Не вирішуйте про гроші на емоціях.¦Parayla ilgili kararı duyguyla vermeyin.¦لا تتخذ قرارات مالية بعاطفة.¦不要情绪化做金钱决定。
Ошибки — плата за опыт. Не платите за один урок дважды.¦Mistakes are tuition. Don't pay for the same lesson twice.¦Los errores enseñan. No pagues dos veces la misma lección.¦Помилки — плата за досвід. Не платіть двічі за один урок.¦Hata, deneyimin bedelidir. Aynı derse iki kez ödemeyin.¦الأخطاء ثمن الخبرة فلا تدفعه مرتين.¦错误是学费，别为同一课交两次。
Говорите о деньгах в семье открыто.¦Talk about money openly at home.¦Habla de dinero abiertamente en casa.¦Говоріть про гроші в родині відкрито.¦Ailede parayı açıkça konuşun.¦تحدثوا عن المال بصراحة في الأسرة.¦在家里坦诚谈钱。
Решите, что для вас «достаточно».¦Decide what "enough" means to you.¦Decide qué es «suficiente» para ti.¦Вирішіть, що для вас «достатньо».¦Sizin için «yeterli»nin ne olduğunu belirleyin.¦حدد ما معنى «الكفاية» لك.¦想清楚对你来说多少才「够」。
#📒 Бюджет¦📒 Budget¦📒 Presupuesto¦📒 Бюджет¦📒 Bütçe¦📒 الميزانية¦📒 预算
Чего не считаете, тем не управляете.¦You can't manage what you don't track.¦No controlas lo que no mides.¦Чого не рахуєте, тим не керуєте.¦Ölçmediğinizi yönetemezsiniz.¦ما لا تتابعه لا تديره.¦不记录就无法管理。
Записывайте трату сразу.¦Log each expense right away.¦Anota cada gasto al momento.¦Записуйте витрату одразу.¦Her gideri hemen yazın.¦سجّل كل مصروف فورًا.¦花了马上记。
Дайте каждой единице денег задачу.¦Give every coin a job.¦Dale una tarea a cada moneda.¦Дайте кожній монеті завдання.¦Her kuruşa bir görev verin.¦أعطِ كل قرش مهمة.¦让每一分钱都有任务。
Планируйте месяц до его начала.¦Plan the month before it starts.¦Planifica el mes antes de empezar.¦Плануйте місяць до його початку.¦Ayı başlamadan planlayın.¦خطط للشهر قبل بدايته.¦月初之前先做计划。
Ориентир 50/30/20: нужное, желания, сбережения.¦Guide 50/30/20: needs, wants, savings.¦Guía 50/30/20: necesidades, deseos, ahorro.¦Орієнтир 50/30/20: потрібне, бажання, заощадження.¦Kılavuz 50/30/20: ihtiyaç, istek, birikim.¦قاعدة 50/30/20: حاجات ورغبات وادخار.¦50/30/20：必需、想要、储蓄。
Закладывайте 5–10% на непредвиденное.¦Keep 5–10% for surprises.¦Reserva un 5–10% para imprevistos.¦Закладайте 5–10% на непередбачене.¦%5–10 beklenmedik için ayırın.¦خصص 5–10% للطوارئ الصغيرة.¦留 5–10% 应对意外。
Годовые траты делите на 12 и копите помесячно.¦Split yearly bills by 12 and save monthly.¦Divide los gastos anuales entre 12.¦Річні витрати діліть на 12 і відкладайте щомісяця.¦Yıllık gideri 12'ye bölüp her ay ayırın.¦قسّم المصاريف السنوية على 12.¦年度开支除以 12 按月存。
Раз в неделю 10 минут на деньги.¦Give money 10 minutes a week.¦Dedica 10 minutos semanales al dinero.¦Раз на тиждень 10 хвилин на гроші.¦Haftada 10 dakika paraya ayırın.¦خصص 10 دقائق أسبوعيًا لمالك.¦每周花 10 分钟看账。
Бюджет не сошёлся — меняйте план, а не бросайте.¦Budget failed? Adjust it, don't quit.¦¿Falló el presupuesto? Ajústalo, no lo dejes.¦Бюджет не зійшовся — змініть план, не кидайте.¦Bütçe tutmadıysa düzeltin, bırakmayın.¦إن فشلت الميزانية عدّلها ولا تتركها.¦预算没守住就调整，别放弃。
Сверяйте учёт с реальными остатками.¦Check records against real balances.¦Compara tus registros con saldos reales.¦Звіряйте облік з реальними залишками.¦Kayıtları gerçek bakiyeyle karşılaştırın.¦طابق سجلاتك مع الأرصدة الفعلية.¦账目要与真实余额核对。
#🐷 Сбережения¦🐷 Saving¦🐷 Ahorro¦🐷 Заощадження¦🐷 Birikim¦🐷 الادخار¦🐷 储蓄
Сначала заплатите себе.¦Pay yourself first.¦Págate primero a ti.¦Спершу заплатіть собі.¦Önce kendinize ödeyin.¦ادفع لنفسك أولًا.¦先付给自己。
Откладывайте минимум 10% дохода.¦Save at least 10% of income.¦Ahorra al menos el 10%.¦Відкладайте щонайменше 10% доходу.¦Gelirin en az %10'unu ayırın.¦ادخر 10% على الأقل من دخلك.¦至少存收入的 10%。
Автоматизируйте накопления.¦Automate your saving.¦Automatiza el ahorro.¦Автоматизуйте заощадження.¦Birikimi otomatikleştirin.¦اجعل الادخار تلقائيًا.¦让储蓄自动化。
Половину прибавки к зарплате — в накопления.¦Save half of every raise.¦Ahorra la mitad de cada aumento.¦Половину надбавки — у заощадження.¦Her zammın yarısını biriktirin.¦ادخر نصف كل زيادة.¦加薪的一半存起来。
Подушка безопасности важнее инвестиций.¦Emergency fund before investing.¦Fondo de emergencia antes de invertir.¦Подушка безпеки важливіша за інвестиції.¦Yatırımdan önce acil durum fonu.¦صندوق الطوارئ قبل الاستثمار.¦先有应急金，再投资。
Первая цель — месяц обязательных расходов.¦First goal: one month of essentials.¦Primera meta: un mes de gastos básicos.¦Перша ціль — місяць обов'язкових витрат.¦İlk hedef: bir aylık zorunlu gider.¦الهدف الأول: شهر من الأساسيات.¦第一目标：一个月必要开支。
Держите накопления отдельно от карты для трат.¦Keep savings apart from spending money.¦Separa el ahorro del dinero de gastar.¦Тримайте заощадження окремо від витрат.¦Birikimi harcama parasından ayırın.¦افصل المدخرات عن مال الإنفاق.¦储蓄和花销分开放。
У каждой цели — сумма и дата.¦Every goal needs a sum and a date.¦Cada meta necesita importe y fecha.¦У кожної цілі — сума й дата.¦Her hedefin tutarı ve tarihi olsun.¦لكل هدف مبلغ وتاريخ.¦每个目标都要有金额和日期。
Лишние деньги сразу отправляйте в цель.¦Send windfalls straight to a goal.¦Envía lo extra directo a una meta.¦Зайві гроші одразу спрямовуйте в ціль.¦Fazla parayı hemen hedefe aktarın.¦حوّل المال الإضافي فورًا إلى هدف.¦意外之财直接进目标。
Не трогайте накопления ради желаний.¦Don't raid savings for wants.¦No toques el ahorro por caprichos.¦Не чіпайте заощадження заради бажань.¦İstekler için birikime dokunmayın.¦لا تمس المدخرات لأجل الرغبات.¦别为欲望动用储蓄。
#🛒 Расходы¦🛒 Spending¦🛒 Gastos¦🛒 Витрати¦🛒 Harcama¦🛒 الإنفاق¦🛒 消费
Отличайте «нужно» от «хочу».¦Tell needs from wants.¦Distingue necesidad de deseo.¦Відрізняйте «потрібно» від «хочу».¦İhtiyacı istekten ayırın.¦ميّز الحاجة من الرغبة.¦分清需要和想要。
Крупную покупку отложите на 48 часов.¦Wait 48 hours before big purchases.¦Espera 48 horas antes de una compra grande.¦Велику покупку відкладіть на 48 годин.¦Büyük alımdan önce 48 saat bekleyin.¦انتظر 48 ساعة قبل الشراء الكبير.¦大件先等 48 小时。
Считайте цену в часах своей работы.¦Price things in hours of your work.¦Mide el precio en horas de trabajo.¦Рахуйте ціну в годинах роботи.¦Fiyatı çalışma saatinizle ölçün.¦احسب السعر بساعات عملك.¦用工作小时衡量价格。
Ходите в магазин со списком и сытыми.¦Shop with a list and not hungry.¦Compra con lista y sin hambre.¦Ходіть у магазин зі списком і ситими.¦Markete listeyle ve tok gidin.¦تسوّق بقائمة وأنت شبعان.¦带清单、吃饱再购物。
Скидка на ненужное — это трата.¦A discount on what you don't need is a cost.¦Un descuento en lo innecesario es un gasto.¦Знижка на непотрібне — це витрата.¦Gereksiz şeyde indirim, giderdir.¦الخصم على ما لا تحتاجه خسارة.¦不需要的东西打折也是浪费。
Раз в квартал проверяйте подписки.¦Review subscriptions every quarter.¦Revisa suscripciones cada trimestre.¦Раз на квартал перевіряйте підписки.¦Abonelikleri üç ayda bir gözden geçirin.¦راجع اشتراكاتك كل ربع سنة.¦每季度检查订阅。
Дешёвое часто выходит дороже.¦Cheap often costs more.¦Lo barato suele salir caro.¦Дешеве часто виходить дорожче.¦Ucuz çoğu zaman pahalıya gelir.¦الرخيص غالبًا أغلى.¦便宜往往更贵。
Мелкие траты складываются в крупные.¦Small leaks add up.¦Los pequeños gastos suman.¦Дрібні витрати складаються у великі.¦Küçük giderler birikir.¦النفقات الصغيرة تتراكم.¦小钱积成大钱。
Не покупайте, чтобы произвести впечатление.¦Don't buy to impress.¦No compres para impresionar.¦Не купуйте, щоб справити враження.¦Etkilemek için satın almayın.¦لا تشترِ لتبهر الآخرين.¦不要为面子买单。
Тратьте осознанно на то, что любите.¦Spend consciously on what you love.¦Gasta con conciencia en lo que amas.¦Витрачайте свідомо на те, що любите.¦Sevdiğinize bilinçli harcayın.¦أنفق بوعي على ما تحب.¦有意识地为所爱花钱。
#💳 Долги¦💳 Debt¦💳 Deudas¦💳 Борги¦💳 Borç¦💳 الديون¦💳 债务
Не берите в долг на развлечения.¦Never borrow for fun.¦No te endeudes por ocio.¦Не позичайте на розваги.¦Eğlence için borç almayın.¦لا تقترض للترفيه.¦别为玩乐借钱。
Смотрите на полную стоимость кредита.¦Look at the full cost of a loan.¦Mira el coste total del préstamo.¦Дивіться на повну вартість кредиту.¦Kredinin toplam maliyetine bakın.¦انظر إلى التكلفة الكاملة للقرض.¦看贷款总成本。
Сначала гасите самый дорогой долг.¦Pay the costliest debt first.¦Paga primero la deuda más cara.¦Спершу гасіть найдорожчий борг.¦Önce en pahalı borcu kapatın.¦سدد أغلى دين أولًا.¦先还利率最高的债。
Кредитку гасите полностью каждый месяц.¦Pay the credit card in full monthly.¦Paga la tarjeta completa cada mes.¦Кредитку гасіть повністю щомісяця.¦Kredi kartını her ay tam ödeyin.¦سدد البطاقة كاملة كل شهر.¦信用卡每月全额还清。
Платежи по долгам — не больше 30% дохода.¦Keep debt payments under 30% of income.¦Pagos de deuda por debajo del 30%.¦Платежі за боргами — до 30% доходу.¦Borç ödemesi gelirin %30'unu aşmasın.¦لا تتجاوز أقساطك 30% من دخلك.¦还债不超过收入 30%。
Не закрывайте кредит новым, более дорогим.¦Don't cover a loan with a pricier one.¦No tapes un préstamo con otro más caro.¦Не закривайте кредит дорожчим.¦Krediyi daha pahalısıyla kapatmayın.¦لا تسدد قرضًا بقرض أغلى.¦别用更贵的贷款还贷。
Не поручайтесь за чужой долг.¦Don't co-sign other people's debt.¦No avales deudas ajenas.¦Не поручайтеся за чужий борг.¦Başkasının borcuna kefil olmayın.¦لا تكفل ديون الآخرين.¦别替人担保。
Давайте в долг только то, что готовы потерять.¦Lend only what you can lose.¦Presta solo lo que puedas perder.¦Позичайте лише те, що готові втратити.¦Yalnız kaybetmeyi göze aldığınızı verin.¦أقرض فقط ما تتحمل خسارته.¦只借出输得起的钱。
Не можете платить — сразу говорите с кредитором.¦Can't pay? Talk to the lender early.¦¿No puedes pagar? Habla pronto con el acreedor.¦Не можете платити — одразу говоріть з кредитором.¦Ödeyemiyorsanız hemen alacaklıyla konuşun.¦إن عجزت عن السداد فكلّم الدائن مبكرًا.¦还不起要尽早和债主沟通。
Закрыли долг — платёж направьте в накопления.¦Debt paid? Redirect the payment to savings.¦Deuda pagada: pasa la cuota al ahorro.¦Закрили борг — платіж у заощадження.¦Borç bitince taksiti birikime yönlendirin.¦بعد سداد الدين حوّل القسط إلى الادخار.¦债清后把月供转为储蓄。
#💼 Доход¦💼 Income¦💼 Ingresos¦💼 Дохід¦💼 Gelir¦💼 الدخل¦💼 收入
Навыки — лучшая инвестиция.¦Skills are the best investment.¦Las habilidades son la mejor inversión.¦Навички — найкраща інвестиція.¦Beceri en iyi yatırımdır.¦المهارات أفضل استثمار.¦技能是最好的投资。
Один источник дохода — это риск.¦One income source is a risk.¦Una sola fuente de ingresos es un riesgo.¦Одне джерело доходу — це ризик.¦Tek gelir kaynağı risktir.¦مصدر دخل واحد مخاطرة.¦单一收入是风险。
Раз в год просите повышения с фактами.¦Ask for a raise yearly, with facts.¦Pide un aumento al año, con hechos.¦Раз на рік просіть підвищення з фактами.¦Yılda bir, kanıtla zam isteyin.¦اطلب زيادة سنويًا بالأدلة.¦每年用事实谈加薪。
Платят за пользу, а не за усталость.¦You're paid for value, not fatigue.¦Te pagan por valor, no por cansancio.¦Платять за користь, а не за втому.¦Para yorgunluğa değil değere ödenir.¦تُدفع لك مقابل القيمة لا التعب.¦报酬来自价值而非辛苦。
Знайте свою рыночную цену.¦Know your market value.¦Conoce tu valor de mercado.¦Знайте свою ринкову ціну.¦Piyasa değerinizi bilin.¦اعرف قيمتك في السوق.¦了解自己的市场价值。
Отношения с людьми приносят доход годами.¦Good relationships pay off for years.¦Las buenas relaciones rinden años.¦Стосунки з людьми приносять дохід роками.¦İyi ilişkiler yıllarca kazandırır.¦العلاقات الجيدة تثمر لسنوات.¦好人脉长期有回报。
Нестабильный доход? Живите по худшему месяцу.¦Irregular income? Budget on the worst month.¦¿Ingreso irregular? Vive según el peor mes.¦Нестабільний дохід? Живіть за найгіршим місяцем.¦Gelir düzensizse en kötü aya göre yaşayın.¦دخل متقلب؟ عِش وفق أسوأ شهر.¦收入不稳就按最差月份过。
Разделяйте личные деньги и деньги бизнеса.¦Separate personal and business money.¦Separa dinero personal y del negocio.¦Розділяйте особисті гроші та бізнесу.¦Kişisel ve iş parasını ayırın.¦افصل مالك عن مال عملك.¦个人与生意的钱分开。
С дохода сразу откладывайте налоги.¦Set taxes aside immediately.¦Aparta los impuestos de inmediato.¦З доходу одразу відкладайте податки.¦Vergiyi hemen ayırın.¦خصص الضرائب فور استلام الدخل.¦收入一到先留税款。
Здоровье — основа заработка.¦Health is the base of earning.¦La salud es la base del ingreso.¦Здоров'я — основа заробітку.¦Sağlık kazancın temelidir.¦الصحة أساس الكسب.¦健康是赚钱的基础。
#📈 Инвестиции¦📈 Investing¦📈 Inversión¦📈 Інвестиції¦📈 Yatırım¦📈 الاستثمار¦📈 投资
Не вкладывайте в то, чего не понимаете.¦Don't invest in what you don't understand.¦No inviertas en lo que no entiendes.¦Не вкладайте в те, чого не розумієте.¦Anlamadığınıza yatırım yapmayın.¦لا تستثمر فيما لا تفهمه.¦不懂的不投。
Чем выше обещанный доход, тем выше риск.¦Higher promised return means higher risk.¦Más rentabilidad prometida, más riesgo.¦Що вища обіцяна дохідність, то вищий ризик.¦Vaat edilen getiri arttıkça risk artar.¦كلما زاد العائد الموعود زاد الخطر.¦承诺收益越高风险越大。
Не кладите всё в одну корзину.¦Diversify: never one basket.¦Diversifica: nunca una sola cesta.¦Не кладіть усе в один кошик.¦Her şeyi tek sepete koymayın.¦لا تضع كل شيء في سلة واحدة.¦别把鸡蛋放一个篮子。
Начните рано: время умножает деньги.¦Start early: time multiplies money.¦Empieza pronto: el tiempo multiplica.¦Почніть рано: час множить гроші.¦Erken başlayın: zaman parayı çoğaltır.¦ابدأ مبكرًا فالوقت يضاعف المال.¦趁早开始，时间放大金钱。
Инвестируйте регулярно, не угадывая рынок.¦Invest regularly, don't time the market.¦Invierte regularmente sin adivinar el mercado.¦Інвестуйте регулярно, не вгадуючи ринок.¦Piyasayı tahmin etmeden düzenli yatırın.¦استثمر بانتظام دون توقيت السوق.¦定期投资，不择时。
Следите за комиссиями: они съедают доход.¦Watch fees: they eat returns.¦Vigila las comisiones: se comen la ganancia.¦Стежте за комісіями: вони з'їдають дохід.¦Komisyonlara dikkat: getiriyi yer.¦راقب الرسوم فهي تأكل العائد.¦留意费用，它侵蚀收益。
Не инвестируйте деньги ближайшего года.¦Don't invest money you need this year.¦No inviertas dinero que usarás este año.¦Не інвестуйте гроші найближчого року.¦Bir yıl içinde lazım parayı yatırmayın.¦لا تستثمر مالًا تحتاجه هذا العام.¦一年内要用的钱不投。
Реинвестируйте прибыль.¦Reinvest your gains.¦Reinvierte las ganancias.¦Реінвестуйте прибуток.¦Kazancı yeniden yatırın.¦أعد استثمار الأرباح.¦收益再投资。
Падение рынка — не повод для паники.¦A market drop is no reason to panic.¦Una caída no es motivo de pánico.¦Падіння ринку — не привід для паніки.¦Piyasa düşüşü panik sebebi değildir.¦هبوط السوق ليس سببًا للذعر.¦市场下跌不必恐慌。
Никогда не инвестируйте в долг.¦Never invest borrowed money.¦Nunca inviertas dinero prestado.¦Ніколи не інвестуйте в борг.¦Borç parayla yatırım yapmayın.¦لا تستثمر مالًا مقترضًا.¦绝不借钱投资。
#🛡️ Защита¦🛡️ Protection¦🛡️ Protección¦🛡️ Захист¦🛡️ Koruma¦🛡️ الحماية¦🛡️ 防护
Страхуйте то, что не сможете восстановить сами.¦Insure what you can't afford to replace.¦Asegura lo que no puedas reponer.¦Страхуйте те, що не відновите самі.¦Yerine koyamayacağınızı sigortalayın.¦أمّن ما لا تستطيع تعويضه.¦为承担不起的损失投保。
Никому не сообщайте коды и пароли.¦Never share codes or passwords.¦No compartas códigos ni contraseñas.¦Нікому не повідомляйте коди й паролі.¦Kod ve şifreleri kimseyle paylaşmayın.¦لا تشارك الرموز وكلمات المرور.¦验证码密码不告诉任何人。
«Гарантированный доход» — признак обмана.¦"Guaranteed profit" signals fraud.¦«Ganancia garantizada» es señal de fraude.¦«Гарантований дохід» — ознака обману.¦«Garantili kazanç» dolandırıcılık işaretidir.¦«الربح المضمون» علامة احتيال.¦「保证收益」是骗局信号。
Торопят с деньгами — остановитесь.¦Rushed about money? Stop.¦¿Te meten prisa? Detente.¦Квапите з грошима — зупиніться.¦Para için acele ettiriliyorsanız durun.¦إن استعجلوك في المال فتوقف.¦有人催你付钱就停下。
Читайте договор до подписи.¦Read contracts before signing.¦Lee el contrato antes de firmar.¦Читайте договір до підпису.¦İmzadan önce sözleşmeyi okuyun.¦اقرأ العقد قبل التوقيع.¦签字前读合同。
Двухфакторная защита — на всех счетах.¦Use two-factor login everywhere.¦Usa doble factor en todo.¦Двофакторний захист — на всіх рахунках.¦Her hesapta iki adımlı doğrulama.¦فعّل التحقق بخطوتين في كل الحسابات.¦所有账户开启双重验证。
Храните деньги минимум в двух местах.¦Keep money in at least two places.¦Guarda dinero en al menos dos sitios.¦Зберігайте гроші щонайменше у двох місцях.¦Parayı en az iki yerde tutun.¦احفظ مالك في مكانين على الأقل.¦钱至少放两处。
Имейте запас наличных на случай сбоя.¦Keep some cash for outages.¦Ten algo de efectivo por si falla todo.¦Майте запас готівки на випадок збою.¦Kesinti için biraz nakit bulundurun.¦احتفظ ببعض النقد للطوارئ.¦备些现金以防系统故障。
Проверяйте выписки каждый месяц.¦Check statements every month.¦Revisa los extractos cada mes.¦Перевіряйте виписки щомісяця.¦Ekstreleri her ay kontrol edin.¦راجع كشوف الحساب شهريًا.¦每月核对账单。
Оформите завещание и доступы для близких.¦Prepare a will and access for family.¦Prepara testamento y accesos para tu familia.¦Оформіть заповіт і доступи для близьких.¦Vasiyet ve yakınlarınız için erişim hazırlayın.¦جهّز وصية ووسائل وصول لأسرتك.¦准备遗嘱和家人访问方式。
#👨‍👩‍👧 Семья¦👨‍👩‍👧 Family¦👨‍👩‍👧 Familia¦👨‍👩‍👧 Сім'я¦👨‍👩‍👧 Aile¦👨‍👩‍👧 الأسرة¦👨‍👩‍👧 家庭
Общие цели объединяют сильнее общего счёта.¦Shared goals unite more than a shared account.¦Las metas comunes unen más que la cuenta.¦Спільні цілі об'єднують сильніше за рахунок.¦Ortak hedef, ortak hesaptan güçlüdür.¦الأهداف المشتركة توحّد أكثر من الحساب.¦共同目标胜过共同账户。
У каждого должны быть личные деньги.¦Everyone needs personal money.¦Cada uno necesita dinero propio.¦У кожного мають бути особисті гроші.¦Herkesin kişisel parası olmalı.¦لكل فرد مال شخصي.¦每个人都要有自己的钱。
Крупные решения принимайте вместе.¦Make big decisions together.¦Decidid juntos lo importante.¦Великі рішення ухвалюйте разом.¦Büyük kararları birlikte alın.¦اتخذوا القرارات الكبيرة معًا.¦大事一起决定。
Договоритесь о сумме, требующей совета.¦Agree on an amount that needs discussion.¦Acordad desde qué importe se consulta.¦Домовтеся про суму, що потребує поради.¦Danışma gerektiren tutarı belirleyin.¦اتفقوا على مبلغ يستلزم التشاور.¦约定超过多少要商量。
Учите детей деньгам с малых лет.¦Teach kids about money early.¦Enseña a los niños sobre dinero pronto.¦Вчіть дітей грошей змалку.¦Çocuklara parayı erken öğretin.¦علّم الأطفال المال مبكرًا.¦从小教孩子理财。
Не скрывайте долги от партнёра.¦Don't hide debts from your partner.¦No ocultes deudas a tu pareja.¦Не приховуйте борги від партнера.¦Borcu eşinizden saklamayın.¦لا تخفِ ديونك عن شريكك.¦别对伴侣隐瞒债务。
Помогайте близким из бюджета, а не в ущерб себе.¦Help family from budget, not at your cost.¦Ayuda a los tuyos desde el presupuesto.¦Допомагайте близьким з бюджету, не на шкоду собі.¦Yakınlara bütçeden yardım edin, zarar görmeden.¦ساعد أهلك من الميزانية دون أن تضر نفسك.¦在预算内帮助亲人。
Подарок ценен вниманием, а не ценой.¦A gift is about care, not price.¦Un regalo vale por el cariño, no el precio.¦Подарунок цінний увагою, а не ціною.¦Hediye fiyatla değil özenle değerlidir.¦قيمة الهدية في الاهتمام لا السعر.¦礼物贵在心意。
Раз в месяц — семейная встреча о деньгах.¦Hold a monthly family money meeting.¦Reunión familiar de dinero cada mes.¦Раз на місяць — сімейна розмова про гроші.¦Ayda bir aile bütçe toplantısı yapın.¦اجتماع عائلي شهري عن المال.¦每月一次家庭财务会。
Дети учатся на вашем примере.¦Children learn from your example.¦Los niños aprenden de tu ejemplo.¦Діти вчаться на вашому прикладі.¦Çocuklar sizi örnek alır.¦الأطفال يتعلمون من قدوتك.¦孩子以你为榜样。
#🏔️ Свобода¦🏔️ Freedom¦🏔️ Libertad¦🏔️ Свобода¦🏔️ Özgürlük¦🏔️ الحرية¦🏔️ 自由
Деньги — инструмент, а не цель жизни.¦Money is a tool, not life's goal.¦El dinero es herramienta, no meta.¦Гроші — інструмент, а не мета життя.¦Para araçtır, amaç değil.¦المال أداة لا غاية.¦钱是工具，不是目的。
Свобода — когда доход от активов покрывает расходы.¦Freedom: assets cover your expenses.¦Libertad: los activos cubren tus gastos.¦Свобода — коли дохід від активів покриває витрати.¦Özgürlük: varlık geliri giderleri karşılar.¦الحرية حين تغطي أصولك نفقاتك.¦自由是资产收入覆盖开支。
Покупайте активы, а не статус.¦Buy assets, not status.¦Compra activos, no estatus.¦Купуйте активи, а не статус.¦Statü değil varlık satın alın.¦اشترِ أصولًا لا مظاهر.¦买资产，不买面子。
О пенсии думайте в молодости.¦Plan retirement while young.¦Planea tu retiro de joven.¦Про пенсію думайте замолоду.¦Emekliliği gençken planlayın.¦خطط للتقاعد في شبابك.¦年轻时就规划养老。
Учитывайте инфляцию в планах.¦Include inflation in your plans.¦Incluye la inflación en tus planes.¦Враховуйте інфляцію в планах.¦Planlarınıza enflasyonu katın.¦احسب التضخم في خططك.¦计划要算上通胀。
Раз в год считайте свой капитал.¦Calculate net worth yearly.¦Calcula tu patrimonio cada año.¦Раз на рік рахуйте свій капітал.¦Yılda bir net varlığınızı hesaplayın.¦احسب صافي ثروتك سنويًا.¦每年算一次净资产。
Терпение приносит больше, чем азарт.¦Patience earns more than thrill.¦La paciencia rinde más que la emoción.¦Терпіння приносить більше, ніж азарт.¦Sabır, heyecandan çok kazandırır.¦الصبر أربح من المغامرة.¦耐心胜过冒进。
Читайте о деньгах хотя бы 10 минут в день.¦Read about money 10 minutes a day.¦Lee sobre dinero 10 minutos al día.¦Читайте про гроші 10 хвилин на день.¦Günde 10 dakika para hakkında okuyun.¦اقرأ عن المال 10 دقائق يوميًا.¦每天读 10 分钟理财。
Делитесь: щедрость тоже часть богатства.¦Give: generosity is part of wealth.¦Comparte: la generosidad es riqueza.¦Діліться: щедрість теж частина багатства.¦Paylaşın: cömertlik zenginliğin parçasıdır.¦شارك فالكرم جزء من الغنى.¦乐于分享，慷慨也是富有。
Начните сегодня: идеального момента не будет.¦Start today: no perfect moment comes.¦Empieza hoy: no hay momento perfecto.¦Почніть сьогодні: ідеального моменту не буде.¦Bugün başlayın: kusursuz an gelmez.¦ابدأ اليوم فلا وقت مثالي.¦今天就开始，没有完美时机。
`;
const BOOKS_RAW = `
Психология денег — Морган Хаузел¦The Psychology of Money — Morgan Housel¦La psicología del dinero — Morgan Housel¦Психологія грошей — Морган Гаузел¦Paranın Psikolojisi — Morgan Housel¦سيكولوجية المال — مورغان هاوسل¦金钱心理学 — 摩根·豪泽尔
Почему поведение важнее знаний: о терпении, удаче и жадности.¦Why behavior matters more than knowledge: patience, luck, greed.¦Por qué la conducta pesa más que el saber: paciencia, suerte, codicia.¦Чому поведінка важливіша за знання: терпіння, удача, жадібність.¦Davranış neden bilgiden önemli: sabır, şans, açgözlülük.¦لماذا السلوك أهم من المعرفة: الصبر والحظ والطمع.¦为何行为比知识重要：耐心、运气与贪婪。
Самый богатый человек в Вавилоне — Джордж Клейсон¦The Richest Man in Babylon — George S. Clason¦El hombre más rico de Babilonia — George S. Clason¦Найбагатший чоловік у Вавилоні — Джордж Клейсон¦Babil'in En Zengin Adamı — George S. Clason¦أغنى رجل في بابل — جورج كلاسون¦巴比伦最富有的人 — 乔治·克拉森
Простые притчи: плати сначала себе, живи на меньшее, защищай накопленное.¦Simple parables: pay yourself first, live on less, protect savings.¦Parábolas: págate primero, vive con menos, protege lo ahorrado.¦Прості притчі: плати спершу собі, живи на менше, бережи накопичене.¦Basit öyküler: önce kendine öde, azla yaşa, birikimi koru.¦حكايات بسيطة: ادفع لنفسك أولًا وعِش بأقل واحمِ مدخراتك.¦简明寓言：先付自己、量入为出、守住积蓄。
Богатый папа, бедный папа — Роберт Кийосаки¦Rich Dad Poor Dad — Robert Kiyosaki¦Padre rico, padre pobre — Robert Kiyosaki¦Багатий тато, бідний тато — Роберт Кіосакі¦Zengin Baba Yoksul Baba — Robert Kiyosaki¦الأب الغني والأب الفقير — روبرت كيوساكي¦富爸爸穷爸爸 — 罗伯特·清崎
Разница между активами и пассивами. Читайте ради мышления, а рискованные советы проверяйте.¦Assets versus liabilities. Read for mindset; double-check risky advice.¦Activos frente a pasivos. Léelo por la mentalidad; contrasta los consejos arriesgados.¦Різниця між активами й пасивами. Читайте заради мислення, ризиковані поради перевіряйте.¦Varlık ve yükümlülük farkı. Zihniyet için okuyun, riskli önerileri doğrulayın.¦الأصول مقابل الالتزامات. اقرأه للفكر وتحقق من النصائح الخطرة.¦资产与负债之别。学思维，对冒险建议要核实。
Разумный инвестор — Бенджамин Грэм¦The Intelligent Investor — Benjamin Graham¦El inversor inteligente — Benjamin Graham¦Розумний інвестор — Бенджамін Грем¦Akıllı Yatırımcı — Benjamin Graham¦المستثمر الذكي — بنجامين غراهام¦聪明的投资者 — 本杰明·格雷厄姆
Классика о запасе прочности и спокойствии на рынке. Сложнее остальных.¦A classic on margin of safety and calm. Harder than the rest.¦Clásico sobre margen de seguridad y calma. Más difícil.¦Класика про запас міцності та спокій. Складніша за інші.¦Güvenlik payı ve sakinlik klasiği. Diğerlerinden zor.¦كلاسيكية عن هامش الأمان والهدوء. أصعب من غيرها.¦安全边际与冷静的经典，较难。
Полная перезагрузка финансов (The Total Money Makeover) — Дэйв Рэмси¦The Total Money Makeover — Dave Ramsey¦The Total Money Makeover — Dave Ramsey¦The Total Money Makeover — Дейв Ремзі¦The Total Money Makeover — Dave Ramsey¦The Total Money Makeover — ديف رامزي¦The Total Money Makeover — 戴夫·拉姆齐
Пошаговый план: подушка, выход из долгов, накопления.¦Step by step: emergency fund, out of debt, saving.¦Paso a paso: fondo, salir de deudas, ahorrar.¦Покроковий план: подушка, вихід з боргів, заощадження.¦Adım adım: acil fon, borçtan çıkış, birikim.¦خطوات: صندوق طوارئ ثم الخروج من الدين ثم الادخار.¦分步计划：应急金、还清债务、储蓄。
`;
const I18N6 = `
ln.les¦Уроки¦Lessons¦Lecciones¦Уроки¦Dersler¦الدروس¦课程
ln.laws¦100 законов¦100 laws¦100 leyes¦100 законів¦100 yasa¦100 قانون¦100 条法则
ln.books¦Топ-5 книг¦Top 5 books¦Top 5 libros¦Топ-5 книг¦En iyi 5 kitap¦أفضل 5 كتب¦五本好书
ln.day¦Закон дня¦Law of the day¦Ley del día¦Закон дня¦Günün yasası¦قانون اليوم¦今日法则
ln.tap¦Нажмите на закон, когда примените его в жизни: +2 XP.¦Tap a law once you apply it: +2 XP.¦Toca una ley cuando la apliques: +2 XP.¦Натисніть на закон, коли застосуєте його: +2 XP.¦Uyguladığınız yasaya dokunun: +2 XP.¦اضغط القانون عند تطبيقه: ‎+2 XP.¦践行后点击该条：+2 XP。
ln.bt¦Прочитано¦Read¦Leído¦Прочитано¦Okundu¦تمت القراءة¦已读
`;
