/* kufar-ad v10 (29.11.2026): меню «Объявления/Профиль», поиск сверху только на главной.
   kufar-ad v9 (29.11.2026): корзина, «О Абисто Доставке», район в адресе.
   kufar-ad v3 (29.11.2026): на телефоне вместо «крошек» панель ← … поделиться ♡, кнопка «Похожие» на фото.
   kufar-ad (29.11.2026, v2 30.11): доставка только Европочтой с выбором отделения, наложенный платёж, «от 4 ƃ», «Отвечает в течение…».
   kufar-ad (29.11.2026): страница объявления как на Куфаре. Галерея-лента со свайпом и счётчиком «3/8», сердечко на краю фото,
   шапка «цена → название → город → дата → Без торга», блок «Купить с доставкой» с оформлением заказа через чат с продавцом.
   Отключить — удалить блок kufar-ad в config.js (галерея вернётся к прежнему виду). */
(function(){
  if(window.__kufarAd) return; window.__kufarAd=1;
  var L='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  var R='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  var HEART='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>';
  var SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg>';
  var INFO='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#7c7f86"/><rect x="10.8" y="10" width="2.4" height="7.5" rx="1.2" fill="#fff"/><circle cx="12" cy="6.9" r="1.5" fill="#fff"/></svg>';
  var SVC={europost:["Европочта","#f2a516"],belpost:["Белпочта","#1d4f9c"],courier:["Курьер","#18a058"]};
  var PAY={cod:"при получении на почте",prepay:"предоплата на карту"};

  function mk(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function full(src){if(/^https:\/\/shop\.kandix\.by\/img\/[a-z0-9_-]+\/[12]\.jpg$/.test(src))return src.replace('/img/','/wm/').replace(/\.jpg$/,'.webp');return String(src||"").replace(/_t\.jpg(\?.*)?$/,".jpg$1")}
  function adId(){var m=location.hash.match(/^#ad\/(\d+)/);return m?+m[1]:0}
  function ad(){try{return JSON.parse(localStorage.getItem("zis-ad-"+adId())||"null")}catch(e){return null}}
  function logged(){try{return !!user}catch(e){return false}}
  function profile(){try{return me||null}catch(e){return null}}
  function money(n){return Number(n).toLocaleString("ru-RU",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}

  /* ---------- Галерея ---------- */
  function buildGallery(gal){
    var ths=[].slice.call(gal.querySelectorAll(".thumbs [data-th] img"));
    var main=gal.querySelector("#mMain")||gal.querySelector(".main img");
    var urls=ths.length?ths.map(function(i){return full(i.getAttribute("src"))}):(main?[full(main.getAttribute("src"))]:[]);
    var thumbs=ths.map(function(i){return i.getAttribute("src")});
    var alt=main?main.getAttribute("alt")||"":"";
    var g=mk("div","gal kg"),tb=null,upd=function(){}; g.dataset.enh="1";
    var top=mk("div","kg-top"),frame=mk("div","kg-frame"); top.appendChild(frame); g.appendChild(top);
    if(!urls.length){ /* без фото — оставляем заглушку категории */
      var ph=gal.querySelector(".main"); var box=mk("div","kg-ph"); if(ph) while(ph.firstChild) box.appendChild(ph.firstChild);
      frame.appendChild(box);
    } else {
      var track=mk("div","kg-track"); frame.appendChild(track);
      urls.forEach(function(u,i){
        var sl=mk("div","kg-sl"),bg=mk("img","kg-bg"),im=mk("img","kg-im");
        bg.alt="";bg.setAttribute("aria-hidden","true");im.alt=alt+(urls.length>1?" — фото "+(i+1):"");
        if(i>1){im.loading=bg.loading="lazy"}
        im.onload=function(){var r=im.naturalWidth/im.naturalHeight;var fr=sl.clientWidth/Math.max(1,sl.clientHeight)||4/3;sl.classList.toggle("fit",!(r>fr*0.8&&r<fr*1.25))};
        bg.src=u;im.src=u;sl.appendChild(bg);sl.appendChild(im);track.appendChild(sl);
        sl.addEventListener("click",function(){open(cur())});
      });
      var n=urls.length,cnt=null;
      function cur(){return Math.max(0,Math.min(n-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))))}
      function go(i){i=(i+n)%n;track.scrollTo({left:i*track.clientWidth,behavior:"smooth"})}
      upd=function(){var i=cur();if(cnt)cnt.textContent=(i+1)+"/"+n;
        if(tb)[].forEach.call(tb.children,function(b,k){b.setAttribute("aria-current",k===i?"true":"false")})};
      function open(i){if(window.abLightbox)window.abLightbox(urls,i,function(k){track.scrollTo({left:k*track.clientWidth})});else window.open(urls[i],"_blank","noopener")}
      if(n>1){
        cnt=mk("span","kg-cnt");frame.appendChild(cnt);
        var p=mk("button","kg-nav kg-prev",L),q=mk("button","kg-nav kg-next",R);
        p.type=q.type="button";p.setAttribute("aria-label","Предыдущее фото");q.setAttribute("aria-label","Следующее фото");
        p.onclick=function(e){e.stopPropagation();go(cur()-1)};q.onclick=function(e){e.stopPropagation();go(cur()+1)};
        frame.appendChild(p);frame.appendChild(q);
        tb=mk("div","kg-thumbs");
        thumbs.forEach(function(t,i){var b=mk("button","",'<img alt="" loading="lazy" src="'+esc(t)+'">');b.type="button";b.setAttribute("aria-label","Фото "+(i+1));b.onclick=function(){go(i)};tb.appendChild(b)});
        var raf=0;track.addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;upd()})},{passive:true});
        g.tabIndex=0;g.addEventListener("keydown",function(e){if(e.key==="ArrowLeft"){go(cur()-1);e.preventDefault()}else if(e.key==="ArrowRight"){go(cur()+1);e.preventDefault()}});
        addEventListener("resize",function(){track.scrollLeft=cur()*track.clientWidth});
      }
    }
    /* поделиться (на телефоне — поверх фото, как в приложении) */
    var sh=mk("button","kg-share",SHARE);sh.type="button";sh.setAttribute("aria-label","Поделиться");
    sh.onclick=function(e){e.stopPropagation();var b=document.getElementById("mShare");if(b)b.click()};frame.appendChild(sh);
    /* сердечко на краю фото */
    var fv=mk("button","kg-fav",HEART);fv.type="button";
    function syncFav(){var b=document.getElementById("mFav");var on=!!b&&b.getAttribute("aria-pressed")==="true";fv.setAttribute("aria-pressed",on?"true":"false");fv.setAttribute("aria-label",on?"Убрать из избранного":"В избранное")}
    fv.onclick=function(e){e.stopPropagation();var b=document.getElementById("mFav");if(!b)return;b.click();[300,900,2000].forEach(function(t){setTimeout(syncFav,t)})};
    top.appendChild(fv);
    if(tb)g.appendChild(tb);
    gal.replaceWith(g);
    syncFav(); upd();
  }

  /* ---------- Шапка: цена, название, город, дата, «Без торга» ---------- */
  function kv(label){var dts=document.querySelectorAll(".adpage dl.kv dt");for(var i=0;i<dts.length;i++)if(dts[i].textContent.trim()===label){var dd=dts[i].nextElementSibling;return dd?dd.textContent.trim():""}return ""}
  function buildHead(box){
    var h1=box.querySelector(":scope > h1"),price=box.querySelector(":scope > .price"),tags=box.querySelector(":scope > .tags");
    if(!h1) return; box.dataset.kh="1"; box.classList.add("kad-box");
    var a=ad()||{}, head=mk("div","kad-head"), dTag=!!tags&&/Доставка по Беларуси/.test(tags.textContent);
    if(price)head.appendChild(price); head.appendChild(h1);
    var where=a.city?a.city+(a.attrs&&a.attrs.district?", "+a.attrs.district:""):kv("Где").split(",")[0].trim(), when=kv("Размещено").split("·")[0].trim();
    var meta=mk("div","kad-meta",(where?"<div>"+esc(where)+"</div>":"")+(when?"<div>"+esc(when)+"</div>":""));
    if(where||when)head.appendChild(meta);
    var chips=mk("div","kad-chips");
    if(a.price_type==="fixed"&&a.price!=null&&!a.haggle&&a.cat!=="free"&&a.cat!=="jobs")chips.appendChild(mk("span","kad-chip",INFO+"Без торга"));
    if(tags){[].slice.call(tags.children).forEach(function(t){if(!/Доставка по Беларуси/.test(t.textContent))chips.appendChild(t)});tags.remove()}
    if(chips.children.length)head.appendChild(chips);
    box.insertBefore(head,box.firstChild);
    buildDelivery(head,a,dTag);
  }

  /* ---------- Доставка: пока только Европочта, оплата наложенным платежом ---------- */
  var DLV_FROM=4; /* «доставка от 4 ƃ», как на Куфаре */
  var OPS=null,OPS_P=null;
  function loadOps(){if(OPS)return Promise.resolve(OPS);if(!OPS_P)OPS_P=fetch("/europost-ops.json?v=1").then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){OPS=(j&&j.ops)||[];return OPS}).catch(function(){OPS_P=null;return []});return OPS_P}
  function opsLabel(o){return "№"+o[0]+" — "+o[1]}
  function norm(s){return String(s||"").toLowerCase().replace(/ё/g,"е").replace(/[.,№«»()"]/g," ").replace(/\s+/g," ").trim()}
  function findOps(q){q=norm(q);if(!q||!OPS)return [];var w=q.split(" ");var out=[];
    for(var i=0;i<OPS.length&&out.length<30;i++){var o=OPS[i],t=norm("№"+o[0]+" "+o[0]+" "+o[1]);if(w.every(function(x){return t.indexOf(x)>=0}))out.push(o)}
    return out}
  /* логотип Европочты: если владелец положит официальный файл в /img/europost-logo.svg — показываем его, иначе точка и название */
  function svcBadge(){return '<span class="kdl-logo nologo"><i style="background:'+SVC.europost[1]+'"></i><b>'+SVC.europost[0]+'</b></span>'}
  function fixLogo(root){var im=root.querySelector(".kdl-logo img");if(!im)return;var no=function(){im.parentNode.classList.add("nologo")};im.addEventListener("error",no);if(im.complete&&!im.naturalWidth)no()}
  function buildDelivery(head,a,dTag){
    var at=a.attrs||{};
    if(!(at.delivery||dTag)) return;
    if(a.status==="sold") return;
    var p=DLV_FROM; /* пока везде «от 4 ƃ» */
    var mine=!document.getElementById("writeSeller")&&!!document.getElementById("mDel");
    var w=mk("div","kdl");
    var label="Купить с доставкой от "+money(p)+" ƃ";
    if(!mine){var b=mk("button","kdl-buy",'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-4px;margin-right:6px"><path d="M1 5h13v11H1z"/><path d="M14 9h4l4 4v3h-8z"/><circle cx="5.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></svg>'+esc(label));b.type="button";b.onclick=function(){order(a,p)};w.appendChild(b)}
    else w.appendChild(mk("div","kdl-own","Так покупатели видят доставку: «"+esc(label)+"»"));
    if(!mine){var cb=mk("button","kdl-cart","");cb.type="button";
      var cs=function(){var on=inCart(a.id);cb.innerHTML=CART+"<span>"+(on?"В корзине — открыть":"В корзину")+"</span>";cb.setAttribute("aria-pressed",on?"true":"false")};cs();
      cb.onclick=function(){if(inCart(a.id))openCart();else{addCart(a);cs()}};w.appendChild(cb)}
    w.appendChild(mk("div","kdl-pay","Оплата на почте"));
    w.appendChild(mk("div","kdl-svc",svcBadge()));fixLogo(w);
    var ab=mk("button","kdl-about","Об Абисто Доставке");ab.type="button";ab.onclick=function(){aboutDlv(p)};w.appendChild(ab);
    head.after(w);
  }
  /* ---------- 29.11.2026: «О Абисто Доставке» и корзина (как на Куфаре: собираем товары, заказ оформляется по каждому продавцу) ---------- */
  function howHtml(p){return '<ol>'+
      '<li><b>Оформите заказ.</b> Выберите отделение Европочты и укажите получателя — продавцу уйдёт сообщение с данными для отправки.</li>'+
      '<li><b>Продавец отправит посылку</b> Европочтой наложенным платежом и сообщит в чате номер отправления.</li>'+
      '<li><b>Получите SMS</b> от Европочты, когда посылка придёт в отделение.</li>'+
      '<li><b>Проверьте и оплатите на месте.</b> В отделении можно осмотреть посылку и только потом оплатить товар и доставку (от '+money(p)+'\u00a0ƃ, точную стоимость считает Европочта).</li>'+
      '<li><b>Не подошло?</b> Посылку можно не забирать — она вернётся продавцу. Условия возврата уточняйте у продавца в чате.</li>'+
    '</ol><p class="note">Абисто не берёт комиссию и не принимает деньги: вы платите Европочте при получении, она переводит деньги продавцу.</p>'}
  function sheet(title,html){var sh=mk("div","kdl-sheet"),c=mk("div","kdl-card");c.setAttribute("role","dialog");c.setAttribute("aria-modal","true");c.setAttribute("aria-label",title);
    c.innerHTML='<h2>'+esc(title)+'<button type="button" class="kdl-x" aria-label="Закрыть">×</button></h2>'+html;sh.appendChild(c);document.body.appendChild(sh);
    var po=document.body.style.overflow;document.body.style.overflow="hidden";
    function close(){sh.remove();document.body.style.overflow=po;document.removeEventListener("keydown",key,true);removeEventListener("hashchange",close)}
    function key(e){if(e.key==="Escape"){close();e.stopPropagation()}}
    document.addEventListener("keydown",key,true);addEventListener("hashchange",close);
    sh.onclick=function(e){if(e.target===sh||(e.target.closest&&e.target.closest(".kdl-x")))close()};
    setTimeout(function(){var x=c.querySelector(".kdl-x");if(x)x.focus()},30);return {c:c,close:close}}
  function aboutDlv(p){var s=sheet("Абисто Доставка",'<div class="kdl-svc">'+svcBadge()+'</div><div class="kdl-howtxt">'+howHtml(p)+'</div>');fixLogo(s.c)}
  var CK="abisto-cart";
  var CART='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.1"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>';
  function cart(){try{var x=JSON.parse(localStorage.getItem(CK)||"[]");return Array.isArray(x)?x:[]}catch(e){return []}}
  function saveCart(x){try{localStorage.setItem(CK,JSON.stringify(x.slice(-50)))}catch(e){}syncCart()}
  function inCart(id){return cart().some(function(i){return String(i.id)===String(id)})}
  function addCart(a){var im=document.querySelector(".adpage .kg-im")||document.getElementById("mMain");var x=cart().filter(function(i){return String(i.id)!==String(a.id)});
    x.push({id:a.id,t:a.title||"",pr:a.price_type==="fixed"&&a.price!=null?+a.price:null,ph:im?im.getAttribute("src"):"",s:a.user_id||"",c:a.city||""});saveCart(x)}
  function rmCart(id){saveCart(cart().filter(function(i){return String(i.id)!==String(id)}))}
  function syncCart(){var n=cart().length;[].forEach.call(document.querySelectorAll(".kad-cart"),function(b){var bd=b.querySelector(".kad-cn");if(bd){bd.textContent=n>9?"9+":n;bd.hidden=!n}b.setAttribute("aria-label","Корзина"+(n?": "+n:""))})}
  addEventListener("storage",function(e){if(e.key===CK)syncCart()});
  function cartBtn(tag,cls){var b=mk(tag,"kad-cart"+(cls?" "+cls:""),CART+'<span class="kad-cn" hidden></span>');if(tag==="button")b.type="button";else b.href="#cart";b.title="Корзина";b.onclick=function(e){e.preventDefault();openCart()};return b}
  var CART_HELP='<details class="kc-help"><summary>Как работает корзина</summary><ol>'+
    '<li>В объявлениях с Абисто Доставкой нажимайте «В корзину» — товары сохраняются в этом браузере.</li>'+
    '<li>В корзине товары собраны по продавцам: каждый продавец отправляет свою посылку.</li>'+
    '<li>Нажмите «Оформить заказ» у продавца — один раз укажите отделение Европочты и получателя для всех его товаров.</li>'+
    '<li>Продавцу уйдёт одно сообщение со списком. Оплата — на почте при получении, доставка от '+money(DLV_FROM)+' ƃ за посылку.</li></ol></details>';
  window.kadOpenCart=function(){openCart()};function openCart(){var items=cart(),groups={},keys=[];items.forEach(function(i){var k=i.s||("x"+i.id);if(!groups[k]){groups[k]=[];keys.push(k)}groups[k].push(i)});
    var html=items.length?keys.map(function(k,gi){var g=groups[k],sum=0,all=true;g.forEach(function(i){if(i.pr!=null)sum+=i.pr;else all=false});
      return '<div class="kc-grp"><div class="kc-gh">Продавец '+(keys.length>1?gi+1:"")+(g[0].c?' · '+esc(g[0].c):'')+'</div>'+
        g.map(function(i){return '<div class="kc-it">'+(i.ph?'<img src="'+esc(i.ph)+'" alt="">':'<span class="kc-ph"></span>')+'<a href="#ad/'+esc(i.id)+'"><span>'+esc(i.t)+'</span><b>'+(i.pr!=null?money(i.pr)+" ƃ":"Цена договорная")+'</b></a><button type="button" class="kc-rm" data-rm="'+esc(i.id)+'" aria-label="Убрать из корзины">×</button></div>'}).join("")+
        '<div class="kc-sum">'+(all?'Товары: '+money(sum)+' ƃ + ':'')+'доставка от '+money(DLV_FROM)+' ƃ, оплата на почте</div>'+
        '<button type="button" class="btn" data-go="'+esc(k)+'">Оформить заказ'+(g.length>1?' ('+g.length+')':'')+'</button></div>'}).join("")
      :'<p class="note">Корзина пуста. Добавляйте товары с Абисто Доставкой кнопкой «В корзину» в объявлении.</p>';
    var s=sheet("Корзина",'<div class="kc-list">'+html+'</div>'+CART_HELP);
    s.c.addEventListener("click",function(e){var rm=e.target.closest("[data-rm]");if(rm){rmCart(rm.getAttribute("data-rm"));s.close();openCart();return}
      var go=e.target.closest("[data-go]");if(go){var g=groups[go.getAttribute("data-go")];if(!g)return;var ids=g.map(function(i){return String(i.id)});
        try{sessionStorage.setItem("kdlCart",JSON.stringify({id:ids[0],ids:ids}))}catch(_){}s.close();
        if(String(adId())===ids[0])cartPending();else location.hash="#ad/"+ids[0];return}
      if(e.target.closest(".kc-it a"))s.close()})}
  function cartPending(){var x=null;try{x=JSON.parse(sessionStorage.getItem("kdlCart")||"null")}catch(e){}if(!x||String(adId())!==String(x.id))return;
    if(!document.querySelector(".adpage .kdl-buy"))return;try{sessionStorage.removeItem("kdlCart")}catch(e){}
    var a=ad();if(!a)return;var list=cart().filter(function(i){return x.ids.indexOf(String(i.id))>=0});order(a,DLV_FROM,list)}
  function order(a,p,list){list=list&&list.length>1?list:null;
    var ws=document.getElementById("writeSeller")||document.getElementById("barWrite");
    if(!logged()){if(ws)ws.click();return}
    var pr=profile()||{}, nm=String(pr.name||"").trim().split(/\s+/);
    var sh=mk("div","kdl-sheet"),c=mk("form","kdl-card");c.noValidate=true;c.autocomplete="on";
    var f=function(id,lab,attrs,val){return '<label class="flabel" for="'+id+'">'+lab+' <span class="kdl-req">*</span></label><input class="inp" id="'+id+'" '+attrs+' value="'+esc(val||"")+'">'};
    var im=document.querySelector(".adpage .kg-im")||document.getElementById("mMain"),src=im?im.getAttribute("src"):"";
    var price=a.price_type==="fixed"&&a.price!=null?money(a.price)+"\u00a0ƃ":(a.price_type==="free"?"Бесплатно":"Договорная");
    c.innerHTML='<h2>Оформление заказа<button type="button" class="kdl-x" aria-label="Закрыть">×</button></h2>'+
      '<div class="kdl-prod">'+(src?'<img src="'+esc(src)+'" alt="">':'')+'<div><div class="kdl-pt">'+esc(a.title||"")+'</div><div class="kdl-pp">'+price+'</div>'+(list?'<div class="note">и ещё '+(list.length-1)+' из корзины — у этого же продавца</div>':'')+'</div></div>'+
      '<button type="button" class="kdl-how" aria-expanded="false"><span class="kdl-q">?</span>Как работает Абисто Доставка</button>'+
      '<div class="kdl-howtxt" hidden>'+howHtml(p)+'</div>'+
      '<div class="kdl-fixed"><span><i style="background:'+SVC.europost[1]+'"></i>Европочта, до отделения</span><span>Оплата при получении (наложенный платёж)</span><span>Доставка от '+money(p)+'\u00a0ƃ</span></div>'+
      '<h3 class="kdl-step">1. Где получите товар</h3>'+
      '<label class="flabel" for="kdOps">Отделение Европочты <span class="kdl-req">*</span></label>'+
      '<div class="kdl-ac"><input class="inp" id="kdOps" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="kdOpsL" placeholder="Город, улица или номер отделения"><ul class="kdl-acl" id="kdOpsL" role="listbox" hidden></ul></div>'+
      '<div class="note" id="kdOpsNote">Начните вводить город или улицу — покажем действующие отделения.</div>'+
      '<h3 class="kdl-step">2. Получатель</h3>'+
      f("kdLast","Фамилия",'maxlength="40" autocomplete="family-name"',nm.length>1?nm[nm.length-1]:"")+
      f("kdFirst","Имя",'maxlength="40" autocomplete="given-name"',nm[0]||"")+
      f("kdMid","Отчество",'maxlength="40" autocomplete="additional-name"',nm.length>2?nm[1]:"")+
      f("kdPhone","Мобильный телефон",'maxlength="20" inputmode="tel" autocomplete="tel" placeholder="+375 29 123-45-67"',pr.phone||"")+
      '<div class="err" id="kdErr" hidden></div>'+
      '<button class="btn" type="submit">Отправить заказ продавцу</button>'+
      '<p class="note">Откроется чат с продавцом с готовым сообщением — проверьте и отправьте. Продавец отправит посылку Европочтой, вы оплатите товар и доставку при получении в отделении.</p>';
    sh.appendChild(c);document.body.appendChild(sh);
    var prevOv=document.body.style.overflow;document.body.style.overflow="hidden";
    function close(){sh.remove();document.body.style.overflow=prevOv;document.removeEventListener("keydown",key,true);removeEventListener("hashchange",close)}
    function key(e){if(e.key==="Escape"&&!acOpen()){close();e.stopPropagation()}}
    document.addEventListener("keydown",key,true);addEventListener("hashchange",close);
    sh.onclick=function(e){if(e.target===sh||(e.target.closest&&e.target.closest(".kdl-x")))close()};
    var how=c.querySelector(".kdl-how"),howt=c.querySelector(".kdl-howtxt");how.onclick=function(){var o=howt.hidden;howt.hidden=!o;how.setAttribute("aria-expanded",o?"true":"false")};
    /* --- выбор отделения --- */
    var inp=c.querySelector("#kdOps"),ul=c.querySelector("#kdOpsL"),note=c.querySelector("#kdOpsNote"),picked=null,act=-1,list=[];
    function acOpen(){return !ul.hidden}
    function hide(){ul.hidden=true;inp.setAttribute("aria-expanded","false");act=-1}
    function render(){ul.innerHTML="";list.forEach(function(o,i){var li=mk("li",i===act?"on":"");li.id="kdo"+i;li.setAttribute("role","option");li.innerHTML="<b>№"+esc(o[0])+"</b> "+esc(o[1]);li.onmousedown=function(e){e.preventDefault();pick(o)};ul.appendChild(li)});
      ul.hidden=!list.length;inp.setAttribute("aria-expanded",list.length?"true":"false");if(act>=0)inp.setAttribute("aria-activedescendant","kdo"+act);else inp.removeAttribute("aria-activedescendant")}
    function pick(o){picked=o;inp.value=opsLabel(o);hide();note.textContent="Выбрано отделение №"+o[0]+"."}
    function search(){picked=null;var q=inp.value;if(norm(q).length<2){list=[];render();return}
      loadOps().then(function(){list=findOps(q);act=-1;render();note.textContent=OPS&&OPS.length?(list.length?"":"Ничего не нашлось — попробуйте город или улицу."):"Не удалось загрузить список отделений, попробуйте позже."})}
    inp.addEventListener("input",search);inp.addEventListener("focus",function(){loadOps();if(!picked&&list.length)render()});inp.addEventListener("blur",function(){setTimeout(hide,150)});
    inp.addEventListener("keydown",function(e){if(!acOpen()){if(e.key==="ArrowDown"&&list.length){act=0;render();e.preventDefault()}return}if(e.key==="ArrowDown"){act=Math.min(list.length-1,act+1);render();e.preventDefault()}else if(e.key==="ArrowUp"){act=Math.max(0,act-1);render();e.preventDefault()}else if(e.key==="Enter"&&act>=0){pick(list[act]);e.preventDefault()}else if(e.key==="Escape"){hide();e.stopPropagation()}});
    c.onsubmit=function(e){
      e.preventDefault();
      var v=function(id){return (c.querySelector("#"+id).value||"").trim()};
      var nameRe=/^[A-Za-zА-Яа-яЁёІіЎў'’ -]{2,40}$/, ph=v("kdPhone").replace(/\D/g,"");
      if(ph.length===9)ph="375"+ph; if(ph.length===11&&ph.indexOf("80")===0)ph="375"+ph.slice(2);
      var bad=!nameRe.test(v("kdLast"))?"Укажите фамилию получателя.":!nameRe.test(v("kdFirst"))?"Укажите имя получателя.":!nameRe.test(v("kdMid"))?"Укажите отчество получателя.":
        !/^375(25|29|33|44)\d{7}$/.test(ph)?"Укажите мобильный номер в формате +375 29 123-45-67.":!picked?"Выберите отделение Европочты из списка.":"";
      var er=c.querySelector("#kdErr");if(bad){er.textContent=bad;er.hidden=false;return}
      var tel="+"+ph.slice(0,3)+" "+ph.slice(3,5)+" "+ph.slice(5,8)+"-"+ph.slice(8,10)+"-"+ph.slice(10);
      var msg=(list?"Здравствуйте! Хочу купить с доставкой:\n"+list.map(function(i){return "— «"+i.t+"»"+(i.pr!=null?", "+money(i.pr)+"\u00a0ƃ":"")}).join("\n")+"\n":"Здравствуйте! Хочу купить «"+(a.title||"")+"» с доставкой.\n")+
        "Доставка: Европочта, до отделения\n"+"Оплата: при получении (наложенный платёж)\n"+
        "Получатель: "+v("kdLast")+" "+v("kdFirst")+" "+v("kdMid")+"\n"+"Телефон: "+tel+"\n"+"Отделение: "+opsLabel(picked);
      try{sessionStorage.setItem("chatDraft",msg)}catch(_){}
      (list||[a]).forEach(function(i){rmCart(i.id)});
      close(); if(ws)ws.click();
    };
    setTimeout(function(){var x=c.querySelector("#kdOps");if(x)x.focus()},50);
    function v0(id){return (c.querySelector("#"+id).value||"").trim()}
  }

  /* ---------- «Отвечает в течение …» (если время ответа перенесено с площадки продавца) ---------- */
  function replyText(){var a=ad()||{},x=(a.attrs&&a.attrs.ext_seller)||{};var t=x.reply_time||x.response_time||x.answers_within||"";
    t=String(t).trim();if(!t)return "";return /^отвечает/i.test(t)?t:"Отвечает "+t}
  function buildReply(){var t=replyText();if(!t)return;
    ["writeSeller","barWrite"].forEach(function(id){var b=document.getElementById(id);if(!b||b.dataset.kr)return;b.dataset.kr="1";
      var n=mk("div","kad-reply",esc(t));if(id==="barWrite"){var bar=b.closest(".adbar");if(bar){bar.classList.add("has-reply");bar.appendChild(n)}}else b.after(n)})}

  /* ---------- Форма подачи: пока только Европочта и наложенный платёж ---------- */
  function fixPostForm(){var d=document.getElementById("pDelivery");if(!d||d.dataset.kp)return;d.dataset.kp="1";
    var lab=d.closest("label");if(lab){[].slice.call(lab.childNodes).forEach(function(n){if(n.nodeType===3&&/Доставка/.test(n.textContent))n.textContent=" Доставка Европочтой (оплата при получении)"})}
    var box=document.getElementById("pDlv");if(box){box.classList.add("kp-hide");
      [].forEach.call(box.querySelectorAll("[data-dlvs]"),function(x){x.checked=x.dataset.dlvs==="europost"});
      [].forEach.call(box.querySelectorAll("[data-dlvpay]"),function(x){x.checked=x.dataset.dlvpay==="cod"});
      var info=mk("div","note kp-info","Покупатель оформит заказ на сайте и оплатит товар и доставку (от "+DLV_FROM+" ƃ) при получении в отделении Европочты.");box.after(info);
      info.hidden=!d.checked;d.addEventListener("change",function(){info.hidden=!d.checked})}}


  /* ---------- Верхняя панель объявления на телефоне (как у Авито): ← … поделиться ♡ ; «Похожие» на фото ---------- */
  var BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>';
  var DOTS3='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  var SIM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h8"/></svg>';
  function simBox(){var hs=document.querySelectorAll(".adpage h2,.adpage h3,.adside h2,main h2");for(var i=0;i<hs.length;i++){if(/Похожие объявления/.test(hs[i].textContent)){var b=hs[i].closest(".box")||hs[i].parentElement;if(b&&b.querySelector('a[href^="#ad/"]'))return b}}return null}
  function goBack(){var ref="";try{ref=document.referrer?new URL(document.referrer).host:""}catch(e){}
    if(history.length>1&&(window.__kadNav||ref===location.host))history.back();else location.hash=""}
  addEventListener("hashchange",function(){window.__kadNav=1});
  function buildTopBar(){var page=document.querySelector(".adpage");if(!page||page.dataset.kt)return;page.dataset.kt="1";
    var cr=page.previousElementSibling;if(cr&&cr.classList.contains("crumbs"))cr.classList.add("kad-crumbs");
    var bar=mk("div","kad-top");
    var back=mk("button","kad-ib",BACK);back.type="button";back.setAttribute("aria-label","Назад");back.onclick=goBack;
    var sp=mk("span","kad-sp");
    var more=mk("button","kad-ib",DOTS3);more.type="button";more.setAttribute("aria-label","Ещё");more.setAttribute("aria-haspopup","menu");
    var shr=mk("button","kad-ib",SHARE);shr.type="button";shr.setAttribute("aria-label","Поделиться");shr.onclick=function(){var b=document.getElementById("mShare");if(b)b.click()};
    var fav=mk("button","kad-ib kad-fav",HEART);fav.type="button";
    function sync(){var b=document.getElementById("mFav");var on=!!b&&b.getAttribute("aria-pressed")==="true";fav.setAttribute("aria-pressed",on?"true":"false");fav.setAttribute("aria-label",on?"Убрать из избранного":"В избранное");fav.hidden=!b}
    fav.onclick=function(){var b=document.getElementById("mFav");if(!b)return;b.click();[300,900,2000].forEach(function(t){setTimeout(sync,t)})};
    more.onclick=function(e){e.stopPropagation();var old=document.querySelector(".kad-menu");if(old){old.remove();return}
      var m=mk("div","kad-menu");m.setAttribute("role","menu");
      var items=[["Скопировать ссылку",function(){try{navigator.clipboard.writeText(location.href.split("?")[0]);more.setAttribute("aria-label","Ссылка скопирована")}catch(_){}}]];
      if(simBox())items.push(["Похожие объявления",function(){simBox().scrollIntoView({behavior:"smooth",block:"start"})}]);
      if(document.getElementById("mReport"))items.push(["Пожаловаться",function(){document.getElementById("mReport").click()},"danger"]);
      items.forEach(function(it){var b=mk("button",it[2]||"",esc(it[0]));b.type="button";b.setAttribute("role","menuitem");b.onclick=function(){m.remove();it[1]()};m.appendChild(b)});
      bar.appendChild(m);setTimeout(function(){document.addEventListener("click",function h(){m.remove();document.removeEventListener("click",h)})},0)};
    bar.appendChild(back);bar.appendChild(sp);bar.appendChild(more);if(document.getElementById("mShare"))bar.appendChild(shr);bar.appendChild(cartBtn("button","kad-ib"));bar.appendChild(fav);
    page.parentNode.insertBefore(bar,page);sync();syncCart();
  }
  function buildSimilar(){var fr=document.querySelector(".adpage .kg-frame");if(!fr||fr.dataset.ks)return;var box=simBox();if(!box)return;fr.dataset.ks="1";
    var b=mk("button","kg-sim",SIM+"<span>Похожие</span>");b.type="button";b.setAttribute("aria-label","Похожие объявления");
    b.onclick=function(e){e.stopPropagation();box.scrollIntoView({behavior:"smooth",block:"start"})};fr.appendChild(b);fr.classList.add("has-sim")}


  /* ---------- Значки в верхней панели (как у Куфара): сохранённые поиски и уведомления ---------- */
  var IC_SS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M10.5 13.2s-2.6-1.6-3.3-3.2a1.9 1.9 0 0 1 3.3-1.8 1.9 1.9 0 0 1 3.3 1.8c-.7 1.6-3.3 3.2-3.3 3.2z" fill="currentColor" stroke="none"/></svg>';
  var IC_BELL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>';
  function goAndScroll(hash,find){location.hash=hash;var n=0;(function t(){var el=find();if(el){el.scrollIntoView({behavior:"smooth",block:"start"});return}if(++n<30)setTimeout(t,150)})()}
  function addTopIcons(){var nav=document.querySelector("nav.tb-ic");if(!nav||nav.dataset.ki)return;nav.dataset.ki="1";
    var fav=nav.querySelector('a[href="#favs"]');
    var ss=mk("a","",IC_SS);ss.href="#favs";ss.title="Сохранённые поиски";ss.setAttribute("aria-label","Сохранённые поиски");
    ss.onclick=function(e){e.preventDefault();goAndScroll("#favs",function(){var b=document.getElementById("ssBox");return b&&b.firstElementChild?b:null})};
    var bell=mk("a","",IC_BELL);bell.href="#profile";bell.title="Уведомления";bell.setAttribute("aria-label","Уведомления");
    bell.onclick=function(e){e.preventDefault();goAndScroll("#profile",function(){var hs=document.querySelectorAll("h2");for(var i=0;i<hs.length;i++)if(/Уведомления/.test(hs[i].textContent))return hs[i].closest(".panel")||hs[i];return null})};
    if(fav){nav.insertBefore(ss,fav);fav.after(bell)}else{nav.appendChild(ss);nav.appendChild(bell)}
    bell.after(cartBtn("a"));syncCart();
  }


  /* ---------- Карточки в ленте: сердечко на фото (как у Куфара) и пометка «Просмотрено» ---------- */
  function viewedSet(){var s={};["zis-viewed2","zis-recent"].forEach(function(k){try{var a=JSON.parse(localStorage.getItem(k)||"[]");(Array.isArray(a)?a:[]).forEach(function(x){var id=x&&typeof x==="object"?x.id:x;if(id!=null)s[String(id)]=1})}catch(e){}});return s}
  function decorateCards(){var cards=document.querySelectorAll('.grid a.card[href^="#ad/"]:not([data-kc])');if(!cards.length)return;var seen=viewedSet(),cur=String(adId()||"");
    [].forEach.call(cards,function(c){c.dataset.kc="1";var ph=c.querySelector(".ph");if(!ph)return;
      var f=c.querySelector(".av-t .fav, .cbody .fav");if(f){f.classList.add("kc-fav");ph.appendChild(f)}if(!ph.querySelector("img"))ph.classList.add("kc-noimg");
      var id=(c.getAttribute("href").match(/^#ad\/(\d+)/)||[])[1];
      if(id&&seen[id]&&id!==cur&&!c.closest(".recent"))ph.appendChild(mk("span","kc-seen","Просмотрено"))})}


  /* ---------- «Развернуть описание» (длинное описание свёрнуто до 5 строк) ---------- */
  function collapseDesc(){var hs=document.querySelectorAll(".adpage h2");for(var i=0;i<hs.length;i++){if(hs[i].textContent.trim()!=="Описание")continue;
    var body=hs[i].nextElementSibling;if(!body||body.dataset.kd)return;body.dataset.kd="1";body.classList.add("kd-desc");
    if(body.scrollHeight<=body.clientHeight+4){body.classList.remove("kd-desc");return}
    var b=mk("button","kd-more","Развернуть описание <span aria-hidden=\"true\">⌄</span>");b.type="button";b.setAttribute("aria-expanded","false");
    b.onclick=function(){var o=body.classList.toggle("kd-desc");b.setAttribute("aria-expanded",o?"false":"true");b.innerHTML=o?'Развернуть описание <span aria-hidden="true">⌄</span>':'Свернуть <span aria-hidden="true">⌃</span>'};
    body.after(b);return}}


  /* ---------- На странице объявления (телефон) — белая системная полоса, кнопка «Написать» у самого низа, как у Куфара ---------- */
  var THEME0=null;
  function themeForAd(){var m=document.querySelector('meta[name="theme-color"]');if(!m)return;if(THEME0===null)THEME0=m.getAttribute("content")||"";
    var onAd=!!document.querySelector(".adpage")&&matchMedia("(max-width:860px)").matches;var want=onAd?"#ffffff":THEME0;if(m.getAttribute("content")!==want)m.setAttribute("content",want);
    document.documentElement.classList.toggle("kad-on",onAd);
    var cv=typeof currentView==="function"?currentView():"";document.documentElement.classList.toggle("kad-nosrch",matchMedia("(max-width:860px)").matches&&["home","c","cats"].indexOf(cv)<0)}

  /* ---------- 29.11.2026: нижнее меню как у Куфара — «Объявления» (мои объявления + кнопка «Подать объявление») и «Профиль» ---------- */
  var IC_ADS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.5v7M13.5 17h7"/></svg>';
  function fixNav(){var nav=document.querySelector("nav.bottomnav");if(!nav)return;
    if(!nav.dataset.kn){var p=nav.querySelector('a[data-nav="post"]'),m=nav.querySelector('a[data-nav="my"]');if(!p||!m)return;nav.dataset.kn="1";
      p.href="#my";p.dataset.nav="my";p.innerHTML=IC_ADS+"Объявления";
      m.href="#profile";m.dataset.nav="profile";[].slice.call(m.childNodes).forEach(function(n){if(n.nodeType===3&&/Кабинет/.test(n.textContent))n.textContent="Профиль"})}
    var cv=typeof currentView==="function"?currentView():"";
    [].forEach.call(nav.querySelectorAll("a[data-nav]"),function(a){var k=a.dataset.nav,on=k===cv||(k==="my"&&(cv==="post"||cv==="edit"));var want=on?"page":"false";if(a.getAttribute("aria-current")!==want)a.setAttribute("aria-current",want)});
    if(cv==="my"||cv==="home"){var vw=document.getElementById("view");if(vw&&!vw.querySelector(".kad-fab")&&vw.firstElementChild){var f=mk("a","kad-fab",'<span aria-hidden="true">+</span>Подать объявление');f.href="#post";vw.appendChild(f)}}}

  /* ---------- Запуск ---------- */
  var pend=false;
  function scan(){pend=false;
    [].forEach.call(document.querySelectorAll(".adpage .gal:not(.kg)"),function(g){try{buildGallery(g)}catch(e){console.warn("kufar-ad gallery",e)}});
    [].forEach.call(document.querySelectorAll(".adpage .adside > .box:first-child:not([data-kh])"),function(b){try{buildHead(b)}catch(e){console.warn("kufar-ad head",e)}});
    try{if(document.querySelector(".adpage"))buildReply()}catch(e){console.warn("kufar-ad reply",e)}
    try{fixPostForm()}catch(e){console.warn("kufar-ad post",e)}
    try{buildTopBar();buildSimilar()}catch(e){console.warn("kufar-ad top",e)}
    try{addTopIcons()}catch(e){console.warn("kufar-ad icons",e)}
    try{decorateCards()}catch(e){console.warn("kufar-ad cards",e)}
    try{if(document.querySelector(".adpage"))collapseDesc()}catch(e){console.warn("kufar-ad desc",e)}
    try{themeForAd()}catch(e){console.warn("kufar-ad theme",e)}
    try{fixNav()}catch(e){console.warn("kufar-ad nav",e)}
    try{if(document.querySelector(".adpage"))cartPending()}catch(e){console.warn("kufar-ad cart",e)}
  }
  new MutationObserver(function(){if(!pend){pend=true;requestAnimationFrame(scan)}}).observe(document.documentElement,{childList:true,subtree:true});
  scan();
})();
