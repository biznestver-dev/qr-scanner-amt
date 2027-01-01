/**
 * ТЕХОТДЕЛ AM — ПОЛНЫЙ ОБЪЕДИНЕННЫЙ СКРИПТ ПРИЛОЖЕНИЯ (APP.JS)
 */

const APP_STORAGE_KEYS = {
    EMPLOYEES: 'artmasters_employees_list',
    VENUES: 'artmasters_venues_list',
    SCHEDULE: 'artmasters_schedule_list',
    CHAMP_CONTACTS: 'artmasters_champ_contacts',
    EQUIPMENT_DB: 'artmasters_equipment_db',
    OFFLINE_SYNC_QUEUE: 'artmasters_offline_sync_queue',
    LAST_CLOUD_SYNC: 'artmasters_last_cloud_sync',
    ACTS_HISTORY: 'artmasters_acts_history',
    CS_HISTORY: 'artmasters_callsheet_history',
    CS_DRAFT: 'artmasters_callsheet_draft',
    CS_TEMPLATES: 'artmasters_cs_templates',
    SCAN_HISTORY: 'artmasters_scan_history',
    UI_PREFERENCES: 'artmasters_ui_preferences'
};

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx6XQyX1upzSIrbq7zw37ZDi3F2giOy9ZbBY8VkjBkN8LiDkAXp0tXh85aKw9lDn8u2/exec";
const EQUIPMENT_POLL_INTERVAL_MS = 150000;
let equipmentPollingTimer = null;
let cloudSyncState = 'checking';

const MANAGER_TITLES = {
    "Зломанов Олег Викторович": "Административно-технический директор",
    "Белоусов Алексей Алексеевич": "Системный администратор",
    "Смутный Богдан Сергеевич": "Технический менеджер",
    "Сидоренко Артем Валерьевич": "Старший технический менеджер",
    "Белоусова Анастасия Константиновна": "Офис-менеджер, ассистент технического отдела"
};

const DEFAULT_EMPLOYEES_LIST = [
    { name: "Володин Борислав Борисович", role: "Директор", phone: "+79857697535", email: "bvolodin@artmasters.ru", tg: true, max: true },
    { name: "Агапов Даниил", role: "Веб-дизайнер", phone: "+79534307790", email: "dagapov@artmasters.ru", tg: true, max: true },
    { name: "Баранова Татьяна Николаевна", role: "Ведущий специалист документационного обеспечения", phone: "+79605811818", email: "doc@artmasters.ru", tg: false, max: false },
    { name: "Бекетова Алла Александровна", role: "Администратор", phone: "+79283104564", email: "abeketova@artmasters.ru", tg: false, max: false },
    { name: "Белоусов Алексей Алексеевич", role: "Технический менеджер", phone: "+79265668913", email: "admin@artmasters.ru", tg: true, max: true },
    { name: "Белоусова Анастасия Константиновна", role: "Офис-менеджер, ассистент технического отдела", phone: "+79262363012", email: "office@artmasters.ru", tg: false, max: false },
    { name: "Буланов Кирилл Сергеевич", role: "Контент-менеджер соцсетей", phone: "+79150183176", email: "", tg: false, max: false },
    { name: "Василенко Анна Владимировна", role: "Заместитель директора по работе с органами государственной власти и развитию", phone: "+79260422211", email: "avasilenko@artmasters.ru", tg: true, max: true },
    { name: "Василец Светлана Михайловна", role: "Руководитель департамента методики и экспертизы", phone: "+79162611880", email: "spelevina@artmasters.ru", tg: true, max: true },
    { name: "Васина Светлана Сергеевна", role: "Старший специалист казначейства", phone: "+79055404903", email: "svasina@artmasters.ru", tg: false, max: false },
    { name: "Вахрушева Ольга Анатольевна", role: "Руководитель финансового отдела", phone: "+79652798776", email: "ova@artmasters.ru", tg: false, max: false },
    { name: "Гаврилова Анастасия Евгеньевна", role: "Менеджер образовательных программ и проектов", phone: "+79147592882", email: "agavrilova@artmasters.ru", tg: true, max: true },
    { name: "Глазкова Юлия Александровна", role: "Советник Директора по правовым вопросам, Генеральный директор Ассоциации «АртМастерс»", phone: "+79684541151", email: "uglazkova@artmasters.ru", tg: true, max: true },
    { name: "Даминов Булат Ильдарович", role: "Видеомонтажер", phone: "+79274985730", email: "", tg: false, max: false },
    { name: "Дашкина Зульфия", role: "Менеджер по спецпроектам", phone: "+79254432518", email: "dashkina@artmasters.ru", tg: false, max: false },
    { name: "Деликова Алина", role: "", phone: "+79689757153", email: "adelikova@artmasters.ru", tg: true, max: true },
    { name: "Ермак Виолетта Юрьевна", role: "Заместитель руководителя департамента по работе с регионами", phone: "+79154420460", email: "vermak@artmasters.ru", tg: false, max: false },
    { name: "Ермоленко Наталия Александровна", role: "Главный редактор по работе с участниками", phone: "+79161567039", email: "nermolenko@artmasters.ru", tg: true, max: true },
    { name: "Жижневская Ксения Владимировна", role: "Шеф-редактор", phone: "+79055099087", email: "kzhizhnevskaya@artmasters.ru", tg: true, max: true },
    { name: "Зёма Елизавета Алексеевна", role: "Специалист первичного контроля", phone: "+79261873271", email: "hr@artmasters.ru", tg: false, max: false },
    { name: "Зломанов Олег Викторович", role: "Административно-технический директор", phone: "+79206931013", email: "ozlomanov@artmasters.ru", tg: true, max: true },
    { name: "Иванова Александра Ивановна", role: "Линейный продюсер по направлению «Кино»", phone: "+79888800577", email: "aivanova@artmasters.ru", tg: true, max: true },
    { name: "Иванова Вероника Ивановна", role: "Секретарь", phone: "+79245486320", email: "vivanova@artmasters.ru", tg: true, max: true },
    { name: "Казакова Лариса Анастольевна", role: "Руководитель производственного департамента", phone: "+79161245600", email: "lkazakova@artmasters.ru", tg: false, max: false },
    { name: "Казаченко Владимир Анатольевич", role: "Исполнительный директор", phone: "+79138200218", email: "vkazachenko@artmasters.ru", tg: true, max: true },
    { name: "Капура Елена Николаевна", role: "Руководитель департамента образовательных программ", phone: "+79851968561", email: "ekapura@artmasters.ru", tg: true, max: true },
    { name: "Караулова Татьяна", role: "Специалист информационно-аналитического отдела", phone: "+79267076336", email: "tkaraulova@artmasters.ru", tg: false, max: false },
    { name: "Кирьяненко Татьяна Викторовна", role: "Руководитель финансово-юридического департамента", phone: "+79167256902", email: "tkirianenko@artmasters.ru", tg: false, max: false },
    { name: "Кличко Анастасия Витальевна", role: "Линейный продюсер по направлению «Театр»", phone: "+79647087343", email: "aklichko@artmasters.ru", tg: false, max: false },
    { name: "Колпаков Никита Александрович", role: "Продюсер внутреннего медиапроизводства", phone: "+79164300216", email: "nkolpakov@artmasters.ru", tg: true, max: true },
    { name: "Кочеткова Алёна Алексеевна", role: "", phone: "+79850501690", email: "akochetkova@artmasters.ru", tg: true, max: true },
    { name: "Криштоб Арина Петровна", role: "Дизайнер", phone: "+79035681699", email: "akrishtob@artmasters.ru", tg: true, max: true },
    { name: "Кудасова Екатерина Владимировна", role: "Юрист", phone: "+79521662000", email: "legal@artmasters.ru", tg: false, max: false },
    { name: "Левченко Екатерина Анатольевна", role: "Линейный продюсер", phone: "+79168430171", email: "elevchenko@artmasters.ru", tg: true, max: true },
    { name: "Лукьянчикова Евгения Васильевна", role: "Секретарь-координатор Экспертного совета", phone: "+79606859282", email: "elukyanchikova@artmasters.ru", tg: false, max: false },
    { name: "Лютикова Маргарита Ефимовна", role: "Старший менеджер компетенций", phone: "+79601291238", email: "mlutikova@artmasters.ru", tg: false, max: false },
    { name: "Малашенко Александр Сергеевич", role: "Фотограф", phone: "+79773060506", email: "", tg: false, max: false },
    { name: "Матвеева Виктория Игоревна", role: "Специалист операционного отдела", phone: "+79832227633", email: "vmatveeva@artmasters.ru", tg: false, max: false },
    { name: "Минаева Ольга Анатольевна", role: "Главный бухгалтер", phone: "+79037692342", email: "ominaeva@artmasters.ru", tg: false, max: false },
    { name: "Московкина Ксения", role: "", phone: "+79267256262", email: "kmoskovkina@artmasters.ru", tg: true, max: true },
    { name: "Невзорова Александра Кирилловна", role: "Заместитель руководителя департамента по работе с партнёрами", phone: "+79262499722", email: "anevzorova@artmasters.ru", tg: true, max: true },
    { name: "Новикова Анастасия Владимировна", role: "Старший продюсер", phone: "+79629964020", email: "anovikova@artmasters.ru", tg: true, max: true },
    { name: "Омельченко Елена Евгеньевна", role: "Руководитель операционного отдела", phone: "+79851442930", email: "eomelchenko@artmasters.ru", tg: true, max: true },
    { name: "Орлов Денис Игоревич", role: "Специалист по договорной работе и отчетности", phone: "+79778099594", email: "dorlov@artmasters.ru", tg: false, max: false },
    { name: "Осипова Аксинья Сергеевна", role: "Специалист-модератор", phone: "+79998579335", email: "aosipova@artmasters.ru", tg: true, max: true },
    { name: "Плотникова Елена Вадимовна", role: "Арт-директор", phone: "+79153154720", email: "eplotnikova@artmasters.ru", tg: true, max: true },
    { name: "Полякова Дарья Александровна", role: "Редактор по работе с участниками", phone: "+79096688887", email: "dpolyakova@artmasters.ru", tg: false, max: false },
    { name: "Посякина Татьяна Александровна", role: "Ведущий специалист операционного отдела", phone: "+79167867799", email: "tposyakina@artmasters.ru", tg: false, max: false },
    { name: "Пригарин Алексей Вячеславович", role: "", phone: "+79037240052", email: "aprigarin@artmasters.ru", tg: false, max: false },
    { name: "Разыграев Андрей Викторович", role: "Креативный директор", phone: "+79255890909", email: "arazygraev@artmasters.ru", tg: true, max: true },
    { name: "Саламатова Екатерина Константиновна", role: "Руководитель информационно-аналитического отдела, председатель счетной комиссии", phone: "+79124535791", email: "esalamatova@artmasters.ru", tg: true, max: true },
    { name: "Сафин Матвей Эдуардович", role: "Видеооператор", phone: "+79995668275", email: "", tg: false, max: false },
    { name: "Селецкая Валерия Валентиновна", role: "Заместитель руководителя департамента образовательных программ", phone: "+79147552035", email: "vseleckaya@artmasters.ru", tg: true, max: true },
    { name: "Сиверс Юлия Александровна", role: "Ведущий специалист отдела методики", phone: "+79858815399", email: "usivers@artmasters.ru", tg: true, max: true },
    { name: "Сидоренко Артём Валерьевич", role: "Старший технический менеджер", phone: "+79772772750", email: "sav@artmasters.ru", tg: true, max: false },
    { name: "Сиропова Евгения Владимировна", role: "Старший координатор", phone: "+79046281466", email: "esiropova@artmasters.ru", tg: true, max: true },
    { name: "Смутный Богдан Сергеевич", role: "Технический менеджер", phone: "+79601805290", email: "bsmutny@artmasters.ru", tg: true, max: true },
    { name: "Талеб Лина Сид-Ахмедовна", role: "Менеджер по работе с органами государственной власти", phone: "+79632225826", email: "ltaleb@artmasters.ru", tg: true, max: true },
    { name: "Тетеря Валерия Сергеевна", role: "Помощник редактора по работе с участниками", phone: "+79104074291", email: "", tg: false, max: false },
    { name: "Чикунова Анна Алексеевна", role: "Редактор по работе с участниками", phone: "+79851360339", email: "achikunova@artmasters.ru", tg: true, max: true },
    { name: "Чурилина Екатерина Владимировна", role: "Руководитель отдела методики и конкурсной документации", phone: "+79031408395", email: "echurilina@artmasters.ru", tg: true, max: true }
];

const DEFAULT_VENUES_LIST = [
    { name: "Хабаровск / Полигон креативных компетенций", address: "г. Хабаровск", manager: "Дарья Полякова", phone: "", status: "Активна" },
    { name: "Студия", address: "Москва", manager: "Маргарита Макарова", phone: "", status: "Активна" },
    { name: "Офис группы компаний ПИК", address: "Москва", manager: "Маргарита Макарова", phone: "", status: "Активна" },
    { name: "Мастерская 12 Никиты Михалкова", address: "Москва", manager: "Маргарита Макарова", phone: "", status: "Активна" },
    { name: "Театр «Маска»", address: "Москва", manager: "Владислав Скрипко", phone: "", status: "Активна" },
    { name: "Школа кино и телевидения «Индустрия»", address: "Москва", manager: "Мария Фёдорова", phone: "", status: "Активна" },
    { name: "Студия звукозаписи Игоря Матвиенко М.А.М.А.", address: "Москва", manager: "Арина Дьяконова", phone: "", status: "Активна" },
    { name: "Universal University", address: "ул. Нижняя Сыромятническая, д.10", manager: "Арина Дьяконова", phone: "", status: "Активна" },
    { name: "«КреаТех» МГТУ им. Н.Э. Баумана", address: "Москва", manager: "Оксана Ласточкина", phone: "", status: "Активна" },
    { name: "ВК", address: "Москва", manager: "Степан Новиков", phone: "", status: "Активна" },
    { name: "Фотостудии", address: "Москва", manager: "Ангелина Битарова", phone: "", status: "Активна" },
    { name: "Боярские палаты", address: "Москва", manager: "Мария Фёдорова", phone: "", status: "Активна" },
    { name: "Кинотеатр Художественный", address: "Москва", manager: "Александр Дьяченко", phone: "", status: "Активна" },
    { name: "Мосфильм", address: "ул. Мосфильмовская, д. 1", manager: "Владислав Скрипко", phone: "", status: "Активна" },
    { name: "Геликон-опера", address: "Москва", manager: "", phone: "", status: "Церемония открытия" },
    { name: "Бетховенский зал БТ", address: "Москва", manager: "", phone: "", status: "Церемония награждения" },
    { name: "Новая сцена БТ", address: "Москва", manager: "", phone: "", status: "Церемония закрытия" }
];

const DEFAULT_SCHEDULE_LIST = [
    { time: "23 августа (15:00 - 17:00)", comp: "Художник-аниматор", participant: "Участники", location: "Молодежный досуговый центр, Хабаровск, ул. Шевченко, 7а", desc: "Прибытие: 14:30 | Защита кейса" },
    { time: "26 августа (12:00 - 14:00)", comp: "Куратор выставочных пространств", participant: "Участники", location: "Музей архитектуры им. Щусева", desc: "Прибытие: 11:30 | Защита проектов" },
    { time: "26 августа (16:00 - 18:00)", comp: "Оператор механики сцены", participant: "Участники", location: "Мастерская 12 Никиты Михалкова, ул. Поварская, 33, стр. 1", desc: "Прибытие: 15:30 | Практическая защита" },
    { time: "26 августа (19:00 - 21:00)", comp: "Художник по свету", participant: "Участники", location: "Электротеатр Станиславский, Тверская ул., 23, стр. 1", desc: "Прибытие: 18:30 | Защита проекта" },
    { time: "27 августа (18:00 - 21:00)", comp: "Звукорежиссёр (FOH)", participant: "Участники", location: "Театр «Маска», Комсомольский проспект, 28", desc: "Прибытие: 17:30 | Защита и саундчек" },
    { time: "28 августа (11:00 - 13:00)", comp: "Драматург театра и кино", participant: "Участники", location: "Дом Пашкова, ул. Воздвиженка, 3/5 стр 1", desc: "Прибытие: 10:30 | Защита сценариев" },
    { time: "28 августа (13:00 - 17:00)", comp: "Креативный продюсер", participant: "Участники", location: "Школа «Индустрия», Подсосенский пер., 26, стр. 1", desc: "Прибытие: 12:30 | Защита проектов" },
    { time: "28 августа (18:00 - 19:00)", comp: "Композитор популярной музыки", participant: "Участники", location: "Мастерская 12 Никиты Михалкова (Шоу «Голоса земли»)", desc: "Прибытие: 17:00 | Презентация треков" },
    { time: "29 августа (14:00 - 16:00)", comp: "Технический продюсер", participant: "Участники", location: "«КреаТех» МГТУ им. Н.Э. Баумана, 2-я Бауманская, 5, стр. 4", desc: "Прибытие: 13:30 | Защита решений" },
    { time: "30 августа (11:00 - 13:00)", comp: "Веб-дизайнер (UX/UI)", participant: "Участники", location: "Офис ВКонтакте, Ленинградский просп., 39, стр. 79", desc: "Прибытие: 10:30 | Защита интерфейсов" },
    { time: "30 августа (12:00 - 14:00)", comp: "Графический дизайнер", participant: "Участники", location: "Арт-Центр ИСИ, Берсеневская наб., 8, стр. 1", desc: "Прибытие: 11:30 | Презентация айдентики" },
    { time: "31 августа (12:00 - 15:00)", comp: "Сценограф", participant: "Участники", location: "Боярские палаты, Сретенский бульвар, 10", desc: "Прибытие: 11:30 | Защита макетов" }
];

const DEFAULT_CHAMP_CONTACTS = [
    { dept: "Техническая служба", name: "Зломанов Олег Викторович", task: "Административно-технический директор", phone: "+79206931013" },
    { dept: "Служба логистики", name: "Смутный Богдан Сергеевич", task: "Технический менеджер", phone: "+79601805290" },
    { dept: "Координация компетенций", name: "Маргарита Лютикова", task: "Старший менеджер компетенций", phone: "+79601291238" },
    { dept: "Менеджмент", name: "Александр Дьяченко", task: "Менеджер (Оператор кино и ТВ)", phone: "+79139281656" },
    { dept: "Менеджмент", name: "Ангелина Битарова", task: "Менеджер (Фотограф)", phone: "+79194260664" },
    { dept: "Менеджмент", name: "Арина Дьяконова", task: "Менеджер (Композитор популярной музыки)", phone: "+79055851865" },
    { dept: "Менеджмент", name: "Владислав Скрипко", task: "Менеджер (Звукорежиссёр FOH)", phone: "+79194112728" },
    { dept: "Менеджмент", name: "Дарья Полякова", task: "Менеджер (Драматург театра и кино)", phone: "+79251277703" },
    { dept: "Менеджмент", name: "Иван Кондратенко", task: "Менеджер (Геймдизайнер)", phone: "+79038118802" },
    { dept: "Менеджмент", name: "Маргарита Макарова", task: "Менеджер (Куратор выставочных пространств)", phone: "+79261000043" },
    { dept: "Менеджмент", name: "Мария Фёдорова", task: "Менеджер (Креативный продюсер)", phone: "+79179461932" },
    { dept: "Менеджмент", name: "Оксана Ласточкина", task: "Менеджер (Стилист)", phone: "+79818629867" },
    { dept: "Менеджмент", name: "Степан Новиков", task: "Менеджер (Веб-дизайнер UX/UI)", phone: "+79154039226" }
];

const DEFAULT_CS_TEMPLATES = [
    {
        name: "Монтаж / Демонтаж",
        shiftNum: "Монтаж и застройка площадки",
        milestones: [
            { time: '08:00', event: 'Заезд автотранспорта, сбор технической группы' },
            { time: '09:00', event: 'Начало монтажных работ и разворачивание сетей' },
            { time: '13:00', event: 'Обед' },
            { time: '18:00', event: 'Проверка оборудования' },
            { time: '21:00', event: 'Завершение монтажа, сдача смены' }
        ],
        notes: "Форма одежды: Total Black. На площадке строго обязательна защитная обувь."
    },
    {
        name: "Монтаж",
        shiftNum: "Монтаж и застройка площадки",
        milestones: [
            { time: '08:00', event: 'Заезд автотранспорта, сбор технической группы' },
            { time: '09:00', event: 'Разгрузка и распределение оборудования по зонам' },
            { time: '11:00', event: 'Монтаж света, звука, видео и сценических конструкций' },
            { time: '15:00', event: 'Подключение сетей и первичная проверка оборудования' },
            { time: '18:00', event: 'Тестирование систем и подготовка площадки к репетиции' }
        ],
        notes: "Форма одежды: Total Black. На площадке обязательна защитная обувь и соблюдение техники безопасности."
    },
    {
        name: "Основной этап",
        shiftNum: "Основной этап (Защиты кейсов)",
        milestones: [
            { time: '08:30', event: 'Сбор техгруппы на площадке, проверка связи' },
            { time: '09:30', event: 'Саундчек и тестирование экранов' },
            { time: '10:00', event: 'Старт защиты проектов участников' },
            { time: '14:00', event: 'Обеденный перерыв' },
            { time: '19:00', event: 'Подведение итогов, резервное копирование дисков' }
        ],
        notes: "Внимание: Во время защит соблюдать тишину в зоне пульта."
    },
    {
        name: "Демонтаж",
        shiftNum: "Демонтаж площадки",
        milestones: [
            { time: '08:00', event: 'Сбор технической группы, отключение оборудования' },
            { time: '09:00', event: 'Начало демонтажа света, звука и видео' },
            { time: '13:00', event: 'Обед' },
            { time: '17:00', event: 'Проверка комплектации и упаковка оборудования' },
            { time: '20:00', event: 'Погрузка, уборка площадки, выезд' }
        ],
        notes: "Перед выездом проверить комплектацию, инвентарные номера и состояние оборудования."
    },
    {
        name: "Церемония открытия",
        shiftNum: "Церемония открытия чемпионата",
        milestones: [
            { time: '10:00', event: 'Сбор технической группы, проверка площадки' },
            { time: '12:00', event: 'Монтаж и настройка света, звука и экранов' },
            { time: '15:00', event: 'Генеральный прогон церемонии' },
            { time: '18:00', event: 'Сбор гостей и участников' },
            { time: '19:00', event: 'Начало церемонии открытия' }
        ],
        notes: "Во время церемонии соблюдать тишину в технической зоне и контролировать резервные источники питания."
    },
    {
        name: "Питчинг",
        shiftNum: "Питчинг проектов",
        milestones: [
            { time: '09:00', event: 'Сбор команды, проверка презентационной техники' },
            { time: '10:00', event: 'Тестирование микрофонов, экранов и презентаций' },
            { time: '11:00', event: 'Начало питчинга проектов' },
            { time: '14:00', event: 'Перерыв' },
            { time: '18:00', event: 'Завершение питчинга, резервное копирование материалов' }
        ],
        notes: "Перед началом проверить презентации участников, таймер и резервные копии файлов."
    },
    {
        name: "Презентация",
        shiftNum: "Презентация проектов",
        milestones: [
            { time: '09:00', event: 'Подготовка зала и технической зоны' },
            { time: '10:00', event: 'Проверка презентаций и подключений участников' },
            { time: '11:00', event: 'Начало презентаций' },
            { time: '14:00', event: 'Перерыв' },
            { time: '18:00', event: 'Завершение презентаций и сбор оборудования' }
        ],
        notes: "Подготовить резервные копии презентаций и проверить совместимость форматов файлов."
    },
    {
        name: "Церемония закрытия / награждения",
        shiftNum: "Церемония награждения победителей",
        milestones: [
            { time: '12:00', event: 'Монтаж света и звука на сценической площадке' },
            { time: '15:00', event: 'Генеральный прогон церемонии' },
            { time: '18:00', event: 'Сбор гостей и участников' },
            { time: '19:00', event: 'Начало прямой трансляции и церемонии' },
            { time: '22:00', event: 'Демонтаж оборудования, выезд' }
        ],
        notes: "Дресс-код: Строгий деловой / Total Black для технической службы."
    }
];

let EMPLOYEES_LIST = [];
let VENUES_LIST = [];
let SCHEDULE_LIST = [];
let CHAMP_CONTACTS_LIST = [];
let CS_TEMPLATES_LIST = [];
let currentActItems = [];
let onlineWeatherData = { temp: '', weather: '', sunrise: '', sunset: '' };
let currentStatusFilter = 'all';
let lastScannedCode = '';
let scanTimeout = null;
let isMassReturnActive = false; 
let html5Qrcode = null;
let scannerCameras = [];
let scannerCameraId = '';
let scannerTorchEnabled = false;
let scannerRunning = false;

let callSheetData = {
    city: "Москва",
    compMgrName: "—",
    compMgrPhone: "—",
    techDirRoleTitle: "Технический директор (АртМастерс)",
    techDirStr: "Зломанов Олег Викторович (+7 920 693 10 13)",
    stageMgrRoleTitle: "Шеф-редактор",
    stageMgrStr: "Жижневская Ксения Владимировна (+7 905 509 90 87)",
    venueTechDirName: "",
    venueTechDirPhone: "",
    venueMgrName: "",
    venueMgrPhone: "",
    extraInfo: [],
    milestones: [...DEFAULT_CS_TEMPLATES[0].milestones],
    crew: [
        { type: 'manual', time: '08:00', dept: 'Звук', name: 'Иванов Иван', phone: '+7 900 000 00 01', task: 'Монтаж FOH, размотка мультикора' },
        { type: 'manual', time: '08:30', dept: 'Свет', name: 'Петров Петр', phone: '+7 900 000 00 02', task: 'Развеска приборов, юстировка' },
        { type: 'manual', time: '09:00', dept: 'Видео', name: 'Сидоров Сергей', phone: '+7 900 000 00 03', task: 'Сетап LED-экрана, пультовая' }
    ],
    equipment: [
        { name: 'Микшерный пульт Yamaha QL5', inv: 'AM-00123', sn: 'SN987654', count: '1' },
        { name: 'Комплект радиосистем Shure ULXD', inv: 'AM-00456', sn: 'SN123456', count: '4' }
    ],
    transport: [
        { model: 'Газель NEXT', plate: 'А 123 АА 777', driver: 'Иванов Алексей', phone: '+7 999 111 22 33', task: 'Доставка звукового оборудования' }
    ],
    notes: DEFAULT_CS_TEMPLATES[0].notes
};

document.addEventListener('DOMContentLoaded', async () => {
    initAppErrorReporting();
    initData();
    await initAccessMode();
    initUI();
    initNetworkStatusListener();
    loadCallSheetViewFromUrl();
});

function initData() {
    EMPLOYEES_LIST = loadFromStore(APP_STORAGE_KEYS.EMPLOYEES, DEFAULT_EMPLOYEES_LIST);
    VENUES_LIST = loadFromStore(APP_STORAGE_KEYS.VENUES, DEFAULT_VENUES_LIST);
    SCHEDULE_LIST = loadFromStore(APP_STORAGE_KEYS.SCHEDULE, DEFAULT_SCHEDULE_LIST);
    CHAMP_CONTACTS_LIST = loadFromStore(APP_STORAGE_KEYS.CHAMP_CONTACTS, DEFAULT_CHAMP_CONTACTS);
    CS_TEMPLATES_LIST = normalizeCsTemplates(loadFromStore(APP_STORAGE_KEYS.CS_TEMPLATES, DEFAULT_CS_TEMPLATES));
    saveToStore(APP_STORAGE_KEYS.CS_TEMPLATES, CS_TEMPLATES_LIST);
    applyInterfacePreferences();

    const savedDb = localStorage.getItem(APP_STORAGE_KEYS.EQUIPMENT_DB);
    if (savedDb) {
        try { 
            window.EQUIPMENT_DB = JSON.parse(savedDb); 
        } catch (e) { 
            console.error('Error loading DB from localStorage'); 
        }

    }
    
}

function eventStagesFromLegacy(event) {
    return [{ type: event.type || 'Работа участников', startAt: event.startAt || '', endAt: event.endAt || '' }];
}

function renderScheduleStages(stages) {
    const container = document.getElementById('edit-schedule-stages');
    if (!container) return;
    container.replaceChildren();
    (Array.isArray(stages) ? stages : []).forEach(stage => addScheduleStageRow(stage, false));
}

function addScheduleStageRow(stage = {}, autoFocus = true) {
    const container = document.getElementById('edit-schedule-stages');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'event-stage-row';
    row.innerHTML = `
      <select aria-label="Тип этапа">
        ${['Монтаж','Работа участников','Коллаборация','Защита','Репетиция','Демонтаж','Другое'].map(type => `<option ${type === (stage.type || 'Работа участников') ? 'selected' : ''}>${type}</option>`).join('')}
      </select>
      <input type="datetime-local" aria-label="Начало этапа" value="${escapeHtml(stage.startAt || '')}">
      <input type="datetime-local" aria-label="Окончание этапа" value="${escapeHtml(stage.endAt || '')}">
      <button type="button" class="delete-btn" aria-label="Удалить этап">✕</button>
    `;
    row.querySelector('.delete-btn').addEventListener('click', () => row.remove());
    container.appendChild(row);
    if (autoFocus) row.querySelector('input')?.focus();
}

function collectScheduleStages() {
    return [...document.querySelectorAll('#edit-schedule-stages .event-stage-row')].map(row => ({
        type: row.querySelector('select')?.value || 'Работа участников',
        startAt: row.querySelectorAll('input')[0]?.value || '',
        endAt: row.querySelectorAll('input')[1]?.value || ''
    })).filter(stage => stage.startAt || stage.endAt);
}

async function loadDbFromCloud() {
    setCloudSyncState('checking');
    try {
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=getEquipment&_=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!data || typeof data !== 'object' || Array.isArray(data) || data.success === false) {
            throw new Error(data?.error || 'Некорректный ответ сервера');
        }
        window.EQUIPMENT_DB = data;
        saveToStore(APP_STORAGE_KEYS.EQUIPMENT_DB, data);
        updateDashboardStats();
        markCloudSyncSuccess();
        console.log('База МТБ синхронизирована с облаком');
        if (document.getElementById('dbModal')?.style.display === 'flex') {
            renderDbTable();
        }
        return true;
    } catch (error) {
        setCloudSyncState('error');
        console.warn('Не удалось загрузить базу из облака, используем локальную копию', error);
        return false;
    }
}

function initUI() {
    setDefaultReturnDate();
    updateInvActionButton();
    initDashboardTools();
    registerServiceWorker();
    startEquipmentPolling();
    loadDbFromCloud();
    flushOfflineSyncQueue();
    initTelegramWebApp();
    initQrScanner();
    renderScanHistory();
    initWorkflowShortcuts();
    initActReadiness();
}

function initWorkflowShortcuts() {
    if (initWorkflowShortcuts.ready) return;
    initWorkflowShortcuts.ready = true;
    document.addEventListener('keydown', event => {
        if (!event.altKey || event.ctrlKey || event.metaKey) return;
        const key = event.key.toLowerCase();
        if (!['h', 's', 'b', 'c'].includes(key)) return;
        event.preventDefault();
        if (key === 'h') navigateMobile('home');
        if (key === 's') navigateMobile('scan');
        if (key === 'b') navigateMobile('db');
        if (key === 'c') navigateMobile('contacts');
    });
    window.addEventListener('beforeunload', event => {
        const hasActDraft = currentActItems.length > 0
            || Boolean(document.getElementById('inv-input')?.value.trim())
            || Boolean(document.getElementById('participant-name')?.value.trim());
        const callsheetIsOpen = document.getElementById('callSheetModal')?.style.display === 'flex';
        if (!hasActDraft && !callsheetIsOpen) return;
        if (callsheetIsOpen) saveCallSheetDraft();
        event.preventDefault();
        event.returnValue = '';
    });
}

function initAppErrorReporting() {
    if (initAppErrorReporting.ready) return;
    initAppErrorReporting.ready = true;
    let lastErrorAt = 0;
    const report = () => {
        const now = Date.now();
        if (now - lastErrorAt < 10000) return;
        lastErrorAt = now;
        const banner = document.getElementById('app-error-banner');
        banner?.classList.add('visible');
        showToast('Произошла ошибка в интерфейсе');
    };
    window.addEventListener('error', report);
    window.addEventListener('unhandledrejection', report);
}

function openPreferencesModal() {
    syncPreferenceControls();
    document.getElementById('preferencesModal').style.display = 'flex';
}

function closePreferencesModal() {
    document.getElementById('preferencesModal').style.display = 'none';
}

function getInterfacePreferences() {
    const prefs = loadFromStore(APP_STORAGE_KEYS.UI_PREFERENCES, {});
    return prefs && typeof prefs === 'object' && !Array.isArray(prefs)
        ? {
            reducedMotion: Boolean(prefs.reducedMotion),
            highContrast: Boolean(prefs.highContrast),
            compact: Boolean(prefs.compact)
        }
        : { reducedMotion: false, highContrast: false, compact: false };
}

function applyInterfacePreferences() {
    const prefs = getInterfacePreferences();
    document.body.classList.toggle('ui-reduced-motion', prefs.reducedMotion);
    document.body.classList.toggle('ui-high-contrast', prefs.highContrast);
    document.body.classList.toggle('ui-compact', prefs.compact);
    syncPreferenceControls();
}

function syncPreferenceControls() {
    const prefs = getInterfacePreferences();
    const reduced = document.getElementById('pref-reduced-motion');
    const contrast = document.getElementById('pref-high-contrast');
    const compact = document.getElementById('pref-compact');
    if (reduced) reduced.checked = prefs.reducedMotion;
    if (contrast) contrast.checked = prefs.highContrast;
    if (compact) compact.checked = prefs.compact;
}

function saveInterfacePreferences() {
    const prefs = {
        reducedMotion: Boolean(document.getElementById('pref-reduced-motion')?.checked),
        highContrast: Boolean(document.getElementById('pref-high-contrast')?.checked),
        compact: Boolean(document.getElementById('pref-compact')?.checked)
    };
    saveToStore(APP_STORAGE_KEYS.UI_PREFERENCES, prefs);
    applyInterfacePreferences();
    showToast('Настройки сохранены');
}

function resetInterfacePreferences() {
    localStorage.removeItem(APP_STORAGE_KEYS.UI_PREFERENCES);
    applyInterfacePreferences();
    showToast('Настройки сброшены');
}

async function initAccessMode() {
    const label = document.getElementById('access-role-label');
    if (label) label.innerText = 'Доступ открыт';
}

function withGoogleToken(payload) {
    return payload;
}

function registerServiceWorker() {
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
        navigator.serviceWorker.register('./sw.js').then(registration => {
            registration.addEventListener('updatefound', () => {
                const worker = registration.installing;
                if (!worker) return;
                worker.addEventListener('statechange', () => {
                    if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                        showAppUpdatePrompt(worker);
                    }
                });
            });
            if (registration.waiting && navigator.serviceWorker.controller) {
                showAppUpdatePrompt(registration.waiting);
            }
        }).catch(error => console.warn('PWA не зарегистрирована:', error));
    }
}

function showAppUpdatePrompt(worker) {
    const banner = document.getElementById('app-update-banner');
    const button = document.getElementById('app-update-button');
    if (!banner || !button) return;
    banner.classList.add('visible');
    button.onclick = () => {
        button.disabled = true;
        button.textContent = 'Обновляем…';
        if (worker?.state === 'installed') worker.postMessage({ type: 'SKIP_WAITING' });
        else window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
}

function startEquipmentPolling() {
    if (equipmentPollingTimer) clearInterval(equipmentPollingTimer);
    equipmentPollingTimer = window.setInterval(() => {
        if (navigator.onLine && document.visibilityState !== 'hidden') loadDbFromCloud();
    }, EQUIPMENT_POLL_INTERVAL_MS);
}

function initTelegramWebApp() {
    const telegram = window.Telegram?.WebApp;
    if (!telegram) return;
    telegram.ready();
    telegram.expand();
}

function openTelegramQrScanner() {
    const telegram = window.Telegram?.WebApp;
    if (!telegram?.showScanQrPopup) {
        alert('Сканер Telegram доступен только внутри Telegram WebApp.');
        return;
    }
    telegram.showScanQrPopup({ text: 'Наведите камеру на QR-код оборудования' }, result => {
        const scannedInv = String(result || '').trim();
        if (!scannedInv) return false;
        telegram.sendData(scannedInv);
        telegram.close();
        return true;
    });
}

async function initQrScanner() {
    const scanButton = document.getElementById('app-scan-btn');
    const status = document.getElementById('scanner-status');
    if (typeof Html5Qrcode === 'undefined') {
        if (scanButton) scanButton.disabled = true;
        if (status) status.innerText = 'Сканер QR недоступен';
        return;
    }
    html5Qrcode = new Html5Qrcode('reader');
    if (scanButton) scanButton.disabled = false;
    if (status) status.innerText = 'Нажмите кнопку, чтобы включить камеру';
}

function renderScannerControls() {
    const reader = document.getElementById('reader');
    if (!reader || document.getElementById('scanner-controls')) return;
    const controls = document.createElement('div');
    controls.id = 'scanner-controls';
    controls.innerHTML = `
        <select id="scanner-camera-select" aria-label="Камера" onchange="switchScannerCamera(this.value)"></select>
        <button type="button" class="add-row-btn" onclick="toggleScannerTorch()">Подсветка</button>
    `;
    reader.insertAdjacentElement('afterend', controls);
    const select = document.getElementById('scanner-camera-select');
    scannerCameras.forEach((camera, index) => {
        const option = new Option(camera.label || `Камера ${index + 1}`, camera.id);
        option.selected = camera.id === scannerCameraId;
        select.add(option);
    });
}

async function startQrScanner(cameraId) {
    if (!html5Qrcode || scannerRunning) return;
    await html5Qrcode.start(
        { deviceId: { exact: cameraId } },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        onScanSuccess,
        () => {}
    );
    scannerRunning = true;
    updateScannerButton();
}

async function toggleQrScanner() {
    if (!html5Qrcode) return;
    try {
        if (scannerRunning) {
            await html5Qrcode.stop();
            scannerRunning = false;
            scannerTorchEnabled = false;
        } else {
            if (scannerCameras.length === 0) {
                const status = document.getElementById('scanner-status');
                if (status) status.innerText = 'Поиск доступных камер...';
                scannerCameras = await Html5Qrcode.getCameras();
                if (scannerCameras.length === 0) throw new Error('Камеры не найдены');
                scannerCameraId = scannerCameras.find(camera => /back|rear|environment|задн/i.test(camera.label))?.id || scannerCameras[0].id;
                renderScannerControls();
            }
            await startQrScanner(scannerCameraId);
        }
        updateScannerButton();
    } catch (error) {
        const status = document.getElementById('scanner-status');
        if (status) status.innerText = 'Не удалось получить доступ к камере';
        console.warn('Не удалось изменить состояние сканера:', error);
        alert('Не удалось запустить камеру. Проверьте разрешение на использование камеры.');
    }
}

function updateScannerButton() {
    const button = document.getElementById('app-scan-btn');
    const status = document.getElementById('scanner-status');
    if (button) button.innerText = scannerRunning ? '⏹️ Остановить сканер' : '📷 Сканировать QR';
    if (status) status.innerText = scannerRunning ? 'Наведите камеру на QR-код оборудования' : 'Камера остановлена';
}

async function switchScannerCamera(cameraId) {
    if (!html5Qrcode || !cameraId || cameraId === scannerCameraId) return;
    try {
        const wasRunning = scannerRunning;
        if (wasRunning) {
            await html5Qrcode.stop();
            scannerRunning = false;
        }
        scannerCameraId = cameraId;
        scannerTorchEnabled = false;
        if (wasRunning) await startQrScanner(cameraId);
        else updateScannerButton();
    } catch (error) {
        console.warn('Не удалось переключить камеру:', error);
    }
}

async function toggleScannerTorch() {
    if (!html5Qrcode || !scannerRunning) return;
    try {
        scannerTorchEnabled = !scannerTorchEnabled;
        await html5Qrcode.applyVideoConstraints({ advanced: [{ torch: scannerTorchEnabled }] });
    } catch (error) {
        scannerTorchEnabled = false;
        alert('Эта камера не поддерживает управление подсветкой.');
    }
}

function initNetworkStatusListener() {
    const headerEl = document.querySelector('.app-header');
    if (!headerEl) return;

    const cloudStatus = document.getElementById('cloud-sync-status');
    let statusWrap = document.getElementById('network-status-wrap');
    if (!statusWrap) {
        statusWrap = document.createElement('div');
        statusWrap.id = 'network-status-wrap';
        statusWrap.className = 'network-status-wrap';
        headerEl.appendChild(statusWrap);
        if (cloudStatus) statusWrap.appendChild(cloudStatus);
    }

    let badge = document.getElementById('network-status-badge');
    if (!badge) {
        badge = document.createElement('div');
        badge.id = 'network-status-badge';
        badge.className = 'network-status-badge';
        badge.style.cssText = 'font-size: 11px; font-weight: 700; padding: 6px 12px; border-radius: 20px; display: inline-flex; align-items: center; gap: 6px; text-transform: uppercase;';
        badge.setAttribute('role', 'status');
        badge.setAttribute('aria-live', 'polite');
        statusWrap.prepend(badge);
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'sync-toggle';
        toggle.textContent = 'Синхронизация ▾';
        toggle.setAttribute('aria-controls', 'cloud-sync-status');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('click', () => {
            const visible = cloudStatus?.classList.toggle('visible');
            toggle.setAttribute('aria-expanded', String(Boolean(visible)));
            toggle.textContent = visible ? 'Синхронизация ▴' : 'Синхронизация ▾';
        });
        badge.insertAdjacentElement('afterend', toggle);
    }

    const updateStatus = () => {
        if (navigator.onLine) {
            badge.style.background = 'rgba(16, 185, 129, 0.15)';
            badge.style.color = '#10b981';
            badge.style.border = '1px solid rgba(16, 185, 129, 0.3)';
            badge.textContent = '🟢 Онлайн';
        } else {
            badge.style.background = 'rgba(255, 42, 109, 0.15)';
            badge.style.color = '#ff2a6d';
            badge.style.border = '1px solid rgba(255, 42, 109, 0.3)';
            badge.textContent = '🔴 Офлайн';
        }
        renderCloudSyncStatus();
    };

    window.addEventListener('online', () => {
        updateStatus();
        setCloudSyncState('checking');
        showToast('Соединение восстановлено');
        loadDbFromCloud();
        flushOfflineSyncQueue();
    });
    window.addEventListener('offline', () => {
        updateStatus();
        showToast('Нет сети — изменения сохранятся локально');
    });
    updateStatus();
}

function setCloudSyncState(state) {
    cloudSyncState = state;
    renderCloudSyncStatus();
}

function markCloudSyncSuccess() {
    saveToStore(APP_STORAGE_KEYS.LAST_CLOUD_SYNC, new Date().toISOString());
    setCloudSyncState('synced');
}

function renderCloudSyncStatus() {
    const status = document.getElementById('cloud-sync-status');
    const message = document.getElementById('cloud-sync-message');
    const retryButton = document.getElementById('cloud-sync-retry');
    if (!status || !message) return;

    const pendingCount = getOfflineSyncQueue().length;
    const lastSync = loadFromStore(APP_STORAGE_KEYS.LAST_CLOUD_SYNC, null);
    const parsedLastSync = lastSync ? new Date(lastSync) : null;
    const lastSyncLabel = parsedLastSync && !Number.isNaN(parsedLastSync.getTime())
        ? `Последняя синхронизация: ${parsedLastSync.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}`
        : '';
    let state = cloudSyncState;
    let text;

    if (!navigator.onLine) {
        state = 'offline';
        text = 'Нет интернета';
    } else if (cloudSyncState === 'error') {
        text = 'Не удалось связаться с облаком';
    } else if (pendingCount > 0) {
        state = 'pending';
        text = `Ожидают отправки: ${pendingCount}`;
    } else if (cloudSyncState === 'checking') {
        text = 'Проверяем связь с облаком…';
    } else {
        text = 'Данные синхронизированы';
    }

    if (pendingCount > 0 && state !== 'pending') text += ` · В очереди: ${pendingCount}`;
    if (lastSyncLabel) text += ` · ${lastSyncLabel}`;
    message.textContent = text;
    status.dataset.state = state;
    if (retryButton) {
        retryButton.hidden = !navigator.onLine || (cloudSyncState !== 'error' && pendingCount === 0);
    }
}

async function retryCloudSync() {
    const retryButton = document.getElementById('cloud-sync-retry');
    if (retryButton) retryButton.disabled = true;
    setCloudSyncState('checking');
    try {
        await loadDbFromCloud();
        await flushOfflineSyncQueue();
    } finally {
        if (retryButton) retryButton.disabled = false;
        renderCloudSyncStatus();
    }
}

function switchAppSection(sectionId) {
    document.querySelectorAll('.app-section').forEach(sec => sec.classList.remove('active-section'));
    const el = document.getElementById(sectionId);
    if (el) el.classList.add('active-section');
    updateMobileNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateMobile(target) {
    if (target === 'home') {
        switchAppSection('section-main-menu');
    } else if (target === 'scan') {
        openScannerSection();
    } else if (target === 'db') {
        openDbModal();
    } else if (target === 'contacts') {
        openContactsModalFromMenu();
    }
    updateMobileNav();
}

function updateMobileNav() {
    const openModal = [...document.querySelectorAll('.modal')]
        .find(modal => window.getComputedStyle(modal).display !== 'none');
    document.body.classList.toggle('modal-open', Boolean(openModal));
    let activeTarget = document.querySelector('.app-section.active-section')?.id;
    if (activeTarget === 'section-main-champ') activeTarget = 'section-main-menu';
    if (openModal?.id === 'dbModal') activeTarget = 'dbModal';
    if (openModal?.id === 'contactsModal') activeTarget = 'contactsModal';
    document.body.classList.toggle(
        'on-main-menu',
        activeTarget === 'section-main-menu' && !openModal
    );
    document.querySelectorAll('.mobile-nav button').forEach(button => {
        button.classList.toggle('active', button.dataset.mobileTarget === activeTarget);
    });
}

function observeModalNavigation() {
    initModalAccessibility();
    const observer = new MutationObserver(() => {
        updateMobileNav();
        updateModalAccessibility();
    });
    document.querySelectorAll('.modal').forEach(modal => observer.observe(modal, {
        attributes: true,
        attributeFilter: ['style', 'class']
    }));
    updateMobileNav();
}

function initModalAccessibility() {
    if (initModalAccessibility.ready) return;
    initModalAccessibility.ready = true;
    initModalAccessibility.openers = new WeakMap();
    document.querySelectorAll('.modal').forEach(modal => {
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('tabindex', '-1');
    });
    document.addEventListener('keydown', handleModalKeydown);
}

function getOpenModals() {
    return [...document.querySelectorAll('.modal')]
        .filter(modal => window.getComputedStyle(modal).display !== 'none');
}

function updateModalAccessibility() {
    const openModals = getOpenModals();
    openModals.forEach(modal => {
        if (modal.dataset.accessibilityOpen) return;
        modal.dataset.accessibilityOpen = 'true';
        initModalAccessibility.openers.set(modal, document.activeElement);
        const first = modal.querySelector('button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])');
        window.setTimeout(() => (first || modal).focus(), 0);
    });
    document.querySelectorAll('.modal[data-accessibility-open]').forEach(modal => {
        if (openModals.includes(modal)) return;
        delete modal.dataset.accessibilityOpen;
        const opener = initModalAccessibility.openers.get(modal);
        if (opener?.isConnected && document.activeElement === document.body) opener.focus();
    });
}

function handleModalKeydown(event) {
    const openModals = getOpenModals();
    if (!openModals.length) return;
    const modal = openModals[openModals.length - 1];
    if (event.key === 'Escape') {
        event.preventDefault();
        const closeButton = modal.querySelector('.close-btn');
        closeButton?.click();
        return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter(element => element.offsetParent !== null);
    if (!focusable.length) {
        event.preventDefault();
        modal.focus();
        return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

function openCallSheetModalFromMenu() { openCallSheetModal(); }
function openContactsModalFromMenu() { openContactsModal(); }

function openScannerSection() {
    switchAppSection('section-mtb');
    window.setTimeout(() => document.getElementById('inv-input')?.focus(), 250);
}

function quickSearchEquipmentBusy() {
    openDbModal();
    setDbStatusFilter('busy');
}

function initDashboardTools() {
    const input = document.getElementById('global-search-input');
    const results = document.getElementById('global-search-results');
    observeModalNavigation();
    if (!input || !results) return;
    updateDashboardStats();
    input.addEventListener('input', () => renderGlobalSearch(input.value));
    input.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            results.querySelector('.global-search-result')?.focus();
        } else if (event.key === 'Escape') {
            closeGlobalSearch();
        }
    });
    results.addEventListener('keydown', event => {
        const buttons = [...results.querySelectorAll('.global-search-result')];
        const current = buttons.indexOf(document.activeElement);
        if (event.key === 'ArrowDown' && current < buttons.length - 1) {
            event.preventDefault();
            buttons[current + 1].focus();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (current > 0) buttons[current - 1].focus();
            else input.focus();
        } else if (event.key === 'Escape') {
            closeGlobalSearch();
            input.focus();
        }
    });
    document.addEventListener('keydown', event => {
        const tag = document.activeElement?.tagName;
        if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
            event.preventDefault();
            switchAppSection('section-main-menu');
            window.setTimeout(() => input.focus(), 100);
        }
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.global-search')) closeGlobalSearch();
    });
}

function updateDashboardStats() {
    const equipment = Object.values(window.EQUIPMENT_DB || {});
    const busy = equipment.filter(item => {
        const status = String(item.status || 'В офисе').toLowerCase();
        return !status.includes('свобод') && !status.includes('офис');
    }).length;
    const equipmentCount = document.getElementById('quick-stat-equipment');
    const busyCount = document.getElementById('quick-stat-busy');
    const contactsCount = document.getElementById('quick-stat-contacts');
    if (equipmentCount) equipmentCount.textContent = equipment.length;
    if (busyCount) busyCount.textContent = busy;
    if (contactsCount) contactsCount.textContent = EMPLOYEES_LIST.length + CHAMP_CONTACTS_LIST.length;
}

function buildGlobalSearchItems() {
    const equipment = Object.values(window.EQUIPMENT_DB || {}).map(item => ({
        icon: '📦',
        title: `${item.inv || ''} — ${item.name || ''}`.trim(),
        subtitle: `${item.category || ''} · ${item.status || 'В офисе'}`,
        category: 'МТБ',
        query: `${item.inv || ''} ${item.name || ''}`,
        action: () => openGlobalSearchTarget('equipment', `${item.inv || ''}`.trim())
    }));
    const employees = EMPLOYEES_LIST.map(item => ({
        icon: '👤',
        title: item.name || '',
        subtitle: `${item.role || ''} · ${formatPhoneNumberStr(item.phone || '')}`,
        category: 'Контакт',
        query: `${item.name || ''} ${item.role || ''} ${item.phone || ''} ${item.email || ''}`,
        action: () => openGlobalSearchTarget('contacts', item.name || '')
    }));
    const venues = VENUES_LIST.map(item => ({
        icon: '📍',
        title: item.name || '',
        subtitle: `${item.address || ''} · ${item.manager || ''}`,
        category: 'Площадка',
        query: `${item.name || ''} ${item.address || ''} ${item.manager || ''}`,
        action: () => openGlobalSearchTarget('venues', item.name || '')
    }));
    const schedule = SCHEDULE_LIST.map(item => ({
        icon: '🗓️',
        title: item.comp || '',
        subtitle: `${item.time || ''} · ${item.location || ''}`,
        category: 'Расписание',
        query: `${item.time || ''} ${item.comp || ''} ${item.participant || ''} ${item.location || ''}`,
        action: () => openGlobalSearchTarget('schedule', item.comp || '')
    }));
    const managers = CHAMP_CONTACTS_LIST.map(item => ({
        icon: '🎧',
        title: item.name || '',
        subtitle: `${item.dept || ''} · ${item.task || ''}`,
        category: 'Менеджер',
        query: `${item.name || ''} ${item.dept || ''} ${item.task || ''} ${item.phone || ''}`,
        action: () => openGlobalSearchTarget('managers', item.name || '')
    }));
    return [...equipment, ...employees, ...venues, ...schedule, ...managers];
}

function renderGlobalSearch(value) {
    const input = document.getElementById('global-search-input');
    const container = document.getElementById('global-search-results');
    if (!input || !container) return;
    const query = String(value || '').trim().toLocaleLowerCase('ru');
    if (query.length < 2) {
        closeGlobalSearch();
        return;
    }

    const matches = buildGlobalSearchItems()
        .filter(item => item.query.toLocaleLowerCase('ru').includes(query))
        .slice(0, 12);
    container.replaceChildren();
    if (matches.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'global-search-empty';
        empty.textContent = 'Ничего не найдено';
        container.appendChild(empty);
    } else {
        matches.forEach(item => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'global-search-result';
            button.setAttribute('role', 'option');

            const icon = document.createElement('span');
            icon.className = 'global-search-result-icon';
            icon.textContent = item.icon;
            const details = document.createElement('span');
            const title = document.createElement('strong');
            title.textContent = item.title;
            const subtitle = document.createElement('small');
            subtitle.textContent = item.subtitle;
            details.append(title, subtitle);
            const category = document.createElement('span');
            category.className = 'global-search-category';
            category.textContent = item.category;
            button.append(icon, details, category);
            button.addEventListener('click', item.action);
            container.appendChild(button);
        });
    }
    container.hidden = false;
    input.setAttribute('aria-expanded', 'true');
}

function closeGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const container = document.getElementById('global-search-results');
    if (container) container.hidden = true;
    input?.setAttribute('aria-expanded', 'false');
}

function setModalSearch(inputId, query, render) {
    const input = document.getElementById(inputId);
    if (input) input.value = query;
    render();
}

function openGlobalSearchTarget(type, query) {
    closeGlobalSearch();
    if (type === 'equipment') {
        openDbModal();
        setModalSearch('dbSearchInput', query, filterDbTable);
    } else if (type === 'contacts') {
        openContactsModal();
        setModalSearch('contactsSearchInput', query, renderEmployeesDirectory);
    } else if (type === 'venues') {
        openVenuesModal();
        setModalSearch('venuesSearchInput', query, renderVenuesTable);
    } else if (type === 'schedule') {
        openScheduleModal();
        setModalSearch('scheduleSearchInput', query, renderScheduleTable);
    } else if (type === 'managers') {
        openChampContactsModal();
        setModalSearch('champContactsSearchInput', query, renderChampContactsTable);
    }
}

function loadFromStore(key, def) {
    const s = localStorage.getItem(key);
    if (!s) return def;
    try { return JSON.parse(s); } catch(e) { return def; }
}

function saveToStore(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

function normalizeCsTemplates(value) {
    if (!Array.isArray(value)) return DEFAULT_CS_TEMPLATES.map(normalizeCsTemplate);
    const templates = value.map(normalizeCsTemplate).filter(Boolean);
    const legacyNames = {
        'День застройки площадки': 'Монтаж / Демонтаж',
        'Соревновательный день': 'Основной этап'
    };
    templates.forEach(template => {
        if (legacyNames[template.name]) template.name = legacyNames[template.name];
    });
    const existingNames = new Set(templates.map(template => template.name));
    DEFAULT_CS_TEMPLATES.forEach(defaultTemplate => {
        const normalized = normalizeCsTemplate(defaultTemplate);
        if (normalized && !existingNames.has(normalized.name)) {
            templates.push(normalized);
            existingNames.add(normalized.name);
        }
    });
    return templates.length > 0 ? templates : DEFAULT_CS_TEMPLATES.map(normalizeCsTemplate);
}

function normalizeCsTemplate(template) {
    if (!template || typeof template !== 'object') return null;
    const name = String(template.name || '').trim().slice(0, 100);
    if (!name) return null;
    const milestones = Array.isArray(template.milestones) ? template.milestones
        .filter(m => m && typeof m === 'object')
        .slice(0, 100)
        .map(m => ({
            time: String(m.time || '').trim().slice(0, 20),
            event: String(m.event || '').trim().slice(0, 300)
        }))
        .filter(m => m.time || m.event) : [];
    return {
        name,
        shiftNum: String(template.shiftNum || '').trim().slice(0, 150),
        milestones,
        notes: String(template.notes || '').slice(0, 2000)
    };
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

let isOfflineSyncFlushing = false;

function getOfflineSyncQueue() {
    const queue = loadFromStore(APP_STORAGE_KEYS.OFFLINE_SYNC_QUEUE, []);
    return Array.isArray(queue) ? queue : [];
}

function saveOfflineSyncQueue(queue) {
    saveToStore(APP_STORAGE_KEYS.OFFLINE_SYNC_QUEUE, queue);
    renderCloudSyncStatus();
}

function enqueueEquipmentStatusSync(inv, newStatus) {
    const queue = getOfflineSyncQueue();
    const transaction = {
        inv: String(inv).trim().toUpperCase(),
        status: String(newStatus).trim(),
        timestamp: new Date().toISOString()
    };
    const existingIndex = queue.findIndex(item => item.inv === transaction.inv);
    if (existingIndex >= 0) queue[existingIndex] = transaction;
    else queue.push(transaction);
    saveOfflineSyncQueue(queue);
}

async function sendEquipmentStatusSync(transaction) {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        body: JSON.stringify(withGoogleToken({
            type: 'updateEquipmentStatus',
            inv: transaction.inv,
            status: transaction.status,
            timestamp: transaction.timestamp
        })),
        headers: { 'Content-Type': 'text/plain' }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (result.success !== true) throw new Error(result.error || 'Сервер не подтвердил обновление статуса');
    markCloudSyncSuccess();
}

async function flushOfflineSyncQueue() {
    if (isOfflineSyncFlushing || !navigator.onLine) return;
    isOfflineSyncFlushing = true;
    try {
        const queue = getOfflineSyncQueue();
        for (const transaction of queue) {
            try {
                await sendEquipmentStatusSync(transaction);
                const currentQueue = getOfflineSyncQueue().filter(item =>
                    !(item.inv === transaction.inv && item.timestamp === transaction.timestamp)
                );
                saveOfflineSyncQueue(currentQueue);
                console.log(`Отложенный статус ${transaction.inv} отправлен в облако`);
            } catch (error) {
                setCloudSyncState('error');
                console.warn(`Не удалось отправить статус ${transaction.inv}, оставляем в очереди`, error);
                break;
            }
        }
    } finally {
        isOfflineSyncFlushing = false;
    }
}

async function syncEquipmentStatusToGoogle(inv, newStatus) {
    const transaction = {
        inv: String(inv).trim().toUpperCase(),
        status: String(newStatus).trim(),
        timestamp: new Date().toISOString()
    };
    if (!navigator.onLine) {
        enqueueEquipmentStatusSync(transaction.inv, transaction.status);
        return;
    }
    try {
        await sendEquipmentStatusSync(transaction);
        console.log(`Статус ${transaction.inv} синхронизирован с облаком: ${transaction.status}`);
    } catch (e) {
        enqueueEquipmentStatusSync(transaction.inv, transaction.status);
        setCloudSyncState('error');
        console.error('Ошибка онлайн-синхронизации:', e);
    }
}

async function reserveNextActNumber() {
    const year = String(new Date().getFullYear());
    const localNextNumber = Number(getNextActNumber().split('-').pop()) || 1;
    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        credentials: 'include',
        body: JSON.stringify(withGoogleToken({ type: 'reserveActNumber', year, minimum: localNextNumber })),
        headers: { 'Content-Type': 'text/plain' }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (!result.success || !result.num) throw new Error(result.error || 'Номер не получен');
    return result.num;
}

function formatPhoneNumber(input) {
    let val = input.value;
    if (val.trim().startsWith('@')) return;
    input.value = formatPhoneNumberStr(val);
}

function formatPhoneNumberStr(raw) {
    if (!raw) return '';
    const d = String(raw).replace(/\D/g, '');
    if (!d) return raw;
    let clean = d;
    if (clean.startsWith('7') || clean.startsWith('8')) clean = clean.substring(1);
    let res = '+7';
    if (clean.length > 0) res += ' ' + clean.substring(0, 3);
    if (clean.length >= 4) res += ' ' + clean.substring(3, 6);
    if (clean.length >= 7) res += ' ' + clean.substring(6, 8);
    if (clean.length >= 9) res += ' ' + clean.substring(8, 10);
    return res;
}

function getFormattedDate(d = new Date()) {
    const m = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear()} г.`;
}

function parseCustomDate(dateStr) {
    if (!dateStr || dateStr === '—') return null;
    let parts;
    if (dateStr.includes('.')) parts = dateStr.split('.'); 
    else if (dateStr.includes('-')) parts = dateStr.split('-').reverse(); 
    else return new Date(dateStr);
    
    return new Date(parts[2], parts[1] - 1, parts[0]);
}

function getUnderlineDateStr(dateStr) {
    let d = parseCustomDate(dateStr);
    if (!d || isNaN(d.getTime())) return `«___» ___________ 20___ г.`;
    const m = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    return `«${String(d.getDate()).padStart(2,'0')}» ${m[d.getMonth()]} ${d.getFullYear()} г.`;
}

function setDefaultReturnDate() {
    const now = new Date();
    const el = document.getElementById('return-date-input');
    if (el) el.value = now.toISOString().slice(0, 10);
}

function toggleNoReturnDate(checked) {
    const dateInput = document.getElementById('return-date-input');
    if (dateInput) {
        if (checked) {
            dateInput.value = '';
            dateInput.disabled = true;
        } else {
            dateInput.disabled = false;
            setDefaultReturnDate();
        }
    }
}

function toggleMassReturnMode() {
    isMassReturnActive = !isMassReturnActive;
    const banner = document.getElementById('mass-return-banner');
    if (banner) banner.style.display = isMassReturnActive ? 'flex' : 'none';
    if (isMassReturnActive) openDbModal();
}

function findEquipment(invInput) {
    if (!invInput || !window.EQUIPMENT_DB) return null;
    const key = invInput.trim().toUpperCase();
    return window.EQUIPMENT_DB[key] || null;
}

function onInventoryChange(invVal) {
    updateInvActionButton();
    const found = findEquipment(invVal);
    const nameInput = document.getElementById('equipment-name');
    if (nameInput) {
        nameInput.value = found ? found.name : '';
    }
    renderScanFeedback(invVal);
}

function updateInvActionButton() {
    const invVal = document.getElementById('inv-input')?.value.trim() || '';
    const btnContainer = document.getElementById('inv-action-btn-container');
    if (!btnContainer) return;
    if (invVal.length > 0) {
        btnContainer.innerHTML = `<button class="add-quick-btn" onclick="addItemToCurrentAct()">+ Добавить</button>`;
    } else {
        btnContainer.innerHTML = `<button class="db-quick-btn" onclick="openDbModal()">📋 База МТБ</button>`;
    }
}

function onScanSuccess(decodedText) {
    const scannedInv = decodedText.trim();
    if (isMassReturnActive) {
        const equipment = findEquipment(scannedInv);
        if (equipment) {
            const newStatus = 'В офисе';
            const canonicalInv = equipment.inv;
            window.EQUIPMENT_DB[canonicalInv].status = newStatus;
            saveToStore(APP_STORAGE_KEYS.EQUIPMENT_DB, window.EQUIPMENT_DB);
            syncEquipmentStatusToGoogle(canonicalInv, newStatus);
            updateActReturnStatus(canonicalInv);
            renderDbTable();
        } else {
            alert(`Оборудование ${scannedInv} не найдено в базе МТБ!`);
        }
        return;
    }
    processStandardScan(scannedInv);
}

function processStandardScan(scannedInv) {
    if (scannedInv === lastScannedCode) return;
    lastScannedCode = scannedInv;
    clearTimeout(scanTimeout);
    scanTimeout = setTimeout(() => { lastScannedCode = ''; }, 1500);

    const invInput = document.getElementById('inv-input');
    if (invInput) invInput.value = scannedInv;
    updateInvActionButton();
    
    let equipName = 'Оборудование';
    const found = findEquipment(scannedInv);
    if (found) equipName = found.name;
    const nameInput = document.getElementById('equipment-name');
    if (nameInput) nameInput.value = equipName;
    rememberScan(scannedInv, found);
    renderScanFeedback(scannedInv);

    if (scannedInv && equipName) {
        if (!currentActItems.some(item => item.inv === scannedInv)) {
            currentActItems.push({ inv: scannedInv, name: equipName });
            renderSelectedItems();
            if (invInput) invInput.value = '';
            if (nameInput) nameInput.value = '';
            updateInvActionButton();
        }
    }
}

function addItemToCurrentAct() {
    const inv = document.getElementById('inv-input')?.value.trim();
    const name = document.getElementById('equipment-name')?.value.trim();
    if (!inv || !name) { alert('Укажите инв. номер и наименование!'); return; }
    if (currentActItems.some(i => i.inv === inv)) { alert('Уже в списке!'); return; }
    currentActItems.push({ inv, name });
    document.getElementById('inv-input').value = '';
    document.getElementById('equipment-name').value = '';
    updateInvActionButton();
    renderSelectedItems();
}

function getScanHistory() {
    const history = loadFromStore(APP_STORAGE_KEYS.SCAN_HISTORY, []);
    return Array.isArray(history) ? history.filter(item => item && item.code) : [];
}

function rememberScan(code, equipment) {
    const normalized = String(code || '').trim().toUpperCase();
    if (!normalized) return;
    const history = getScanHistory().filter(item => item.code !== normalized);
    history.unshift({
        code: normalized,
        name: equipment?.name || 'Неизвестное оборудование',
        scannedAt: Date.now()
    });
    saveToStore(APP_STORAGE_KEYS.SCAN_HISTORY, history.slice(0, 6));
    renderScanHistory();
}

function renderScanFeedback(code) {
    const container = document.getElementById('scan-feedback');
    if (!container) return;
    const normalized = String(code || '').trim();
    if (!normalized) {
        container.replaceChildren();
        container.classList.remove('visible');
        return;
    }

    const equipment = findEquipment(normalized);
    const status = String(equipment?.status || '').toLowerCase();
    const isFree = !equipment || status.includes('свобод') || status.includes('офис') || !status;
    container.dataset.state = equipment ? (isFree ? 'free' : 'busy') : 'unknown';
    const copy = document.createElement('div');
    copy.className = 'scan-feedback-copy';
    const title = document.createElement('strong');
    title.textContent = equipment ? equipment.name : normalized;
    const meta = document.createElement('span');
    meta.textContent = equipment
        ? `${equipment.inv} · ${equipment.status || 'В офисе'}`
        : 'Код не найден в базе — можно добавить вручную';
    copy.append(title, meta);

    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'add-row-btn';
    action.textContent = equipment ? 'История' : 'Найти';
    action.addEventListener('click', () => {
        if (equipment) openEquipmentHistory(equipment.inv);
        else {
            openDbModal();
            setModalSearch('dbSearchInput', normalized, filterDbTable);
        }
    });
    container.replaceChildren(copy, action);
    container.classList.add('visible');
}

function renderScanHistory() {
    const panel = document.getElementById('scan-history');
    const list = document.getElementById('scan-history-list');
    if (!panel || !list) return;
    const history = getScanHistory();
    list.replaceChildren();
    panel.classList.toggle('visible', history.length > 0);
    history.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'scan-history-item';
        const code = document.createElement('strong');
        code.textContent = item.code;
        const name = document.createElement('span');
        name.textContent = item.name;
        button.append(code, name);
        button.addEventListener('click', () => reuseScannedCode(item.code));
        list.appendChild(button);
    });
}

function reuseScannedCode(code) {
    const input = document.getElementById('inv-input');
    if (!input) return;
    input.value = code;
    onInventoryChange(code);
    input.focus();
}

function clearScanHistory() {
    localStorage.removeItem(APP_STORAGE_KEYS.SCAN_HISTORY);
    renderScanHistory();
}

function removeItemFromAct(index) {
    currentActItems.splice(index, 1);
    renderSelectedItems();
}

function renderSelectedItems() {
    const container = document.getElementById('selected-items-container');
    if (!container) return;
    const countEl = document.getElementById('items-count');
    if (countEl) countEl.innerText = currentActItems.length;
    updateActReadiness();

    if (currentActItems.length === 0) {
        container.innerHTML = `<p style="font-size: 13px; color: var(--text-muted);">Сканируйте QR или введите инвентарный номер</p>`;
        return;
    }

    container.innerHTML = currentActItems.map((item, index) => `
        <div class="item-row">
            <div><b style="font-family:'JetBrains Mono'; color:var(--am-cyan);">${escapeHtml(item.inv)}</b> — ${escapeHtml(item.name)}</div>
            <div style="display:flex; gap:8px;">
                <button class="add-row-btn" style="font-size:11px;" onclick="addSingleItemToCallSheet(${escapeHtml(JSON.stringify(item.inv))}, ${escapeHtml(JSON.stringify(item.name))})">+ В вызывной</button>
                <button class="delete-btn" onclick="removeItemFromAct(${index})">✕</button>
            </div>
        </div>
    `).join('');
}

function initActReadiness() {
    const section = document.getElementById('section-mtb');
    if (!section || section.dataset.readinessReady) return;
    section.dataset.readinessReady = 'true';
    section.addEventListener('input', updateActReadiness);
    section.addEventListener('change', updateActReadiness);
    section.addEventListener('input', event => {
        if (event.target.id === 'participant-name') queueRecipientSuggestion();
    });
    section.addEventListener('change', event => {
        if (event.target.id === 'participant-name') queueRecipientSuggestion();
    });
    updateActReadiness();
}

function queueRecipientSuggestion() {
    clearTimeout(queueRecipientSuggestion.timer);
    queueRecipientSuggestion.timer = setTimeout(renderRecipientSuggestion, 450);
}

function getLastActForRecipient(name) {
    const normalized = String(name || '').trim().toLocaleLowerCase('ru');
    if (normalized.length < 3) return null;
    return getActsHistory().find(act =>
        String(act.participant || '').trim().toLocaleLowerCase('ru') === normalized
    ) || null;
}

function renderRecipientSuggestion() {
    const container = document.getElementById('recipient-suggestion');
    if (!container) return;
    const act = getLastActForRecipient(document.getElementById('participant-name')?.value);
    if (!act || ((!act.contact || act.contact === '—') && (!act.location || act.location === 'Не указана'))) {
        container.replaceChildren();
        container.classList.remove('visible');
        return;
    }
    const text = document.createElement('span');
    text.innerHTML = `<strong>Последний акт:</strong> ${escapeHtml(act.location || 'без площадки')} · ${escapeHtml(act.contact || 'без контакта')}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Заполнить';
    button.addEventListener('click', () => {
        if (act.contact && act.contact !== '—') document.getElementById('contact-input').value = act.contact;
        if (act.location && act.location !== 'Не указана') document.getElementById('act-location-input').value = act.location;
        updateActReadiness();
        container.classList.remove('visible');
        showToast('Данные получателя заполнены');
    });
    container.replaceChildren(text, button);
    container.classList.add('visible');
}

function updateActReadiness() {
    const label = document.getElementById('act-readiness-label');
    const progress = document.getElementById('act-readiness-progress');
    if (!label || !progress) return;
    const hasEquipment = currentActItems.length > 0
        || Boolean(document.getElementById('inv-input')?.value.trim() && document.getElementById('equipment-name')?.value.trim());
    const noReturnDate = Boolean(document.getElementById('no-return-date-checkbox')?.checked);
    const steps = {
        equipment: hasEquipment,
        recipient: Boolean(document.getElementById('participant-name')?.value.trim()),
        contact: Boolean(document.getElementById('contact-input')?.value.trim()),
        location: Boolean(document.getElementById('act-location-input')?.value.trim()),
        date: noReturnDate || Boolean(document.getElementById('return-date-input')?.value)
    };
    const complete = Object.values(steps).filter(Boolean).length;
    label.textContent = `${complete} из 5`;
    progress.style.width = `${complete * 20}%`;
    Object.entries(steps).forEach(([name, done]) => {
        document.querySelector(`.act-readiness-step[data-step="${name}"]`)?.classList.toggle('done', done);
    });
}

function openDbModal() { renderDbTable(); document.getElementById('dbModal').style.display = 'flex'; }
function closeDbModal() { document.getElementById('dbModal').style.display = 'none'; }

function openEquipmentHistory(inv) {
    const canonicalInv = String(inv).trim().toUpperCase();
    const item = findEquipment(canonicalInv);
    const title = document.getElementById('equipment-history-title');
    const tbody = document.getElementById('equipmentHistoryTableBody');
    if (!tbody) return;
    if (title) title.innerText = `История: ${item?.name || canonicalInv} (${canonicalInv})`;
    const movements = getActsHistory().flatMap(act => {
        if (!Array.isArray(act.items)) return [];
        return act.items.filter(entry => String(entry.inv).trim().toUpperCase() === canonicalInv).map(entry => ({
            act,
            entry,
            location: act.venue || act.location || act.comp || 'Не указана'
        }));
    });
    if (movements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">Перемещений по архиву не найдено</td></tr>';
    } else {
        tbody.innerHTML = movements.map(({ act, entry, location }) => {
            const status = entry.status || getActStatus(act);
            return `<tr>
                <td><b>${escapeHtml(act.num)}</b></td>
                <td>${escapeHtml(act.date || '—')}</td>
                <td>${escapeHtml(act.participant || '—')}</td>
                <td>${escapeHtml(location)}</td>
                <td>${escapeHtml(entry.returnedAt || (status === 'Закрыт' ? 'Дата не зафиксирована' : '—'))}</td>
                <td><span class="badge-status ${status === 'Закрыт' ? 'free' : 'busy'}">${escapeHtml(status)}</span></td>
            </tr>`;
        }).join('');
    }
    document.getElementById('equipmentHistoryModal').style.display = 'flex';
}

function closeEquipmentHistory() {
    document.getElementById('equipmentHistoryModal').style.display = 'none';
}

function setDbStatusFilter(type) {
    currentStatusFilter = type;
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${type}`)?.classList.add('active');
    renderDbTable();
}

function renderDbTable() {
    const tbody = document.getElementById('dbTableBody');
    if (!tbody || !window.EQUIPMENT_DB) return;
    tbody.innerHTML = '';
    const search = (document.getElementById('dbSearchInput')?.value || '').toLowerCase().trim();
    const category = document.getElementById('db-category-filter')?.value || '';
    const sort = document.getElementById('db-sort-select')?.value || 'inv-asc';
    const allItems = Object.values(window.EQUIPMENT_DB);
    populateDbCategoryFilter(allItems);
    const items = allItems.filter(item => {
        const rawStatus = item.status || 'В офисе';
        const isFree = rawStatus.toLowerCase().includes('свобод') || rawStatus.toLowerCase().includes('офис');
        if (currentStatusFilter === 'free' && !isFree) return false;
        if (currentStatusFilter === 'busy' && isFree) return false;
        if (category && item.category !== category) return false;
        const text = `${item.inv} ${item.category} ${item.name} ${item.sn} ${rawStatus}`.toLowerCase();
        return !search || text.includes(search);
    });
    items.sort((a, b) => {
        if (sort === 'name-asc') return String(a.name).localeCompare(String(b.name), 'ru', { numeric: true });
        if (sort === 'category') return String(a.category).localeCompare(String(b.category), 'ru') || String(a.inv).localeCompare(String(b.inv), 'ru', { numeric: true });
        if (sort === 'status-busy') {
            const aBusy = !String(a.status || 'В офисе').toLowerCase().match(/свобод|офис/);
            const bBusy = !String(b.status || 'В офисе').toLowerCase().match(/свобод|офис/);
            if (aBusy !== bBusy) return aBusy ? -1 : 1;
        }
        return String(a.inv).localeCompare(String(b.inv), 'ru', { numeric: true });
    });

    items.forEach(item => {
        const rawStatus = item.status || 'В офисе';
        const isFree = rawStatus.toLowerCase().includes('свобод') || rawStatus.toLowerCase().includes('офис');
        const badge = isFree ? 'free' : 'busy';
        const tr = document.createElement('tr');
        tr.innerHTML = `
                <td><button class="select-btn" onclick="openEquipmentHistory(${escapeHtml(JSON.stringify(item.inv))})">${escapeHtml(item.inv)}</button></td>
                <td>${escapeHtml(item.category)}</td>
                <td>${escapeHtml(item.name)}</td>
                <td>${escapeHtml(item.sn || '—')}</td>
                <td><span class="badge-status ${badge}">${escapeHtml(rawStatus)}</span></td>
                <td>
                    <div style="display:flex;gap:6px;align-items:center;">
                        <input type="checkbox" class="db-item-checkbox" data-inv="${escapeHtml(item.inv)}" style="width:16px;height:16px;cursor:pointer;">
                        <button class="select-btn" onclick="selectEquipment(${escapeHtml(JSON.stringify(item.inv))})">Выбрать</button>
                        <button class="add-row-btn" onclick="printEquipmentLabel(${escapeHtml(JSON.stringify(item.inv))})" title="Печать наклейки">🏷️</button>
                        ${!isFree ? `<button class="return-btn" onclick="returnEquipmentToOffice(${escapeHtml(JSON.stringify(item.inv))})">📥 Вернуть</button>` : ''}
                    </div>
                </td>
            `;
        tbody.appendChild(tr);
    });
    const count = document.getElementById('db-results-count');
    if (count) count.textContent = `${items.length} из ${allItems.length} позиций`;

    let massPanel = document.getElementById('db-mass-actions-panel');
    const tableWrapper = tbody.closest('.table-wrapper');
    if (!massPanel && tableWrapper) {
        massPanel = document.createElement('div');
        massPanel.id = 'db-mass-actions-panel';
        massPanel.style.cssText = 'padding: 10px 18px; background: rgba(59,38,166,0.2); display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--glass-border);';
        massPanel.innerHTML = `
            <span style="font-size: 12px; color: var(--text-secondary);">Массовые действия с выбранным:</span>
            <button class="add-row-btn" onclick="addSelectedItemsToActFromDb()">+ Добавить отмеченные в акт</button>
        `;
        tableWrapper.parentNode.insertBefore(massPanel, tableWrapper);
    }
}

function populateDbCategoryFilter(items) {
    const select = document.getElementById('db-category-filter');
    if (!select) return;
    const current = select.value;
    const categories = [...new Set(items.map(item => String(item.category || '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'ru'));
    if (select.dataset.populated === String(categories.length)) return;
    select.replaceChildren(new Option('Все категории', ''));
    categories.forEach(category => select.add(new Option(category, category)));
    if (categories.includes(current)) select.value = current;
    select.dataset.populated = String(categories.length);
}

function resetDbFilters() {
    currentStatusFilter = 'all';
    document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.toggle('active', tab.id === 'tab-all'));
    const search = document.getElementById('dbSearchInput');
    const category = document.getElementById('db-category-filter');
    const sort = document.getElementById('db-sort-select');
    if (search) search.value = '';
    if (category) category.value = '';
    if (sort) sort.value = 'inv-asc';
    renderDbTable();
}

function filterDbTable() { renderDbTable(); }
function selectEquipment(inv) { document.getElementById('inv-input').value = inv; onInventoryChange(inv); closeDbModal(); }

async function printEquipmentLabel(inv) {
        const item = window.EQUIPMENT_DB?.[String(inv).trim().toUpperCase()];
        if (!item) { alert('Оборудование не найдено в базе.'); return; }
        if (typeof QRCode === 'undefined') { alert('Генератор QR-кодов не загружен.'); return; }
        const size = prompt('Размер наклейки: введите 58x40 или 40x30', '58x40');
        if (size !== '58x40' && size !== '40x30') return;
        const [width, height] = size.split('x').map(Number);
        const verificationUrl = `${GOOGLE_SCRIPT_URL}?action=checkEquipment&inv=${encodeURIComponent(item.inv)}`;
        const qrDataUrl = await QRCode.toDataURL(verificationUrl, { width: size === '58x40' ? 150 : 105, margin: 1 });
        const labelWindow = window.open('', '_blank', 'width=500,height=400');
        if (!labelWindow) { alert('Разрешите открытие всплывающих окон для печати наклейки.'); return; }
        labelWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(item.inv)}</title><style>
            @page { size: ${width}mm ${height}mm; margin: 0; }
            * { box-sizing: border-box; }
            body { width: ${width}mm; height: ${height}mm; margin: 0; padding: 2mm; font-family: Arial, sans-serif; color: #000; overflow: hidden; }
            .label { width: 100%; height: 100%; display: flex; align-items: center; gap: 2mm; }
            img { width: ${size === '58x40' ? 25 : 18}mm; height: ${size === '58x40' ? 25 : 18}mm; }
            .info { min-width: 0; font-size: ${size === '58x40' ? 10 : 8}pt; line-height: 1.15; overflow-wrap: anywhere; }
            .inv { font-size: ${size === '58x40' ? 14 : 11}pt; font-weight: 700; margin-bottom: 2mm; }
        </style></head><body><div class="label"><img src="${qrDataUrl}" alt="QR"><div class="info"><div class="inv">${escapeHtml(item.inv)}</div><div>${escapeHtml(item.name)}</div></div></div><script>window.onload = () => { window.print(); };</script></body></html>`);
        labelWindow.document.close();
}

function addSelectedItemsToActFromDb() {
    const checkboxes = document.querySelectorAll('.db-item-checkbox:checked');
    if (checkboxes.length === 0) { alert('Отметьте галочками позиции в таблице базы МТБ!'); return; }
    let addedCount = 0;
    checkboxes.forEach(cb => {
        const inv = cb.getAttribute('data-inv');
        const found = findEquipment(inv);
        if (found && !currentActItems.some(i => i.inv === inv)) {
            currentActItems.push({ inv: found.inv, name: found.name });
            addedCount++;
        }
    });
    renderSelectedItems();
    closeDbModal();
    alert(`Добавлено позиций в акт: ${addedCount}`);
}

function returnEquipmentToOffice(inv) {
    if (window.EQUIPMENT_DB && window.EQUIPMENT_DB[inv]) {
        const newStatus = 'В офисе';
        window.EQUIPMENT_DB[inv].status = newStatus;
        saveToStore(APP_STORAGE_KEYS.EQUIPMENT_DB, window.EQUIPMENT_DB);
        syncEquipmentStatusToGoogle(inv, newStatus);
        updateActReturnStatus(inv);
        renderDbTable();
    }
}

function getActsHistory() { return loadFromStore(APP_STORAGE_KEYS.ACTS_HISTORY, []); }
function saveActToHistory(act) {
    const h = getActsHistory();
    h.unshift(act);
    saveToStore(APP_STORAGE_KEYS.ACTS_HISTORY, h);
    syncActToGoogle(act);
}

function syncActToGoogle(act) {
    if (!navigator.onLine) return;
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'include',
        body: JSON.stringify(withGoogleToken({ type: 'saveAct', act })),
        headers: { 'Content-Type': 'text/plain' }
    }).catch(error => console.warn('Не удалось сохранить акт в облаке:', error));
}

function syncActStatusToGoogle(act) {
    if (!navigator.onLine) return;
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'include',
        body: JSON.stringify(withGoogleToken({ type: 'updateActStatus', num: act.num, status: getActStatus(act) })),
        headers: { 'Content-Type': 'text/plain' }
    }).catch(error => console.warn('Не удалось обновить статус акта в облаке:', error));
}
function getActStatus(act) {
    const items = Array.isArray(act.items) ? act.items : [];
    if (items.length > 0) {
        const returnedCount = items.filter(item => item.status === 'Закрыт').length;
        if (returnedCount > 0) return returnedCount === items.length ? 'Закрыт' : 'Частично сдано';
    }
    return act.status || 'Выдано';
}

function updateActReturnStatus(inv) {
    const history = getActsHistory();
    let changed = false;
    history.forEach(act => {
        if (changed || getActStatus(act) === 'Закрыт') return;
        if (!Array.isArray(act.items)) return;
        const item = act.items.find(entry => entry.inv === inv);
        if (!item || item.status === 'Закрыт') return;
        item.status = 'Закрыт';
        item.returnedAt = new Date().toLocaleDateString('ru-RU');
        act.status = getActStatus({ ...act, status: '', items: act.items });
        syncActStatusToGoogle(act);
        changed = true;
    });
    if (changed) {
        saveToStore(APP_STORAGE_KEYS.ACTS_HISTORY, history);
        if (document.getElementById('historyModal')?.style.display === 'flex') renderHistoryTable();
    }
}
function getNextActNumber() {
    const maxNumber = getActsHistory().reduce((max, act) => {
        const match = String(act.num || '').match(/-(\d+)$/);
        return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return `2026-${String(maxNumber + 1).padStart(3, '0')}`;
}

function openHistoryModal() { renderHistoryTable(); document.getElementById('historyModal').style.display = 'flex'; }
function closeHistoryModal() { document.getElementById('historyModal').style.display = 'none'; }
function openDebtorsModal() { renderDebtorsTable(); document.getElementById('debtorsModal').style.display = 'flex'; }
function closeDebtorsModal() { document.getElementById('debtorsModal').style.display = 'none'; }

function getOutstandingActs() {
    return getActsHistory().filter(act => getActStatus(act) !== 'Закрыт' && act.returnDate && act.returnDate !== '—');
}

function renderDebtorsTable() {
    const tbody = document.getElementById('debtorsTableBody');
    const summary = document.getElementById('debtorsSummary');
    if (!tbody || !summary) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const allActs = getOutstandingActs().sort((a, b) => (parseCustomDate(a.returnDate) || new Date(8640000000000000)) - (parseCustomDate(b.returnDate) || new Date(8640000000000000)));
    const query = (document.getElementById('debtorsSearchInput')?.value || '').toLocaleLowerCase('ru').trim();
    const period = document.getElementById('debtorsPeriodFilter')?.value || 'all';
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const acts = allActs.filter(act => {
        const returnDate = parseCustomDate(act.returnDate);
        if (period === 'overdue' && (!returnDate || returnDate >= today)) return false;
        if (period === 'today' && (!returnDate || returnDate.getTime() !== today.getTime())) return false;
        if (period === 'week' && (!returnDate || returnDate < today || returnDate > weekEnd)) return false;
        if (!query) return true;
        const items = Array.isArray(act.items) ? act.items.map(item => `${item.inv || ''} ${item.name || ''}`).join(' ') : '';
        return `${act.num} ${act.participant || ''} ${act.contact || ''} ${act.location || ''} ${items}`.toLocaleLowerCase('ru').includes(query);
    });
    const todayCount = allActs.filter(act => {
        const date = parseCustomDate(act.returnDate);
        return date?.getTime() === today.getTime();
    }).length;
    const upcomingCount = allActs.filter(act => {
        const date = parseCustomDate(act.returnDate);
        return date && date > today && date <= weekEnd;
    }).length;
    const overdueCount = allActs.filter(act => {
        const date = parseCustomDate(act.returnDate);
        return date && date < today;
    }).length;
    summary.innerHTML = `
        <button type="button" class="badge-status busy" onclick="setDebtorsPeriod('overdue')">Просрочено: ${overdueCount}</button>
        <button type="button" class="badge-status" style="color:var(--am-orange);border:1px solid rgba(255,170,0,.35);background:rgba(255,170,0,.1);" onclick="setDebtorsPeriod('today')">Сегодня: ${todayCount}</button>
        <button type="button" class="badge-status free" onclick="setDebtorsPeriod('week')">7 дней: ${upcomingCount}</button>
        <span class="badge-status ${allActs.length ? 'busy' : 'free'}">Всего: ${allActs.length}</span>
    `;
    if (acts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;">По выбранному фильтру возвратов нет</td></tr>';
        return;
    }
    tbody.innerHTML = acts.map(act => {
        const returnDate = parseCustomDate(act.returnDate);
        const isOverdue = returnDate && returnDate < today;
        const items = Array.isArray(act.items) ? act.items.map(item => item.name || item.inv).join(', ') : (act.name || act.inv || '—');
        const status = getActStatus(act);
        const isToday = returnDate?.getTime() === today.getTime();
        const daysLeft = returnDate ? Math.ceil((returnDate - today) / 86400000) : 0;
        const urgencyClass = isOverdue ? 'overdue' : isToday ? 'today' : 'upcoming';
        const urgencyText = isOverdue ? `Просрочено на ${Math.abs(daysLeft)} дн.` : isToday ? 'Вернуть сегодня' : `Осталось ${daysLeft} дн.`;
        return `<tr style="${isOverdue ? 'background: rgba(255, 42, 109, 0.1);' : ''}">
            <td><b>№ ${escapeHtml(act.num)}</b></td>
            <td>${escapeHtml(act.participant || '—')}</td>
            <td>${escapeHtml(act.returnDate)}<br><span class="debtors-urgency ${urgencyClass}">${urgencyText}</span></td>
            <td><span class="badge-status busy">${escapeHtml(status)}</span></td>
            <td>${escapeHtml(act.contact || '—')}</td>
            <td>${escapeHtml(items)}</td>
            <td><button class="delete-btn" onclick="sendActReminder(${escapeHtml(JSON.stringify(act.num))})">🔔 Напомнить</button></td>
        </tr>`;
    }).join('');
}

function setDebtorsPeriod(period) {
    const select = document.getElementById('debtorsPeriodFilter');
    if (select) select.value = period;
    renderDebtorsTable();
}

async function sendActReminder(actNum) {
    const act = getActsHistory().find(item => item.num === actNum);
    if (!act) return;
    if (!confirm(`Отправить ответственному напоминание по акту № ${actNum}?`)) return;
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'cors',
            credentials: 'include',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(withGoogleToken({ type: 'sendActReminder', num: actNum }))
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || 'Не удалось отправить напоминание');
        alert(`Напоминание отправлено: ${result.sentCount} получ.`);
        renderDebtorsTable();
    } catch (error) {
        alert(`Не удалось отправить напоминание: ${error.message}`);
    }
}

function renderHistoryTable() {
    const tbody = document.getElementById('historyTableBody');
    if (!tbody) return;
    const h = getActsHistory();
    const filter = (document.getElementById('historySearchInput')?.value || '').toLowerCase().trim();
    tbody.innerHTML = '';
    
    if (h.length === 0) { 
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;">История пуста</td></tr>';
        return; 
    }

    h.forEach(act => {
        const retDateObj = parseCustomDate(act.returnDate);
        const isOverdue = retDateObj && retDateObj < new Date();

        const rowStyle = isOverdue ? 'background: rgba(255, 42, 109, 0.1); border-left: 4px solid var(--status-busy);' : '';
        const actStatus = getActStatus(act);
        const itemsList = act.items ? act.items.map(i => i.name).join(', ') : act.name;
        const invsList = act.items ? act.items.map(i => i.inv).join(', ') : act.inv;
        const searchStr = `${act.num} ${act.date} ${act.participant} ${itemsList} ${invsList}`.toLowerCase();
        
        if (!filter || searchStr.includes(filter)) {
            const tr = document.createElement('tr');
            tr.style.cssText = rowStyle;
            tr.innerHTML = `
                <td><b>№ ${escapeHtml(act.num)}</b></td>
                <td>${escapeHtml(act.date)}</td>
                <td>${escapeHtml(act.returnDate)}</td>
                <td><span class="badge-status ${actStatus === 'Закрыт' ? 'free' : 'busy'}">${escapeHtml(actStatus)}</span></td>
                <td><span class="badge-status free">${escapeHtml(act.role || 'Участник')}</span></td>
                <td>${escapeHtml(act.participant)}</td>
                <td>${escapeHtml(act.contact || '—')}</td>
                <td>${escapeHtml(itemsList)} (${act.items ? act.items.length : 1} шт.)</td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button class="select-btn" onclick="repeatActFromHistory(${escapeHtml(JSON.stringify(act.num))})" title="Повторить выдачу">↻</button>
                        <button class="select-btn" onclick="editActFromHistory(${escapeHtml(JSON.stringify(act.num))})" title="Редактировать">✏️</button>
                        <button class="select-btn" onclick="reprintAct(${escapeHtml(JSON.stringify(act.num))})" title="Печать">🖨️</button>
                        <button class="delete-btn" onclick="deleteActFromHistory(${escapeHtml(JSON.stringify(act.num))})" title="Удалить">🗑️</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        }

    });
}

function repeatActFromHistory(actNum) {
    const act = getActsHistory().find(item => item.num === actNum);
    if (!act) {
        showToast('Акт не найден');
        return;
    }
    if (currentActItems.length && !confirm('Заменить текущий незавершённый акт данными из архива?')) return;
    closeHistoryModal();
    switchAppSection('section-mtb');
    onRoleChange(act.role || 'Участник');
    const setValue = (id, value) => {
        const element = document.getElementById(id);
        if (element && value !== undefined) element.value = value;
    };
    setValue('competence-select', act.comp || '');
    setValue('act-location-input', act.location && act.location !== 'Не указана' ? act.location : '');
    setValue('manager-select', act.manager || '');
    setValue('recipient-role-select', act.role || 'Участник');
    setValue('participant-name', act.participant && act.participant !== '—' ? act.participant : '');
    setValue('contact-input', act.contact && act.contact !== '—' ? act.contact : '');
    setValue('comment-input', act.comment && act.comment !== '—' ? act.comment : '');
    setDefaultReturnDate();
    currentActItems = Array.isArray(act.items)
        ? act.items.map(item => ({ inv: item.inv, name: item.name }))
        : [];
    renderSelectedItems();
    updateActReadiness();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Акт № ${act.num} подготовлен повторно`);
}

function deleteActFromHistory(actNum) {
    if (confirm(`Удалить Акт № ${actNum}?`)) {
        let h = getActsHistory().filter(a => a.num !== actNum);
        saveToStore(APP_STORAGE_KEYS.ACTS_HISTORY, h);
        renderHistoryTable();
    }
}

async function generateAndPrintAct() {
    const data = collectActData();
    if (!data) return;
    if (!confirmBusyEquipmentIssue(data)) return;

    try {
        data.num = await reserveNextActNumber();
    } catch (e) {
        alert('Не удалось получить уникальный номер накладной. Проверьте интернет и повторите попытку.');
        console.error('Ошибка резервирования номера накладной:', e);
        return;
    }

    if (window.EQUIPMENT_DB) {
        data.items.forEach(item => {
            if (window.EQUIPMENT_DB[item.inv]) {
                const cInfo = data.contact !== '—' ? ` (${data.contact})` : '';
                const statusStr = `На площадке (${data.participant}${cInfo})`;
                window.EQUIPMENT_DB[item.inv].status = statusStr;
                syncEquipmentStatusToGoogle(item.inv, statusStr);
            }
        });
        saveToStore(APP_STORAGE_KEYS.EQUIPMENT_DB, window.EQUIPMENT_DB);
    }

    saveActToHistory(data);
    preparePrintArea(data);
    
    const printArea = document.getElementById('act-print-area');
    const callsheetArea = document.getElementById('callsheet-print-area');
    
    if (callsheetArea) {
        callsheetArea.classList.remove('active-print');
        callsheetArea.style.display = 'none';
    }
    if (printArea) {
        document.body.classList.add('printing');
        printArea.classList.add('active-print');
        printArea.style.display = 'block';
    } else {
        alert('Ошибка: элемент области печати #act-print-area не найден в DOM!');
        return;
    }
    
    window.setTimeout(() => {
        window.print();
        if (printArea) {
            printArea.classList.remove('active-print');
            printArea.style.display = 'none';
        }
        document.body.classList.remove('printing');
        currentActItems = []; 
        renderSelectedItems(); 
        resetForm();
    }, 100);
}

function collectActData() {
    const invInput = document.getElementById('inv-input')?.value.trim();
    const nameInput = document.getElementById('equipment-name')?.value.trim();
    if (invInput && nameInput && !currentActItems.some(i => i.inv === invInput)) { currentActItems.push({ inv: invInput, name: nameInput }); }
    clearActValidation();
    const invalid = [];
    if (currentActItems.length === 0) invalid.push({ field: 'inv-action-btn-container', message: 'Добавьте хотя бы одну позицию оборудования' });
    const participant = getParticipantValue();
    if (!participant) invalid.push({ field: 'participant-container', message: 'Укажите получателя' });
    const location = document.getElementById('act-location-input')?.value.trim();
    if (!location) invalid.push({ field: 'act-location-input', message: 'Укажите площадку выдачи' });
    const noRet = document.getElementById('no-return-date-checkbox')?.checked;
    const rawDate = document.getElementById('return-date-input')?.value;
    if (!noRet && !rawDate) invalid.push({ field: 'return-date-input', message: 'Укажите дату возврата или выберите прочерк' });
    if (invalid.length) {
        invalid.forEach(item => markActFieldInvalid(item.field, item.message));
        const firstField = document.querySelector('.form-group.invalid input, .form-group.invalid select, .form-group.invalid textarea');
        firstField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstField?.focus({ preventScroll: true });
        showToast(`Заполните поля: ${invalid.length}`);
        return null;
    }
    const h = getActsHistory();
    let retDate = '—';
    if (!noRet && rawDate) { const p = rawDate.split('-'); retDate = `${p[2]}.${p[1]}.${p[0]}`; }
    return {
        num: getNextActNumber(),
        date: new Date().toLocaleDateString('ru-RU'),
        dateIntro: getFormattedDate(),
        returnDate: retDate,
        items: currentActItems.map(item => ({ ...item, status: 'Выдано' })),
        status: 'Выдано',
        comp: document.getElementById('competence-select').value,
        location,
        manager: document.getElementById('manager-select').value,
        role: document.getElementById('recipient-role-select').value,
        participant,
        contact: getFullContactValue(),
        comment: document.getElementById('comment-input').value || '—'
    };
}

function clearActValidation() {
    document.querySelectorAll('#section-mtb .form-group.invalid').forEach(group => group.classList.remove('invalid'));
    document.querySelectorAll('#section-mtb .field-error').forEach(error => error.remove());
}

function markActFieldInvalid(fieldId, message) {
    const field = document.getElementById(fieldId);
    const group = field?.closest('.form-group');
    if (!group) return;
    group.classList.add('invalid');
    if (!group.querySelector('.field-error')) {
        const error = document.createElement('span');
        error.className = 'field-error';
        error.textContent = message;
        group.appendChild(error);
    }
}

function preparePrintArea(act) {
    const numEl = document.getElementById('print-act-num');
    if (numEl) numEl.innerText = act.num;

    const subEl = document.getElementById('print-subtitle-container');
    if (subEl) subEl.innerHTML = getActSubtitleText(act.role, act.participant, act.comp);

    const idat = getUnderlineDateStr(act.date);
    const rdat = getUnderlineDateStr(act.returnDate);
    document.querySelectorAll('.print-underline-date-issue').forEach(e => e.innerHTML = idat);
    document.querySelectorAll('.print-underline-date-return').forEach(e => e.innerHTML = rdat);

    const mt = MANAGER_TITLES[act.manager] || "Административно-технический отдел";
    
    const mgrTitleOut = document.getElementById('print-manager-title-out');
    if (mgrTitleOut) mgrTitleOut.innerText = `Выдал ${mt.toLowerCase()}`;

    const mgrOut = document.getElementById('print-manager-out');
    if (mgrOut) mgrOut.innerText = act.manager;

    const rt = getRecipientRoleTitle(act.role, act.participant);
    const roleGridEl = document.getElementById('print-recipient-role-grid');
    if (roleGridEl) roleGridEl.innerText = rt;

    const sn = act.participant !== '—' ? act.participant : '__________________________';
    const sigEl = document.getElementById('print-participant-sig');
    if (sigEl) sigEl.innerText = sn;
    
    const tbodyEl = document.getElementById('print-table-tbody');
    if (tbodyEl) {
        tbodyEl.innerHTML = act.items.map((it, idx) => `
            <tr><td>${idx+1}</td><td style="text-align:left;">${escapeHtml(it.name)}</td><td>${escapeHtml(it.inv)}</td><td>${escapeHtml(act.participant)}</td><td>${escapeHtml(act.contact)}</td><td>1</td><td>${escapeHtml(act.date)}</td><td>${escapeHtml(act.returnDate)}</td><td>${escapeHtml(it.status || act.status || 'Выдано')}</td><td style="text-align:left;">${escapeHtml(act.comment)}</td></tr>
        `).join('');
    }
}

function reprintAct(num) {
    const act = getActsHistory().find(a => a.num === num);
    if (!act) {
        alert('Акт не найден в истории!');
        return;
    }
    
    preparePrintArea(act);
    
    const printArea = document.getElementById('act-print-area');
    const callsheetArea = document.getElementById('callsheet-print-area');
    
    if (callsheetArea) {
        callsheetArea.classList.remove('active-print');
        callsheetArea.style.display = 'none';
    }
    
    if (printArea) {
        document.body.classList.add('printing');
        printArea.classList.add('active-print');
        printArea.style.display = 'block';
    } else {
        alert('Ошибка: элемент области печати #act-print-area не найден!');
        return;
    }
    
    closeHistoryModal(); 
    
    window.setTimeout(() => {
        window.print();
        if (printArea) {
            printArea.classList.remove('active-print');
            printArea.style.display = 'none';
        }
        document.body.classList.remove('printing');
    }, 100);
}

function resetForm() {
    const i = document.getElementById('inv-input'); if (i) i.value = '';
    const n = document.getElementById('equipment-name'); if (n) n.value = '';
    const p = document.getElementById('participant-name'); if (p) p.value = '';
    const c = document.getElementById('contact-input'); if (c) c.value = '';
    const l = document.getElementById('act-location-input'); if (l) l.value = '';
    const m = document.getElementById('comment-input'); if (m) m.value = '';
    updateInvActionButton();
    updateActReadiness();
}

function getFullContactValue() { return document.getElementById('contact-input')?.value.trim() || '—'; }
function getParticipantValue() { const el = document.getElementById('participant-name'); return el ? el.value.trim() : ''; }

function getRecipientRoleTitle(role, name) {
    if (role === 'Сотрудник') {
        const emp = EMPLOYEES_LIST.find(e => e.name === name);
        return emp && emp.role ? emp.role : role;
    }
    return role;
}
function getActSubtitleText(role, part, comp) {
    if (role === 'Сотрудник') return `Выдано сотруднику Артмастерс: <b>${getRecipientRoleTitle(role, part)} — ${part}</b>`;
    return `${role} компетенции — <b>${comp}</b>`;
}

function openContactsModal() { renderEmployeesDirectory(); document.getElementById('contactsModal').style.display = 'flex'; }
function closeContactsModal() { document.getElementById('contactsModal').style.display = 'none'; }

function renderEmployeesDirectory() {
    const container = document.getElementById('contactsGridContainer');
    if (!container) return;
    const search = (document.getElementById('contactsSearchInput')?.value || '').toLowerCase().trim();
    const channel = document.getElementById('contactsChannelFilter')?.value || 'all';
    container.innerHTML = '';
    const filtered = EMPLOYEES_LIST.map((emp, originalIndex) => ({ emp, originalIndex })).filter(({ emp }) => {
        const text = `${emp.name} ${emp.role} ${emp.phone} ${emp.email || ''}`.toLowerCase();
        const channelMatches = channel === 'all' || (channel === 'tg' && emp.tg) || (channel === 'max' && emp.max) || (channel === 'any' && (emp.tg || emp.max));
        return channelMatches && (!search || text.includes(search));
    }).sort((a, b) => String(a.emp.name).localeCompare(String(b.emp.name), 'ru'));
    const count = document.getElementById('contactsResultsCount');
    if (count) count.textContent = `${filtered.length} из ${EMPLOYEES_LIST.length}`;
    if (filtered.length === 0) { container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:20px;">Ничего не найдено</p>'; return; }
    filtered.forEach(({ emp, originalIndex }) => {
        const cleanPhone = emp.phone ? emp.phone.replace(/\D/g, '') : '';
        const card = document.createElement('div');
        card.className = 'contact-card';
        card.innerHTML = `
            <div class="contact-actions">
                <button class="action-icon-btn" onclick="openContactEditorModal(${originalIndex})">✏️</button>
                <button class="action-icon-btn delete" onclick="deleteContact(${originalIndex})">🗑️</button>
            </div>
            <div class="contact-name">${escapeHtml(emp.name)}</div>
            <div class="contact-role">${escapeHtml(emp.role || '')}</div>
            <div class="contact-info">
                <div>📞 <a href="tel:${escapeHtml(emp.phone)}">${escapeHtml(formatPhoneNumberStr(emp.phone))}</a></div>
                ${emp.email ? `<div>✉️ <a href="mailto:${escapeHtml(emp.email)}">${escapeHtml(emp.email)}</a></div>` : ''}
            </div>
            <div class="contact-quick-actions">
                <button type="button" class="contact-copy-btn" onclick="copyDirectoryValue(${escapeHtml(JSON.stringify(emp.phone || ''))}, 'Телефон')">⧉ Телефон</button>
                ${emp.email ? `<button type="button" class="contact-copy-btn" onclick="copyDirectoryValue(${escapeHtml(JSON.stringify(emp.email))}, 'Email')">⧉ Email</button>` : ''}
            </div>
            <div class="contact-badges">
                ${emp.tg ? `<a href="https://t.me/+${cleanPhone}" target="_blank" class="contact-badge badge-tg">Telegram</a>` : ''}
                ${emp.max ? `<span class="contact-badge badge-max">MAX</span>` : ''}
            </div>
        `;
        container.appendChild(card);
    });
}

function openContactEditorModal(index = -1) {
    document.getElementById('edit-contact-index').value = index;
    if (index >= 0) {
        const e = EMPLOYEES_LIST[index];
        document.getElementById('edit-contact-name').value = e.name;
        document.getElementById('edit-contact-role').value = e.role;
        document.getElementById('edit-contact-phone').value = formatPhoneNumberStr(e.phone);
        document.getElementById('edit-contact-email').value = e.email || '';
        document.getElementById('edit-contact-tg').checked = !!e.tg;
        document.getElementById('edit-contact-max').checked = !!e.max;
    } else {
        document.getElementById('edit-contact-name').value = '';
        document.getElementById('edit-contact-role').value = '';
        document.getElementById('edit-contact-phone').value = '';
        document.getElementById('edit-contact-email').value = '';
        document.getElementById('edit-contact-tg').checked = false;
        document.getElementById('edit-contact-max').checked = false;
    }
    document.getElementById('contactEditorModal').style.display = 'flex';
}
function closeContactEditorModal() { document.getElementById('contactEditorModal').style.display = 'none'; }

function saveContactData() {
    const idx = parseInt(document.getElementById('edit-contact-index').value);
    const data = {
        name: document.getElementById('edit-contact-name').value.trim(),
        role: document.getElementById('edit-contact-role').value.trim(),
        phone: document.getElementById('edit-contact-phone').value.trim(),
        email: document.getElementById('edit-contact-email').value.trim(),
        tg: document.getElementById('edit-contact-tg').checked,
        max: document.getElementById('edit-contact-max').checked
    };
    if (!data.name || !data.phone) { alert('Заполните обязательные поля!'); return; }
    if (idx >= 0) EMPLOYEES_LIST[idx] = data; else EMPLOYEES_LIST.unshift(data);
    saveToStore(APP_STORAGE_KEYS.EMPLOYEES, EMPLOYEES_LIST);
    updateDashboardStats();
    closeContactEditorModal(); renderEmployeesDirectory();
}

function deleteContact(idx) {
    if (confirm(`Удалить контакт ${EMPLOYEES_LIST[idx].name}?`)) {
        EMPLOYEES_LIST.splice(idx, 1);
        saveToStore(APP_STORAGE_KEYS.EMPLOYEES, EMPLOYEES_LIST);
        updateDashboardStats();
        renderEmployeesDirectory();
    }
}

function openVenuesModal() { renderVenuesTable(); document.getElementById('venuesModal').style.display = 'flex'; }
function closeVenuesModal() { document.getElementById('venuesModal').style.display = 'none'; }

function renderVenuesTable() {
    const container = document.getElementById('venuesGridContainer');
    if (!container) return;
    const search = (document.getElementById('venuesSearchInput')?.value || '').toLowerCase().trim();
    const sort = document.getElementById('venuesSortSelect')?.value || 'name';
    container.innerHTML = '';
    const filtered = VENUES_LIST.map((v, originalIndex) => ({ v, originalIndex })).filter(({ v }) => {
        const text = `${v.name} ${v.address} ${v.manager} ${v.status}`.toLowerCase();
        return !search || text.includes(search);
    }).sort((a, b) => {
        if (sort === 'status') return String(a.v.status).localeCompare(String(b.v.status), 'ru') || String(a.v.name).localeCompare(String(b.v.name), 'ru');
        return String(a.v.name).localeCompare(String(b.v.name), 'ru');
    });
    const count = document.getElementById('venuesResultsCount');
    if (count) count.textContent = `${filtered.length} из ${VENUES_LIST.length}`;

    if (filtered.length === 0) {
        container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:20px;">Ничего не найдено</p>';
        return;
    }

    filtered.forEach(({ v, originalIndex }) => {
        const addressText = v.address || '—';
        const mapsUrl = v.mapUrl || `https://yandex.ru/maps/?text=${encodeURIComponent(v.name + ', ' + addressText)}`;
        const scheduleMatches = SCHEDULE_LIST.filter(item => {
            const venueText = `${v.name || ''} ${v.address || ''}`.toLocaleLowerCase('ru');
            const scheduleText = `${item.location || ''}`.toLocaleLowerCase('ru');
            const nameMatches = v.name && scheduleText.includes(String(v.name).toLocaleLowerCase('ru'));
            const addressMatches = v.address && scheduleText.includes(String(v.address).toLocaleLowerCase('ru'));
            return nameMatches || addressMatches || (venueText && scheduleText === venueText.trim());
        }).sort((a, b) => {
            const aRange = getScheduleDateAndRange(a.time, new Date().getFullYear());
            const bRange = getScheduleDateAndRange(b.time, new Date().getFullYear());
            return String(aRange?.date || '99.99.9999').split('.').reverse().join('') - String(bRange?.date || '99.99.9999').split('.').reverse().join('')
                || (aRange?.start || 9999) - (bRange?.start || 9999);
        });
        const nextEvent = scheduleMatches[0];
        const lastEvent = scheduleMatches[scheduleMatches.length - 1];
        const scheduleRange = scheduleMatches.length
            ? `${formatVenueScheduleDate(scheduleMatches[0].time)} — ${formatVenueScheduleDate(lastEvent.time)}`
            : 'Нет дат';
        const statusText = v.status || 'Активна';
        const liveStatus = getVenueLiveStatus(scheduleMatches);
        const inactiveStatus = liveStatus.className === 'ended';
        const card = document.createElement('div');
        card.className = 'venue-card';
        card.innerHTML = `
            <div class="contact-actions">
                <button class="action-icon-btn" onclick="openVenueEditorModal(${originalIndex})">✏️</button>
                <button class="action-icon-btn delete" onclick="deleteVenue(${originalIndex})">🗑️</button>
            </div>
            <div class="venue-status-row">
              <div class="contact-name" style="padding-right:0">${escapeHtml(v.name)}</div>
              <span class="venue-status ${inactiveStatus ? 'muted' : ''}">${escapeHtml(liveStatus.label || statusText)}</span>
            </div>
            <div class="contact-role">📍 <a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener" style="color: var(--am-cyan); text-decoration: none;">${escapeHtml(addressText)}</a></div>
            ${v.address ? `<div class="venue-map-preview"><iframe loading="lazy" title="Карта: ${escapeHtml(v.name)}" src="${escapeHtml(getVenueMapEmbedUrl(v.name, v.address))}"></iframe><a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener">Открыть карту</a></div>` : ''}
            <div class="contact-info">
                <div>👤 <b>Ответственный:</b> ${escapeHtml(v.manager || '—')}</div>
                ${v.phone ? `<div>📞 <a href="tel:${escapeHtml(v.phone)}">${escapeHtml(formatPhoneNumberStr(v.phone))}</a></div>` : ''}
            </div>
            <div class="venue-metrics">
              <div class="venue-metric"><strong>${scheduleMatches.length}</strong><span>Событий в расписании</span></div>
              <div class="venue-metric"><strong style="font-size:11px">${escapeHtml(scheduleRange)}</strong><span>Период защит</span></div>
            </div>
            ${scheduleMatches.length ? `<div class="venue-schedule">${scheduleMatches.map(event => renderVenueScheduleItem(event)).join('')}</div>` : `<div class="venue-next">Событий в расписании для этой площадки пока нет</div>`}
            <button type="button" class="add-row-btn venue-add-event" onclick="addScheduleEventForVenue(${originalIndex})">+ Добавить событие</button>
            ${v.notes ? `<div class="venue-notes">📝 ${escapeHtml(v.notes)}</div>` : ''}
            <div class="venue-info-grid">
              ${renderVenueInfoBox('Как добраться', v.transit)}
              ${renderVenueInfoBox('Парковка', v.parking)}
              ${renderVenueInfoBox('Вход', v.entry)}
              ${renderVenueInfoBox('Питание / Wi‑Fi', v.powerWifi)}
              ${v.qrZone ? renderVenueInfoBox('QR-зона', v.qrZone) : ''}
            </div>
            <div class="contact-quick-actions">
                <a class="contact-copy-btn" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener">🧭 Маршрут</a>
                <button type="button" class="contact-copy-btn" onclick="copyDirectoryValue(${escapeHtml(JSON.stringify(v.address || ''))}, 'Адрес')">⧉ Адрес</button>
                ${v.phone ? `<button type="button" class="contact-copy-btn" onclick="copyDirectoryValue(${escapeHtml(JSON.stringify(v.phone))}, 'Телефон')">⧉ Телефон</button>` : ''}
            </div>
        `;
        container.appendChild(card);
    });
}

function formatVenueScheduleDate(value) {
    const match = String(value || '').match(/^(\d{1,2})\s+([а-яё]+)/i);
    return match ? `${match[1]} ${match[2]}` : String(value || '').split('(')[0].trim() || '—';
}

function findChampManagerForCompetence(competence) {
    const normalize = value => String(value || '')
        .toLocaleLowerCase('ru')
        .replace(/ё/g, 'е')
        .replace(/[^a-zа-я0-9]+/gi, '');
    const normalized = normalize(competence);
    if (!normalized) return null;
    return CHAMP_CONTACTS_LIST.find(contact => {
        const task = normalize(contact.task);
        return task.includes(normalized);
    }) || null;
}

function renderVenueScheduleItem(event) {
    const competences = parseEventCompetences(event.comp);
    const managerRows = competences.map(competence => {
        const manager = findChampManagerForCompetence(competence);
        return manager
            ? `<div class="venue-schedule-manager"><span>${escapeHtml(competence)} · ${escapeHtml(manager.name)}</span><a href="tel:${escapeHtml(manager.phone)}">${escapeHtml(formatPhoneNumberStr(manager.phone))}</a></div>`
            : `<div class="venue-schedule-manager"><span>${escapeHtml(competence)} · Менеджер не назначен</span></div>`;
    }).join('');
    const scheduleIndex = SCHEDULE_LIST.indexOf(event);
    const liveStatus = getEventLiveStatus(event);
    const checklist = Array.isArray(event.checklist) ? event.checklist : [];
    return `<div class="venue-schedule-item">
      <span class="venue-event-type">${escapeHtml(event.type || 'Работа участников')}</span>
      <span class="venue-event-status ${liveStatus.className}">${liveStatus.label}</span>
      <div class="venue-schedule-time">${escapeHtml(event.time || '')}</div>
      <div><strong>${escapeHtml(event.comp || 'Компетенция')}</strong></div>
      ${managerRows}
      ${event.leadsText ? `<div class="venue-notes">${escapeHtml(event.leadsText).replace(/\n/g, '<br>')}</div>` : ''}
      ${checklist.length ? `<div class="venue-checklist">${checklist.map((item, itemIndex) => `<label class="venue-check-item ${item.done ? 'done' : ''}"><input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleVenueEventChecklist(${scheduleIndex},${itemIndex},this.checked)"><span>${escapeHtml(item.text)}</span></label>`).join('')}</div>` : ''}
      ${renderEventStagesSummary(event)}
      <div class="venue-schedule-actions">
        <button type="button" class="contact-copy-btn" onclick="openScheduleEditorModal(${scheduleIndex})">Изменить</button>
        <button type="button" class="contact-copy-btn" onclick="deleteScheduleFromVenue(${scheduleIndex})">Удалить</button>
      </div>
    </div>`;
}

function renderEventStagesSummary(event) {
    const stages = Array.isArray(event.stages) ? event.stages : [];
    if (!stages.length) return '';
    return `<div class="event-stage-summary">${stages.map(stage => {
        const status = getEventLiveStatus({ startAt: stage.startAt, endAt: stage.endAt });
        const start = stage.startAt ? new Date(stage.startAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
        const end = stage.endAt ? new Date(stage.endAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
        return `<span>• <strong>${escapeHtml(stage.type || 'Этап')}</strong>: ${escapeHtml(start)} — ${escapeHtml(end)} · <b>${status.label}</b></span>`;
    }).join('')}</div>`;
}

function getEventBounds(event) {
    const stages = Array.isArray(event.stages) ? event.stages.filter(stage => stage.startAt || stage.endAt) : [];
    if (stages.length) {
        const starts = stages.map(stage => new Date(stage.startAt || stage.endAt).getTime()).filter(Number.isFinite);
        const ends = stages.map(stage => new Date(stage.endAt || stage.startAt).getTime()).filter(Number.isFinite);
        if (starts.length && ends.length) return { start: new Date(Math.min(...starts)), end: new Date(Math.max(...ends)) };
    }
    const start = event.startAt ? new Date(event.startAt) : null;
    const end = event.endAt ? new Date(event.endAt) : null;
    if (start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) return { start, end };
    const range = getScheduleDateAndRange(event.time, new Date().getFullYear());
    if (!range) return null;
    const parts = range.date.split('.').map(Number);
    const startFallback = new Date(parts[2], parts[1] - 1, parts[0], Math.floor(range.start / 60), range.start % 60);
    const endFallback = new Date(parts[2], parts[1] - 1, parts[0], Math.floor(range.end / 60), range.end % 60);
    return { start: startFallback, end: endFallback };
}

function getEventLiveStatus(event, now = Date.now()) {
    const bounds = getEventBounds(event);
    if (!bounds) return { label: 'Скоро', className: 'soon' };
    if (now < bounds.start.getTime()) return { label: 'Скоро', className: 'soon' };
    if (now > bounds.end.getTime()) return { label: 'Завершено', className: 'ended' };
    return { label: 'Активно', className: 'active' };
}

function getVenueLiveStatus(events) {
    if (!events.length) return { label: 'Планирование', className: 'soon' };
    const statuses = events.map(event => getEventLiveStatus(event));
    if (statuses.some(status => status.className === 'active')) return { label: 'Активна', className: 'active' };
    if (statuses.every(status => status.className === 'ended')) return { label: 'Завершилась', className: 'ended' };
    return { label: 'Скоро', className: 'soon' };
}

function renderVenueInfoBox(label, value) {
    return value ? `<div class="venue-info-box"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(value)}</span></div>` : '';
}

function toggleVenueEventChecklist(scheduleIndex, itemIndex, done) {
    const item = SCHEDULE_LIST[scheduleIndex]?.checklist?.[itemIndex];
    if (!item) return;
    item.done = done;
    saveToStore(APP_STORAGE_KEYS.SCHEDULE, SCHEDULE_LIST);
    renderVenuesTable();
}

function parseEventCompetences(value) {
    return String(value || '')
        .split(/[,;\n]+/)
        .map(item => item.trim())
        .filter(Boolean);
}

function addScheduleEventForVenue(venueIndex) {
    const venue = VENUES_LIST[venueIndex];
    if (!venue) return;
    openScheduleEditorModal(-1);
    document.getElementById('edit-schedule-location').value = [venue.name, venue.address].filter(Boolean).join(', ');
}

function deleteScheduleFromVenue(index) {
    if (index < 0 || !SCHEDULE_LIST[index]) return;
    deleteSchedule(index);
    renderVenuesTable();
}

async function copyDirectoryValue(value, label) {
    const text = String(value || '').trim();
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        showToast(`${label} скопирован`);
    } catch (error) {
        console.warn('Не удалось скопировать значение', error);
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        showToast(`${label} скопирован`);
    }
}

function showToast(message) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'app-toast';
        toast.style.cssText = 'position:fixed;z-index:2100;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,12px);padding:10px 14px;border:1px solid rgba(0,240,255,.3);border-radius:10px;background:rgba(7,11,20,.95);color:#fff;font:600 11px Plus Jakarta Sans,sans-serif;box-shadow:0 12px 35px rgba(0,0,0,.45);opacity:0;transition:.2s;pointer-events:none;';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translate(-50%,0)';
    });
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%,12px)';
    }, 1800);
}

function openVenueEditorModal(idx = -1) {
    const suggestions = document.getElementById('venue-address-suggestions');
    const status = document.getElementById('venue-address-status');
    suggestions?.replaceChildren();
    suggestions?.classList.remove('visible');
    if (status) {
        status.textContent = '';
        status.classList.remove('visible');
    }
    const addressInput = document.getElementById('edit-venue-address');
    if (addressInput) {
        delete addressInput.dataset.mapUrl;
        delete addressInput.dataset.latitude;
        delete addressInput.dataset.longitude;
    }
    document.getElementById('edit-venue-index').value = idx;
    if (idx >= 0) {
        const v = VENUES_LIST[idx];
        document.getElementById('edit-venue-name').value = v.name;
        document.getElementById('edit-venue-address').value = v.address;
        document.getElementById('edit-venue-manager').value = v.manager;
        document.getElementById('edit-venue-phone').value = formatPhoneNumberStr(v.phone);
        document.getElementById('edit-venue-status').value = v.status;
        document.getElementById('edit-venue-notes').value = v.notes || '';
        document.getElementById('edit-venue-transit').value = v.transit || '';
        document.getElementById('edit-venue-parking').value = v.parking || '';
        document.getElementById('edit-venue-entry').value = v.entry || '';
        document.getElementById('edit-venue-powerwifi').value = v.powerWifi || '';
        document.getElementById('edit-venue-qrzone').value = v.qrZone || '';
    } else {
        document.getElementById('edit-venue-name').value = '';
        document.getElementById('edit-venue-address').value = '';
        document.getElementById('edit-venue-manager').value = '';
        document.getElementById('edit-venue-phone').value = '';
        document.getElementById('edit-venue-status').value = 'Активна';
        document.getElementById('edit-venue-notes').value = '';
        document.getElementById('edit-venue-transit').value = '';
        document.getElementById('edit-venue-parking').value = '';
        document.getElementById('edit-venue-entry').value = '';
        document.getElementById('edit-venue-powerwifi').value = '';
        document.getElementById('edit-venue-qrzone').value = '';
    }
    updateVenueMapPreview();
    renderVenueDraftEvents(idx >= 0 ? getScheduleMatchesForVenue(VENUES_LIST[idx]) : []);
    document.getElementById('venueEditorModal').style.display = 'flex';
}
function closeVenueEditorModal() { document.getElementById('venueEditorModal').style.display = 'none'; }

function saveVenueData() {
    const idx = parseInt(document.getElementById('edit-venue-index').value);
    const data = {
        name: document.getElementById('edit-venue-name').value.trim(),
        address: document.getElementById('edit-venue-address').value.trim(),
        manager: document.getElementById('edit-venue-manager').value.trim(),
        phone: document.getElementById('edit-venue-phone').value.trim(),
        status: document.getElementById('edit-venue-status').value.trim(),
        notes: document.getElementById('edit-venue-notes').value.trim(),
        transit: document.getElementById('edit-venue-transit').value.trim(),
        parking: document.getElementById('edit-venue-parking').value.trim(),
        entry: document.getElementById('edit-venue-entry').value.trim(),
        powerWifi: document.getElementById('edit-venue-powerwifi').value.trim(),
        qrZone: document.getElementById('edit-venue-qrzone').value.trim()
    };
    const previous = idx >= 0 ? VENUES_LIST[idx] : null;
    const addressInput = document.getElementById('edit-venue-address');
    const addressUnchanged = previous && previous.address === data.address;
    data.mapUrl = addressInput.dataset.mapUrl || (addressUnchanged ? previous?.mapUrl || '' : '');
    data.latitude = addressInput.dataset.latitude || (addressUnchanged ? previous?.latitude || '' : '');
    data.longitude = addressInput.dataset.longitude || (addressUnchanged ? previous?.longitude || '' : '');
    if (!data.name) { alert('Укажите название!'); return; }
    if (idx >= 0) VENUES_LIST[idx] = data; else VENUES_LIST.unshift(data);
    saveToStore(APP_STORAGE_KEYS.VENUES, VENUES_LIST);
    try {
        saveVenueDraftEvents(data, idx < 0);
    } catch (error) {
        alert(error.message);
        return;
    }
    closeVenueEditorModal(); renderVenuesTable();
}

function getScheduleMatchesForVenue(venue) {
    if (!venue) return [];
    const venueName = String(venue.name || '').toLocaleLowerCase('ru');
    const address = String(venue.address || '').toLocaleLowerCase('ru');
    return SCHEDULE_LIST.filter(event => {
        const location = String(event.location || '').toLocaleLowerCase('ru');
        return location.includes(venueName) || (address && location.includes(address));
    });
}

function renderVenueDraftEvents(events) {
    const container = document.getElementById('venue-draft-events');
    if (!container) return;
    container.replaceChildren();
    (Array.isArray(events) ? events : []).forEach(event => {
        if (!event.id) {
            event.id = `schedule-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
            saveToStore(APP_STORAGE_KEYS.SCHEDULE, SCHEDULE_LIST);
        }
        addVenueDraftEvent(event);
    });
    if (!events.length) addVenueDraftEvent({ type: 'Работа участников' }, false);
}

function addVenueDraftEvent(event = {}, focus = true) {
    const container = document.getElementById('venue-draft-events');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'cs-section';
    row.style.margin = '0';
    row.dataset.eventId = event.id || '';
    row.innerHTML = `
      <div class="form-grid" style="gap:8px;">
        <div class="form-group"><label>Тип события</label><select class="venue-draft-type">${['Работа участников','Коллаборация','Защита','Монтаж','Демонтаж','Репетиция','Другое'].map(type=>`<option ${type === (event.type || 'Работа участников') ? 'selected' : ''}>${type}</option>`).join('')}</select></div>
        <div class="form-group"><label>Компетенции</label><input type="text" class="venue-draft-comp" value="${escapeHtml(event.comp || '')}" placeholder="Через запятую"></div>
        <div class="form-group"><label>Начало</label><input type="datetime-local" class="venue-draft-start" value="${escapeHtml(event.startAt || '')}"></div>
        <div class="form-group"><label>Окончание</label><input type="datetime-local" class="venue-draft-end" value="${escapeHtml(event.endAt || '')}"></div>
        <div class="form-group full-width"><label>Участники</label><input type="text" class="venue-draft-participant" value="${escapeHtml(event.participant || 'Участники')}"></div>
        <div class="form-group full-width"><label>Ответственные: роль — ФИО — телефон</label><textarea class="venue-draft-leads" rows="2">${escapeHtml(event.leadsText || '')}</textarea></div>
        <div class="form-group full-width"><label>Чек-лист: одна задача на строку</label><textarea class="venue-draft-checklist" rows="3">${escapeHtml((event.checklist || []).map(item => item.text).join('\n'))}</textarea></div>
      </div>
      <button type="button" class="delete-btn" style="align-self:flex-end;margin-top:8px;">Удалить событие</button>
    `;
    row.querySelector('.delete-btn').addEventListener('click', () => row.remove());
    container.appendChild(row);
    if (focus) row.querySelector('select')?.focus();
}

function saveVenueDraftEvents(venue, isNewVenue) {
    const rows = [...document.querySelectorAll('#venue-draft-events > .cs-section')];
    const existing = getScheduleMatchesForVenue(venue);
    const retainedIds = new Set();
    rows.forEach(row => {
        const comp = row.querySelector('.venue-draft-comp')?.value.trim();
        const startAt = row.querySelector('.venue-draft-start')?.value || '';
        const endAt = row.querySelector('.venue-draft-end')?.value || '';
        if (!comp && !startAt && !endAt) return;
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);
        if (startAt && endAt && startDate > endDate) {
            throw new Error('Окончание события не может быть раньше начала.');
        }
        const id = row.dataset.eventId;
        if (id) retainedIds.add(id);
        const data = {
            id: id || `schedule-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
            time: formatScheduleRangeText(startAt, endAt),
            comp,
            type: row.querySelector('.venue-draft-type')?.value || 'Работа участников',
            participant: row.querySelector('.venue-draft-participant')?.value.trim() || 'Участники',
            location: [venue.name, venue.address].filter(Boolean).join(', '),
            desc: 'Создано из карточки площадки',
            startAt,
            endAt,
            leadsText: row.querySelector('.venue-draft-leads')?.value.trim() || '',
            checklist: normalizeScheduleChecklist(row.querySelector('.venue-draft-checklist')?.value, []),
            stages: startAt || endAt ? [{ type: row.querySelector('.venue-draft-type')?.value || 'Работа участников', startAt, endAt }] : []
        };
        const existingIndex = SCHEDULE_LIST.findIndex(event => event.id === id);
        if (existingIndex >= 0) SCHEDULE_LIST[existingIndex] = data;
        else SCHEDULE_LIST.unshift(data);
    });
    if (!isNewVenue) {
        existing.forEach(event => {
            if (event.id && !retainedIds.has(event.id)) {
                SCHEDULE_LIST = SCHEDULE_LIST.filter(item => item.id !== event.id);
            }
        });
    }
    saveToStore(APP_STORAGE_KEYS.SCHEDULE, SCHEDULE_LIST);
}

function getVenueMapQuery(name, address) {
    return [name, address].filter(Boolean).join(', ').trim();
}

function getVenueMapEmbedUrl(name, address) {
    return `https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(getVenueMapQuery(name, address))}&z=16`;
}

function updateVenueMapPreview() {
    const preview = document.getElementById('venue-map-editor');
    const name = document.getElementById('edit-venue-name')?.value.trim() || '';
    const address = document.getElementById('edit-venue-address')?.value.trim() || '';
    if (!preview) return;
    if (address.length < 3) {
        preview.hidden = true;
        preview.replaceChildren();
        return;
    }
    const iframe = document.createElement('iframe');
    iframe.title = `Карта: ${getVenueMapQuery(name, address)}`;
    iframe.src = getVenueMapEmbedUrl(name, address);
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    preview.replaceChildren(iframe);
    preview.hidden = false;
}

function queueVenueMapPreview() {
    const address = document.getElementById('edit-venue-address');
    if (address) {
        delete address.dataset.mapUrl;
        delete address.dataset.latitude;
        delete address.dataset.longitude;
    }
    clearTimeout(queueVenueMapPreview.timer);
    queueVenueMapPreview.timer = setTimeout(updateVenueMapPreview, 500);
}

async function searchVenueAddressByName() {
    const name = document.getElementById('edit-venue-name')?.value.trim();
    const status = document.getElementById('venue-address-status');
    const suggestions = document.getElementById('venue-address-suggestions');
    if (!name || name.length < 3) {
        showToast('Введите название площадки');
        document.getElementById('edit-venue-name')?.focus();
        return;
    }
    if (!navigator.onLine) {
        showToast('Для поиска адреса нужен интернет');
        return;
    }
    status.textContent = 'Ищем адрес…';
    status.classList.add('visible');
    suggestions.replaceChildren();
    suggestions.classList.remove('visible');
    try {
        const url = new URL('https://nominatim.openstreetmap.org/search');
        url.search = new URLSearchParams({
            q: name,
            format: 'jsonv2',
            addressdetails: '1',
            limit: '5',
            'accept-language': 'ru'
        }).toString();
        const response = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const results = await response.json();
        if (!Array.isArray(results) || results.length === 0) {
            status.textContent = 'Адрес не найден. Уточните название или город.';
            return;
        }
        results.forEach(result => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'venue-address-suggestion';
            button.textContent = result.display_name;
            button.addEventListener('click', () => {
                document.getElementById('edit-venue-address').value = result.display_name;
                const index = Number(document.getElementById('edit-venue-index').value);
                const mapData = {
                    mapUrl: `https://yandex.ru/maps/?ll=${encodeURIComponent(`${result.lon},${result.lat}`)}&z=17&text=${encodeURIComponent(result.display_name)}`,
                    latitude: result.lat,
                    longitude: result.lon
                };
                document.getElementById('edit-venue-address').dataset.mapUrl = mapData.mapUrl;
                document.getElementById('edit-venue-address').dataset.latitude = mapData.latitude;
                document.getElementById('edit-venue-address').dataset.longitude = mapData.longitude;
                updateVenueMapPreview();
                status.textContent = 'Адрес выбран';
                suggestions.classList.remove('visible');
            });
            suggestions.appendChild(button);
        });
        status.textContent = `Найдено адресов: ${results.length}`;
        suggestions.classList.add('visible');
    } catch (error) {
        console.warn('Ошибка поиска адреса площадки', error);
        status.textContent = 'Не удалось выполнить поиск. Введите адрес вручную.';
    }

}

async function loadPublicTransportForVenue() {
        const addressInput = document.getElementById('edit-venue-address');
        const transitInput = document.getElementById('edit-venue-transit');
        const status = document.getElementById('venue-address-status');
        if (!addressInput?.value.trim()) {
            showToast('Сначала укажите адрес площадки');
            return;
        }
        if (!navigator.onLine) {
            showToast('Для поиска транспорта нужен интернет');
            return;
        }
        const lat = addressInput.dataset.latitude;
        const lon = addressInput.dataset.longitude;
        let latitude = Number(lat);
        let longitude = Number(lon);
        status.textContent = 'Ищем ближайший общественный транспорт…';
        status.classList.add('visible');
        try {
            if (!latitude || !longitude) {
                const geocodeUrl = new URL('https://nominatim.openstreetmap.org/search');
                geocodeUrl.search = new URLSearchParams({ q: addressInput.value.trim(), format: 'jsonv2', limit: '1', 'accept-language': 'ru' }).toString();
                const geocodeResponse = await fetch(geocodeUrl, { headers: { Accept: 'application/json' } });
                if (!geocodeResponse.ok) throw new Error(`HTTP ${geocodeResponse.status}`);
                const geocode = await geocodeResponse.json();
                if (!geocode.length) throw new Error('Адрес не найден');
                latitude = Number(geocode[0].lat);
                longitude = Number(geocode[0].lon);
            }
            const query = `[out:json];(node(around:1200,${latitude},${longitude})["public_transport"="station"];node(around:1200,${latitude},${longitude})["railway"="station"];node(around:700,${latitude},${longitude})["amenity"="bus_station"];node(around:700,${latitude},${longitude})["highway"="bus_stop"];);out body 12;`;
            const response = await fetch('https://overpass-api.de/api/interpreter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
                body: `data=${encodeURIComponent(query)}`
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            const stations = (data.elements || [])
                .map(element => ({
                    name: element.tags?.name,
                    kind: element.tags?.subway === 'yes' ? 'Метро' : element.tags?.railway === 'station' ? 'Станция' : 'Остановка',
                    distance: Math.round(distanceMeters(latitude, longitude, element.lat, element.lon))
                }))
                .filter(station => station.name)
                .sort((a, b) => a.distance - b.distance)
                .slice(0, 4);
            if (!stations.length) {
                status.textContent = 'Ближайшие остановки не найдены. Добавьте описание вручную.';
                return;
            }
            transitInput.value = stations.map(station => `${station.kind} «${station.name}» — около ${station.distance} м`).join('\n');
            const routeUrl = `https://yandex.ru/maps/?rtext=~${latitude},${longitude}&rtt=mt`;
            addressInput.dataset.transitUrl = routeUrl;
            status.textContent = `Найдено остановок: ${stations.length}. Описание добавлено.`;
            updateActReadiness();
            showToast('Общественный транспорт добавлен');
        } catch (error) {
            console.warn('Ошибка поиска общественного транспорта', error);
            status.textContent = 'Сервис транспорта временно недоступен. Проверьте вручную.';
        }
}

function distanceMeters(lat1, lon1, lat2, lon2) {
        const toRad = value => value * Math.PI / 180;
        const radius = 6371000;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2
            + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function deleteVenue(idx) {
    if (confirm(`Удалить площадку ${VENUES_LIST[idx].name}?`)) {
        VENUES_LIST.splice(idx, 1);
        saveToStore(APP_STORAGE_KEYS.VENUES, VENUES_LIST);
        renderVenuesTable();
    }
}

function deleteAllVenues() {
    if (VENUES_LIST.length === 0) {
        showToast('Список площадок уже пуст');
        return;
    }
    if (!confirm(`Удалить все площадки (${VENUES_LIST.length})?`)) return;
    VENUES_LIST = [];
    saveToStore(APP_STORAGE_KEYS.VENUES, VENUES_LIST);
    renderVenuesTable();
    showToast('Все площадки удалены');
}

function openScheduleModal() { renderScheduleTable(); document.getElementById('scheduleModal').style.display = 'flex'; }
function closeScheduleModal() { document.getElementById('scheduleModal').style.display = 'none'; }

function renderScheduleTable() {
    const container = document.getElementById('scheduleGridContainer');
    if (!container) return;
    const search = (document.getElementById('scheduleSearchInput')?.value || '').toLowerCase().trim();
    const location = document.getElementById('scheduleLocationFilter')?.value || '';
    const sort = document.getElementById('scheduleSortSelect')?.value || 'time';
    populateScheduleLocationFilter();
    container.innerHTML = '';
    const filtered = SCHEDULE_LIST.map((s, originalIndex) => ({ s, originalIndex })).filter(({ s }) => {
        const text = `${s.time} ${s.comp} ${s.participant} ${s.location} ${s.desc}`.toLowerCase();
        return (!location || s.location === location) && (!search || text.includes(search));
    }).sort((a, b) => {
        if (sort === 'competence') return String(a.s.comp).localeCompare(String(b.s.comp), 'ru');
        if (sort === 'location') return String(a.s.location).localeCompare(String(b.s.location), 'ru');
        const aRange = getScheduleDateAndRange(a.s.time, new Date().getFullYear());
        const bRange = getScheduleDateAndRange(b.s.time, new Date().getFullYear());
        const aParts = aRange?.date.split('.').map(Number);
        const bParts = bRange?.date.split('.').map(Number);
        const aStamp = aRange && aParts ? new Date(aParts[2], aParts[1] - 1, aParts[0], 0, aRange.start).getTime() : Number.MAX_SAFE_INTEGER;
        const bStamp = bRange && bParts ? new Date(bParts[2], bParts[1] - 1, bParts[0], 0, bRange.start).getTime() : Number.MAX_SAFE_INTEGER;
        return aStamp - bStamp || String(a.s.comp).localeCompare(String(b.s.comp), 'ru');
    });
    const count = document.getElementById('scheduleResultsCount');
    if (count) count.textContent = `${filtered.length} из ${SCHEDULE_LIST.length}`;

    if (filtered.length === 0) {
        container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:20px;">Ничего не найдено</p>';
        return;
    }

    filtered.forEach(({ s, originalIndex }) => {
        const locationText = s.location || '—';
        const mapsUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(locationText)}`;
        const card = document.createElement('div');
        card.className = 'schedule-card';
        card.innerHTML = `
            <div class="contact-actions">
                <button class="action-icon-btn" onclick="openScheduleEditorModal(${originalIndex})">✏️</button>
                <button class="action-icon-btn delete" onclick="deleteSchedule(${originalIndex})">🗑️</button>
            </div>
            <div class="contact-role" style="font-family:'JetBrains Mono';">${escapeHtml(s.time)}</div>
            <div class="contact-name">${escapeHtml(s.comp)}</div>
            <div class="contact-info">
                <div>📍 <b>Локация:</b> <a href="${escapeHtml(mapsUrl)}" target="_blank" style="color: var(--am-cyan); text-decoration: none;">${escapeHtml(locationText)}</a></div>
                <div>👤 <b>Участники:</b> ${escapeHtml(s.participant)}</div>
                <div style="margin-top: 4px; color: var(--text-primary); font-size: 12px;">📝 ${escapeHtml(s.desc)}</div>
            </div>
            <div class="contact-quick-actions">
                <button type="button" class="contact-copy-btn" onclick="copyDirectoryValue(${escapeHtml(JSON.stringify(locationText))}, 'Локация')">⧉ Локация</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function populateScheduleLocationFilter() {
    const select = document.getElementById('scheduleLocationFilter');
    if (!select) return;
    const locations = [...new Set(SCHEDULE_LIST.map(item => String(item.location || '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'ru'));
    const signature = JSON.stringify(locations);
    if (select.dataset.signature === signature) return;
    const current = select.value;
    select.replaceChildren(new Option('Все локации', ''));
    locations.forEach(location => select.add(new Option(location, location)));
    if (locations.includes(current)) select.value = current;
    select.dataset.signature = signature;
}

function openScheduleEditorModal(idx = -1) {
    document.getElementById('edit-schedule-index').value = idx;
    if (idx >= 0) {
        const s = SCHEDULE_LIST[idx];
        document.getElementById('edit-schedule-time').value = s.time;
        document.getElementById('edit-schedule-start').value = s.startAt || '';
        document.getElementById('edit-schedule-end').value = s.endAt || '';
        document.getElementById('edit-schedule-comp').value = s.comp;
        document.getElementById('edit-schedule-type').value = s.type || 'Работа участников';
        document.getElementById('edit-schedule-participant').value = s.participant;
        document.getElementById('edit-schedule-location').value = s.location;
        document.getElementById('edit-schedule-desc').value = s.desc;
        document.getElementById('edit-schedule-leads').value = s.leadsText || '';
        document.getElementById('edit-schedule-checklist').value = (s.checklist || []).map(item => item.text).join('\n');
        renderScheduleStages(s.stages || eventStagesFromLegacy(s));
    } else {
        document.getElementById('edit-schedule-time').value = '';
        document.getElementById('edit-schedule-start').value = '';
        document.getElementById('edit-schedule-end').value = '';
        document.getElementById('edit-schedule-comp').value = '';
        document.getElementById('edit-schedule-type').value = 'Работа участников';
        document.getElementById('edit-schedule-participant').value = 'Участники';
        document.getElementById('edit-schedule-location').value = '';
        document.getElementById('edit-schedule-desc').value = '';
        document.getElementById('edit-schedule-leads').value = '';
        document.getElementById('edit-schedule-checklist').value = '';
        renderScheduleStages([{ type: 'Работа участников', startAt: '', endAt: '' }]);
    }
    document.getElementById('scheduleEditorModal').style.display = 'flex';
}
function closeScheduleEditorModal() { document.getElementById('scheduleEditorModal').style.display = 'none'; }

function saveScheduleData() {
    const idx = parseInt(document.getElementById('edit-schedule-index').value);
    const data = {
        time: document.getElementById('edit-schedule-time').value.trim(),
        startAt: document.getElementById('edit-schedule-start').value,
        endAt: document.getElementById('edit-schedule-end').value,
        comp: document.getElementById('edit-schedule-comp').value.trim(),
        type: document.getElementById('edit-schedule-type').value.trim() || 'Работа участников',
        participant: document.getElementById('edit-schedule-participant').value.trim(),
        location: document.getElementById('edit-schedule-location').value.trim(),
        desc: document.getElementById('edit-schedule-desc').value.trim(),
        leadsText: document.getElementById('edit-schedule-leads').value.trim(),
        checklist: normalizeScheduleChecklist(
            document.getElementById('edit-schedule-checklist').value,
            idx >= 0 ? SCHEDULE_LIST[idx]?.checklist : []
        ),
        stages: collectScheduleStages()
    };
    if (data.stages.some(stage => stage.startAt && stage.endAt && new Date(stage.startAt) > new Date(stage.endAt))) {
        alert('Окончание этапа не может быть раньше его начала.');
        return;
    }
    if (data.startAt && data.endAt && new Date(data.startAt) > new Date(data.endAt)) {
        alert('Окончание события не может быть раньше начала.');
        return;
    }
    if (!data.time && data.startAt) data.time = formatScheduleRangeText(data.startAt, data.endAt);
    if (!data.time || !data.comp) { alert('Заполните дату/время и компетенции!'); return; }
    if (idx >= 0) SCHEDULE_LIST[idx] = data; else SCHEDULE_LIST.unshift(data);
    saveToStore(APP_STORAGE_KEYS.SCHEDULE, SCHEDULE_LIST);
    closeScheduleEditorModal();
    renderScheduleTable();
    renderVenuesTable();
}

function normalizeScheduleChecklist(value, previous = []) {
    return String(value || '').split('\n').map(text => text.trim()).filter(Boolean).map((text, index) => ({
        text,
        done: previous[index]?.text === text ? Boolean(previous[index].done) : false
    }));
}

function formatScheduleRangeText(startAt, endAt) {
    const start = new Date(startAt);
    const end = endAt ? new Date(endAt) : null;
    if (Number.isNaN(start.getTime())) return '';
    const date = start.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const startTime = start.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const endTime = end && !Number.isNaN(end.getTime())
        ? end.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        : '';
    return `${date} (${startTime}${endTime ? ` - ${endTime}` : ''})`;
}

function deleteSchedule(idx) {
    if (confirm(`Удалить защиту ${SCHEDULE_LIST[idx].comp}?`)) {
        SCHEDULE_LIST.splice(idx, 1);
        saveToStore(APP_STORAGE_KEYS.SCHEDULE, SCHEDULE_LIST);
        renderScheduleTable();
        renderVenuesTable();
    }
}

function openChampContactsModal() { renderChampContactsTable(); document.getElementById('champContactsModal').style.display = 'flex'; }
function closeChampContactsModal() { document.getElementById('champContactsModal').style.display = 'none'; }

function renderChampContactsTable() {
    const container = document.getElementById('champContactsGridContainer');
    if (!container) return;
    const search = (document.getElementById('champContactsSearchInput')?.value || '').toLowerCase().trim();
    container.innerHTML = '';
    const filtered = CHAMP_CONTACTS_LIST.map((c, originalIndex) => ({ c, originalIndex })).filter(({ c }) => {
        const text = `${c.dept} ${c.name} ${c.task} ${c.phone}`.toLowerCase();
        return !search || text.includes(search);
    });

    if (filtered.length === 0) {
        container.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:20px;">Ничего не найдено</p>';
        return;
    }

    filtered.forEach(({ c, originalIndex }) => {
        const card = document.createElement('div');
        card.className = 'champ-contact-card';
        card.innerHTML = `
            <div class="contact-actions">
                <button class="action-icon-btn" onclick="openChampContactEditorModal(${originalIndex})">✏️</button>
                <button class="action-icon-btn delete" onclick="deleteChampContact(${originalIndex})">🗑️</button>
            </div>
            <div class="contact-role">${escapeHtml(c.dept)}</div>
            <div class="contact-name">${escapeHtml(c.name)}</div>
            <div class="contact-info">
                <div>📌 <b>Задача:</b> ${escapeHtml(c.task)}</div>
                <div>📞 <a href="tel:${escapeHtml(c.phone)}">${escapeHtml(formatPhoneNumberStr(c.phone))}</a></div>
            </div>
        `;
        container.appendChild(card);
    });
}

function openChampContactEditorModal(idx = -1) {
    document.getElementById('edit-champ-contact-index').value = idx;
    if (idx >= 0) {
        const c = CHAMP_CONTACTS_LIST[idx];
        document.getElementById('edit-champ-dept').value = c.dept;
        document.getElementById('edit-champ-name').value = c.name;
        document.getElementById('edit-champ-task').value = c.task;
        document.getElementById('edit-champ-phone').value = formatPhoneNumberStr(c.phone);
    } else {
        document.getElementById('edit-champ-dept').value = '';
        document.getElementById('edit-champ-name').value = '';
        document.getElementById('edit-champ-task').value = '';
        document.getElementById('edit-champ-phone').value = '';
    }
    document.getElementById('champContactEditorModal').style.display = 'flex';
}
function closeChampContactEditorModal() { document.getElementById('champContactEditorModal').style.display = 'none'; }

function saveChampContactData() {
    const idx = parseInt(document.getElementById('edit-champ-contact-index').value);
    const data = {
        dept: document.getElementById('edit-champ-dept').value.trim(),
        name: document.getElementById('edit-champ-name').value.trim(),
        task: document.getElementById('edit-champ-task').value.trim(),
        phone: document.getElementById('edit-champ-phone').value.trim()
    };
    if (!data.dept || !data.name || !data.phone) { alert('Заполните поля!'); return; }
    if (idx >= 0) CHAMP_CONTACTS_LIST[idx] = data; else CHAMP_CONTACTS_LIST.unshift(data);
    saveToStore(APP_STORAGE_KEYS.CHAMP_CONTACTS, CHAMP_CONTACTS_LIST);
    updateDashboardStats();
    closeChampContactEditorModal(); renderChampContactsTable();
}

function deleteChampContact(idx) {
    if (confirm(`Удалить контакт ${CHAMP_CONTACTS_LIST[idx].name}?`)) {
        CHAMP_CONTACTS_LIST.splice(idx, 1);
        saveToStore(APP_STORAGE_KEYS.CHAMP_CONTACTS, CHAMP_CONTACTS_LIST);
        updateDashboardStats();
        renderChampContactsTable();
    }
}

function openCallSheetModal() {
    const now = new Date();
    document.getElementById('cs-date').value = now.toISOString().slice(0, 10);
    restoreCallSheetDraft();
    initTechDirSelect();
    initStageMgrSelect();
    renderCsTemplatesDropdown();
    renderCsExtraInfo();
    renderCsMilestones();
    renderCsCrew();
    renderCsEquipment();
    renderCsTransport();
    document.getElementById('callSheetModal').style.display = 'flex';
    validateCallSheetLogisticsPreview();
    fetchOnlineWeatherAndSun();
}

function closeCallSheetModal() {
    saveCallSheetDraft();
    document.getElementById('callSheetModal').style.display = 'none';
}

function setCallSheetDraftStatus(text, state) {
    const status = document.getElementById('cs-draft-status');
    if (!status) return;
    status.textContent = text;
    status.dataset.state = state || '';
}

function saveCallSheetDraft() {
    if (document.getElementById('callSheetModal')?.style.display !== 'flex') return;
    try {
        saveToStore(APP_STORAGE_KEYS.CS_DRAFT, { ...collectCsData(), savedAt: Date.now() });
        setCallSheetDraftStatus('Черновик сохранён', 'saved');
    } catch (error) {
        console.warn('Не удалось сохранить черновик вызывного', error);
        setCallSheetDraftStatus('Ошибка сохранения', 'saving');
    }
}

function queueCallSheetDraftSave() {
    clearTimeout(queueCallSheetDraftSave.timer);
    setCallSheetDraftStatus('Сохраняем…', 'saving');
    queueCallSheetDraftSave.timer = setTimeout(saveCallSheetDraft, 500);
}

function initCallSheetDraftAutosave() {
    const modal = document.getElementById('callSheetModal');
    if (!modal || modal.dataset.draftReady) return;
    modal.dataset.draftReady = 'true';
    modal.addEventListener('input', queueCallSheetDraftSave);
    modal.addEventListener('change', queueCallSheetDraftSave);
}

function restoreCallSheetDraft() {
    initCallSheetDraftAutosave();
    const draft = loadFromStore(APP_STORAGE_KEYS.CS_DRAFT, null);
    if (!draft || typeof draft !== 'object') {
        setCallSheetDraftStatus('Новый черновик');
        return false;
    }

    function restoreCallSheetFromArchive(cs) {
        document.getElementById('cs-project-name').value = cs.projectName || '';
        if (cs.date) {
            const parts = cs.date.split('.');
            if (parts.length === 3) document.getElementById('cs-date').value = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        document.getElementById('cs-shift-num').value = cs.shiftNum || '';
        document.getElementById('cs-start-time').value = cs.startTime || '';
        document.getElementById('cs-end-time').value = cs.endTime || '';
        document.getElementById('cs-city').value = cs.city || 'Москва';
        document.getElementById('cs-location').value = cs.location || '';
        document.getElementById('cs-address').value = cs.address || '';
        document.getElementById('cs-logistics-minutes').value = cs.logisticsMinutes || 0;
        document.getElementById('cs-comp-mgr-name').value = cs.compMgrName || '';
        document.getElementById('cs-comp-mgr-phone').value = cs.compMgrPhone || '';
        document.getElementById('cs-venue-tech-dir-name').value = cs.venueTechDirName || '';
        document.getElementById('cs-venue-tech-dir-phone').value = cs.venueTechDirPhone || '';
        document.getElementById('cs-venue-mgr-name').value = cs.venueMgrName || '';
        document.getElementById('cs-venue-mgr-phone').value = cs.venueMgrPhone || '';
        document.getElementById('cs-notes').value = cs.notes || '';
        callSheetData.techDirRoleTitle = cs.techDirRoleTitle || callSheetData.techDirRoleTitle;
        callSheetData.techDirStr = cs.techDirStr || callSheetData.techDirStr;
        callSheetData.stageMgrRoleTitle = cs.stageMgrRoleTitle || callSheetData.stageMgrRoleTitle;
        callSheetData.stageMgrStr = cs.stageMgrStr || callSheetData.stageMgrStr;
        callSheetData.extraInfo = Array.isArray(cs.extraInfo) ? [...cs.extraInfo] : [];
        callSheetData.milestones = Array.isArray(cs.milestones) ? [...cs.milestones] : [];
        callSheetData.crew = Array.isArray(cs.crew) ? [...cs.crew] : [];
        callSheetData.equipment = Array.isArray(cs.equipment) ? [...cs.equipment] : [];
        callSheetData.transport = Array.isArray(cs.transport) ? [...cs.transport] : [];
        renderCsExtraInfo();
        renderCsMilestones();
        renderCsCrew();
        renderCsEquipment();
        renderCsTransport();
    }
    restoreCallSheetFromArchive(draft);
    const restoredAt = draft.savedAt ? new Date(draft.savedAt) : null;
    setCallSheetDraftStatus(restoredAt ? `Восстановлен ${restoredAt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}` : 'Черновик восстановлен', 'saved');
    return true;
}

function clearCallSheetDraft() {
    if (!confirm('Очистить сохранённый черновик вызывного листа?')) return;
    localStorage.removeItem(APP_STORAGE_KEYS.CS_DRAFT);
    setCallSheetDraftStatus('Черновик очищен');
    showToast('Черновик удалён');
}

function syncCallSheetToGoogle(callSheet) {
    if (!navigator.onLine) return;
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'include',
        body: JSON.stringify(withGoogleToken({ type: 'saveCallSheet', callSheet })),
        headers: { 'Content-Type': 'text/plain' }
    }).catch(error => console.warn('Не удалось сохранить вызывной лист в облаке:', error));
}

async function copyCallSheetShareLink() {
    const callSheet = collectCsData();
    syncCallSheetToGoogle(callSheet);
    const url = new URL(window.location.href);
    url.search = `?callsheet=${encodeURIComponent(callSheet.id)}`;
    url.hash = '';
    try {
        await navigator.clipboard.writeText(url.toString());
        alert('Ссылка на мобильную версию скопирована.');
    } catch (error) {
        prompt('Скопируйте ссылку:', url.toString());
    }
}

async function loadCallSheetViewFromUrl() {
    const id = new URLSearchParams(window.location.search).get('callsheet');
    if (!id) return;
    try {
        const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=getCallSheet&id=${encodeURIComponent(id)}`);
        const result = await response.json();
        if (!result.success || !result.data) throw new Error('Вызывной лист не найден');
        renderMobileCallSheet(result.data);
    } catch (error) {
        document.body.insertAdjacentHTML('beforeend', `<div class="mobile-call-sheet-error">Не удалось загрузить вызывной лист</div>`);
    }
}

function renderMobileCallSheet(callSheet) {
    const app = document.querySelector('.container');
    if (app) app.style.display = 'none';
    const view = document.createElement('main');
    view.id = 'mobile-call-sheet-view';
    view.innerHTML = `
        <header><div><small>ВЫЗЫВНОЙ ЛИСТ</small><h1>${escapeHtml(callSheet.projectName)}</h1></div><strong>${escapeHtml(callSheet.date)}</strong></header>
        <section class="mobile-cs-summary"><b>${escapeHtml(callSheet.city)} · ${escapeHtml(callSheet.location)}</b><span>${escapeHtml(callSheet.address)}</span><span>${escapeHtml(callSheet.startTime || '')} - ${escapeHtml(callSheet.endTime || '')}</span><a target="_blank" href="https://yandex.ru/maps/?text=${encodeURIComponent(`${callSheet.location || ''}, ${callSheet.address || ''}`)}">Открыть точку заезда на Яндекс Картах</a></section>
        <section><h2>Ближайший этап</h2><div id="mobile-cs-countdown" class="mobile-cs-countdown"></div></section>
        <section><h2>Тайминг</h2><div class="mobile-cs-list">${(callSheet.milestones || []).map(item => `<div><time>${escapeHtml(item.time)}</time><span>${escapeHtml(item.event)}</span></div>`).join('')}</div></section>
        <section><h2>Команда</h2><div class="mobile-cs-list">${(callSheet.crew || []).map(person => `<div><time>${escapeHtml(person.time)}</time><span><b>${escapeHtml(person.name)}</b><small>${escapeHtml(person.dept)} · ${escapeHtml(person.task)}</small>${person.phone ? `<a href="tel:${escapeHtml(person.phone)}">${escapeHtml(person.phone)}</a>` : ''}</span></div>`).join('')}</div></section>
        <section><h2>Примечания</h2><p>${escapeHtml(callSheet.notes || 'Нет примечаний')}</p></section>`;
    document.body.appendChild(view);
    const update = () => updateMobileCallSheetCountdown(callSheet);
    update();
    window.setInterval(update, 30000);
}

function updateMobileCallSheetCountdown(callSheet) {
    const target = document.getElementById('mobile-cs-countdown');
    if (!target) return;
    const now = new Date();
    const next = (callSheet.milestones || []).map(item => {
        const match = String(item.time || '').match(/^(\d{1,2}):(\d{2})$/);
        if (!match) return null;
        const dateParts = String(callSheet.date || '').split('.');
        const eventDate = dateParts.length === 3 ? new Date(Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0]), Number(match[1]), Number(match[2])) : null;
        return eventDate && eventDate >= now ? { eventDate, event: item.event } : null;
    }).filter(Boolean).sort((a, b) => a.eventDate - b.eventDate)[0];
    if (!next) { target.innerText = 'Все этапы завершены'; return; }
    const minutes = Math.ceil((next.eventDate - now) / 60000);
    target.innerText = `Через ${Math.floor(minutes / 60)} ч ${minutes % 60} мин · ${next.event}`;
}

function renderCsTemplatesDropdown() {
    let container = document.getElementById('cs-templates-selector-container');
    if (!container) {
        const headerEl = document.querySelector('#callSheetModal .modal-header');
        if (headerEl) {
            container = document.createElement('div');
            container.id = 'cs-templates-selector-container';
            container.style.cssText = 'display: flex; gap: 8px; align-items: center; margin-right: 10px;';
            container.innerHTML = `
                <select id="cs-template-select" style="padding: 8px 12px; font-size: 12px; border-radius: 10px; width: 180px;">
                    <option value="">-- Шаблоны смен --</option>
                    ${CS_TEMPLATES_LIST.map((t, i) => `<option value="${i}">${escapeHtml(t.name)}</option>`).join('')}
                </select>
                <button class="add-row-btn" onclick="applySelectedCsTemplate()" style="padding: 8px 12px; font-size: 11px;">Применить</button>
                <button class="add-row-btn" onclick="saveCurrentCsTemplate()" style="padding: 8px 12px; font-size: 11px;">Сохранить</button>
                <button class="delete-btn" onclick="deleteSelectedCsTemplate()" title="Удалить выбранный шаблон">✕</button>
            `;
            headerEl.querySelector('.modal-actions').prepend(container);
        }
    }
}

function applySelectedCsTemplate() {
    const sel = document.getElementById('cs-template-select');
    if (!sel || sel.value === "") { alert('Выберите шаблон из списка!'); return; }
    const template = normalizeCsTemplate(CS_TEMPLATES_LIST[parseInt(sel.value)]);
    if (!template) return;

    document.getElementById('cs-shift-num').value = template.shiftNum || '';
    callSheetData.milestones = template.milestones ? JSON.parse(JSON.stringify(template.milestones)) : [];
    callSheetData.notes = template.notes || '';
    document.getElementById('cs-notes').value = template.notes || '';

    renderCsMilestones();
    alert(`Шаблон «${template.name}» успешно применен!`);
}

function saveCurrentCsTemplate() {
    const name = prompt('Название шаблона смены:');
    if (name === null) return;
    const template = normalizeCsTemplate({
        name,
        shiftNum: document.getElementById('cs-shift-num')?.value,
        milestones: callSheetData.milestones,
        notes: document.getElementById('cs-notes')?.value
    });
    if (!template) { alert('Укажите название шаблона.'); return; }
    CS_TEMPLATES_LIST.push(template);
    CS_TEMPLATES_LIST = normalizeCsTemplates(CS_TEMPLATES_LIST);
    saveToStore(APP_STORAGE_KEYS.CS_TEMPLATES, CS_TEMPLATES_LIST);
    document.getElementById('cs-templates-selector-container')?.remove();
    renderCsTemplatesDropdown();
    alert(`Шаблон «${template.name}» сохранен.`);
}

function deleteSelectedCsTemplate() {
    const sel = document.getElementById('cs-template-select');
    if (!sel || sel.value === '') { alert('Выберите шаблон для удаления.'); return; }
    const index = Number.parseInt(sel.value, 10);
    const template = CS_TEMPLATES_LIST[index];
    if (!template || !confirm(`Удалить шаблон «${template.name}»?`)) return;
    CS_TEMPLATES_LIST.splice(index, 1);
    CS_TEMPLATES_LIST = normalizeCsTemplates(CS_TEMPLATES_LIST);
    saveToStore(APP_STORAGE_KEYS.CS_TEMPLATES, CS_TEMPLATES_LIST);
    document.getElementById('cs-templates-selector-container')?.remove();
    renderCsTemplatesDropdown();
}

function initTechDirSelect() {
    const select = document.getElementById('cs-tech-dir-select');
    if (!select) return;
    select.innerHTML = '';
    const atoList = ["Зломанов Олег Викторович", "Смутный Богдан Сергеевич", "Белоусов Алексей Алексеевич", "Белоусова Анастасия Константиновна", "Сидоренко Артем Валерьевич"];
    atoList.forEach(name => {
        const emp = EMPLOYEES_LIST.find(e => e.name === name);
        const role = MANAGER_TITLES[name] || (emp ? emp.role : "Тех. отдел");
        const opt = new Option(`${name} — ${role}`, name);
        if (name === "Зломанов Олег Викторович") opt.selected = true;
        select.add(opt);
    });
    onTechDirSelect(select.value);
}

function initStageMgrSelect() {
    const select = document.getElementById('cs-stage-mgr-select');
    if (!select) return;
    select.innerHTML = '';
    EMPLOYEES_LIST.forEach(emp => {
        const opt = new Option(`${emp.name} — ${emp.role}`, emp.name);
        if (emp.name === "Жижневская Ксения Владимировна") opt.selected = true;
        select.add(opt);
    });
    onStageMgrSelect(select.value);
}

function onTechDirSelect(val) {
    const emp = EMPLOYEES_LIST.find(e => e.name === val);
    const title = MANAGER_TITLES[val] || (emp ? emp.role : "Технический директор");
    const phone = emp && emp.phone ? `, ${formatPhoneNumberStr(emp.phone)}` : '';
    callSheetData.techDirRoleTitle = title;
    callSheetData.techDirStr = `${val}${phone}`;
    const label = document.getElementById('cs-tech-dir-label');
    if (label) label.innerText = `${title} (АртМастерс)`;
}

function onStageMgrSelect(name) {
    const emp = EMPLOYEES_LIST.find(e => e.name === name);
    if (emp) {
        const phone = emp.phone ? `, ${formatPhoneNumberStr(emp.phone)}` : '';
        callSheetData.stageMgrRoleTitle = emp.role || "Продюсер";
        callSheetData.stageMgrStr = `${name}${phone}`;
        const label = document.getElementById('cs-stage-mgr-label');
        if (label) label.innerText = `${emp.role || 'Продюсер'} (АртМастерс)`;
    }
}

function renderCsExtraInfo() {
    const container = document.getElementById('cs-extra-info-container');
    if (!container) return;
    container.innerHTML = callSheetData.extraInfo.map((item, idx) => `
        <div style="display:flex; gap:10px; align-items:center; background:rgba(25,34,60,0.4); padding:10px; border-radius:12px;">
            <input type="text" value="${escapeHtml(item.position)}" placeholder="Должность" onchange="callSheetData.extraInfo[${idx}].position = this.value" style="flex:1;">
            <input type="text" value="${escapeHtml(item.name)}" placeholder="ФИО" onchange="callSheetData.extraInfo[${idx}].name = this.value" style="flex:1.5;">
            <input type="text" value="${escapeHtml(formatPhoneNumberStr(item.phone))}" placeholder="Телефон" oninput="formatPhoneNumber(this); callSheetData.extraInfo[${idx}].phone = this.value" style="width:170px;">
            <button class="delete-btn" onclick="removeCsExtraInfo(${idx})">✕</button>
        </div>
    `).join('');
}

function addCsExtraInfoRow() { callSheetData.extraInfo.push({ position: '', name: '', phone: '' }); renderCsExtraInfo(); }
function removeCsExtraInfo(idx) { callSheetData.extraInfo.splice(idx, 1); renderCsExtraInfo(); }

function renderCsMilestones() {
    const container = document.getElementById('cs-milestones-container');
    if (!container) return;
    container.innerHTML = callSheetData.milestones.map((m, idx) => `
        <div style="display:flex; gap:10px; align-items:center;">
            <input type="time" value="${escapeHtml(m.time)}" aria-label="Время этапа" style="width:100px;" onchange="callSheetData.milestones[${idx}].time = this.value">
            <input type="text" value="${escapeHtml(m.event)}" style="flex:1;" onchange="callSheetData.milestones[${idx}].event = this.value">
            <button class="delete-btn" onclick="removeCsMilestone(${idx})">✕</button>
        </div>
    `).join('');
}

function addCsMilestoneRow() { callSheetData.milestones.push({ time: '12:00', event: 'Новый этап' }); renderCsMilestones(); }
function addCsDefenseRow() { callSheetData.milestones.push({ time: '10:00', event: 'Защита компетенции' }); renderCsMilestones(); }
function removeCsMilestone(idx) { callSheetData.milestones.splice(idx, 1); renderCsMilestones(); }

function renderCsCrew() {
    const container = document.getElementById('cs-crew-container');
    if (!container) return;
    container.innerHTML = '';
    callSheetData.crew.forEach((c, idx) => {
        const div = document.createElement('div');
        div.style.cssText = 'display:flex; gap:10px; align-items:center; flex-wrap:wrap;';
        let nameHtml = `<input type="text" value="${escapeHtml(c.name)}" placeholder="ФИО" onchange="callSheetData.crew[${idx}].name = this.value" style="width:190px;">`;
        if (c.type === 'ato') {
            const list = ["Зломанов Олег Викторович", "Смутный Богдан Сергеевич", "Белоусов Алексей Алексеевич", "Белоусова Анастасия Константиновна", "Сидоренко Артем Валерьевич"];
            nameHtml = `<select onchange="onCsCrewAtoChange(${idx}, this.value)" style="width:210px;">${list.map(n => `<option value="${escapeHtml(n)}" ${n===c.name?'selected':''}>${escapeHtml(n)}</option>`).join('')}</select>`;
        } else if (c.type === 'emp') {
            nameHtml = `<select onchange="onCsCrewEmpChange(${idx}, this.value)" style="width:210px;">${EMPLOYEES_LIST.map(e => `<option value="${escapeHtml(e.name)}" ${e.name===c.name?'selected':''}>${escapeHtml(e.name)}</option>`).join('')}</select>`;
        }
        div.innerHTML = `
            <input type="time" value="${escapeHtml(c.time)}" aria-label="Время сотрудника" style="width:85px;" onchange="callSheetData.crew[${idx}].time = this.value">
            <input type="text" value="${escapeHtml(c.dept)}" style="width:140px;" onchange="callSheetData.crew[${idx}].dept = this.value">
            ${nameHtml}
            <input type="text" value="${escapeHtml(formatPhoneNumberStr(c.phone))}" style="width:160px;" oninput="formatPhoneNumber(this); callSheetData.crew[${idx}].phone = this.value">
            <input type="text" value="${escapeHtml(c.task)}" placeholder="Задача" onchange="callSheetData.crew[${idx}].task = this.value" style="flex:1;">
            <button class="delete-btn" onclick="removeCsCrew(${idx})">✕</button>
        `;
        container.appendChild(div);
    });
}

function onCsCrewAtoChange(idx, val) {
    const emp = EMPLOYEES_LIST.find(e => e.name === val);
    callSheetData.crew[idx].name = val;
    callSheetData.crew[idx].dept = MANAGER_TITLES[val] || "Тех. отдел";
    callSheetData.crew[idx].phone = emp ? emp.phone : '';
    renderCsCrew();
}

function onCsCrewEmpChange(idx, val) {
    const emp = EMPLOYEES_LIST.find(e => e.name === val);
    if (emp) {
        callSheetData.crew[idx].name = emp.name;
        callSheetData.crew[idx].dept = emp.role;
        callSheetData.crew[idx].phone = emp.phone;
    }
    renderCsCrew();
}

function addCsCrewMemberFromAto() {
    const name = "Зломанов Олег Викторович";
    const emp = EMPLOYEES_LIST.find(e => e.name === name);
    callSheetData.crew.push({ type: 'ato', time: '08:00', dept: MANAGER_TITLES[name], name, phone: emp ? emp.phone : '', task: 'Координация' });
    renderCsCrew();
}

function addCsCrewMemberFromEmployees() {
    if (EMPLOYEES_LIST.length === 0) return;
    const emp = EMPLOYEES_LIST[0];
    callSheetData.crew.push({ type: 'emp', time: '09:00', dept: emp.role, name: emp.name, phone: emp.phone, task: '' });
    renderCsCrew();
}

function addCsCrewRow() { callSheetData.crew.push({ type: 'manual', time: '09:00', dept: 'Департамент', name: '', phone: '', task: '' }); renderCsCrew(); }
function removeCsCrew(idx) { callSheetData.crew.splice(idx, 1); renderCsCrew(); }

function renderCsEquipment() {
    const container = document.getElementById('cs-equipment-container');
    if (!container) return;
    container.innerHTML = callSheetData.equipment.map((eq, idx) => `
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <input type="text" value="${escapeHtml(eq.name)}" placeholder="Наименование" onchange="callSheetData.equipment[${idx}].name = this.value" style="flex:2;">
            <input type="text" value="${escapeHtml(eq.inv)}" placeholder="Инв. №" onchange="callSheetData.equipment[${idx}].inv = this.value" style="width:140px;">
            <input type="text" value="${escapeHtml(eq.sn)}" placeholder="SN" onchange="callSheetData.equipment[${idx}].sn = this.value" style="width:140px;">
            <input type="text" value="${escapeHtml(eq.count)}" style="width:70px; text-align:center;" onchange="callSheetData.equipment[${idx}].count = this.value">
            <button class="delete-btn" onclick="removeCsEquipment(${idx})">✕</button>
        </div>
    `).join('');
}

function addCsEquipmentRow() { callSheetData.equipment.push({ name: '', inv: '', sn: '', count: '1' }); renderCsEquipment(); }
function removeCsEquipment(idx) { callSheetData.equipment.splice(idx, 1); renderCsEquipment(); }

function addSingleItemToCallSheet(inv, name) {
    if (callSheetData.equipment.some(e => e.inv === inv)) { alert('Уже в вызывном!'); return; }
    const found = findEquipment(inv);
    callSheetData.equipment.push({ name, inv, sn: found ? (found.sn || '—') : '—', count: '1' });
    alert('Добавлено в вызывной!');
}

function importCurrentActItemsToCallSheet() {
    if (currentActItems.length === 0) { alert('Нет предметов в текущем Акте!'); return; }
    let count = 0;
    currentActItems.forEach(item => {
        if (!callSheetData.equipment.some(e => e.inv === item.inv)) {
            const found = findEquipment(item.inv);
            callSheetData.equipment.push({ name: item.name, inv: item.inv, sn: found ? (found.sn || '—') : '—', count: '1' });
            count++;
        }
    });
    renderCsEquipment();
    alert(`Импортировано ${count} позиций.`);
}

function renderCsTransport() {
    const container = document.getElementById('cs-transport-container');
    if (!container) return;
    container.innerHTML = callSheetData.transport.map((t, idx) => `
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <input type="text" value="${escapeHtml(t.model)}" placeholder="Марка" onchange="callSheetData.transport[${idx}].model = this.value" style="width:140px;">
            <input type="text" value="${escapeHtml(t.plate)}" placeholder="Номер" onchange="callSheetData.transport[${idx}].plate = this.value" style="width:120px;">
            <input type="text" value="${escapeHtml(t.driver)}" placeholder="Водитель" onchange="callSheetData.transport[${idx}].driver = this.value" style="width:180px;">
            <input type="text" value="${escapeHtml(formatPhoneNumberStr(t.phone))}" placeholder="Телефон" oninput="formatPhoneNumber(this); callSheetData.transport[${idx}].phone = this.value" style="width:160px;">
            <input type="text" value="${escapeHtml(t.task)}" placeholder="Задача" onchange="callSheetData.transport[${idx}].task = this.value" style="flex:1;">
            <button class="delete-btn" onclick="removeCsTransport(${idx})">✕</button>
        </div>
    `).join('');
}

function addCsTransportRow() { callSheetData.transport.push({ model: '', plate: '', driver: '', phone: '', task: '' }); renderCsTransport(); }
function removeCsTransport(idx) { callSheetData.transport.splice(idx, 1); renderCsTransport(); }

function getCsHistory() { return loadFromStore(APP_STORAGE_KEYS.CS_HISTORY, []); }

function saveCurrentCallSheetManually() {
    const data = collectCsData();
    const h = getCsHistory();
    h.unshift(data);
    saveToStore(APP_STORAGE_KEYS.CS_HISTORY, h);
    syncCallSheetToGoogle(data);
    alert('Сохранено в архив!');
    openCallSheetHistoryModal();
}

function parseCallSheetDate(date) {
    const parts = String(date || '').split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : '';
}

function timeToMinutes(value) {
    const match = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function getScheduleDateAndRange(value, year) {
    const months = { января: 0, февраля: 1, марта: 2, апреля: 3, мая: 4, июня: 5, июля: 6, августа: 7, сентября: 8, октября: 9, ноября: 10, декабря: 11 };
    const match = String(value || '').toLowerCase().match(/(\d{1,2})\s+([а-яё]+).*?(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
    if (!match || months[match[2]] === undefined) return null;
    return {
        date: `${String(Number(match[1])).padStart(2, '0')}.${String(months[match[2]] + 1).padStart(2, '0')}.${year}`,
        start: Number(match[3]) * 60 + Number(match[4]),
        end: Number(match[5]) * 60 + Number(match[6])
    };
}

function getCallSheetScheduleConflicts(data) {
    const start = timeToMinutes(data.startTime);
    const end = timeToMinutes(data.endTime);
    const travel = Math.max(0, Number(data.logisticsMinutes) || 0);
    if (start === null || end === null || !data.date || !data.location) return [];
    const location = data.location.toLowerCase();
    return SCHEDULE_LIST.filter(item => {
        const schedule = getScheduleDateAndRange(item.time, Number(data.date.split('.')[2]));
        if (!schedule || schedule.date !== data.date) return false;
        const scheduleLocation = String(item.location || '').toLowerCase();
        if (!scheduleLocation || (!location.includes(scheduleLocation) && !scheduleLocation.includes(location))) return false;
        return start - travel < schedule.end && end + travel > schedule.start;
    });
}

function validateCallSheetLogisticsPreview() {
    const warning = document.getElementById('cs-logistics-warning');
    if (!warning) return [];
    const data = {
        date: parseCallSheetDate(document.getElementById('cs-date')?.value),
        startTime: document.getElementById('cs-start-time')?.value,
        endTime: document.getElementById('cs-end-time')?.value,
        location: document.getElementById('cs-location')?.value.trim(),
        logisticsMinutes: document.getElementById('cs-logistics-minutes')?.value
    };
    const conflicts = getCallSheetScheduleConflicts(data);
    warning.style.display = conflicts.length ? 'block' : 'none';
    warning.innerText = conflicts.length
        ? `⚠️ Возможное наложение с расписанием: ${conflicts.map(item => `${item.comp} (${item.time})`).join('; ')}`
        : '';
    return conflicts;
}

function collectCsData() {
    const rawDate = document.getElementById('cs-date').value;
    const p = rawDate.split('-');
    return {
        id: 'CS-' + Date.now(),
        projectName: document.getElementById('cs-project-name').value,
        date: `${p[2]}.${p[1]}.${p[0]}`,
        startTime: document.getElementById('cs-start-time').value,
        endTime: document.getElementById('cs-end-time').value,
        shiftNum: document.getElementById('cs-shift-num').value,
        city: document.getElementById('cs-city').value,
        location: document.getElementById('cs-location').value,
        address: document.getElementById('cs-address').value,
        logisticsMinutes: Number(document.getElementById('cs-logistics-minutes').value) || 0,
        compMgrName: document.getElementById('cs-comp-mgr-name').value,
        compMgrPhone: document.getElementById('cs-comp-mgr-phone').value,
        techDirRoleTitle: callSheetData.techDirRoleTitle,
        techDirStr: callSheetData.techDirStr,
        stageMgrRoleTitle: callSheetData.stageMgrRoleTitle,
        stageMgrStr: callSheetData.stageMgrStr,
        venueTechDirName: document.getElementById('cs-venue-tech-dir-name').value,
        venueTechDirPhone: document.getElementById('cs-venue-tech-dir-phone').value,
        venueMgrName: document.getElementById('cs-venue-mgr-name').value,
        venueMgrPhone: document.getElementById('cs-venue-mgr-phone').value,
        extraInfo: [...callSheetData.extraInfo],
        milestones: [...callSheetData.milestones],
        crew: [...callSheetData.crew],
        equipment: [...callSheetData.equipment],
        transport: [...callSheetData.transport],
        notes: document.getElementById('cs-notes').value,
        weatherInfo: document.getElementById('weather-info-text').innerText
    };
}

function printCallSheet() {
    const cs = collectCsData();
    const conflicts = getCallSheetScheduleConflicts(cs);
    if (conflicts.length && !confirm('Обнаружено наложение смены с расписанием защит. Продолжить печать?')) return;
    fillCsPrintArea(cs);
    
    const printArea = document.getElementById('callsheet-print-area');
    const actArea = document.getElementById('act-print-area');
    
    if (actArea) {
        actArea.classList.remove('active-print');
        actArea.style.display = 'none';
    }
    if (printArea) {
        document.body.classList.add('printing');
        printArea.classList.add('active-print');
        printArea.style.display = 'block';
    }
    
    window.print();
    
    if (printArea) {
        printArea.classList.remove('active-print');
        printArea.style.display = 'none';
    }
    document.body.classList.remove('printing');
}

function fillCsPrintArea(cs) {
    document.getElementById('csp-project-name').innerText = cs.projectName;
    document.getElementById('csp-date').innerText = cs.date;
    document.getElementById('csp-shift-num').innerText = cs.shiftNum;
    const shiftTime = [cs.startTime, cs.endTime].filter(Boolean).join(' - ');
    document.getElementById('csp-shift-time').innerText = shiftTime ? `Время: ${shiftTime}` : '';
    document.getElementById('csp-weather-line').innerText = cs.weatherInfo;
    document.getElementById('csp-print-city').innerText = cs.city;
    document.getElementById('csp-print-location').innerText = cs.location;
    document.getElementById('csp-print-address').innerText = cs.address;
    document.getElementById('csp-tech-dir-label-print').innerText = cs.techDirRoleTitle + ':';
    document.getElementById('csp-tech-dir').innerText = cs.techDirStr;
    document.getElementById('csp-stage-mgr-label-print').innerText = cs.stageMgrRoleTitle + ':';
    document.getElementById('csp-stage-mgr').innerText = cs.stageMgrStr;
    document.getElementById('csp-comp-mgr-full').innerText = `${cs.compMgrName} (${formatPhoneNumberStr(cs.compMgrPhone)})`;
    document.getElementById('csp-venue-td-print').innerText = `${cs.venueTechDirName} ${formatPhoneNumberStr(cs.venueTechDirPhone)}`;
    document.getElementById('csp-venue-mgr-print').innerText = `${cs.venueMgrName} ${formatPhoneNumberStr(cs.venueMgrPhone)}`;
    document.getElementById('csp-notes').innerText = cs.notes;
    document.getElementById('csp-milestones-tbody').innerHTML = cs.milestones.map(m => `<tr><td>${escapeHtml(m.time)}</td><td style="text-align:left;">${escapeHtml(m.event)}</td></tr>`).join('');
    document.getElementById('csp-crew-tbody').innerHTML = cs.crew.map(c => `<tr><td>${escapeHtml(c.time)}</td><td>${escapeHtml(c.dept)}</td><td>${escapeHtml(c.name)}</td><td>${escapeHtml(formatPhoneNumberStr(c.phone))}</td><td style="text-align:left;">${escapeHtml(c.task)}</td></tr>`).join('');
    document.getElementById('csp-equipment-tbody').innerHTML = cs.equipment.map((e, i) => `<tr><td>${i+1}</td><td>${escapeHtml(e.name)}</td><td>${escapeHtml(e.inv)}</td><td>${escapeHtml(e.sn)}</td><td>${escapeHtml(e.count)}</td></tr>`).join('');
    document.getElementById('csp-transport-tbody').innerHTML = cs.transport.map(t => `<tr><td>${escapeHtml(t.model)}</td><td>${escapeHtml(t.plate)}</td><td>${escapeHtml(t.driver)}</td><td>${escapeHtml(formatPhoneNumberStr(t.phone))}</td><td style="text-align:left;">${escapeHtml(t.task)}</td></tr>`).join('');
}

function openCallSheetHistoryModal() {
    filterCsHistoryTable();
    document.getElementById('csHistoryModal').style.display = 'flex';
}

function filterCsHistoryTable() {
    const tbody = document.getElementById('csHistoryTableBody');
    if (!tbody) return;
    const h = getCsHistory();
    const search = (document.getElementById('csHistorySearchInput')?.value || '').toLowerCase().trim();
    tbody.innerHTML = '';
    
    const filtered = h.filter(cs => {
        const text = `${cs.projectName} ${cs.date} ${cs.city} ${cs.location} ${cs.compMgrName}`.toLowerCase();
        return !search || text.includes(search);
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">Архив пуст</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(cs => `
        <tr>
            <td><b>${escapeHtml(cs.projectName)}</b></td>
            <td>${escapeHtml(cs.date)}</td>
            <td>${escapeHtml(cs.city)}</td>
            <td>${escapeHtml(cs.location)}</td>
            <td>${escapeHtml(cs.compMgrName)}</td>
            <td>
                <div style="display:flex; gap:6px;">
                    <button class="select-btn" onclick="editCallSheetFromHistory(${escapeHtml(JSON.stringify(cs.id))})">✏️</button>
                    <button class="select-btn" onclick="reprintCallSheet(${escapeHtml(JSON.stringify(cs.id))})">🖨️</button>
                    <button class="delete-btn" onclick="deleteCallSheetFromHistory(${escapeHtml(JSON.stringify(cs.id))})">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function closeCallSheetHistoryModal() { document.getElementById('csHistoryModal').style.display = 'none'; }

function reprintCallSheet(id) {
    const cs = getCsHistory().find(c => c.id === id);
    if (!cs) return;
    fillCsPrintArea(cs);
    
    const printArea = document.getElementById('callsheet-print-area');
    const actArea = document.getElementById('act-print-area');
    
    if (actArea) {
        actArea.classList.remove('active-print');
        actArea.style.display = 'none';
    }
    if (printArea) {
        document.body.classList.add('printing');
        printArea.classList.add('active-print');
        printArea.style.display = 'block';
    }
    
    window.print();
    
    if (printArea) {
        printArea.classList.remove('active-print');
        printArea.style.display = 'none';
    }
    document.body.classList.remove('printing');
}

function deleteCallSheetFromHistory(id) {
    if (confirm('Удалить вызывной из архива?')) {
        const h = getCsHistory().filter(c => c.id !== id);
        saveToStore(APP_STORAGE_KEYS.CS_HISTORY, h);
        filterCsHistoryTable();
    }
}

function editCallSheetFromHistory(id) {
    const history = getCsHistory();
    const cs = history.find(c => c.id === id);
    if (!cs) { alert('Вызывной лист не найден в архиве!'); return; }

    document.getElementById('cs-project-name').value = cs.projectName || '';
    if (cs.date) {
        const parts = cs.date.split('.');
        if (parts.length === 3) {
            document.getElementById('cs-date').value = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
    }
    document.getElementById('cs-shift-num').value = cs.shiftNum || '';
    document.getElementById('cs-start-time').value = cs.startTime || '';
    document.getElementById('cs-end-time').value = cs.endTime || '';
    document.getElementById('cs-city').value = cs.city || 'Москва';
    document.getElementById('cs-location').value = cs.location || '';
    document.getElementById('cs-address').value = cs.address || '';
    document.getElementById('cs-logistics-minutes').value = cs.logisticsMinutes || 0;
    document.getElementById('cs-comp-mgr-name').value = cs.compMgrName || '';
    document.getElementById('cs-comp-mgr-phone').value = cs.compMgrPhone || '';
    document.getElementById('cs-venue-tech-dir-name').value = cs.venueTechDirName || '';
    document.getElementById('cs-venue-tech-dir-phone').value = cs.venueTechDirPhone || '';
    document.getElementById('cs-venue-mgr-name').value = cs.venueMgrName || '';
    document.getElementById('cs-venue-mgr-phone').value = cs.venueMgrPhone || '';
    document.getElementById('cs-notes').value = cs.notes || '';

    callSheetData.extraInfo = cs.extraInfo ? [...cs.extraInfo] : [];
    callSheetData.milestones = cs.milestones ? [...cs.milestones] : [];
    callSheetData.crew = cs.crew ? [...cs.crew] : [];
    callSheetData.equipment = cs.equipment ? [...cs.equipment] : [];
    callSheetData.transport = cs.transport ? [...cs.transport] : [];

    renderCsExtraInfo();
    renderCsMilestones();
    renderCsCrew();
    renderCsEquipment();
    renderCsTransport();

    closeCallSheetHistoryModal();
    document.getElementById('callSheetModal').style.display = 'flex';
    
    const updatedHistory = history.filter(c => c.id !== id);
    saveToStore(APP_STORAGE_KEYS.CS_HISTORY, updatedHistory);
    alert('Вызывной лист загружен для редактирования.');
}

function editActFromHistory(actNum) {
    const history = getActsHistory();
    const act = history.find(a => a.num === actNum);
    if (!act) { alert('Акт не найден в архиве!'); return; }

    document.getElementById('competence-select').value = act.comp || '';
    const locationInput = document.getElementById('act-location-input');
    if (locationInput) locationInput.value = act.location || '';
    document.getElementById('manager-select').value = act.manager || '';
    document.getElementById('recipient-role-select').value = act.role || 'Участник';
    
    onRoleChange(act.role || 'Участник');
    
    const partInput = document.getElementById('participant-name');
    if (partInput) partInput.value = act.participant !== '—' ? act.participant : '';
    
    const contactInput = document.getElementById('contact-input');
    if (contactInput) contactInput.value = act.contact !== '—' ? act.contact : '';
    
    const commentInput = document.getElementById('comment-input');
    if (commentInput) commentInput.value = act.comment !== '—' ? act.comment : '';

    currentActItems = act.items ? [...act.items] : [];
    renderSelectedItems();

    closeHistoryModal();
    switchAppSection('section-mtb');

    const updatedHistory = history.filter(a => a.num !== actNum);
    saveToStore(APP_STORAGE_KEYS.ACTS_HISTORY, updatedHistory);
    alert(`Акт № ${actNum} загружен в форму для редактирования.`);
}

async function fetchOnlineWeatherAndSun() {
    const city = document.getElementById('cs-city')?.value.trim() || 'Москва';
    const date = document.getElementById('cs-date')?.value || new Date().toISOString().slice(0,10);
    const info = document.getElementById('weather-info-text');
    if (!info) return;
    info.innerText = `Загрузка для ${city}...`;
    try {
        const gRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`);
        const gData = await gRes.json();
        if (!gData.results?.length) { info.innerText = 'Город не найден'; return; }
        const { latitude, longitude, name } = gData.results[0];
        const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=sunrise,sunset,temperature_2m_max&timezone=auto&start_date=${date}&end_date=${date}`);
        const wData = await wRes.json();
        if (wData.daily?.sunrise?.length) {
            const temp = wData.daily.temperature_2m_max[0];
            const sunrise = wData.daily.sunrise[0].split('T')[1].substring(0,5);
            const sunset = wData.daily.sunset[0].split('T')[1].substring(0,5);
            onlineWeatherData = { temp: `${temp > 0 ? '+' : ''}${temp}°C`, sunrise, sunset };
            info.innerHTML = `📍 ${name} | Темп: <b>${onlineWeatherData.temp}</b> | 🌅 Восход: <b>${sunrise}</b> | 🌇 Закат: <b>${sunset}</b>`;
        }
    } catch (e) { info.innerText = 'Ошибка загрузки погоды'; }
}

function appendWeatherToNotes() {
    if (!onlineWeatherData.sunrise) { alert('Сначала загрузите погоду!'); return; }
    const notes = document.getElementById('cs-notes');
    if (!notes) return;
    const str = `Погода: ${onlineWeatherData.temp}. Восход: ${onlineWeatherData.sunrise}, Закат: ${onlineWeatherData.sunset}.`;
    if (!notes.value.includes(str)) notes.value += (notes.value ? '\n' : '') + str;
}

function downloadCSV(filename, rows) {
    let content = "\uFEFF" + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join("\r\n");
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = filename;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
}

function exportDbToCSV() {
    const rows = [["Инв. №", "Категория", "Наименование", "SN", "Статус"]];
    Object.values(window.EQUIPMENT_DB || {}).forEach(i => rows.push([i.inv, i.category, i.name, i.sn, i.status]));
    downloadCSV(`MTB_DB_${new Date().toISOString().slice(0,10)}.csv`, rows);
}

function exportActsToCSV() {
    const rows = [["№", "Дата", "Возврат", "Статус", "Компетенция", "Получатель", "Контакты", "Предметы"]];
    getActsHistory().forEach(a => rows.push([a.num, a.date, a.returnDate, getActStatus(a), a.comp, a.participant, a.contact, a.items.map(i=>i.inv).join(', ')]));
    downloadCSV(`Acts_Registry_${new Date().toISOString().slice(0,10)}.csv`, rows);
}

function exportCallSheetToCSV() {
    const cs = collectCsData();
    const rows = [["Проект", cs.projectName], ["Дата", cs.date], ["Город", cs.city], []];
    rows.push(["Тайминг", "Событие"]);
    cs.milestones.forEach(m => rows.push([m.time, m.event]));
    downloadCSV(`CallSheet_${cs.projectName}.csv`, rows);
}

async function downloadActWord() {
    const actData = collectActData();
    if (!actData) return;
    if (!confirmBusyEquipmentIssue(actData)) return;
    try {
        actData.num = await reserveNextActNumber();
    } catch (e) {
        alert('Не удалось получить уникальный номер накладной. Проверьте интернет и повторите попытку.');
        console.error('Ошибка резервирования номера накладной:', e);
        return;
    }

    preparePrintArea(actData);
    const printAreaEl = document.getElementById('act-print-area');
    if (!printAreaEl) {
        alert('Ошибка: область печати акта не найдена.');
        return;
    }

    const printAreaHtml = printAreaEl.innerHTML;
    const htmlContent = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/1999/xlink'>
        <head><meta charset='utf-8'><title>Акт № ${actData.num}</title>
        <style>body { font-family: Arial, sans-serif; color: #000; font-size: 10pt; line-height: 1.3; } table.act-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; } table.act-table th, table.act-table td { border: 1px solid #000; padding: 4px 6px; font-size: 9pt; text-align: center; } table.act-table th { background-color: #f2f2f2; font-weight: bold; } .act-header { text-align: center; font-weight: bold; font-size: 12pt; margin-bottom: 15px; } .rules-block { font-size: 8.5pt; margin-bottom: 10px; } .signatures-grid { width: 100%; margin-top: 15px; border-collapse: collapse; } .signatures-grid td { width: 50%; font-size: 9pt; padding: 5px 0; vertical-align: top; }</style></head>
        <body>${printAreaHtml}</body></html>
    `;
    
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); 
    link.href = url; 
    link.download = `Akt_${actData.num}.doc`;
    document.body.appendChild(link); 
    link.click(); 
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function confirmBusyEquipmentIssue(act) {
    const busyItems = (act.items || []).map(item => {
        const equipment = window.EQUIPMENT_DB?.[String(item.inv).trim().toUpperCase()];
        if (!equipment) return null;
        const status = String(equipment.status || 'В офисе').trim();
        const isFree = /свобод|офис/i.test(status);
        return isFree ? null : { inv: equipment.inv, name: equipment.name || item.name, status };
    }).filter(Boolean);
    if (!busyItems.length) return true;
    const details = busyItems.map(item => `• ${item.inv} — ${item.name}\n  ${item.status}`).join('\n');
    return confirm(`Внимание: оборудование уже числится на площадке:\n\n${details}\n\nВы действительно хотите оформить повторную выдачу?`);
}


function getAppConfigurationSnapshot() {
    const storage = {};
    Object.values(APP_STORAGE_KEYS).forEach(key => {
        const value = localStorage.getItem(key);
        if (value !== null) {
            try { storage[key] = JSON.parse(value); } catch (error) { storage[key] = value; }
        }
    });
    storage[APP_STORAGE_KEYS.EQUIPMENT_DB] = window.EQUIPMENT_DB || {};
    return {
        format: 'qr-scanner-am-config',
        version: 1,
        exportedAt: new Date().toISOString(),
        storage
    };
}

function exportAppConfiguration() {
    const snapshot = getAppConfigurationSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `QR-scanner-AM-config-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

async function importAppConfiguration(event) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
        const snapshot = JSON.parse(await file.text());
        const storage = snapshot?.storage;
        if (snapshot?.format !== 'qr-scanner-am-config' || snapshot.version !== 1 || !storage || typeof storage !== 'object') {
            throw new Error('Неверный формат файла конфигурации');
        }
        const arrayKeys = [
            APP_STORAGE_KEYS.EMPLOYEES,
            APP_STORAGE_KEYS.VENUES,
            APP_STORAGE_KEYS.SCHEDULE,
            APP_STORAGE_KEYS.CHAMP_CONTACTS,
            APP_STORAGE_KEYS.ACTS_HISTORY,
            APP_STORAGE_KEYS.CS_HISTORY,
            APP_STORAGE_KEYS.CS_TEMPLATES
        ];
        arrayKeys.forEach(key => {
            if (storage[key] !== undefined && !Array.isArray(storage[key])) throw new Error(`Некорректные данные: ${key}`);
        });
        const equipment = storage[APP_STORAGE_KEYS.EQUIPMENT_DB];
        if (equipment !== undefined && (equipment === null || Array.isArray(equipment) || typeof equipment !== 'object')) {
            throw new Error('Некорректная база оборудования');
        }
        if (!confirm('Импорт заменит текущие локальные данные и архивы. Продолжить?')) return;
        Object.entries(storage).forEach(([key, value]) => {
            if (Object.values(APP_STORAGE_KEYS).includes(key)) saveToStore(key, value);
        });
        alert('Конфигурация импортирована. Приложение будет перезагружено.');
        window.location.reload();
    } catch (error) {
        alert(`Не удалось импортировать конфигурацию: ${error.message}`);
    }
}
function downloadCallSheetWord() {
    const cs = collectCsData();
    const conflicts = getCallSheetScheduleConflicts(cs);
    if (conflicts.length && !confirm('Обнаружено наложение смены с расписанием защит. Продолжить экспорт?')) return;
    fillCsPrintArea(cs);
    const printArea = document.getElementById('callsheet-print-area').innerHTML;
    const htmlContent = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/1999/xlink'>
        <head><meta charset='utf-8'><title>Вызывной лист — ${cs.projectName}</title>
        <style>body { font-family: Arial, sans-serif; color: #000; font-size: 9pt; line-height: 1.3; } table.act-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; } table.act-table th, table.act-table td { border: 1px solid #000; padding: 4px 6px; font-size: 8.5pt; text-align: center; } table.act-table th { background-color: #f2f2f2; font-weight: bold; } .cs-print-header { border-bottom: 2px solid #000; padding-bottom: 5px; margin-bottom: 10px; } .cs-print-title { font-size: 14pt; font-weight: bold; text-transform: uppercase; }</style></head>
        <body>${printArea}</body></html>
    `;
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `CallSheet_${cs.projectName.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
}

function onRoleChange(role) {
    const label = document.getElementById('participant-label');
    const container = document.getElementById('participant-container');
    const compLabel = document.getElementById('competence-label');
    const compSel = document.getElementById('competence-select');
    const officeOpt = document.getElementById('office-option');
    if (!label || !container || !compLabel || !compSel) return;
    label.innerText = `ФИО (${role})`;
    if (role === 'Сотрудник') {
        compLabel.innerText = 'Офис';
        document.querySelectorAll('.comp-opt').forEach(o => o.style.display = 'none');
        if (officeOpt) officeOpt.style.display = 'block';
        compSel.value = 'Офис';
        container.innerHTML = `<select id="participant-name" onchange="onEmployeeSelect(this.value)"><option value="">-- Выберите --</option>${EMPLOYEES_LIST.map(e => `<option value="${e.name}">${e.name}</option>`).join('')}</select>`;
    } else {
        compLabel.innerText = 'Компетенция';
        document.querySelectorAll('.comp-opt').forEach(o => o.style.display = 'block');
        if (officeOpt) officeOpt.style.display = 'none';
        if (compSel.value === 'Офис') compSel.selectedIndex = 0;
        container.innerHTML = `<input type="text" id="participant-name" placeholder="Введите ФИО...">`;
    }
}

function onEmployeeSelect(name) {
    const emp = EMPLOYEES_LIST.find(e => e.name === name);
    const input = document.getElementById('contact-input');
    if (emp && emp.phone && input) input.value = formatPhoneNumberStr(emp.phone);
    queueRecipientSuggestion();
}

function onCountryCodeChange() { const i = document.getElementById('contact-input'); if (i) formatPhoneNumber(i); }