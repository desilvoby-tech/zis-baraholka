#!/usr/bin/env python3
"""Генератор статических страниц объявлений Абисто с ЧПУ: /ob/<id>-<slug>.

Запускается GitHub Actions (см. .github/workflows/ob.yml) раз в час.
Берёт активные объявления из Supabase (публичный ключ из config.js),
пишет ob/*.html и sitemap-ob.xml, удаляет страницы снятых объявлений.
Только стандартная библиотека Python.
"""
import json, os, re, html, urllib.request, datetime, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://abisto.by"
OUT = os.path.join(ROOT, "ob")

TR = {"а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"e","ж":"zh","з":"z","и":"i","й":"y","к":"k","л":"l","м":"m",
      "н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"h","ц":"c","ч":"ch","ш":"sh","щ":"sch","ъ":"",
      "ы":"y","ь":"","э":"e","ю":"yu","я":"ya","і":"i","ў":"u"}

def slug(t, n=60):
    s = "".join(TR.get(c, c) for c in str(t).lower())
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    if len(s) > n:
        s = s[:n].rsplit("-", 1)[0] if "-" in s[:n] else s[:n]
    return s or "obyavlenie"

def ad_path(a):
    return "/ob/%d-%s" % (a["id"], slug(a.get("title") or ""))

def cfg():
    s = open(os.path.join(ROOT, "config.js"), encoding="utf-8").read()
    url = re.search(r'url:\s*"([^"]+)"', s).group(1)
    key = re.search(r'anonKey:\s*"([^"]+)"', s).group(1)
    return url, key

def fetch_ads(url, key):
    cols = "id,cat,sub,title,descr,price,price_type,haggle,cond,region,city,photos,created_at,bumped_at,currency,price_usd,is_demo"
    out, off = [], 0
    while True:
        q = "%s/rest/v1/ads?select=%s&status=eq.active&order=id.asc&limit=1000&offset=%d" % (url, cols, off)
        req = urllib.request.Request(q, headers={"apikey": key, "Authorization": "Bearer " + key, "User-Agent": "abisto-bot/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            part = json.loads(r.read().decode("utf-8"))
        out += part
        if len(part) < 1000:
            return out
        off += 1000

E = lambda s: html.escape(str(s if s is not None else ""), quote=True)

def price_text(a):
    if a.get("price_type") == "free":
        return "Даром"
    if a.get("price") is not None and a.get("price_type") != "deal":
        p = a["price"]
        p = int(p) if float(p).is_integer() else p
        return "{:,}".format(p).replace(",", "\u00a0") + "\u00a0ƃ"
    return "Договорная"

NO_COND = {"services", "jobs", "realty", "free"}

def page(a, cmap, siblings, photo_base, live=()):
    cat, sub = a.get("cat") or "", a.get("sub") or ""
    cname = cmap["cats"].get(cat, "")
    sslug = cmap["subs"].get(cat + "|" + sub)
    path = ad_path(a)
    url = SITE + path
    city = a.get("city") or a.get("region") or "Беларусь"
    pr = price_text(a)
    pr_seo = (" — %s руб." % ("{:g}".format(float(a["price"])))) if (a.get("price") is not None and a.get("price_type") == "fixed") else ""
    has_city = city.lower()[:max(4, len(city) - 1)] in a["title"].lower()
    title = "%s%s%s | Абисто" % (a["title"], pr_seo, "" if has_city else ", " + city)
    _d = a.get("descr") or ""
    _m = re.search(r"\s*(Объявление|Анкета|Отзывы?)\s+перенесен[аоы]?\s+с\s+([^\s:]+)[^\n]*$", _d, re.I)
    moved_note = ("Перенесено с %s с согласия продавца." % _m.group(2).rstrip(".,")) if _m else ""
    if _m: a = dict(a, descr=_d[:_m.start()].rstrip())
    moved_html = ('<p style="font-size:11px;color:#A3A9B4">' + E(moved_note) + "</p>") if moved_note else ""
    descr_raw = re.sub(r"\s+", " ", a.get("descr") or "").strip()
    head = a["title"] + pr_seo
    if not head.endswith("."):  # после «руб.» вторую точку не ставим
        head += "."
    meta_d = ("%s %s%s. %s" % (head, (sub + ", ") if sub else "", city, descr_raw))[:158]
    photos = [p for p in (a.get("photos") or []) if isinstance(p, str)][:10]
    img = lambda b, t=False: "%s/%s%s.jpg" % (photo_base, b, "_t" if t else "")
    og = img(photos[0]) if photos else SITE + "/og.png"
    bc = [("Абисто", SITE + "/")]
    if cname: bc.append((cname, SITE + "/kategorii/" + cat))
    if sslug: bc.append((sub, SITE + "/kategorii/" + sslug))
    bc.append((a["title"], url))
    ld_bc = {"@context": "https://schema.org", "@type": "BreadcrumbList",
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(bc)]}
    prod = {"@context": "https://schema.org", "@type": "Product", "name": a["title"], "url": url,
            "description": (descr_raw or a["title"])[:500]}
    if photos: prod["image"] = [img(p) for p in photos[:5]]
    if cname: prod["category"] = cname + (" / " + sub if sub else "")
    if a.get("price") is not None and a.get("price_type") == "fixed":
        prod["offers"] = {"@type": "Offer", "price": "{:g}".format(float(a["price"])), "priceCurrency": "BYN",
                          "availability": "https://schema.org/InStock", "url": url,
                          "areaServed": city}
        if cat not in NO_COND:  # у услуг, работы, недвижимости и «даром» состояние товара не указываем (SEO 10.12, Nout-2)
            prod["offers"]["itemCondition"] = "https://schema.org/NewCondition" if a.get("cond") == "new" else "https://schema.org/UsedCondition"
    date = (a.get("bumped_at") or a.get("created_at") or "")[:10]
    try:
        d = datetime.date.fromisoformat(date); date_h = d.strftime("%d.%m.%Y")
    except Exception:
        date_h = ""
    facts = []
    if cat not in NO_COND and a.get("cond") in ("new", "used"):
        facts.append(("Состояние", "Новое" if a["cond"] == "new" else "Б/у"))
    if a.get("haggle"): facts.append(("Торг", "уместен"))
    facts.append(("Город", ", ".join(x for x in [a.get("city"), a.get("region")] if x) or "Беларусь"))
    if date_h: facts.append(("Опубликовано", date_h))
    gal = "".join('<a href="%s" target="_blank" rel="noopener"><img src="%s" alt="%s — фото %d" loading="%s" width="320" height="240"></a>'
                  % (E(img(p)), E(img(p, True)), E(a["title"]), i + 1, "eager" if i == 0 else "lazy") for i, p in enumerate(photos))
    sib = "".join('<a class="ad" href="%s"><b>%s</b>%s<div class="muted">%s</div></a>'
                  % (ad_path(s), E(price_text(s)), E(s["title"]), E(s.get("city") or "")) for s in siblings)
    hub_link = ('<a class="btn sec" href="/ob/%s">Все объявления %s</a>' % HUBS[a["city"]]) if a.get("city") in live else ""
    descr_html = "<br>".join(E(l) for l in (a.get("descr") or "").splitlines()) or "Описание не указано."
    ld_prod = ('<script type="application/ld+json">' + json.dumps(prod, ensure_ascii=False) + '</script>') if "offers" in prod else ""
    return f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(meta_d)}">
<link rel="canonical" href="{url}"><meta name="robots" content="index,follow">
<meta property="og:type" content="product"><meta property="og:site_name" content="Абисто"><meta property="og:locale" content="ru_BY">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(meta_d)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{E(og)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/kategorii/k.css">
<style>.ob{{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}}.gal{{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory}}.gal img{{height:240px;width:auto;max-width:90vw;object-fit:cover;border-radius:12px;scroll-snap-align:start;background:#e8ecf2}}.box{{background:#fff;border:1px solid #dfe4ec;border-radius:12px;padding:16px}}.pr{{font-size:28px;font-weight:800;margin:0 0 10px}}.facts{{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:15px}}.facts dt{{color:#5b6880}}.facts dd{{margin:0}}.ds{{white-space:normal;max-width:780px}}@media(max-width:820px){{.ob{{grid-template-columns:1fr}}}}</style>
<script type="application/ld+json">{json.dumps(ld_bc, ensure_ascii=False)}</script>
{ld_prod}
</head><body>
<header class="h"><div class="w"><a class="logo" href="/"><img src="/logo.svg" alt="" width="34" height="34">Abisto</a><a class="post" href="/#post">+ Подать объявление</a></div></header>
<main class="w">
<nav class="bc" aria-label="Навигация">{" › ".join('<a href="%s">%s</a>' % (u.replace(SITE, "") or "/", E(n)) for n, u in bc[:-1])} › <span>{E(a["title"])}</span></nav>
<h1>{E(a["title"])}</h1>
<div class="ob"><div>
{('<div class="gal">' + gal + '</div>') if gal else ''}
<h2>Описание</h2><p class="ds">{descr_html}</p>{moved_html}
</div><aside class="box"><p class="pr">{E(pr)}</p><dl class="facts">{"".join("<dt>%s</dt><dd>%s</dd>" % (E(k), E(v)) for k, v in facts)}</dl>
<p><a class="btn" href="/#ad/{a["id"]}">Написать продавцу</a><a class="btn sec" href="/#ad/{a["id"]}">Показать телефон</a></p></aside></div>
{('<h2>Похожие объявления' + (' — ' + E(sub) if sub else '') + '</h2><div class="ads">' + sib + '</div>') if sib else ''}
<p style="margin-top:24px">{('<a class="btn sec" href="/kategorii/%s">Все объявления «%s»</a>' % (sslug, E(sub))) if sslug else ''}<a class="btn sec" href="/#post">Подать объявление бесплатно</a>{hub_link}</p>
</main>
<footer class="f"><div class="w"><a href="/kategorii/">Все категории</a> · <a href="/#rules">Правила</a> · <a href="/#privacy">Конфиденциальность</a> · © Абисто</div></footer>
<script src="/config.js"></script><script src="/kategorii/k.js"></script>
</body></html>
"""

# Городские страницы /ob/baraholka-<город> (SEO 14.12, Nout-2). Меньше HUB_MIN объявлений - noindex и нет в sitemap.
HUBS = {"Брест": ("baraholka-brest", "в Бресте"), "Минск": ("baraholka-minsk", "в Минске"),
        "Гомель": ("baraholka-gomel", "в Гомеле"), "Могилёв": ("baraholka-mogilev", "в Могилёве"),
        "Витебск": ("baraholka-vitebsk", "в Витебске"), "Гродно": ("baraholka-grodno", "в Гродно"),
        "Лида": ("baraholka-lida", "в Лиде"), "Бобруйск": ("baraholka-bobruysk", "в Бобруйске")}
HUB_MIN = 5

def plural(n, one, few, many):
    if n % 10 == 1 and n % 100 != 11: return one
    if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14: return few
    return many

def hub_page(city, ads, cmap, photo_base, live):
    name, inc = HUBS[city]
    url = SITE + "/ob/" + name
    n = len(ads)
    nobj = "%d %s" % (n, plural(n, "объявление", "объявления", "объявлений"))
    title = "Барахолка %s — объявления купить и продать | Абисто" % city
    meta_d = "Барахолка %s: %s на Абисто — вещи, техника, услуги. Цены и фото. Подайте своё объявление бесплатно и без комиссии." % (city, nobj)
    cats, subs = {}, {}
    for a in ads:
        c, sb = a.get("cat") or "", a.get("sub") or ""
        if c in cmap["cats"]: cats[c] = cats.get(c, 0) + 1
        if c + "|" + sb in cmap["subs"]: subs[(c, sb)] = subs.get((c, sb), 0) + 1
    top_c = sorted(cats.items(), key=lambda x: (-x[1], x[0]))
    top_s = sorted(subs.items(), key=lambda x: (-x[1], x[0]))[:12]
    cat_li = "".join('<li><a href="/kategorii/%s">%s</a> — %d</li>' % (c, E(cmap["cats"][c]), k) for c, k in top_c)
    sub_li = "".join('<li><a href="/kategorii/%s">%s</a> — %d</li>' % (cmap["subs"][c + "|" + sb], E(sb), k) for (c, sb), k in top_s)
    items = ads[:60]
    cards = []
    for a in items:
        ph = [p for p in (a.get("photos") or []) if isinstance(p, str)]
        pic = ('<img src="%s/%s_t.jpg" alt="%s" loading="lazy" width="320" height="240" style="width:100%%;height:160px;object-fit:cover;border-radius:8px">'
               % (E(photo_base), E(ph[0]), E(a["title"]))) if ph else ""
        cards.append('<a class="ad" href="%s">%s<b>%s</b>%s</a>' % (ad_path(a), pic, E(price_text(a)), E(a["title"])))
    faq = [
        ("Как подать объявление %s?" % inc, "Нажмите «Подать объявление», зарегистрируйтесь по почте или через Telegram, добавьте фото, цену и описание и укажите город %s. Размещение объявления бесплатное." % city),
        ("Берёт ли сайт комиссию с продажи?", "Нет. Покупатель и продавец договариваются напрямую, комиссии с продажи Абисто не берёт."),
        ("Как связаться с продавцом?", "Откройте объявление и нажмите «Написать продавцу» или «Показать телефон». Писать в чате могут зарегистрированные пользователи."),
        ("Что делать, если вещь уже продана?", "Отметьте своё объявление проданным в разделе «Мои объявления». Там же его можно отредактировать или удалить."),
    ]
    faq_html = "".join("<h3>%s</h3><p>%s</p>" % (E(q), E(a)) for q, a in faq)
    bc = [("Абисто", SITE + "/"), ("Барахолка " + city, url)]
    ld = [
        {"@context": "https://schema.org", "@type": "BreadcrumbList",
         "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": x, "item": u} for i, (x, u) in enumerate(bc)]},
        {"@context": "https://schema.org", "@type": "ItemList", "name": "Объявления " + inc, "numberOfItems": len(items),
         "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": SITE + ad_path(a)} for i, a in enumerate(items)]},
        {"@context": "https://schema.org", "@type": "FAQPage",
         "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]},
    ]
    ld_html = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False).replace("</", "<\\/") + "</script>" for x in ld)
    other = "".join('<a class="btn sec" href="/ob/%s">Барахолка %s</a>' % (HUBS[c][0], c) for c in HUBS if c != city and c in live)
    robots = "index,follow" if city in live else "noindex,follow"
    return f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(meta_d)}">
<link rel="canonical" href="{url}"><meta name="robots" content="{robots}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Абисто"><meta property="og:locale" content="ru_BY">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(meta_d)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/kategorii/k.css">
{ld_html}
</head><body>
<header class="h"><div class="w"><a class="logo" href="/"><img src="/logo.svg" alt="" width="34" height="34">Abisto</a><a class="post" href="/#post">+ Подать объявление</a></div></header>
<main class="w">
<nav class="bc" aria-label="Навигация"><a href="/">Абисто</a> › <span>Барахолка {E(city)}</span></nav>
<h1>Барахолка {E(city)} — объявления</h1>
<p class="intro">Здесь собраны объявления {inc}, размещённые на Абисто: сейчас активных — {n}. Можно купить вещи и технику у частных продавцов, найти услуги или бесплатно выставить то, что вам больше не нужно. Список обновляется автоматически, свежие объявления показываются первыми.</p>
<p><a class="btn" href="/#post">Подать объявление бесплатно</a> <a class="btn sec" href="/kategorii/">Все категории</a></p>
<h2>Свежие объявления {inc}</h2>
<div class="ads">{"".join(cards)}</div>
<h2>Что продают {inc}: разделы</h2><p class="intro">Цифра показывает, сколько объявлений из города {E(city)} сейчас в разделе. Страницы разделов показывают объявления по всей Беларуси.</p><ul>{cat_li}</ul>
<h2>Популярные рубрики</h2><ul>{sub_li}</ul>
<section class="faq"><h2>Как купить {inc}</h2><p>Выберите объявление и посмотрите фото, цену, состояние и описание. Напишите продавцу или позвоните и уточните всё, что важно: размер, комплектность, следы использования, возможен ли торг. О месте и времени встречи договоритесь заранее. Осмотрите вещь до оплаты, технику по возможности проверьте в работе и не переводите деньги незнакомым людям заранее.</p>
<h2>Как продать {inc}</h2><p>Сделайте несколько фотографий при хорошем освещении, в заголовке напишите, что именно продаёте, а в описании укажите состояние, размеры или модель и недостатки, если они есть. Поставьте цену или отметьте, что она договорная. Чем понятнее объявление, тем меньше лишних вопросов от покупателей.</p>
<h2>Вопросы и ответы</h2>{faq_html}</section>
<p style="margin-top:24px"><a class="btn sec" href="/#post">Подать объявление бесплатно</a>{other}</p>
</main>
<footer class="f"><div class="w"><a href="/kategorii/">Все категории</a> · <a href="/#rules">Правила</a> · <a href="/#privacy">Конфиденциальность</a> · © Абисто</div></footer>
<script src="/config.js"></script><script src="/kategorii/k.js"></script>
</body></html>
"""

def short_page(a):
    """Короткий адрес /ob/<id> -> полный. GitHub Pages не умеет 301, поэтому мгновенный meta refresh и canonical (SEO 17.12, Nout-2)."""
    path = ad_path(a)
    return ('<!doctype html>\n<html lang="ru"><head><meta charset="utf-8"><title>%s | Абисто</title>'
            '<link rel="canonical" href="%s%s"><meta http-equiv="refresh" content="0; url=%s"></head>'
            '<body><a href="%s">%s</a></body></html>\n') % (E(a["title"]), SITE, path, path, path, E(a["title"]))

def write_hubs(ads, cmap, photo_base, live):
    """Пишет городские страницы; возвращает имена файлов и строки для sitemap-ob.xml."""
    srt = sorted(ads, key=lambda x: x.get("bumped_at") or x.get("created_at") or "", reverse=True)
    names, sm = set(), []
    for city, (name, _) in HUBS.items():
        mine = [a for a in srt if a.get("city") == city]
        p = os.path.join(OUT, name + ".html")
        new = hub_page(city, mine, cmap, photo_base, live)
        if not os.path.exists(p) or open(p, encoding="utf-8").read() != new:
            open(p, "w", encoding="utf-8").write(new)
        names.add(name + ".html")
        if city in live:
            lm = max((a.get("bumped_at") or a.get("created_at") or "")[:10] for a in mine)
            sm.append("  <url><loc>%s/ob/%s</loc>%s<changefreq>daily</changefreq><priority>0.8</priority></url>"
                      % (SITE, name, ("<lastmod>%s</lastmod>" % lm) if lm else ""))
    return names, sm

def catmap():
    """Названия рубрик и ЧПУ подрубрик берём из хлебных крошек страниц kategorii/*.html."""
    m = {"cats": {}, "subs": {}}
    d = os.path.join(ROOT, "kategorii")
    for f in sorted(os.listdir(d)):
        if not f.endswith(".html"):
            continue
        s = open(os.path.join(d, f), encoding="utf-8").read()
        j = re.search(r'"BreadcrumbList","itemListElement":(\[.*?\])\}</script>', s)
        if not j:
            continue
        it = json.loads(j.group(1))
        if len(it) >= 3:
            m["cats"][it[2]["item"].rsplit("/", 1)[1]] = it[2]["name"]
        if len(it) == 4:
            m["subs"][it[2]["item"].rsplit("/", 1)[1] + "|" + it[3]["name"]] = it[3]["item"].rsplit("/", 1)[1]
    return m

ADS_RE = re.compile(r'(<div id="ads" class="ads" data-q="([^"]*)">)(.*?)(</div>)', re.S)

def inject_kategorii(ads):
    """Вставляет свежие объявления прямо в HTML статичных страниц /kategorii/, чтобы их видели поисковики.
    Живой список по-прежнему подгружает kategorii/k.js; здесь только серверная копия со ссылками /ob/."""
    kdir = os.path.join(ROOT, "kategorii")
    if not os.path.isdir(kdir):
        return 0
    srt = sorted(ads, key=lambda x: x.get("bumped_at") or x.get("created_at") or "", reverse=True)
    n = 0
    for f in sorted(os.listdir(kdir)):
        if not f.endswith(".html"):
            continue
        p = os.path.join(kdir, f)
        t = open(p, encoding="utf-8").read()
        def rep(m):
            cat, _, sub = html.unescape(m.group(2)).partition("|")
            items = [a for a in srt if (not cat or a.get("cat") == cat) and (not sub or a.get("sub") == sub)][:12]
            if items:
                body = "".join('<a class="ad" href="%s"><b>%s</b>%s<span class="muted" style="display:block">%s</span></a>'
                               % (E(ad_path(a)), E(price_text(a)), E(a["title"]), E(a.get("city") or "")) for a in items)
            else:
                body = '<p class="muted">Пока нет объявлений — <a href="/#post">разместите первое</a>.</p>'
            return m.group(1) + "<!--ssr-ads-->" + body + "<!--/ssr-ads-->" + m.group(4)
        t2 = ADS_RE.sub(rep, t, count=1)
        if t2 != t:
            open(p, "w", encoding="utf-8").write(t2)
            n += 1
    return n

def main():
    url, key = cfg()
    ads = json.load(open(sys.argv[1], encoding="utf-8")) if len(sys.argv) > 1 else fetch_ads(url, key)
    ads = [a for a in ads if not a.get("is_demo") and a.get("title")]
    cmap = catmap()
    photo_base = url + "/storage/v1/object/public/photos"
    os.makedirs(OUT, exist_ok=True)
    keep = set()
    by_sub = {}
    for a in sorted(ads, key=lambda x: x.get("bumped_at") or x.get("created_at") or "", reverse=True):
        by_sub.setdefault((a.get("cat"), a.get("sub")), []).append(a)
    live = {c for c in HUBS if sum(1 for a in ads if a.get("city") == c) >= HUB_MIN}
    for a in ads:
        sib = [s for s in by_sub.get((a.get("cat"), a.get("sub")), []) if s["id"] != a["id"]][:8]
        name = ad_path(a)[4:] + ".html"
        keep.add(name)
        p = os.path.join(OUT, name)
        new = page(a, cmap, sib, photo_base, live)
        if not os.path.exists(p) or open(p, encoding="utf-8").read() != new:
            open(p, "w", encoding="utf-8").write(new)
        short = "%d.html" % a["id"]
        keep.add(short)
        p = os.path.join(OUT, short)
        new = short_page(a)
        if not os.path.exists(p) or open(p, encoding="utf-8").read() != new:
            open(p, "w", encoding="utf-8").write(new)
    hub_files, hub_sm = write_hubs(ads, cmap, photo_base, live)
    keep |= hub_files
    for f in os.listdir(OUT):
        if f.endswith(".html") and f not in keep:
            os.remove(os.path.join(OUT, f))
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for a in sorted(ads, key=lambda x: x["id"]):
        lm = (a.get("bumped_at") or a.get("created_at") or "")[:10]
        sm.append("  <url><loc>%s%s</loc>%s<changefreq>weekly</changefreq><priority>0.6</priority></url>"
                  % (SITE, ad_path(a), ("<lastmod>%s</lastmod>" % lm) if lm else ""))
    sm += hub_sm
    sm.append("</urlset>")
    smt = "\n".join(sm) + "\n"
    sp = os.path.join(ROOT, "sitemap-ob.xml")
    if not os.path.exists(sp) or open(sp, encoding="utf-8").read() != smt:
        open(sp, "w", encoding="utf-8").write(smt)
    print("ads:", len(ads), "kategorii updated:", inject_kategorii(ads))

if __name__ == "__main__":
    main()
