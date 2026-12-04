#!/usr/bin/env python3
"""Страницы разделов abisto.by/nedvizhimost, /avto, /uslugi — серверная копия для поисковиков (05.12.2026, P2-7).

Пишет между метками <!--ssr-vert-->…<!--/ssr-vert--> H1, вводный текст, подкатегории (из kategorii/<раздел>.html)
и свежие объявления со ссылками /ob/. Скрипт-обёртка страницы, подгружающий основной сайт, не меняется.
Запускается в .github/workflows/ob.yml после tools/gen_ob.py.
  python3 tools/gen_vert.py          — объявления из Supabase
  python3 tools/gen_vert.py --local  — без базы: карточки из уже сгенерированных kategorii/<раздел>.html
Отключить — убрать шаг из ob.yml и блок <!--ssr-vert-->…<!--/ssr-vert--> из страниц.
"""
import os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_ob import ROOT, E, ad_path, price_text, cfg, fetch_ads  # noqa: E402

VERTS = [
    ("nedvizhimost.html", "realty", "Недвижимость", "Недвижимость в Беларуси — купить, снять, посуточно",
     "Абисто Недвижимость — бесплатные объявления о продаже и аренде недвижимости по всей Беларуси: квартиры, комнаты, "
     "дома и дачи, участки, гаражи и машиноместа, коммерческая недвижимость, новостройки. Объявления от собственников "
     "и агентств в Минске, Гомеле, Бресте, Гродно, Витебске, Могилёве и других городах."),
    ("avto.html", "auto", "Авто", "Авто в Беларуси — купить авто, запчасти, услуги",
     "Абисто Авто — бесплатные объявления о продаже легковых авто, грузовиков и автобусов, мототехники, спецтехники, "
     "прицепов, запчастей, шин и дисков, аксессуаров и автохимии по всей Беларуси. Продавайте и покупайте с рук "
     "без комиссии в Минске, Гомеле, Бресте, Гродно, Витебске, Могилёве и других городах."),
    ("uslugi.html", "services", "Услуги", "Услуги в Беларуси — найти специалиста",
     "Абисто Услуги — объявления частных мастеров и компаний по всей Беларуси: ремонт и строительство, грузоперевозки, "
     "уборка, красота и здоровье, обучение и репетиторы, ремонт техники, услуги для авто, праздники и фотосъёмка. "
     "Найдите специалиста рядом и договоритесь напрямую, без посредников."),
]
VERT_RE = re.compile(r"<!--ssr-vert-->.*?<!--/ssr-vert-->", re.S)
GRID_RE = re.compile(r'<h2>Подкатегории</h2>(<ul class="grid">.*?</ul>)', re.S)
SSR_RE = re.compile(r"<!--ssr-ads-->(.*?)<!--/ssr-ads-->", re.S)


def card(a):
    return ('<a class="ad" href="%s"><b>%s</b>%s<span class="muted" style="display:block">%s</span></a>'
            % (E(ad_path(a)), E(price_text(a)), E(a["title"]), E(a.get("city") or "")))


def build(ads=None):
    srt = sorted(ads or [], key=lambda x: x.get("bumped_at") or x.get("created_at") or "", reverse=True)
    n = 0
    for fname, cat, short, h1, intro in VERTS:
        p = os.path.join(ROOT, fname)
        if not os.path.exists(p):
            continue
        t = open(p, encoding="utf-8").read()
        kp = os.path.join(ROOT, "kategorii", cat + ".html")
        kt = open(kp, encoding="utf-8").read() if os.path.exists(kp) else ""
        g = GRID_RE.search(kt)
        if ads is None:
            m = SSR_RE.search(kt)
            items = m.group(1) if m and 'class="ad"' in m.group(1) else ""
        else:
            items = "".join(card(a) for a in [x for x in srt if x.get("cat") == cat][:24])
        body = ('<!--ssr-vert--><link rel="stylesheet" href="/kategorii/k.css">'
                '<header class="h"><div class="w"><a class="logo" href="/"><img src="/logo.svg" alt="" width="34" height="34">Abisto</a>'
                '<a class="post" href="/#post">+ Подать объявление</a></div></header><main class="w">'
                '<nav class="bc" aria-label="Навигация"><a href="/">Абисто</a> › <span>%s</span></nav>'
                '<h1>%s</h1><p class="intro">%s</p>'
                '<p><a class="btn" href="/kategorii/%s">Все объявления раздела</a> <a class="btn sec" href="/#post">Подать объявление бесплатно</a></p>'
                '%s<h2>Свежие объявления</h2><div class="ads">%s</div></main>'
                '<footer class="f"><div class="w"><a href="/kategorii/">Все категории</a> · <a href="/#rules">Правила</a> · '
                '<a href="/#privacy">Конфиденциальность</a> · © Абисто</div></footer><!--/ssr-vert-->'
                % (E(short), E(h1), E(intro), cat, ("<h2>Подкатегории</h2>" + g.group(1)) if g else "",
                   items or '<p class="muted">Пока нет объявлений — <a href="/#post">разместите первое</a>.</p>'))
        if VERT_RE.search(t):
            t2 = VERT_RE.sub(lambda _m: body, t, count=1)
        else:
            t2 = t.replace("</noscript>", "</noscript>" + body, 1)
        if t2 != t:
            open(p, "w", encoding="utf-8").write(t2)
            n += 1
    return n


if __name__ == "__main__":
    ads = None
    if "--local" not in sys.argv[1:]:
        try:
            url, key = cfg()
            ads = [a for a in fetch_ads(url, key) if not a.get("is_demo") and a.get("title")]
        except Exception as e:  # не роняем общий шаг обновления страниц: берём карточки из kategorii/
            print("нет доступа к базе, беру карточки из kategorii/:", e)
    try:
        print("verticals updated:", build(ads))
    except Exception as e:
        print("verticals: ошибка", e)
