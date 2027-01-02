/* Общий вход для servis.abisto.by (02.01.2027).
   1) Страница /sso.html#/kabinet/ : вошёл - вернуть на servis, не вошёл - отправить на #login, после входа сайт сам вернёт сюда.
   2) Она же невидимой рамкой на servis: по запросу отдаёт короткий пропуск (access token), почту и имя. Ключ продления (refresh token) не отдаётся.
   Отвечает только адресу HOST. Чтобы отключить общий вход - удалить sso.html и sso.js. */
(function(){
  var HOST="https://servis.abisto.by",KEY="sb-api-auth-token",URL_="https://api.abisto.by",PUB="sb_publishable_Uykq4JYZ01U3ghb_O2sLXW_TqXK-tmT",cl=null;
  function saved(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
  function client(){
    if(!cl)cl=new Promise(function(ok,no){var s=document.createElement("script");s.src="/supabase-2.118.0.js";
      s.onload=function(){ok(window.supabase.createClient(URL_,PUB,{auth:{storageKey:KEY,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false,flowType:"pkce"}}))};
      s.onerror=function(){cl=null;no(new Error("lib"))};document.head.appendChild(s)});
    return cl;
  }
  function session(){
    var s=saved();if(!s||!s.access_token)return Promise.resolve(null);
    if(s.user&&s.expires_at*1000-Date.now()>120000)return Promise.resolve(s);
    return client().then(function(c){return c.auth.getSession()}).then(function(r){if(r.error&&saved())throw r.error;return r.data.session});
  }
  function pass(s){if(!s)return null;var u=s.user||{},m=u.user_metadata||{};return {a:s.access_token,x:s.expires_at*1000,e:u.email||"",n:m.full_name||m.name||""}}
  if(window.parent!==window){
    addEventListener("message",function(e){
      if(e.origin!==HOST||e.source!==window.parent||!e.data||!e.data.sso)return;
      var id=e.data.id,p=e.data.sso==="get"?session().then(pass):e.data.sso==="out"?client().then(function(c){return c.auth.signOut({scope:"local"})}).then(function(){try{localStorage.removeItem(KEY)}catch(x){}return null}):null;
      if(!p)return;
      p.then(function(v){window.parent.postMessage({sso:"ok",id:id,s:v},HOST)},function(){window.parent.postMessage({sso:"err",id:id},HOST)});
    });
    window.parent.postMessage({sso:"ready"},HOST);
    return;
  }
  var to=location.hash.slice(1);if(!/^\/[a-z0-9\/-]*$/.test(to))to="/kabinet/";
  function login(){try{sessionStorage.setItem("zis-after-login","#"+to);sessionStorage.setItem("zis-after-path","/sso.html")}catch(e){}location.replace("/#login")}
  session().then(function(s){if(s)location.replace(HOST+to);else login()},login);
})();
