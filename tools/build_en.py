"""교회 홈페이지 영어판 만들기.
한국어 페이지(index·about·greeting·welcome·news·mission·nk)를 읽어 영어판(en.html, en-*.html)을 새로 만들고,
모든 페이지 머리글에 KO | EN 버튼을 답니다. 번역 표는 tr.py.
매주 바뀌는 글(주보 제목·설교 날짜·성경 구절·사진 수)은 아래 RULES로 바꾸고,
표에 없는 새 문장은 한국어 그대로 두고 끝에 MISSING으로 알려 줍니다.
"""
import re, json, sys, os
from bs4 import BeautifulSoup, Comment
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from tr import T

ROOT = os.path.join(HERE, '..') + '/'
PAGES = ['index', 'about', 'greeting', 'welcome', 'news', 'mission', 'nk']
EN = {'index': 'en.html'} | {p: f'en-{p}.html' for p in PAGES if p != 'index'}
KO = {p: f'{p}.html' for p in PAGES}
KO_RE = re.compile('[가-힣]')
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
KEEP = {'높은뜻 하나되는선교회', '높은뜻하나되는 교회', '높은뜻하나되는선교회'}
BOOKS = dict(zip(
    '창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야 예레미야애가 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록'.split(),
    ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Songs', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', 'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation']))


def verse(s):
    """'히브리서  10장  23절 ~ 25절' → 'Hebrews 10:23–25' (모르는 모양이면 None)"""
    s = re.sub(r'\s+', ' ', s.strip())
    m = re.match(r'^(\S+) (\d+)장 (\d+)절(?: ?[~-] ?(?:(\d+)장 )?(\d+)절)?$', s)
    if not m or m.group(1) not in BOOKS:
        return None
    b, c1, v1, c2, v2 = m.groups()
    out = f'{BOOKS[b]} {c1}:{v1}'
    if v2:
        out += f'–{c2}:{v2}' if c2 and c2 != c1 else f'–{v2}'
    return out


def md(m, d):
    return f'{MON[int(m) - 1]} {int(d)}'


RULES = [
    (r'^(\d{4})년 (\d{1,2})월 (\d{1,2})일 주보 \(통권 (\d+)호\)$', lambda g: f'Bulletin · {md(g[1], g[2])}, {g[0]} (No. {g[3]})'),
    (r'^(\d{4})년 (\d{1,2})월 (\d{1,2})일 주보$', lambda g: f'Bulletin · {md(g[1], g[2])}, {g[0]}'),
    (r'^(\d{4})년 (\d{1,2})월 (\d{1,2})일$', lambda g: f'{md(g[1], g[2])}, {g[0]}'),
    (r'^제(\d+)권 (\d+)호 \(통권 (\d+)호\)$', lambda g: f'Vol. {g[0]} No. {g[1]} (No. {g[2]})'),
    (r'^주보 제(\d+)권 (\d+)호\(통권 (\d+)호\) 기준$', lambda g: f'As of bulletin Vol. {g[0]} No. {g[1]} (No. {g[2]})'),
    (r'^(\d{4})\. (\d{1,2})\. (\d{1,2}) 주일예배$', lambda g: f'Sunday Worship · {md(g[1], g[2])}, {g[0]}'),
    (r'^(\d{1,2})월 (\d{1,2})일 주일예배 영상 보기 \(유튜브\)$', lambda g: f'Watch the {md(g[0], g[1])} Sunday service (YouTube)'),
    (r'^\[주일예배\] (.+)$', lambda g: f'[Sunday Worship] {tr_s(g[0])}'),
    (r'^\[1분 메시지\] (.+)$', lambda g: f'[1-Minute Message] {tr_s(g[0])}'),
    (r'^본문: (.+)$', lambda g: f'Scripture: {verse(g[0]) or g[0]}'),
    (r'^사진 (\d+)장 · 영상 (\d+)개$', lambda g: f'{g[0]} photo{"s" if g[0] != "1" else ""} · {g[1]} video{"s" if g[1] != "1" else ""}'),
    (r'^사진 (\d+)장$', lambda g: f'{g[0]} photo{"s" if g[0] != "1" else ""}'),
    (r'^(\d{1,2})월 (\d{1,2})일 반찬나눔 · (.+)$', lambda g: f'{md(g[0], g[1])} side-dish sharing · {tr_s(g[2])}'),
    (r'^(\d{1,2})월 (\d{1,2})일 · (.+)$', lambda g: f'{md(g[0], g[1])} · {tr_s(g[2])}'),
    (r'^국내선교 · (.+)$', lambda g: f'Domestic mission · {tr_s(g[0])}'),
]
# '11월 13일 · 무를 넣어 …' 같은 브릿지 표의 항목에서 날짜를 뗀 문장도 쓸 수 있게
for k, v in list(T.items()):
    m = re.match(r'^\d{1,2}월 \d{1,2}일 · (.+)$', k)
    if m and m.group(1) not in T:
        T[m.group(1)] = re.sub(r'^\w{3} \d{1,2} · ', '', v)
missing = set()


def tr_s(s):
    """한 문장 번역(앞뒤 공백 없는 글). 없으면 None 대신 원문."""
    if s in T:
        return T[s]
    v = verse(s)
    if v:
        return v
    for pat, fn in RULES:
        m = re.match(pat, s)
        if m:
            return fn(m.groups())
    if s in KEEP:
        return s
    missing.add(s)
    return s


def tr(v):
    s = v.strip()
    if not s or not KO_RE.search(s):
        return v
    return v.replace(s, tr_s(s))


def lang_switch(page, lang):
    ko_href, en_href = KO[page], EN[page]
    if lang == 'ko':
        return (f'<div class="lang-sw" role="group" aria-label="언어 선택 / Language">'
                f'<a href="{ko_href}" lang="ko" aria-current="true">KO</a>'
                f'<a href="{en_href}" lang="en" hreflang="en">EN</a></div>')
    return (f'<div class="lang-sw" role="group" aria-label="Language / 언어 선택">'
            f'<a href="{ko_href}" lang="ko" hreflang="ko">KO</a>'
            f'<a href="{en_href}" lang="en" aria-current="true">EN</a></div>')


def add_switch(html, page, lang):
    html = re.sub(r'(?:^[ \t]*\n)*^[ \t]*<div class="lang-sw".*?</div>\n?', '', html, flags=re.S | re.M)
    anchor = '  <a class="side-first"'
    assert anchor in html, page
    return html.replace(anchor, '  ' + lang_switch(page, lang) + '\n' + anchor, 1)


LINK = re.compile(r'^(index|about|greeting|welcome|news|mission|nk)\.html(#.*)?$')


def build():
    for p in PAGES:
        raw = open(ROOT + KO[p], encoding='utf-8').read()
        ko = add_switch(raw, p, 'ko')
        ko = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*"[^>]*>', '', ko)
        alt = (f'\n<link rel="alternate" hreflang="ko" href="https://godswillhana.org/{KO[p]}">'
               f'\n<link rel="alternate" hreflang="en" href="https://godswillhana.org/{EN[p]}">')
        # 접속 국가에 따라 언어를 자동으로 바꾸는 스크립트(교회 저장소 lang.js)
        ko = re.sub(r'\s*<script src="[^"]*lang\.js[^"]*"></script>', '', ko)
        ko = ko.replace('</title>', '</title>' + alt + '\n<script src="/lang.js?v=20261222"></script>', 1)
        if ko != raw:
            open(ROOT + KO[p], 'w', encoding='utf-8').write(ko)

        soup = BeautifulSoup(add_switch(ko, p, 'en'), 'html.parser')
        soup.html['lang'] = 'en'
        # 메뉴의 'English' 칸 → 영어판에서는 '한국어'(한국어 첫 화면으로)
        for a in soup.select('.side-nav a[href="en.html"]'):
            for s in a.find_all('span'):
                if s.get_text(strip=True) == 'English':
                    s.string = '한국어'
            a['href'] = KO[p]
            a['lang'] = 'ko'
            a['hreflang'] = 'ko'
            if 'aria-current' in a.attrs:
                del a['aria-current']
        # 4E 단계 제목(영어 꼬리표와 겹치지 않게)
        E4 = {'만남': 'Meeting', '필요를 살핌': 'Seeing Needs', '관계 맺기': 'Building Trust', '동역하기': 'Partnering Together'}
        for h in soup.select('.msn-4e h3'):
            if h.get_text(strip=True) in E4:
                h.string = E4[h.get_text(strip=True)]
        for th in soup.select('.latest:not(.latest-short) > a.thumb'):   # 설교 카드: 한국어 슬라이드 그림 대신 영어 글자로 그림
            for im in th.select('img.thumb-img'): im.decompose()
            th['class']=th.get('class',[])+['thumb-en']
        for sm in soup.select('.msn-mini > .msn-en'):   # 영어 제목과 겹치는 작은 영어
            sm.decompose()
        for sm in soup.select('.ke-ko'):   # 배너의 '케냐'(영어 Kenya와 겹침)
            sm.decompose()
        for sm in soup.select('.nbm-ice li small'):
            sm.decompose()
        for h in soup.find_all('h3'):
            if h.get_text(strip=True).startswith('마음의 습속') and h.small:
                h.small.decompose()
        for t in soup.find_all(string=True):
            if isinstance(t, Comment) or t.parent.name in ('script', 'style'):
                continue
            n = tr(str(t))
            if n != str(t):
                t.replace_with(n)
        for el in soup.find_all(True):
            for a, v in list(el.attrs.items()):
                if a in ('data-photos', 'href', 'src', 'class', 'id', 'style'):
                    continue
                if isinstance(v, str) and KO_RE.search(v):
                    el[a] = tr(v)
            v = el.get('data-photos')
            if v:
                arr = json.loads(v)
                for x in arr:
                    if 'cap' in x:
                        x['cap'] = tr(x['cap'])
                el['data-photos'] = json.dumps(arr, ensure_ascii=False)
        for a in soup.find_all(href=True):
            m = LINK.match(a['href'])
            if m and 'lang' not in a.attrs and 'hreflang' not in a.attrs:
                a['href'] = EN[m.group(1)] + (m.group(2) or '')
        open(ROOT + EN[p], 'w', encoding='utf-8').write(str(soup))
    print('MISSING', len(missing))
    for m in sorted(missing):
        print(' ', m)


if __name__ == '__main__':
    build()
