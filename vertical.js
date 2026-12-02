/* vertical.js (02.12.2026): отдельные разделы «как на Куфаре» — Недвижимость, Авто, Услуги.
   Адреса: abisto.by/nedvizhimost, abisto.by/avto, abisto.by/uslugi (страницы-обёртки грузят тот же сайт).
   Старые адреса #re, #auto, #uslugi перенаправляются туда.
   Поиск с этих страниц ведёт в обычную выдачу Абисто с фильтрами раздела. Отключить — удалить блок vertical в config.js. */
(function(){
  if(window.__vert)return;window.__vert=1;
  var VERTS={
    re:{cat:"realty",name:"Недвижимость",host:"re"},
    auto:{cat:"auto",name:"Авто",host:"auto"},
    uslugi:{cat:"services",name:"Услуги",host:"uslugi"}
  };
  var CFGV=(window.ZIS_CONFIG||{});
  var BACK='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
  var PIN='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var MAPI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>';
  /* 02.12.2026: без поддоменов — разделы по адресам abisto.by/nedvizhimost, /avto, /uslugi */
  var PATHS={re:"/nedvizhimost",auto:"/avto",uslugi:"/uslugi"};
  var pth=location.pathname.replace(/\.html$/,"").replace(/\/$/,"");
  var HOSTV="";for(var k0 in PATHS)if(PATHS[k0]===pth)HOSTV=k0;
  var listMode=false;       /* true — показываем выдачу, а не страницу раздела */
  function E(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function urlOf(k){return PATHS[k]}
  function mainUrl(){return "/"}
  function hashV(){var h=location.hash.replace(/^#/,"");return VERTS[h]?h:""}
  function curV(){return hashV()||HOSTV}

  /* ---------- верхняя полоса и логотип ---------- */
  function topLinks(){
    var nav=document.querySelector(".tb-links");if(!nav||nav.dataset.vt)return;nav.dataset.vt="1";
    var map={realty:"re",auto:"auto",services:"uslugi"};
    [].forEach.call(nav.querySelectorAll("a[data-topcat]"),function(a){var k=map[a.dataset.topcat];if(!k)return;a.removeAttribute("data-topcat");a.href=urlOf(k);a.dataset.vlink=k});
    if(HOSTV){var m=document.createElement("a");m.href=mainUrl();m.textContent="Главная Абисто";m.style.fontWeight="700";nav.insertBefore(m,nav.firstChild)}
  }
  function markTop(){var v=curV();[].forEach.call(document.querySelectorAll("[data-vlink]"),function(a){a.classList.toggle("v-on",a.dataset.vlink===v)})}
  function logoName(){
    if(!HOSTV)return;var t=document.querySelector(".logo .logo-txt");if(!t||t.dataset.v)return;t.dataset.v="1";
    t.innerHTML='Abisto <span class="v-name">'+E(VERTS[HOSTV].name)+'</span><small>'+(HOSTV==="re"?"Недвижимость по Беларуси":HOSTV==="auto"?"Авто по Беларуси":"Специалисты по Беларуси")+'</small>';
  }

  /* ---------- общие кусочки ---------- */
  var IC={search:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    filt:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>'};
  function cityOpts(sel){return typeof allCityOptions==="function"?allCityOptions(sel).replace("Введите город","Вся Беларусь"):'<option value="">Вся Беларусь</option>'}
  function geoCity(){try{var g=GEO.get();return g&&!g.skip&&g.city?g.city:""}catch(e){return ""}}
  function opts(list,ph,sel){return '<option value="">'+E(ph)+'</option>'+list.map(function(o){var v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return '<option value="'+E(v)+'"'+(String(v)===String(sel||"")?" selected":"")+'>'+E(l)+'</option>'}).join("")}
  function fieldO(cat,k){var c=CAT[cat];var f=c&&c.fields.find(function(x){return x.k===k});return f&&f.o||[]}
  function setCity(st,city){if(!city)return;st.city=city;st.region=regionOfCity(city)||"";if(st.region==="Минск")st.city="Минск"}
  /* применить фильтры и перейти в выдачу */
  function go(st){listMode=true;S=st;try{var q=$("#q");if(q)q.value=st.q||""}catch(e){}if(location.hash&&location.hash!=="#")location.hash="#";else goHome();scrollTo(0,0)}
  var cntT=0;
  function plural(n){var a=n%10,b=n%100;return a===1&&b!==11?"объявление":a>=2&&a<=4&&(b<10||b>=20)?"объявления":"объявлений"}
  function count(st,el,el2){clearTimeout(cntT);cntT=setTimeout(async function(){try{var r=await search(st,0,1),n=r.total||0;if(el&&el.isConnected)el.textContent="Показать ("+n.toLocaleString("ru")+")";if(el2&&el2.isConnected)el2.textContent="Показать "+n.toLocaleString("ru")+" "+plural(n)}catch(e){}},250)}
  /* плитка как на главной: название сверху слева, картинка снизу справа */
  function vt(attrs,title,img,svg,bg){return '<a href="#" class="vt2" '+attrs+(bg?' style="background:'+bg+'"':"")+'><span class="t">'+title+'</span>'+(img?'<img class="ph" src="'+img+'" alt="" loading="lazy">':svg?'<svg class="ph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg>':"")+'</a>'}
  var AUTO_BG="#EFE7DD";
  async function fresh(cat,box,list){try{var r=await search(Object.assign(freshFilters(),{cat:cat}),0,12);if(!box.isConnected)return;box.innerHTML=r.items.length?grid(r.items,!!list):'<p class="note">Пока нет объявлений — подайте первое!</p>'}catch(e){box.innerHTML=""}}

  /* ---------- НЕДВИЖИМОСТЬ ---------- */
  var RE={deal:"Продажа",sub:"Квартиры",city:"",max:"",min:"",rooms:"",q:""};
  function reState(){var st=freshFilters();st.cat="realty";st.sub=RE.sub||"";if(RE.deal&&RE.deal!=="Продажа")st.eq={deal:RE.deal};/* «Купить» — без фильтра: у многих старых объявлений тип сделки не указан */setCity(st,RE.city);if(RE.max)st.max=RE.max;if(RE.min)st.min=RE.min;
    if(RE.rooms){if(RE.rooms==="5")st.nmin={rooms:"5"};else{st.nmin={rooms:RE.rooms};st.nmax={rooms:RE.rooms}}}st.q=RE.q||"";return st}
  function renderRe(){
    RE.city=RE.city||geoCity();
    var subs=CAT.realty.subs.filter(function(x){return x!=="Новостройки"||RE.deal==="Продажа"});
    view().innerHTML='<div class="vpage vre">'
     +'<section class="vhero"><div class="vh-in"><h1>Абисто — недвижимость</h1><p class="vh-sub">Квартиры, дома и участки по всей Беларуси — от собственников и агентств</p>'
     +'<div class="vtabs">'+[["Продажа","Купить"],["Долгосрочная аренда","Снять"],["Посуточно","Посуточно"]].map(function(t){return '<button type="button" data-redeal="'+E(t[0])+'" class="'+(RE.deal===t[0]?"on":"")+'">'+t[1]+'</button>'}).join("")+'</div>'
     +'<div class="vbox"><div class="vrow">'
     +'<label class="vf vf-city"><select id="reCity" aria-label="Город">'+cityOpts(RE.city)+'</select></label>'
     +'<label class="vf"><select id="reSub" data-nocombo aria-label="Тип">'+opts(subs,"Любой тип",RE.sub)+'</select></label>'
     +'<label class="vf"><select id="reMax" data-nocombo aria-label="Цена">'+opts(RE.deal==="Продажа"?[["50000","до 50 000 ƃ"],["100000","до 100 000 ƃ"],["150000","до 150 000 ƃ"],["200000","до 200 000 ƃ"],["300000","до 300 000 ƃ"],["500000","до 500 000 ƃ"]]:[["300","до 300 ƃ"],["600","до 600 ƃ"],["1000","до 1 000 ƃ"],["1500","до 1 500 ƃ"],["2500","до 2 500 ƃ"]],"Цена",RE.max)+'</select></label>'
     +'<label class="vf"><select id="reRooms" data-nocombo aria-label="Комнат">'+opts([["1","1 комната"],["2","2 комнаты"],["3","3 комнаты"],["4","4 комнаты"],["5","5+ комнат"]],"Комнат",RE.rooms)+'</select></label>'
     +'<label class="vf vf-q">'+IC.search+'<input id="reQ" placeholder="Район, улица, дом" value="'+E(RE.q)+'"></label>'
     +'<button type="button" class="vbtn2" id="reFilt">'+IC.filt+' Фильтры</button></div>'
     +'<div class="vrow2"><div class="vchips">'+["1-комнатные","2-комнатные","3-комнатные","Дома, коттеджи","Участки","Гаражи и стоянки"].map(function(x){return '<button type="button" data-rechip="'+E(x)+'">'+E(x)+'</button>'}).join("")+'</div><button type="button" class="vbtn" id="reGo">Показать</button></div></div>'
     +'</div></section>'
     /* телефон — как в приложении Куфара */
     +'<div class="vm-only"><div class="vm-top"><a href="/" class="vm-back" aria-label="На главную">'+BACK+'</a><h1>Недвижимость</h1><button type="button" class="vm-flt" id="reFiltM" aria-label="Фильтры">'+IC.filt+'</button></div>'
     +'<div class="vm-box"><label class="vm-city">'+PIN+'<select id="reCityM" aria-label="Город">'+cityOpts(RE.city)+'</select></label>'
     +'<label class="vm-f"><select id="reDealM" data-nocombo aria-label="Тип сделки">'+opts([["Продажа","Купить"],["Долгосрочная аренда","Снять"],["Посуточно","Посуточно"]],"Купить",RE.deal).replace('<option value="">Купить</option>',"")+'</select></label>'
     +'<div class="vm-2"><label class="vm-f"><select id="reSubM" data-nocombo aria-label="Тип">'+opts(subs,"Любой тип",RE.sub)+'</select></label><label class="vm-f"><select id="reRoomsM" data-nocombo aria-label="Комнат">'+opts([["1","1 комната"],["2","2 комнаты"],["3","3 комнаты"],["4","4 комнаты"],["5","5+ комнат"]],"Комнат",RE.rooms)+'</select></label></div>'
     +'<div class="vm-price"><input id="reMinM" inputmode="numeric" placeholder="от" value="'+E(RE.min)+'"><input id="reMaxM" inputmode="numeric" placeholder="до" value="'+E(RE.max)+'"><span>ƃ</span></div>'
     +'<button type="button" class="vm-go" id="reGoM">Показать</button><button type="button" class="vm-map" id="reMapM">'+MAPI+' Смотреть на карте</button></div></div>'
     +'<a class="vsave" href="#favs"><span class="vsave-ph">'+["realty","home","furniture"].map(function(x){return '<img src="/img/cats/'+x+'.webp" alt="">'}).join("")+'</span><span>Сохраняйте поиски и узнавайте первыми про новые объявления</span><b>›</b></a>'
     +'<section class="vsec"><h2>Популярные категории</h2><div class="vt2grid">'
     +vt('data-repop="Продажа|Новостройки"',"Новостройки","",'<path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-6h6v6M9 11h1M14 11h1"/>')
     +vt('data-repop="Продажа|Квартиры"',"Покупка квартиры","/img/cats/realty.webp")
     +vt('data-repop="Продажа|Дома, коттеджи"',"Покупка дома","",'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>')
     +vt('data-repop="Долгосрочная аренда|Квартиры"',"Аренда квартиры","/img/cats/furniture.webp")
     +vt('data-repop="Посуточно|"',"Жильё посуточно","",'<rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v6M15 11v6"/>')
     +'</div></section>'
     +'<section class="vsec"><h2>Свежие объявления</h2><div id="vFresh">'+loadingBlock()+'</div></section>'
     +'<section class="vsec vlinks"><h2>Недвижимость по городам</h2><div class="vcols">'
     +[["Продажа","Купить квартиру"],["Долгосрочная аренда","Снять квартиру"],["Посуточно","Квартиры на сутки"]].map(function(d){return '<div><h3>'+d[1]+'</h3>'+["Минск","Гомель","Брест","Витебск","Гродно","Могилёв"].map(function(c){return '<a href="#" data-relink="'+E(d[0])+'|'+E(c)+'">'+d[1]+' в '+E(inCity(c))+'</a>'}).join("")+'</div>'}).join("")
     +'</div></section></div>';
    var upd=function(){count(reState(),$("#reGo"),$("#reGoM"))};upd();
    var sync=function(id,k){var el=$(id);if(el)el.onchange=el.oninput=function(){RE[k]=el.value;if(k==="deal"){RE.max="";renderRe();return}upd()}};
    sync("#reCityM","city");sync("#reDealM","deal");sync("#reSubM","sub");sync("#reRoomsM","rooms");sync("#reMinM","min");sync("#reMaxM","max");
    $("#reGoM").onclick=function(){go(reState())};
    $("#reFiltM").onclick=function(){filtersOpen=true;go(reState())};
    $("#reMapM").onclick=function(){try{layoutMode="map"}catch(e){}go(reState())};
    view().querySelectorAll("[data-repop]").forEach(function(a){a.onclick=function(e){e.preventDefault();var p=a.dataset.repop.split("|");RE.deal=p[0];RE.sub=p[1];RE.rooms="";RE.min="";RE.max="";go(reState())}});
    $("#reCity").onchange=function(e){RE.city=e.target.value;upd()};
    $("#reSub").onchange=function(e){RE.sub=e.target.value;upd()};
    $("#reMax").onchange=function(e){RE.max=e.target.value;upd()};
    $("#reRooms").onchange=function(e){RE.rooms=e.target.value;upd()};
    $("#reQ").oninput=function(e){RE.q=e.target.value;upd()};
    $("#reQ").onkeydown=function(e){if(e.key==="Enter")go(reState())};
    $("#reGo").onclick=function(){go(reState())};
    $("#reFilt").onclick=function(){filtersOpen=true;go(reState())};
    view().querySelectorAll("[data-redeal]").forEach(function(b){b.onclick=function(){RE.deal=b.dataset.redeal;RE.max="";if(RE.deal!=="Продажа"&&RE.sub==="Новостройки")RE.sub="Квартиры";renderRe()}});
    view().querySelectorAll("[data-rechip]").forEach(function(b){b.onclick=function(){var x=b.dataset.rechip,m=x.match(/^(\d)-/);if(m){RE.sub="Квартиры";RE.rooms=m[1]}else{RE.sub=x;RE.rooms=""}go(reState())}});
    view().querySelectorAll("[data-relink]").forEach(function(a){a.onclick=function(e){e.preventDefault();var p=a.dataset.relink.split("|");RE.deal=p[0];RE.sub="Квартиры";RE.city=p[1];RE.rooms="";RE.max="";go(reState())}});
    fresh("realty",$("#vFresh"));
  }
  function inCity(c){return {"Минск":"Минске","Гомель":"Гомеле","Брест":"Бресте","Витебск":"Витебске","Гродно":"Гродно","Могилёв":"Могилёве"}[c]||c}

  /* ---------- АВТО ---------- */
  var AU={brand:"",max:"",yfrom:"",mmax:"",fuel:"",vol:"",gear:"",body:"",drive:"",city:""};
  var AUTO_TILES=["Легковые авто","Запчасти","Услуги для авто","Грузовики и автобусы","Мототехника","Сельхозтехника","Спецтехника","Прицепы","Водный транспорт","Аксессуары","Шины, диски","Инструмент, оборудование","Автохимия и автомасла"];
  var AUTO_IMG={"Легковые авто":"legkovye","Запчасти":"zapchasti","Услуги для авто":"uslugi","Грузовики и автобусы":"gruzoviki","Мототехника":"moto","Сельхозтехника":"selhoz","Спецтехника":"spec","Прицепы":"pricepy","Водный транспорт":"vodnyy","Аксессуары":"aksessuary","Шины, диски":"shiny","Инструмент, оборудование":"instrument","Автохимия и автомасла":"avtohimiya"};
  var AUTO_IC={"Легковые авто":'<path d="M5 16l1.5-5h11L19 16"/><rect x="3" y="16" width="18" height="3" rx="1"/><circle cx="7" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    "Запчасти":'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    "Услуги для авто":'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    "Грузовики и автобусы":'<rect x="2" y="6" width="12" height="10"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    "Мототехника":'<circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M5 17l4-7h5l3 7M12 10l2-4h3"/>',
    "Сельхозтехника":'<circle cx="7" cy="16" r="4"/><circle cx="18" cy="17" r="3"/><path d="M7 12V6h6l2 6M11 6v6M15 12h5v5"/>',
    "Спецтехника":'<path d="M3 17h11v-5H8l-2 5"/><circle cx="6" cy="19" r="1.5"/><circle cx="12" cy="19" r="1.5"/><path d="M14 13l5-6 2 2-4 6"/><path d="M19 7l2-2"/>',
    "Прицепы":'<rect x="3" y="7" width="13" height="8" rx="1"/><circle cx="9" cy="18" r="2"/><path d="M16 13h5"/>',
    "Водный транспорт":'<path d="M3 15h18l-3 4H6z"/><path d="M12 15V4l6 8h-6"/><path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/>',
    "Аксессуары":'<rect x="5" y="4" width="14" height="10" rx="2"/><path d="M12 14v3M8 20h8"/>',
    "Инструмент, оборудование":'<path d="M3 21l6-6M14 4l6 6-3 3-6-6zM9 15l-3-3 5-5 3 3"/>',
    "Автохимия и автомасла":'<path d="M8 3h5v3h3l3 3v12H6V9l2-2z"/><path d="M10 13h6"/>',
    "Шины, диски":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'};
  function auState(){var st=freshFilters();st.cat="auto";st.sub="Легковые авто";var eq={};["brand","fuel","gear","body","drive"].forEach(function(k){if(AU[k])eq[k]=AU[k]});st.eq=eq;
    if(AU.max)st.max=AU.max;if(AU.yfrom)st.nmin={year:AU.yfrom};if(AU.mmax)st.nmax={mileage:AU.mmax};if(AU.vol){st.nmin=Object.assign(st.nmin||{},{volume:AU.vol})}setCity(st,AU.city);return st}
  function renderAuto(){
    var years=[];for(var y=new Date().getFullYear();y>=1990;y--)years.push([String(y),"с "+y]);
    var brands=fieldO("auto","brand").filter(function(b){return b!=="Другая"});
    var POP=["Audi","BMW","Chevrolet","Citroen","Fiat","Ford","Geely","Hyundai","Kia","Lada (ВАЗ)","Mazda","Mercedes-Benz","Nissan","Opel","Peugeot","Renault","Skoda","Toyota","Volkswagen","Volvo"];
    view().innerHTML='<div class="vpage vauto">'
     +'<div class="vsubnav">'+AUTO_TILES.map(function(x){return '<a href="#" data-ausub="'+E(x)+'">'+E(x)+'</a>'}).join("")+'</div>'
     +'<div class="vm-only"><h1 class="vm-h1">Авто и запчасти</h1></div>'
     +'<section class="vt2grid vt2auto">'+vt('data-ausub="Легковые авто"',"Легковые авто","/img/auto/legkovye.webp?v=2","",AUTO_BG)+vt('data-aunew="1"',"Новые авто","/img/auto/legkovye.webp?v=2","",AUTO_BG)+AUTO_TILES.slice(1).map(function(x){return vt('data-ausub="'+E(x)+'"',E(x),AUTO_IMG[x]?"/img/auto/"+AUTO_IMG[x]+".webp?v=2":"","",AUTO_BG)}).join("")+vt('data-auall="1"',"Все категории →","","",AUTO_BG)+'</section>'
     +'<section class="vm-only vm-box vm-ausearch"><h2>Поиск авто</h2><label class="vm-f"><select id="auBrandM" aria-label="Марка">'+opts(fieldO("auto","brand").filter(function(b){return b!=="Другая"}),"Марка, модель",AU.brand)+'</select></label><button type="button" class="vlink" id="auMoreM">Все параметры</button><button type="button" class="vm-go" id="auGoM">Показать</button></section>'
     +'<section class="vsec"><h2>Популярные марки авто</h2><div class="vbrands">'+POP.map(function(b){return '<a href="#" data-aubrand="'+E(b)+'">'+E(b)+' <span class="cnt" data-bcnt="'+E(b)+'"></span></a>'}).join("")+'</div></section>'
     +'<section class="vsec"><h2>Поиск авто</h2><div class="vsearch">'
     +'<div class="vgrid">'
     +sel("auBrand","brand",brands,"Марка",AU.brand)
     +sel("auMax","max",[["5000","до 5 000 ƃ"],["10000","до 10 000 ƃ"],["20000","до 20 000 ƃ"],["30000","до 30 000 ƃ"],["50000","до 50 000 ƃ"],["80000","до 80 000 ƃ"],["120000","до 120 000 ƃ"]],"Цена",AU.max)
     +sel("auYear","yfrom",years,"Год",AU.yfrom)
     +sel("auMil","mmax",[["50000","до 50 000 км"],["100000","до 100 000 км"],["150000","до 150 000 км"],["200000","до 200 000 км"],["300000","до 300 000 км"]],"Пробег, км",AU.mmax)
     +sel("auFuel","fuel",fieldO("auto","fuel"),"Тип двигателя",AU.fuel)
     +sel("auVol","vol",[["1","от 1.0 л"],["1.4","от 1.4 л"],["1.6","от 1.6 л"],["2","от 2.0 л"],["2.5","от 2.5 л"],["3","от 3.0 л"]],"Объём, л",AU.vol)
     +sel("auGear","gear",fieldO("auto","gear"),"Коробка передач",AU.gear)
     +sel("auBody","body",fieldO("auto","body"),"Тип кузова",AU.body)
     +sel("auDrive","drive",fieldO("auto","drive"),"Привод",AU.drive)
     +'<label class="vf"><select id="auCity" aria-label="Город">'+cityOpts(AU.city)+'</select></label>'
     +'</div><div class="vrow2"><button type="button" class="vlink" id="auMore">Больше фильтров</button><button type="button" class="vlink" id="auReset">Сбросить фильтры ×</button><span style="flex:1"></span><button type="button" class="vbtn" id="auGo">Показать</button></div></div></section>'
     +'<section class="vsec"><h2>Свежие объявления</h2><div id="vFresh">'+loadingBlock()+'</div></section></div>';
    function tile(x){var im=AUTO_IMG[x];return '<a href="#" class="vtile" data-ausub="'+E(x)+'"><span>'+E(x)+'</span>'+(im?'<img src="/img/auto/'+im+'.webp?v=2" alt="" loading="lazy" width="256" height="256">':(AUTO_IC[x]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+AUTO_IC[x]+'</svg>':""))+'</a>'}
    function sel(id,k,list,ph,v){return '<label class="vf"><select id="'+id+'" data-auk="'+k+'" data-nocombo aria-label="'+E(ph)+'">'+opts(list,ph,v)+'</select></label>'}
    var upd=function(){count(auState(),$("#auGo"),$("#auGoM"))};upd();
    $("#auBrandM").onchange=function(e){AU.brand=e.target.value;var b=$("#auBrand");if(b)b.value=AU.brand;upd()};
    $("#auGoM").onclick=function(){go(auState())};$("#auMoreM").onclick=function(){filtersOpen=true;go(auState())};
    var an=view().querySelector("[data-aunew]");if(an)an.onclick=function(e){e.preventDefault();var st=freshFilters();st.cat="auto";st.sub="Легковые авто";st.cond="new";go(st)};
    var aa=view().querySelector("[data-auall]");if(aa)aa.onclick=function(e){e.preventDefault();e.stopPropagation();openMega("auto")};
    view().querySelectorAll("[data-auk]").forEach(function(s){s.onchange=function(){AU[s.dataset.auk]=s.value;upd()}});
    $("#auCity").onchange=function(e){AU.city=e.target.value;upd()};
    $("#auGo").onclick=function(){go(auState())};
    $("#auMore").onclick=function(){filtersOpen=true;go(auState())};
    $("#auReset").onclick=function(){for(var k in AU)AU[k]="";renderAuto()};
    view().querySelectorAll("[data-ausub]").forEach(function(a){a.onclick=function(e){e.preventDefault();var st=freshFilters();st.cat="auto";st.sub=a.dataset.ausub;if(st.sub==="Услуги для авто"){st.cat="services"}go(st)}});
    view().querySelectorAll("[data-aubrand]").forEach(function(a){a.onclick=function(e){e.preventDefault();var st=freshFilters();st.cat="auto";st.sub="Легковые авто";st.eq={brand:a.dataset.aubrand};go(st)}});
    /* количество по маркам — по одной быстрой выборке на марку, без задержки страницы */
    POP.forEach(function(b,i){setTimeout(async function(){try{var st=freshFilters();st.cat="auto";st.sub="Легковые авто";st.eq={brand:b};var r=await search(st,0,1);var el=document.querySelector('[data-bcnt="'+b.replace(/"/g,'\\"')+'"]');if(el&&r.total)el.textContent=r.total}catch(e){}},150*i)});
    fresh("auto",$("#vFresh"));
  }

  /* ---------- УСЛУГИ ---------- */
  var SV={q:"",city:"",max:""};
  var SV_TOP=[["Ремонт квартиры, дома",'<path d="M4 20h16M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/>'],["Строительные работы",'<path d="M2 18h20M4 18a8 8 0 0 1 16 0M12 6v4M9 7l1 3M15 7l-1 3"/>'],["Услуги для авто",AUTO_IC["Услуги для авто"]],["Грузоперевозки",AUTO_IC["Грузовики и автобусы"]],["Красота",'<path d="M12 3c3 3 5 6 5 9a5 5 0 0 1-10 0c0-3 2-6 5-9z"/>'],["Сад, благоустройство",'<path d="M12 22V12M12 12C7 12 5 8 5 4c4 0 7 2 7 8zM12 12c5 0 7-4 7-8-4 0-7 2-7 8z"/>'],["Бытовые услуги",'<path d="M3 21l7-7M14 3l7 7-4 4-7-7zM10 7l7 7"/>']];
  function svState(){var st=freshFilters();st.cat="services";st.q=SV.q||"";setCity(st,SV.city);if(SV.max)st.max=SV.max;return st}
  function renderSv(){
    SV.city=SV.city||geoCity();
    view().innerHTML='<div class="vpage vsv">'
     +'<section class="vhero vhero-sv"><div class="vh-in"><h1>Абисто Услуги</h1><p class="vh-sub">Найдите специалиста для любой задачи</p>'
     +'<div class="vsvbox"><label class="vsvf vsvf-q"><span>Что нужно сделать?</span><input id="svQ" placeholder="Например, поменять резину" value="'+E(SV.q)+'"></label>'
     +'<label class="vsvf"><span>Где?</span><select id="svCity">'+cityOpts(SV.city)+'</select></label>'
     +'<label class="vsvf"><span>Бюджет, до</span><select id="svMax" data-nocombo>'+opts([["50","50 ƃ"],["100","100 ƃ"],["300","300 ƃ"],["500","500 ƃ"],["1000","1 000 ƃ"]],"Любой",SV.max)+'</select></label>'
     +'<button type="button" class="vbtn" id="svGo">'+IC.search+' Найти мастера</button></div>'
     +'<p class="vh-note"><a href="#post">Разместите объявление</a>, если вы сами специалист и готовы помогать</p></div></section>'
     +'<section class="vt2grid">'+SV_TOP.map(function(x){return vt('data-svsub="'+E(x[0])+'"',E(x[0]),x[0]==="Услуги для авто"?"/img/auto/uslugi.webp?v=2":"",x[1],x[0]==="Услуги для авто"?AUTO_BG:"")}).join("")+'<a href="#" class="vt2" id="svAll"><span class="t">Все услуги →</span></a></section>'
     +'<div class="vsvcols"><section class="vsec"><h2>Свежие объявления в Услугах</h2><div id="vFresh">'+loadingBlock()+'</div></section>'
     +'<aside class="vsec vpop"><h2>Популярные запросы</h2>'+["Переезды и грузчики","Репетитор по математике","Репетитор по английскому языку","Маникюр","Мастер на час","Ремонт стиральных машин","Сантехник","Электрик","Уборка квартир","Ремонт телефонов"].map(function(x){return '<button type="button" data-svq="'+E(x)+'">'+E(x)+'</button>'}).join("")+'</aside></div></div>';
    $("#svQ").oninput=function(e){SV.q=e.target.value};
    $("#svQ").onkeydown=function(e){if(e.key==="Enter")go(svState())};
    $("#svCity").onchange=function(e){SV.city=e.target.value};
    $("#svMax").onchange=function(e){SV.max=e.target.value};
    $("#svGo").onclick=function(){go(svState())};
    $("#svAll").onclick=function(e){e.preventDefault();e.stopPropagation();openMega("services")};
    view().querySelectorAll("[data-svsub]").forEach(function(a){a.onclick=function(e){e.preventDefault();var st=svState();st.q="";st.sub=a.dataset.svsub;go(st)}});
    view().querySelectorAll("[data-svq]").forEach(function(b){b.onclick=function(){SV.q=b.dataset.svq;go(svState())}});
    fresh("services",$("#vFresh"),true);
  }

  var R={re:renderRe,auto:renderAuto,uslugi:renderSv};
  function show(v){document.body.classList.add("vert-page");document.title="Абисто "+VERTS[v].name+" — объявления по Беларуси";R[v]();markTop()}
  function plainHome(){try{return !S.q&&!S.sub&&!S.min&&!S.max&&!S.region&&!S.city&&!S.cond&&!S.photo&&!S.user&&!Object.values(S.eq||{}).some(Boolean)&&!Object.values(S.nmin||{}).some(Boolean)&&!Object.values(S.nmax||{}).some(Boolean)&&(!S.cat||S.cat===VERTS[HOSTV].cat)}catch(e){return false}}

  /* главная страница: index.html спрашивает window.vertHome() перед обычной главной */
  window.vertHome=function(){
    var v=hashV();
    if(v){location.replace(PATHS[v]);return true}
    if(HOSTV){try{if(!S.cat&&!listMode)S.cat=VERTS[HOSTV].cat}catch(e){}if(!listMode&&plainHome()){show(HOSTV);return true}}
    document.body.classList.remove("vert-page");markTop();return false};
  /* 02.12.2026: из категорий (плитки, меню «Категории») разделы Авто, Недвижимость, Услуги открывают свои страницы */
  var CAT2V={realty:"re",auto:"auto",services:"uslugi"};
  document.addEventListener("click",function(e){
    var t=e.target;if(!t.closest)return;var c="";
    var tile=t.closest("#catRow [data-cat]");if(tile)c=tile.dataset.cat;
    var mh=t.closest("#mega a.mega-h[data-mgo]");if(mh&&!mh.dataset.msub)c=mh.dataset.mgo;
    var ml=t.closest("#mega [data-mcat]");if(ml&&innerWidth>720)c=ml.dataset.mcat;
    var k=CAT2V[c];if(!k)return;
    e.preventDefault();e.stopPropagation();
    if(location.pathname.replace(/\.html$/,"")===PATHS[k]){listMode=false;try{S=freshFilters();toggleMega(false)}catch(x){}goHome()}else location.href=PATHS[k];
  },true);
  function init(){
    if(typeof CAT==="undefined"||!document.querySelector(".tb-links")){return setTimeout(init,60)}
    topLinks();logoName();markTop();
    if(HOSTV){
      /* логотип на поддомене — на страницу раздела */
      document.addEventListener("click",function(e){var lg=e.target.closest&&e.target.closest("a.logo");if(lg)listMode=false},true);
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
