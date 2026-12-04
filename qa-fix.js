/* qa-fix (27.11.2026): гость тоже видит «Пожаловаться» — ведёт на вход */
(function(){
  var root=document.getElementById("view"); if(!root) return;
  function add(){
    var side=root.querySelector(".adpage .adside");
    if(!side||typeof user==="undefined"||user||document.getElementById("qaReport")) return;
    side.insertAdjacentHTML("beforeend",'<a class="link danger-link" id="qaReport" href="#login">Пожаловаться на объявление (нужно войти)</a>');
  }
  new MutationObserver(add).observe(root,{childList:true,subtree:true});
  add();
})();

/* qa-fix: латиница → кириллица («stiralnaya»), только если по запросу ничего не найдено */
(function(){
  var PAIRS={shch:"щ",sch:"щ",zh:"ж",kh:"х",ts:"ц",ch:"ч",sh:"ш",yo:"ё",yu:"ю",ya:"я",ju:"ю",ja:"я",ye:"е",
    a:"а",b:"б",c:"к",d:"д",e:"е",f:"ф",g:"г",h:"х",i:"и",j:"й",k:"к",l:"л",m:"м",n:"н",o:"о",p:"п",q:"к",r:"р",s:"с",t:"т",u:"у",v:"в",w:"в",x:"кс",y:"ы",z:"з"};
  function translit(q){
    if(!/^[a-z0-9\s'-]+$/i.test(q)||!/[a-z]{3}/i.test(q)) return "";
    return q.toLowerCase().replace(/'/g,"ь").replace(/([aeiou])y(?![aeou])/g,"$1й")
      .replace(/shch|sch|zh|kh|ts|ch|sh|yo|yu|ya|ju|ja|ye|[a-z]/g,function(m){return PAIRS[m]});
  }
  var n=0;
  (function wait(){
    /* ждём, пока подключится search-fix: наша проверка идёт после его исправлений */
    if(typeof search!=="function"||String(search).indexOf("fixWords")<0){if(++n<400)setTimeout(wait,25);return}
    var inner=search, from="";
    search=function(s,offset){
      var self=this;
      return inner.apply(self,arguments).then(function(r){
        if(offset>0||s!==S||!r||r.total||!S.q) return r;
        var was=S.q, ru=translit(was); if(!ru) return r;
        S.q=ru;
        return inner.call(self,S,0).then(function(r2){
          if(r2&&r2.total){from=was;var i=document.getElementById("q");if(i)i.value=S.q;return r2}
          S.q=was;return r},function(){S.q=was;return r});
      });
    };
    var render=renderHome;
    renderHome=async function(){
      from="";
      var res=await render.apply(this,arguments);
      var box=document.getElementById("results");
      if(from&&currentView()==="home"&&box){
        var text="Показаны результаты по запросу «"+S.q+"» (вы искали «"+from+"»).";
        var note=document.getElementById("fixNote");
        if(note) note.textContent=text;
        else box.insertAdjacentHTML("beforebegin",'<p class="note" id="fixNote">'+esc(text)+'</p>');
        var h=document.querySelector(".toolbar h1");if(h)h.textContent="Поиск: «"+S.q+"»";
      }
      return res;
    };
    if(currentView()==="home"&&S.q&&translit(S.q)) renderHome();
  })();
})();

/* qa-fix (05.12.2026, P2-6): карта объявлений («Карта» в выдаче) на всю ширину блока.
   Яндекс Карта запоминает размер контейнера в момент создания; если блок потом стал шире, по бокам оставались серые поля.
   Подгоняем карту под контейнер после создания, при изменении размера блока и окна. */
(function(){
  var n=0;
  (function wait(){
    if(typeof paintMap!=="function"){if(++n<400)setTimeout(wait,25);return}
    var inner=paintMap, ro=null, seen=null;
    function cur(){try{return mapObj}catch(e){return null}}
    function fit(){var m=cur();if(!m)return;try{if(m.container&&m.container.fitToViewport)m.container.fitToViewport();else if(m.invalidateSize)m.invalidateSize()}catch(e){}}
    function watch(){
      var el=document.getElementById("adMap");if(!el)return;
      if(ro){ro.disconnect();ro=null}
      if(window.ResizeObserver){ro=new ResizeObserver(function(){if(!document.body.contains(el)){ro.disconnect();ro=null;return}fit()});ro.observe(el)}
    }
    paintMap=function(){
      var res=inner.apply(this,arguments), k=0;
      (function poll(){
        var m=cur();
        if(m&&m!==seen&&document.getElementById("adMap")){seen=m;watch();[0,150,500,1200,2500].forEach(function(t){setTimeout(fit,t)});return}
        if(++k<120)setTimeout(poll,100);
      })();
      return res;
    };
    addEventListener("resize",function(){if(document.getElementById("adMap"))fit()});
  })();
})();

/* qa-fix (05.12.2026, P2-8, P2-9): админка → Объявления.
   Цена показывалась кодом («<span class="price">40&nbsp;Б</span>») — fmtPrice уже возвращает HTML, повторно не экранируем.
   Список был ограничен 100 объявлениями — теперь по 100 с кнопкой «Показать ещё» на всех вкладках (Активные, Скрытые, Черновики, Архив, Проданные), поиск по названию сохраняется. */
(function(){
  var n=0, PAGE=100, lim=PAGE, key="";
  (function wait(){
    if(typeof renderAdmin!=="function"||typeof bindAdmBar!=="function"||typeof fmtPrice!=="function"){if(++n<400)setTimeout(wait,25);return}
    var inner=renderAdmin;
    function q(from,to){
      var x=sb.from("ads").select("id,title,price,price_type,price_usd,cat,currency,city,status,user_id,created_at,mod_note,is_demo,photos",{count:"exact"})
        .eq("status",admAdSt).order("created_at",{ascending:false}).order("id",{ascending:false}).range(from,to);
      if(admQ)x=x.ilike("title","%"+admQ.replace(/[%_,()*]/g," ")+"%");
      return x;
    }
    function row(a){
      return '<div class="ssrow"><div style="min-width:0;flex:1"><a class="link" href="#ad/'+a.id+'"><strong>'+esc(a.title)+'</strong></a>'+(a.is_demo?' <span class="note">· пример</span>':"")
        +'<div class="note">'+fmtPrice(a)+' · '+esc(a.city||"")+' · '+esc(fmtDate(a.created_at))
        +(a.mod_note&&a.mod_note!=="ban"?" · причина: "+esc(a.mod_note):a.mod_note==="ban"?" · автор заблокирован":"")+'</div></div>'
        +'<div class="actions">'+(a.status==="blocked"?'<button class="btn sec sm" data-admunblock="'+a.id+'">Вернуть</button>':'<button class="btn sec sm" data-admblock="'+a.id+'">Скрыть</button>')
        +'<button class="btn sec sm" data-admuser="'+a.user_id+'">Автор</button><button class="btn sm danger" data-admdel="'+a.id+'">Удалить</button></div></div>';
    }
    function more(shown,total){
      return '<div class="actions" id="admMoreBox" style="justify-content:center;align-items:center;gap:12px;margin-top:12px"><span class="note">Показано '+shown+' из '+total+'</span>'
        +(shown<total?'<button class="btn sec" id="admMore">Показать ещё</button>':"")+'</div>';
    }
    renderAdmin=async function(){
      if(!isAdmin||admTab!=="ads") return inner.apply(this,arguments);
      var k=admAdSt+"|"+admQ; if(k!==key){key=k;lim=PAGE}
      document.title="Модерация — Абисто";
      view().innerHTML='<div class="page">'+admBar()+'<div id="admBody">'+loadingBlock()+'</div></div>';bindAdmBar();
      var B=$("#admBody");
      var SL=[["active","Активные"],["blocked","Скрытые"],["draft","Черновики"],["archived","Архив"],["sold","Проданные"]];
      var r=await q(0,lim-1);
      if(admTab!=="ads"||admAdSt+"|"+admQ!==k||!$("#admBody")) return;
      if(r.error){B.innerHTML=emptyBlock("Ошибка",esc(errText(r.error)));return}
      var data=r.data||[], total=r.count==null?data.length:r.count, shown=data.length;
      B.innerHTML='<div class="toolbar adm-tb"><div class="tabs">'+SL.map(function(s){return '<button class="chip" data-admst="'+s[0]+'" aria-pressed="'+(admAdSt===s[0])+'">'+s[1]+'</button>'}).join("")+'</div><input class="inp" id="admQ" placeholder="Поиск по названию" value="'+esc(admQ)+'"></div>'
        +'<div class="panel" id="admAdList">'+(data.length?data.map(row).join(""):emptyBlock("Объявлений нет"))+'</div>'+(data.length?more(shown,total):"");
      $("#admQ").onchange=function(e){admQ=e.target.value.trim();renderAdmin()};
      (function bind(){
        var b=$("#admMore");if(!b)return;
        b.onclick=async function(){
          b.disabled=true;b.textContent="Загружаем…";
          var r2=await q(shown,shown+PAGE-1);
          if(admTab!=="ads"||admAdSt+"|"+admQ!==k||!$("#admAdList")) return;
          if(r2.error){toast(errText(r2.error));b.disabled=false;b.textContent="Показать ещё";return}
          var ids={};[].forEach.call(document.querySelectorAll("#admAdList [data-admdel]"),function(x){ids[x.dataset.admdel]=1});
          var add=(r2.data||[]);
          $("#admAdList").insertAdjacentHTML("beforeend",add.filter(function(a){return !ids[a.id]}).map(row).join(""));
          shown+=add.length;lim=Math.max(PAGE,shown);
          var tot=add.length<PAGE?shown:(r2.count==null?total:r2.count);
          $("#admMoreBox").outerHTML=more(shown,tot);bind();
        };
      })();
    };
  })();
})();
