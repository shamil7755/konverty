'use strict';
/* Номенклатура: по 20 популярных позиций в 12 подборках на каждом языке (порядок одинаков) */
const ITEMS = {};
{
  const K = ['groceries', 'restaurant', 'transport', 'housing', 'household', 'health', 'beauty', 'clothes', 'tech', 'fun', 'travel', 'sport'];
  const R = {
    ru: `Мясо,Птица,Рыба,Молочные продукты,Овощи,Фрукты,Хлеб,Крупы и макароны,Яйца,Сыр,Колбасы,Сладкое,Кофе,Чай,Вода и соки,Пиво,Алкоголь,Сигареты,Снеки,Готовая еда
Кофе,Завтрак,Бизнес-ланч,Ужин,Фастфуд,Пицца,Суши,Бургеры,Шашлык,Десерты,Выпечка,Салаты,Супы,Безалкогольные напитки,Пиво,Вино,Крепкий алкоголь,Кальян,Доставка,Чаевые
Бензин,Такси,Метро,Автобус,Электричка,Каршеринг,Парковка,Платная дорога,Мойка,ТО и сервис,Запчасти,Шины,Масло,Страховка,Штрафы,Налог на авто,Самокат,Велосипед,Зарядка электромобиля,Права и документы
Аренда,Электричество,Вода,Отопление,Газ,Вывоз мусора,Интернет,Мобильная связь,ТВ и подписки,Домофон,Капремонт,Ипотека,Страховка жилья,Налог на жильё,Ремонт,Охрана,Парковочное место,Уборка,Мастер,Залог
Моющие средства,Стиральный порошок,Туалетная бумага,Салфетки,Мусорные пакеты,Губки и тряпки,Посуда,Лампочки,Батарейки,Инструменты,Текстиль,Постельное бельё,Полотенца,Декор,Цветы,Контейнеры,Швабры и щётки,Освежители,Товары для животных,Мебель
Лекарства,Витамины,Врач,Анализы,Стоматолог,Очки и линзы,Страховка,Массаж,Психолог,БАДы,Протеин,Медтехника,Госпитализация,Прививки,Физиотерапия,Дерматолог,УЗИ и МРТ,Первая помощь,Детский врач,Ветеринар
Стрижка,Окрашивание,Маникюр,Педикюр,Брови и ресницы,Косметолог,Уход за лицом,Уход за телом,Шампунь,Мыло и гель,Декоративная косметика,Духи,Дезодорант,Бритьё,Эпиляция,Зубная паста,Солярий,Спа,Прокладки,Аксессуары для волос
Куртка,Джинсы,Брюки,Футболка,Рубашка,Платье,Юбка,Свитер,Костюм,Обувь,Кроссовки,Бельё,Носки,Головной убор,Сумка,Ремень,Украшения,Часы,Химчистка,Ремонт одежды
Телефон,Ноутбук,Компьютер,Планшет,Наушники,Часы,Телевизор,Камера,Консоль,Чехлы,Кабели и зарядки,Принтер,Роутер,Холодильник,Стиральная машина,Мелкая техника,Пылесос,Программы,Ремонт техники,Запчасти
Кино,Театр,Концерт,Музей,Игры,Подписки,Книги,Хобби,Боулинг,Клуб,Парк развлечений,Детские развлечения,Игрушки,Подарок близким,Подарок друзьям,Праздник,Цветы в подарок,Квест,Курсы,Благотворительность
Авиабилеты,Поезд,Отель,Аренда жилья,Аренда авто,Бензин,Такси,Питание,Экскурсии,Страховка,Виза,Сувениры,Пляж,Связь,Багаж,Трансфер,Обмен валюты,Кемпинг,Шопинг,Чаевые
Абонемент,Тренер,Бассейн,Секция,Йога,Форма,Обувь,Инвентарь,Спортпит,Вода,Прокат,Соревнования,Велосипед,Лыжи и сноуборд,Единоборства,Теннис,Футбол,Бег,Сауна,Медосмотр`,
    en: `Meat,Poultry,Fish,Dairy,Vegetables,Fruit,Bread,Grains & pasta,Eggs,Cheese,Sausages,Sweets,Coffee,Tea,Water & juice,Beer,Alcohol,Cigarettes,Snacks,Ready meals
Coffee,Breakfast,Lunch,Dinner,Fast food,Pizza,Sushi,Burgers,Grill,Desserts,Pastry,Salads,Soups,Soft drinks,Beer,Wine,Spirits,Hookah,Delivery,Tips
Fuel,Taxi,Metro,Bus,Train,Car sharing,Parking,Toll road,Car wash,Service,Parts,Tires,Oil,Insurance,Fines,Car tax,Scooter,Bicycle,EV charging,License & papers
Rent,Electricity,Water,Heating,Gas,Waste,Internet,Mobile,TV & subscriptions,Intercom,Building repairs,Mortgage,Home insurance,Property tax,Renovation,Security,Parking spot,Cleaning,Handyman,Deposit
Detergents,Laundry powder,Toilet paper,Tissues,Trash bags,Sponges,Dishes,Light bulbs,Batteries,Tools,Textiles,Bedding,Towels,Decor,Flowers,Containers,Mops & brushes,Air fresheners,Pet supplies,Furniture
Medicine,Vitamins,Doctor,Tests,Dentist,Glasses & lenses,Insurance,Massage,Therapist,Supplements,Protein,Devices,Hospital,Vaccines,Physiotherapy,Dermatologist,Ultrasound & MRI,First aid,Pediatrician,Vet
Haircut,Coloring,Manicure,Pedicure,Brows & lashes,Cosmetologist,Face care,Body care,Shampoo,Soap & gel,Makeup,Perfume,Deodorant,Shaving,Hair removal,Toothpaste,Tanning,Spa,Pads,Hair accessories
Jacket,Jeans,Trousers,T-shirt,Shirt,Dress,Skirt,Sweater,Suit,Shoes,Sneakers,Underwear,Socks,Hat,Bag,Belt,Jewelry,Watch,Dry cleaning,Repairs
Phone,Laptop,Computer,Tablet,Headphones,Smartwatch,TV,Camera,Console,Cases,Cables & chargers,Printer,Router,Fridge,Washing machine,Small appliances,Vacuum,Software,Repairs,Parts
Cinema,Theatre,Concert,Museum,Games,Subscriptions,Books,Hobby,Bowling,Club,Theme park,Kids fun,Toys,Gift for family,Gift for friends,Party,Gift flowers,Escape room,Courses,Charity
Flights,Train,Hotel,Apartment,Car rental,Fuel,Taxi,Food,Tours,Insurance,Visa,Souvenirs,Beach,Roaming,Luggage,Transfer,Currency exchange,Camping,Shopping,Tips
Membership,Trainer,Pool,Classes,Yoga,Sportswear,Shoes,Equipment,Nutrition,Water,Rental,Competitions,Bicycle,Ski & snowboard,Martial arts,Tennis,Football,Running,Sauna,Check-up`,
    es: `Carne,Pollo,Pescado,Lácteos,Verduras,Fruta,Pan,Cereales y pasta,Huevos,Queso,Embutidos,Dulces,Café,Té,Agua y zumos,Cerveza,Alcohol,Tabaco,Snacks,Comida preparada
Café,Desayuno,Almuerzo,Cena,Comida rápida,Pizza,Sushi,Hamburguesas,Parrilla,Postres,Bollería,Ensaladas,Sopas,Refrescos,Cerveza,Vino,Licores,Cachimba,A domicilio,Propinas
Gasolina,Taxi,Metro,Autobús,Tren,Coche compartido,Aparcamiento,Peaje,Lavado,Taller,Recambios,Neumáticos,Aceite,Seguro,Multas,Impuesto del coche,Patinete,Bicicleta,Carga eléctrica,Carnet y papeles
Alquiler,Electricidad,Agua,Calefacción,Gas,Basura,Internet,Móvil,TV y suscripciones,Portero,Obras del edificio,Hipoteca,Seguro del hogar,Impuesto vivienda,Reforma,Seguridad,Plaza de garaje,Limpieza,Manitas,Fianza
Limpiadores,Detergente,Papel higiénico,Pañuelos,Bolsas de basura,Esponjas,Vajilla,Bombillas,Pilas,Herramientas,Textil,Ropa de cama,Toallas,Decoración,Flores,Recipientes,Fregonas,Ambientadores,Mascotas,Muebles
Medicinas,Vitaminas,Médico,Análisis,Dentista,Gafas y lentillas,Seguro,Masaje,Psicólogo,Suplementos,Proteína,Aparatos,Hospital,Vacunas,Fisioterapia,Dermatólogo,Ecografía y RM,Botiquín,Pediatra,Veterinario
Corte,Tinte,Manicura,Pedicura,Cejas y pestañas,Estética,Cuidado facial,Cuidado corporal,Champú,Jabón y gel,Maquillaje,Perfume,Desodorante,Afeitado,Depilación,Pasta de dientes,Solárium,Spa,Compresas,Accesorios de pelo
Chaqueta,Vaqueros,Pantalón,Camiseta,Camisa,Vestido,Falda,Jersey,Traje,Zapatos,Zapatillas,Ropa interior,Calcetines,Gorro,Bolso,Cinturón,Joyas,Reloj,Tintorería,Arreglos
Teléfono,Portátil,Ordenador,Tableta,Auriculares,Reloj inteligente,Televisor,Cámara,Consola,Fundas,Cables y cargadores,Impresora,Router,Nevera,Lavadora,Pequeños aparatos,Aspiradora,Software,Reparación,Piezas
Cine,Teatro,Concierto,Museo,Juegos,Suscripciones,Libros,Afición,Bolos,Discoteca,Parque temático,Ocio infantil,Juguetes,Regalo familiar,Regalo a amigos,Fiesta,Flores de regalo,Escape room,Cursos,Caridad
Vuelos,Tren,Hotel,Apartamento,Alquiler de coche,Gasolina,Taxi,Comida,Excursiones,Seguro,Visado,Recuerdos,Playa,Roaming,Equipaje,Traslado,Cambio de divisa,Camping,Compras,Propinas
Cuota,Entrenador,Piscina,Clases,Yoga,Ropa deportiva,Calzado,Material,Nutrición,Agua,Alquiler,Competiciones,Bicicleta,Esquí,Artes marciales,Tenis,Fútbol,Correr,Sauna,Revisión médica`,
    uk: `М'ясо,Птиця,Риба,Молочні продукти,Овочі,Фрукти,Хліб,Крупи й макарони,Яйця,Сир,Ковбаси,Солодке,Кава,Чай,Вода й соки,Пиво,Алкоголь,Сигарети,Снеки,Готова їжа
Кава,Сніданок,Бізнес-ланч,Вечеря,Фастфуд,Піца,Суші,Бургери,Шашлик,Десерти,Випічка,Салати,Супи,Безалкогольні напої,Пиво,Вино,Міцний алкоголь,Кальян,Доставка,Чайові
Бензин,Таксі,Метро,Автобус,Електричка,Каршеринг,Паркування,Платна дорога,Мийка,ТО й сервіс,Запчастини,Шини,Мастило,Страховка,Штрафи,Податок на авто,Самокат,Велосипед,Зарядка електромобіля,Права й документи
Оренда,Електрика,Вода,Опалення,Газ,Вивіз сміття,Інтернет,Мобільний зв'язок,ТБ і підписки,Домофон,Капремонт,Іпотека,Страховка житла,Податок на житло,Ремонт,Охорона,Паркомісце,Прибирання,Майстер,Застава
Мийні засоби,Пральний порошок,Туалетний папір,Серветки,Пакети для сміття,Губки й ганчірки,Посуд,Лампочки,Батарейки,Інструменти,Текстиль,Постіль,Рушники,Декор,Квіти,Контейнери,Швабри й щітки,Освіжувачі,Для тварин,Меблі
Ліки,Вітаміни,Лікар,Аналізи,Стоматолог,Окуляри й лінзи,Страховка,Масаж,Психолог,БАДи,Протеїн,Медтехніка,Госпіталізація,Щеплення,Фізіотерапія,Дерматолог,УЗД і МРТ,Перша допомога,Дитячий лікар,Ветеринар
Стрижка,Фарбування,Манікюр,Педикюр,Брови й вії,Косметолог,Догляд за обличчям,Догляд за тілом,Шампунь,Мило й гель,Декоративна косметика,Парфуми,Дезодорант,Гоління,Епіляція,Зубна паста,Солярій,Спа,Прокладки,Аксесуари для волосся
Куртка,Джинси,Штани,Футболка,Сорочка,Сукня,Спідниця,Светр,Костюм,Взуття,Кросівки,Білизна,Шкарпетки,Головний убір,Сумка,Ремінь,Прикраси,Годинник,Хімчистка,Ремонт одягу
Телефон,Ноутбук,Комп'ютер,Планшет,Навушники,Смарт-годинник,Телевізор,Камера,Консоль,Чохли,Кабелі й зарядки,Принтер,Роутер,Холодильник,Пральна машина,Дрібна техніка,Пилосос,Програми,Ремонт техніки,Запчастини
Кіно,Театр,Концерт,Музей,Ігри,Підписки,Книги,Хобі,Боулінг,Клуб,Парк розваг,Дитячі розваги,Іграшки,Подарунок рідним,Подарунок друзям,Свято,Квіти в подарунок,Квест,Курси,Благодійність
Авіаквитки,Потяг,Готель,Оренда житла,Оренда авто,Бензин,Таксі,Харчування,Екскурсії,Страховка,Віза,Сувеніри,Пляж,Зв'язок,Багаж,Трансфер,Обмін валюти,Кемпінг,Шопінг,Чайові
Абонемент,Тренер,Басейн,Секція,Йога,Форма,Взуття,Інвентар,Спортхарчування,Вода,Прокат,Змагання,Велосипед,Лижі й сноуборд,Єдиноборства,Теніс,Футбол,Біг,Сауна,Медогляд`,
    tr: `Et,Tavuk,Balık,Süt ürünleri,Sebze,Meyve,Ekmek,Bakliyat ve makarna,Yumurta,Peynir,Şarküteri,Tatlı,Kahve,Çay,Su ve meyve suyu,Bira,Alkol,Sigara,Atıştırmalık,Hazır yemek
Kahve,Kahvaltı,Öğle yemeği,Akşam yemeği,Fast food,Pizza,Suşi,Burger,Izgara,Tatlılar,Hamur işi,Salata,Çorba,İçecekler,Bira,Şarap,Sert içki,Nargile,Paket servis,Bahşiş
Yakıt,Taksi,Metro,Otobüs,Tren,Araç paylaşımı,Otopark,Ücretli yol,Yıkama,Servis,Yedek parça,Lastik,Yağ,Sigorta,Cezalar,Araç vergisi,Scooter,Bisiklet,Elektrikli şarj,Ehliyet ve evrak
Kira,Elektrik,Su,Isınma,Gaz,Çöp,İnternet,Cep telefonu,TV ve abonelik,İnterkom,Bina onarımı,Konut kredisi,Konut sigortası,Emlak vergisi,Tadilat,Güvenlik,Park yeri,Temizlik,Usta,Depozito
Temizlik ürünleri,Deterjan,Tuvalet kâğıdı,Peçete,Çöp poşeti,Sünger,Mutfak eşyası,Ampul,Pil,Alet,Tekstil,Nevresim,Havlu,Dekor,Çiçek,Saklama kabı,Paspas ve fırça,Oda kokusu,Evcil hayvan,Mobilya
İlaç,Vitamin,Doktor,Tahlil,Diş hekimi,Gözlük ve lens,Sigorta,Masaj,Psikolog,Takviye,Protein,Cihaz,Hastane,Aşı,Fizyoterapi,Dermatolog,Ultrason ve MR,İlk yardım,Çocuk doktoru,Veteriner
Saç kesimi,Boya,Manikür,Pedikür,Kaş ve kirpik,Estetisyen,Yüz bakımı,Vücut bakımı,Şampuan,Sabun ve jel,Makyaj,Parfüm,Deodorant,Tıraş,Epilasyon,Diş macunu,Solaryum,Spa,Ped,Saç aksesuarı
Ceket,Kot,Pantolon,Tişört,Gömlek,Elbise,Etek,Kazak,Takım,Ayakkabı,Spor ayakkabı,İç çamaşırı,Çorap,Şapka,Çanta,Kemer,Takı,Saat,Kuru temizleme,Tamir
Telefon,Dizüstü,Bilgisayar,Tablet,Kulaklık,Akıllı saat,Televizyon,Kamera,Konsol,Kılıf,Kablo ve şarj,Yazıcı,Modem,Buzdolabı,Çamaşır makinesi,Küçük ev aleti,Süpürge,Yazılım,Onarım,Parça
Sinema,Tiyatro,Konser,Müze,Oyun,Abonelik,Kitap,Hobi,Bowling,Kulüp,Lunapark,Çocuk eğlencesi,Oyuncak,Aileye hediye,Arkadaşa hediye,Kutlama,Hediye çiçek,Kaçış oyunu,Kurs,Bağış
Uçak bileti,Tren,Otel,Kiralık ev,Araç kiralama,Yakıt,Taksi,Yemek,Turlar,Sigorta,Vize,Hediyelik,Plaj,Dolaşım,Bagaj,Transfer,Döviz,Kamp,Alışveriş,Bahşiş
Üyelik,Antrenör,Havuz,Kurs,Yoga,Spor giyim,Ayakkabı,Ekipman,Sporcu gıdası,Su,Kiralama,Yarışma,Bisiklet,Kayak,Dövüş sporu,Tenis,Futbol,Koşu,Sauna,Sağlık kontrolü`,
    ar: `لحم,دواجن,سمك,ألبان,خضار,فواكه,خبز,حبوب ومعكرونة,بيض,جبن,نقانق,حلويات,قهوة,شاي,ماء وعصير,بيرة,كحول,سجائر,وجبات خفيفة,طعام جاهز
قهوة,فطور,غداء,عشاء,وجبات سريعة,بيتزا,سوشي,برغر,مشاوي,تحلية,معجنات,سلطات,شوربات,مشروبات غازية,بيرة,نبيذ,كحول قوي,شيشة,توصيل,إكرامية
وقود,تاكسي,مترو,حافلة,قطار,مشاركة سيارات,موقف,طريق برسوم,غسيل,صيانة,قطع غيار,إطارات,زيت,تأمين,غرامات,ضريبة سيارة,سكوتر,دراجة,شحن كهربائي,رخصة ووثائق
إيجار,كهرباء,ماء,تدفئة,غاز,نفايات,إنترنت,جوال,تلفاز واشتراكات,اتصال داخلي,صيانة المبنى,رهن,تأمين المنزل,ضريبة عقار,ترميم,حراسة,موقف سيارة,تنظيف,فني,تأمين مسترد
منظفات,مسحوق غسيل,ورق حمام,مناديل,أكياس قمامة,إسفنج,أوانٍ,مصابيح,بطاريات,أدوات,منسوجات,مفروشات,مناشف,ديكور,زهور,علب حفظ,مماسح,معطرات,حيوانات أليفة,أثاث
أدوية,فيتامينات,طبيب,تحاليل,طبيب أسنان,نظارات وعدسات,تأمين,تدليك,معالج نفسي,مكملات,بروتين,أجهزة طبية,مستشفى,لقاحات,علاج طبيعي,جلدية,أشعة,إسعاف أولي,طبيب أطفال,بيطري
قص شعر,صبغة,مانيكير,باديكير,حواجب ورموش,تجميل,عناية بالوجه,عناية بالجسم,شامبو,صابون وجل,مكياج,عطر,مزيل عرق,حلاقة,إزالة شعر,معجون أسنان,تسمير,سبا,فوط,إكسسوارات شعر
جاكيت,جينز,بنطال,تيشيرت,قميص,فستان,تنورة,كنزة,بدلة,أحذية,أحذية رياضية,ملابس داخلية,جوارب,قبعة,حقيبة,حزام,مجوهرات,ساعة,تنظيف جاف,تصليح
هاتف,حاسوب محمول,حاسوب,جهاز لوحي,سماعات,ساعة ذكية,تلفاز,كاميرا,جهاز ألعاب,أغطية,كابلات وشواحن,طابعة,راوتر,ثلاجة,غسالة,أجهزة صغيرة,مكنسة,برامج,تصليح,قطع
سينما,مسرح,حفلة,متحف,ألعاب,اشتراكات,كتب,هواية,بولينغ,نادٍ,مدينة ملاهٍ,ترفيه أطفال,ألعاب أطفال,هدية للعائلة,هدية للأصدقاء,احتفال,زهور هدية,غرفة هروب,دورات,تبرعات
طيران,قطار,فندق,شقة,استئجار سيارة,وقود,تاكسي,طعام,جولات,تأمين,تأشيرة,تذكارات,شاطئ,تجوال,أمتعة,نقل,صرف عملة,تخييم,تسوق,إكرامية
اشتراك,مدرب,مسبح,حصص,يوغا,ملابس رياضية,أحذية,معدات,تغذية رياضية,ماء,تأجير,مسابقات,دراجة,تزلج,فنون قتالية,تنس,كرة قدم,جري,ساونا,فحص طبي`,
    zh: `肉类,禽类,鱼类,乳制品,蔬菜,水果,面包,米面,鸡蛋,奶酪,香肠,甜食,咖啡,茶,水和果汁,啤酒,酒类,香烟,零食,熟食
咖啡,早餐,午餐,晚餐,快餐,披萨,寿司,汉堡,烧烤,甜点,糕点,沙拉,汤,软饮,啤酒,葡萄酒,烈酒,水烟,外卖,小费
加油,打车,地铁,公交,火车,共享汽车,停车,高速费,洗车,保养,配件,轮胎,机油,保险,罚款,车船税,滑板车,自行车,充电,驾照证件
房租,电费,水费,暖气,燃气,垃圾费,宽带,话费,电视与订阅,门禁,公共维修,房贷,房屋保险,房产税,装修,安保,车位,保洁,维修工,押金
清洁剂,洗衣粉,卫生纸,纸巾,垃圾袋,海绵抹布,餐具,灯泡,电池,工具,纺织品,床品,毛巾,装饰,鲜花,收纳盒,拖把刷子,清新剂,宠物用品,家具
药品,维生素,看医生,化验,牙医,眼镜,保险,按摩,心理咨询,保健品,蛋白粉,医疗器械,住院,疫苗,理疗,皮肤科,超声核磁,急救,儿科,兽医
理发,染发,美甲,足部护理,眉睫,美容院,面部护理,身体护理,洗发水,香皂沐浴,彩妆,香水,止汗剂,剃须,脱毛,牙膏,日光浴,水疗,卫生巾,发饰
外套,牛仔裤,长裤,T恤,衬衫,连衣裙,半裙,毛衣,西装,皮鞋,运动鞋,内衣,袜子,帽子,包,腰带,首饰,手表,干洗,修补
手机,笔记本,电脑,平板,耳机,智能手表,电视,相机,游戏机,保护壳,线材充电器,打印机,路由器,冰箱,洗衣机,小家电,吸尘器,软件,维修,零件
电影,戏剧,演唱会,博物馆,游戏,订阅,书籍,爱好,保龄球,夜店,游乐园,儿童娱乐,玩具,送家人,送朋友,聚会,送花,密室,课程,慈善
机票,火车,酒店,民宿,租车,加油,打车,餐饮,游览,保险,签证,纪念品,海滩,漫游,行李,接送,换汇,露营,购物,小费
会员,教练,泳池,课程,瑜伽,运动服,运动鞋,器材,运动营养,水,租赁,比赛,自行车,滑雪,格斗,网球,足球,跑步,桑拿,体检`,
  };
  for (const l in R) { ITEMS[l] = {}; R[l].split('\n').forEach((x, i) => ITEMS[l][K[i]] = x.replace(/\r$/, '').split(',')); }
}
