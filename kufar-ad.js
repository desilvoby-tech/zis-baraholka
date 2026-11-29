/* kufar-ad (29.11.2026): страница объявления как на Куфаре. Галерея-лента со свайпом и счётчиком «3/8», сердечко на краю фото,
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
  function full(src){return String(src||"").replace(/_t\.jpg(\?.*)?$/,".jpg$1")}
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
    var where=kv("Где").split(",")[0].trim(), when=kv("Размещено").split("·")[0].trim();
    var meta=mk("div","kad-meta",(where?"<div>"+esc(where)+"</div>":"")+(when?"<div>"+esc(when)+"</div>":""));
    if(where||when)head.appendChild(meta);
    var chips=mk("div","kad-chips");
    if(a.price_type==="fixed"&&a.price!=null&&!a.haggle&&a.cat!=="free"&&a.cat!=="jobs")chips.appendChild(mk("span","kad-chip",INFO+"Без торга"));
    if(tags){[].slice.call(tags.children).forEach(function(t){if(!/Доставка по Беларуси/.test(t.textContent))chips.appendChild(t)});tags.remove()}
    if(chips.children.length)head.appendChild(chips);
    box.insertBefore(head,box.firstChild);
    buildDelivery(head,a,dTag);
  }

  /* ---------- Доставка ---------- */
  function buildDelivery(head,a,dTag){
    var at=a.attrs||{};
    if(!(at.delivery||dTag)) return;
    if(a.status==="sold") return;
    var dl=at.dlv||{}, svc=(dl.s&&dl.s.length?dl.s:["europost","belpost","courier"]).filter(function(k){return SVC[k]});
    var pay=(dl.pay&&dl.pay.length?dl.pay:["cod","prepay"]).filter(function(k){return PAY[k]});
    var mine=!document.getElementById("writeSeller")&&!!document.getElementById("mDel");
    var w=mk("div","kdl");
    var label="Купить с доставкой"+(dl.p>0?" от "+money(dl.p)+" ƃ":"");
    if(!mine){var b=mk("button","kdl-buy",esc(label));b.type="button";b.onclick=function(){order(a,svc,pay,dl)};w.appendChild(b)}
    else w.appendChild(mk("div","kdl-own","Так покупатели видят доставку: «"+esc(label)+"»"));
    w.appendChild(mk("div","kdl-pay","Оплата "+pay.map(function(k){return PAY[k]}).join(" или ")));
    w.appendChild(mk("div","kdl-svc",svc.map(function(k){return '<span><i style="background:'+SVC[k][1]+'"></i>'+SVC[k][0]+"</span>"}).join("")));
    head.after(w);
  }
  function order(a,svc,pay,dl){
    var ws=document.getElementById("writeSeller");
    if(!logged()){if(ws)ws.click();return}
    var p=profile()||{};
    var sh=mk("div","kdl-sheet"),c=mk("form","kdl-card");
    c.innerHTML='<h2>Купить с доставкой<button type="button" class="kdl-x" aria-label="Закрыть">×</button></h2>'+
      '<div class="note">«'+esc(a.title||"")+'»'+(dl.p>0?" · доставка от "+money(dl.p)+" ƃ":"")+'</div>'+
      '<span class="flabel">Способ доставки</span><div class="seg">'+svc.map(function(k,i){return '<label><input type="radio" name="kds" value="'+k+'"'+(i?"":" checked")+'> '+SVC[k][0]+'</label>'}).join("")+'</div>'+
      '<span class="flabel">Оплата</span><div class="seg">'+pay.map(function(k,i){return '<label><input type="radio" name="kdp" value="'+k+'"'+(i?"":" checked")+'> '+PAY[k].charAt(0).toUpperCase()+PAY[k].slice(1)+'</label>'}).join("")+'</div>'+
      '<label class="flabel" for="kdName">Получатель (ФИО)</label><input class="inp" id="kdName" maxlength="80" autocomplete="name" value="'+esc(p.name||"")+'">'+
      '<label class="flabel" for="kdPhone">Телефон</label><input class="inp" id="kdPhone" maxlength="20" inputmode="tel" autocomplete="tel" placeholder="+375 29 123-45-67" value="'+esc(p.phone||"")+'">'+
      '<label class="flabel" for="kdAddr">Город и отделение (или адрес для курьера)</label><input class="inp" id="kdAddr" maxlength="160" placeholder="Например: Гомель, отделение №12">'+
      '<div class="err" id="kdErr" hidden></div>'+
      '<button class="btn" type="submit">Отправить заказ продавцу</button>'+
      '<p class="note">Откроется чат с продавцом с готовым сообщением — проверьте и отправьте. Стоимость доставки и сроки уточните у продавца. Деньги вперёд переводите только если доверяете продавцу.</p>';
    sh.appendChild(c);document.body.appendChild(sh);
    var prevOv=document.body.style.overflow;document.body.style.overflow="hidden";
    function close(){sh.remove();document.body.style.overflow=prevOv;document.removeEventListener("keydown",key,true);removeEventListener("hashchange",close)}
    function key(e){if(e.key==="Escape"){close();e.stopPropagation()}}
    document.addEventListener("keydown",key,true);addEventListener("hashchange",close);
    sh.onclick=function(e){if(e.target===sh||(e.target.closest&&e.target.closest(".kdl-x")))close()};
    c.onsubmit=function(e){
      e.preventDefault();
      var v=function(id){return (c.querySelector("#"+id).value||"").trim()};
      var s=(c.querySelector('input[name="kds"]:checked')||{}).value,py=(c.querySelector('input[name="kdp"]:checked')||{}).value;
      var bad=v("kdName").length<3?"Укажите ФИО получателя.":v("kdPhone").replace(/\D/g,"").length<7?"Укажите телефон.":v("kdAddr").length<3?"Укажите город и отделение или адрес.":"";
      var er=c.querySelector("#kdErr");if(bad){er.textContent=bad;er.hidden=false;return}
      var msg="Здравствуйте! Хочу купить «"+(a.title||"")+"» с доставкой.\n"+
        "Доставка: "+(SVC[s]?SVC[s][0]:"")+"\n"+"Оплата: "+(PAY[py]||"")+"\n"+
        "Получатель: "+v("kdName")+"\n"+"Телефон: "+v("kdPhone")+"\n"+"Куда: "+v("kdAddr");
      try{sessionStorage.setItem("chatDraft",msg)}catch(_){}
      close(); if(ws)ws.click();
    };
    setTimeout(function(){var f=c.querySelector(p.name?"#kdAddr":"#kdName");if(f)f.focus()},50);
  }

  /* ---------- Запуск ---------- */
  var pend=false;
  function scan(){pend=false;
    [].forEach.call(document.querySelectorAll(".adpage .gal:not(.kg)"),function(g){try{buildGallery(g)}catch(e){console.warn("kufar-ad gallery",e)}});
    [].forEach.call(document.querySelectorAll(".adpage .adside > .box:first-child:not([data-kh])"),function(b){try{buildHead(b)}catch(e){console.warn("kufar-ad head",e)}});
  }
  new MutationObserver(function(){if(!pend){pend=true;requestAnimationFrame(scan)}}).observe(document.documentElement,{childList:true,subtree:true});
  scan();
})();
