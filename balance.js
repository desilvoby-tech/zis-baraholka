/* balance.js — бонусный баланс продавца на abisto.by (12.12.2026).
   В окне «Продвижение объявления» показывает баланс и, если его хватает, оплачивает тариф с баланса (promo_buy в sql/balance.sql).
   Если средств не хватает или функции в базе ещё нет — работает прежний путь: заявка ждёт оплаты. Отключить: убрать блок balance в config.js. */
(function () {
  if (window.__balanceJs) return; window.__balanceJs = 1;
  var BAL = null;
  function fmt(v) { return (Math.round(v * 100) / 100).toFixed(2) + " ƃ"; }
  function ok() { try { return typeof sb !== "undefined" && sb && typeof user !== "undefined" && user; } catch (e) { return false; } }
  function loadBal() {
    BAL = null;
    if (!ok()) return Promise.resolve(null);
    return sb.rpc("my_balance").then(function (r) { BAL = r.error ? null : +r.data; return BAL; }, function () { return null; });
  }
  function price(kind) {
    try { var t = PROMO_TARIFFS.filter(function (x) { return x[0] === kind; })[0]; return t ? t[2] : null; } catch (e) { return null; }
  }
  function decorate() {
    var b = document.querySelector('[id^="prBuy-"]'); if (!b) return;
    var box = b.parentNode; if (box.__bal) return; box.__bal = 1;
    loadBal().then(function (v) {
      if (v === null || !box.parentNode) return;
      var p = document.createElement("p"); p.className = "note";
      p.innerHTML = "Бонусный баланс: <b>" + fmt(v) + "</b>. Если средств хватает, продвижение включится сразу.";
      box.parentNode.insertBefore(p, box);
    });
  }
  try { new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[id^="prBuy-"]'); if (!b) return;
    if (b.__busy) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    var kind = b.id.slice(6), pr = price(kind);
    if (BAL === null || pr === null || BAL < pr) return;            // не хватает — прежний путь (заявка)
    var ad = (location.hash.split("/")[1] || "").split("?")[0]; if (!ad) return;
    e.stopImmediatePropagation(); e.preventDefault(); b.__busy = 1;
    sb.rpc("promo_buy", { p_ad: ad, p_kind: kind }).then(function (r) {
      b.__busy = 0;
      if (r.error) { try { toast(errText(r.error)); } catch (x) {} return; }
      BAL = +(r.data && r.data.balance);
      try { toast("Продвижение включено. Списано " + fmt(pr) + " с бонусного баланса"); loadPromos(true); } catch (x) {}
      var c = document.getElementById("mConfirm"); if (c) c.innerHTML = "";
    }, function () {
      b.__busy = 0;
      BAL = null;
      toast("Связь прервалась. Проверьте баланс и продвижение перед повторной оплатой.");
    });
  }, true);
})();
