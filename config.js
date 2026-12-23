// Настройки подключения к базе ЗИС Барахолки.
// Замените ВСТАВЬТЕ_СЮДА на Publishable key (sb_publishable_...) из Supabase → Settings → API Keys.
window.ZIS_CONFIG = {
  url: "https://api.abisto.by",
  anonKey: "sb_publishable_Uykq4JYZ01U3ghb_O2sLXW_TqXK-tmT",
  ymapsKey: "6889835d-2217-41ce-aec5-e02413673925",   // ключ «JavaScript API и HTTP Геокодер» из developer.tech.yandex.ru — с ним карта объявлений станет Яндекс Картой
  google: true,
  yandex: true,   // включить после настройки функции oauth
  mailru: true
};

/* antibot — ОБЩИЙ для abisto.by, desilvo.by, kepler.by (03.12.2026, ЗАМ). Один и тот же блок на всех сайтах.
   Cloudflare Turnstile (аккаунт primerakc), у каждого сайта свой виджет и ключ: abisto-vhod, desilvo-vhod, kepler-zayavki — ключ выбирается по адресу сайта.
   window.Antibot.token() — окно «Проверка, что вы не робот», возвращает токен.
   Вход Supabase (письма и коды входа, регистрация, сброс пароля) защищается автоматически: токен уходит как captchaToken.
   Нужен https://challenges.cloudflare.com в CSP (script-src, frame-src). Чтобы отключить — удалить этот блок. */
(function(){try{
  if(window.Antibot)return;
  var KEYS={"abisto.by":"0x4AAAAAAGd9vNIbAqrGE_V6","desilvo.by":"0x4AAAAAAGeAQ-_j-b5CbPJj","kepler.by":"0x4AAAAAAGeAY8V02OSyeGqv"};
  var SITEKEY=KEYS[location.hostname.replace(/^www\./,"")]||KEYS["abisto.by"], apiP=null;
  function loadApi(){
    if(window.turnstile)return Promise.resolve();
    if(apiP)return apiP;
    apiP=new Promise(function(res,rej){var s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";s.async=true;s.onload=function(){res()};s.onerror=function(){apiP=null;rej(new Error("captcha_load"))};document.head.appendChild(s)});
    return apiP;
  }
  function token(){return loadApi().then(function(){return new Promise(function(res,rej){
    var ov=document.createElement("div");
    ov.setAttribute("style","position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px");
    var box=document.createElement("div");
    box.setAttribute("style","background:#fff;color:#222;border-radius:12px;padding:20px;max-width:360px;width:100%;text-align:center;font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)");
    box.innerHTML='<div style="margin-bottom:12px;font-weight:600">Проверка, что вы не робот</div><div class="ts-slot" style="display:flex;justify-content:center;min-height:65px"></div><button type="button" style="margin-top:12px;background:none;border:0;color:#0098cc;cursor:pointer;font:inherit">Отмена</button>';
    ov.appendChild(box);document.body.appendChild(ov);
    var done=false,wid=null;
    function close(){try{if(wid!=null)window.turnstile.remove(wid)}catch(e){}ov.remove()}
    box.querySelector("button").onclick=function(){if(done)return;done=true;close();rej(new Error("captcha_cancel"))};
    wid=window.turnstile.render(box.querySelector(".ts-slot"),{sitekey:SITEKEY,language:"ru",
      callback:function(t){if(done)return;done=true;close();res(t)},
      "error-callback":function(){if(done)return;done=true;close();rej(new Error("captcha_error"))}});
  })})}
  function fail(e){var m=(e&&e.message==="captcha_cancel")?"Проверка отменена — ничего не отправлено.":"Не удалось пройти проверку «не робот». Обновите страницу и попробуйте ещё раз.";
    return {data:{user:null,session:null},error:{message:m,name:"CaptchaError",status:400}}}
  function wrapAuth(a){
    if(!a||a.__antibot)return;
    ["signInWithOtp","signUp","signInWithPassword"].forEach(function(n){
      if(typeof a[n]!=="function")return;var f=a[n].bind(a);
      a[n]=function(p){return token().then(function(t){p=Object.assign({},p);p.options=Object.assign({},p.options,{captchaToken:t});return f(p)},fail)};
    });
    if(typeof a.resetPasswordForEmail==="function"){var rp=a.resetPasswordForEmail.bind(a);
      a.resetPasswordForEmail=function(em,o){return token().then(function(t){return rp(em,Object.assign({},o,{captchaToken:t}))},fail)};}
    a.__antibot=1;
  }
  function patchLib(lib){
    if(!lib||lib.__antibot||typeof lib.createClient!=="function")return false;
    var orig=lib.createClient;
    lib.createClient=function(){var c=orig.apply(this,arguments);try{wrapAuth(c.auth)}catch(e){}return c};
    lib.__antibot=1;return true;
  }
  window.Antibot={siteKey:SITEKEY,token:token};
  if(!patchLib(window.supabase)){
    var real=window.supabase;
    try{Object.defineProperty(window,"supabase",{configurable:true,enumerable:true,
      get:function(){if(real&&!real.__antibot)patchLib(real);return real},
      set:function(v){real=v}})}catch(e){}
  }
}catch(e){}})();

/* addons (27.11.2026): крупные карточки + галерея. Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/addons.css?v=4";document.head.appendChild(l);var s=document.createElement("script");s.src="/addons.js?v=5";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* search-fix (27.11.2026): поиск и фильтры — адрес с фильтрами, числа, раскладка. Чтобы отключить — удалить этот блок. */
(function(){try{var s=document.createElement("script");s.src="/search-fix.js?v=3";document.head.appendChild(s)}catch(e){}})();

/* cats-fix (27.11.2026): плитки категорий на главной — ровная сетка в 2 ряда. Чтобы отключить — удалить этот блок. */
(function(){try{var s=document.createElement("script");s.src="/cats-fix.js?v=2";document.head.appendChild(s)}catch(e){}})();

/* mobile-search (28.11.2026): поиск на всю ширину на телефоне + закрытие фильтров + «Сбросить всё». Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/mobile-search.css?v=2";document.head.appendChild(l);var s=document.createElement("script");s.src="/mobile-search.js?v=3";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* kufar-ad (29.11.2026): страница объявления как на Куфаре — галерея-лента со свайпом, счётчик, сердечко на фото, «Купить с доставкой». Заменяет kufar-gallery.css. Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/kufar-ad.css?v=12";document.head.appendChild(l);var s=document.createElement("script");s.src="/kufar-ad.js?v=13";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* qa-fix (27.11.2026): замечания проверки. Чтобы отключить — удалить этот блок. */
(function(){try{var l=document.createElement("link");l.rel="stylesheet";l.href="/qa-fix.css?v=1";document.head.appendChild(l);var s=document.createElement("script");s.src="/qa-fix.js?v=1";s.defer=true;document.head.appendChild(s)}catch(e){}})();

/* combo (02.12.2026, как на desilvo.by): города и длинные списки — набор с подсказками, «Введите город». Чтобы отключить — удалить этот блок. */
document.addEventListener("DOMContentLoaded",function(){var s=document.createElement("script");s.src="/combo.js?v=1";document.head.appendChild(s)});

/* balance (12.12.2026): бонусный баланс и оплата продвижения с баланса (balance.js, sql/balance.sql). Чтобы отключить — удалить этот блок. */
document.addEventListener("DOMContentLoaded",function(){var s=document.createElement("script");s.src="/balance.js?v=1";document.head.appendChild(s)});
