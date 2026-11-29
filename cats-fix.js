/* abisto cats-fix (27.11.2026): плитки категорий на главной — ровная сетка в 2 ряда.
   Раньше ряды были разной длины, и последние плитки верхнего ряда висели без пары.
   Теперь плитки стоят столбиками по две (верх/низ), широкие — в паре с широкими, последние две — друг над другом.
   Разметку плиток делает штатная renderCats(); здесь только порядок. Подключается из config.js; чтобы отключить — удалить блок cats-fix. */
(function(){
  if(window.__abCatsFix) return; window.__abCatsFix=1;
  /* столбики: [верх, низ]; "*" — плитка «Все» */
  var COLS=[["*","electronics"],["realty","auto"],["jobs","services"],["clothes","phones"],["kids","computers"],["appliances","repair"],
    ["furniture","menswear"],["home","hobby"],["garden","animals"],["beauty","business"],["wedding","other"]];
  function css(){if(document.getElementById("catsFixCss"))return;var st=document.createElement("style");st.id="catsFixCss";
    st.textContent=".cat-row .cgrid{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;gap:10px;width:max-content;padding-right:16px}";
    document.head.appendChild(st)}
  function arrange(){var row=document.getElementById("catRow");if(!row)return;
    var tiles=[].slice.call(row.querySelectorAll(".cat"));if(!tiles.length||row.querySelector(".cgrid"))return;
    var order=smartOrder(tiles);
    var g=document.createElement("div");g.className="cgrid";order.forEach(function(t){g.appendChild(t)});
    row.innerHTML="";row.appendChild(g)}
  /* 29.11.2026: порядок плиток подстраивается — чаще открываемые разделы и разделы с большим числом объявлений идут первыми.
     Заходы считаются в этом браузере: клик по плитке и просмотр объявления из раздела. «Все» всегда первая;
     широкие плитки встают в пару с широкими, узкие — с узкими (сетка остаётся ровной). */
  var VK="abisto-catvisits",AK="abisto-catvis-ads";
  function rd(k,d){try{return JSON.parse(localStorage.getItem(k)||"null")||d}catch(e){return d}}
  function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function visit(cat){if(!cat)return;var v=rd(VK,{});v[cat]=(+v[cat]||0)+1;wr(VK,v)}
  function keyOf(t){return t.classList.contains("allcats")?"*":t.getAttribute("data-cat")}
  function smartOrder(tiles){var v=rd(VK,{}),base={};COLS.forEach(function(c,i){c.forEach(function(k,j){base[k]=i*2+j})});
    var items=tiles.map(function(t){var k=keyOf(t),n=parseInt(((t.querySelector(".n")||{}).textContent||"").replace(/\D/g,""),10)||0;
      return {t:t,k:k,wide:t.classList.contains("wide"),s:(+v[k]||0)*3+Math.log(n+1)/Math.LN2-(base[k]!=null?base[k]:99)*0.001}});
    var all=null,rest=[];items.forEach(function(it){if(it.k==="*")all=it;else rest.push(it)});
    rest.sort(function(a,b){return b.s-a.s});
    var out=[];function take(pred){for(var i=0;i<rest.length;i++)if(pred(rest[i]))return rest.splice(i,1)[0];return null}
    if(all){out.push(all.t);var p=take(function(x){return !x.wide})||take(function(){return true});if(p)out.push(p.t)}
    while(rest.length){var a=rest.shift();out.push(a.t);var b=take(function(x){return x.wide===a.wide})||take(function(){return true});if(b)out.push(b.t)}
    return out}
  document.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest(".cat-row .cat[data-cat]");if(c)visit(c.getAttribute("data-cat"))},true);
  function adVisit(){var m=location.hash.match(/^#ad\/(\d+)/);if(!m)return;var seen=rd(AK,[]);if(seen.indexOf(m[1])>=0)return;
    var n=0;(function t(){var a=rd("zis-ad-"+m[1],null);if(a&&a.cat){seen.push(m[1]);if(seen.length>300)seen=seen.slice(-300);wr(AK,seen);visit(a.cat)}else if(++n<20)setTimeout(t,300)})()}
  addEventListener("hashchange",adVisit);adVisit();
  var n=0;
  (function wait(){
    if(typeof renderCats==="function"){
      try{css();var _rc=renderCats;renderCats=function(){var r=_rc.apply(this,arguments);try{arrange()}catch(_){}return r};arrange()}
      catch(e){if(window.console)console.warn("cats-fix",e)} return}
    if(++n<400) setTimeout(wait,25);
  })();
})();
