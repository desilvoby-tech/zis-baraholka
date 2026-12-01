// Настройки подключения к базе ЗИС Барахолки.
// Замените ВСТАВЬТЕ_СЮДА на Publishable key (sb_publishable_...) из Supabase → Settings → API Keys.
window.ZIS_CONFIG = {
  url: "https://api.abisto.by",
  anonKey: "sb_publishable_Uykq4JYZ01U3ghb_O2sLXW_TqXK-tmT",
  ymapsKey: "6889835d-2217-41ce-aec5-e02413673925",   // ключ «JavaScript API и HTTP Геокодер» из developer.tech.yandex.ru — с ним карта объявлений станет Яндекс Картой
  google: true,
  yandex: true,   // включить после настройки функции oauth
  mailru: true,
  subdomains: false   // true — после подключения re.abisto.by, auto.abisto.by, uslugi.abisto.by (tools/subdomains.sh)
};

/* addons (27.11.2026): крупные карточки + галерея. Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/addons.css?v=4";document.head.appendChild(l);var s=document.createElement("script");s.src="/addons.js?v=5";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* search-fix (27.11.2026): поиск и фильтры — адрес с фильтрами, числа, раскладка. Чтобы отключить — удалить этот блок. */
(function(){try{var s=document.createElement("script");s.src="/search-fix.js?v=3";document.head.appendChild(s)}catch(e){}})();

/* cats-fix (27.11.2026): плитки категорий на главной — ровная сетка в 2 ряда. Чтобы отключить — удалить этот блок. */
(function(){try{var s=document.createElement("script");s.src="/cats-fix.js?v=2";document.head.appendChild(s)}catch(e){}})();

/* mobile-search (28.11.2026): поиск на всю ширину на телефоне + закрытие фильтров + «Сбросить всё». Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/mobile-search.css?v=2";document.head.appendChild(l);var s=document.createElement("script");s.src="/mobile-search.js?v=2";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* kufar-ad (29.11.2026): страница объявления как на Куфаре — галерея-лента со свайпом, счётчик, сердечко на фото, «Купить с доставкой». Заменяет kufar-gallery.css. Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/kufar-ad.css?v=12";document.head.appendChild(l);var s=document.createElement("script");s.src="/kufar-ad.js?v=11";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* qa-fix (27.11.2026): замечания проверки. Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/qa-fix.css?v=1";document.head.appendChild(l);var s=document.createElement("script");s.src="/qa-fix.js?v=1";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* combo (02.12.2026, как на desilvo.by): города и длинные списки — набор с подсказками, «Введите город». Чтобы отключить — удалить этот блок. */
document.addEventListener("DOMContentLoaded",function(){var s=document.createElement("script");s.src="/combo.js?v=1";document.head.appendChild(s)});
