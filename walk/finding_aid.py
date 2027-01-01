"""Writes the finding aid for the room behind the locked door: finding-aid/index.html to read, and finding-aid/finding-aid.xml in EAD 2002,
the format archives exchange. The description follows DACS (Describing Archives: A Content Standard). The container list comes from
library.json, so it stays true to the shelves. refresh.py runs this after every rebuild."""
import datetime, html, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a); esc = lambda s: html.escape(str(s or ''), quote=True)
SITE = 'https://paranoidreading.com'; MONTHS = 'January February March April May June July August September October November December'.split()
d = json.load(open(P('walk/library.json'))); room = next(r for r in d['rooms'] if r.get('kind') == 'gladio'); B = d['books']
at, groups = 0, []
for name, n in room['topics']: groups.append([name, [B[i] for i in room['items'][at:at + n]]]); at += n
DOS = 'Gladio dossier: '; series = [
    ('1', 'Academic papers', [g for g in groups if not g[0].startswith(DOS) and not g[0].startswith('Press')], 'Journal articles, book chapters and theses, in subseries by subject. Each item has one place, under its main subject, although the catalogue may file it under several. Arranged by author within each subseries.'),
    ('2', 'Press, magazines and reports', [g for g in groups if g[0].startswith('Press')], 'Reportage, essays, magazine issues, blog posts and reports that are not academic papers. Arranged by author.'),
    ('3', 'Gladio dossier', [[g[0][len(DOS):][:1].upper() + g[0][len(DOS):][1:], g[1]] for g in groups if g[0].startswith(DOS)], 'Books, press, primary documents and academic papers on the stay behind networks and what came after, in the order of the dossier on the website. Each file carries a grade for the kind of claim it makes.')]
ys = [b['y'] for s in series for g in s[2] for b in g[1] if isinstance(b.get('y'), int) and b['y'] > 1800]; lo, hi = min(ys), max(ys); total = sum(len(g[1]) for s in series for g in s[2]); count = lambda s: sum(len(g[1]) for g in s[2])
today = datetime.date.today(); stamp = P('finding-aid/finding-aid.xml')
TITLE = 'Paranoid Reading Collection of Academic Papers and Gladio Files'; REF = 'PR-001'
bulk = sorted(ys); bulk = bulk[len(bulk) // 10]
acad = [b for s in series for g in s[2] for b in g[1] if b.get('ap')]
F = [  # label, EAD element, paragraphs
    ('Scope and content', 'scopecontent', [
        f'The collection brings together {total} sources on covert power and the writing about it: stay behind networks, the strategy of tension, the CIA and covert action, fascism and the far right, the drug trade, policing and informants, conspiracy culture, and the crime, weird and paranoid fiction that deals with the same events. {len(acad)} of them are academic papers.',
        'It is a collection of references, not of originals. Each item is a description with a link to the source where one is known. No article is copied or stored here.',
        'The collection is strongest on postwar Italy, the United States, Mexico and the Japanese right, and on literary criticism of James Ellroy, Roberto Bola\u00f1o, Thomas Pynchon and Cormac McCarthy. It is thin on the assassinations of the 1960s, on Africa and on the Middle East.']),
    ('Collection history', 'custodhist', [
        'The collection grew out of a private reading library kept by Steven Anteau for Paranoid Reading, a website and video channel on fiction, fascism and parapolitics. The Gladio dossier was compiled in 2026. On January 1, 2027 it was joined by 376 academic papers found through searches of Undermind, a research search engine, and chosen by subject.',
        'Entries carry over the judgments of that library. What is here reflects one reader\u2019s interests, and its silences are his too.']),
    ('Arrangement', 'arrangement', [f'Arranged in {len(series)} series: ' + '; '.join(f'Series {s[0]}, {s[1]} ({count(s)} items)' for s in series) + '. The arrangement is the collector\u2019s, and matches the order of the shelves in the 3D library.']),
    ('Conditions governing access', 'accessrestrict', ['The description is open to everybody. The sources are held by their publishers, and some are behind a paywall. A public or university library can often supply those.']),
    ('Conditions governing use', 'userestrict', ['The sources belong to their authors and publishers. Ask them for permission to reproduce. The summaries may be quoted with credit to Paranoid Reading.']),
    ('Processing information', 'processinfo', [
        'Every DOI added on January 1, 2027 was checked against its registry. Journal, volume and page details were filled in from Crossref where it had them. Some older entries still lack them.',
        'Each item is described with a title, author, date and one sentence summary. Evidence grades describe the kind of claim a source makes, for example peer reviewed, reportage or contested. They do not measure its quality.',
        'This finding aid is generated from the catalogue by a script and brought up to date whenever the catalogue changes. Its description was drafted with Claude, an AI model, and has not been reviewed by a second archivist.']),
    ('Related materials', 'relatedmaterial', [f'The Gladio dossier, with the reasoning behind each grade: {SITE}/dossiers/gladio/. The full catalogue, including novels, films and non-fiction: {SITE}/library/. For originals rather than references, see the National Security Archive at George Washington University, and the CIA Freedom of Information Act Electronic Reading Room.'])]
CITE = f'[Title of item], {TITLE}, {REF}, Paranoid Reading, {SITE}/finding-aid/.'
ABS = f'{total} references on covert power, fascism, the drug trade and conspiracy, with the fiction and criticism that deal with them. {len(acad)} are academic papers.'
SUBJ = ['Intelligence service', 'Terrorism--Italy--History--20th century', 'Fascism', 'Right-wing extremists', 'Drug traffic', 'Conspiracy theories', 'Noir fiction--History and criticism', 'Secrecy--Political aspects']
link = lambda b: b['url'] if re.match(r'https?:', b.get('url') or '') else 'https://doi.org/' + b['doi'] if b.get('doi') else ''
def by(b): return re.sub(r'^Ed\.\s*', '', b.get('by') or '') if not b['id'].startswith('gd-') else ''

# ---------- EAD 2002 ----------
num, X = 0, []
for sid, sname, gs, note in series:
    X.append(f'<c01 level="series" id="s{sid}"><did><unitid>{REF}.{sid}</unitid><unittitle>{esc(sname)}</unittitle><physdesc><extent>{sum(len(g[1]) for g in gs)} items</extent></physdesc></did><scopecontent><p>{esc(note)}</p></scopecontent>')
    for k, (g, L) in enumerate(gs, 1):
        X.append(f'<c02 level="subseries" id="s{sid}-{k}"><did><unitid>{REF}.{sid}.{k}</unitid><unittitle>{esc(g)}</unittitle><physdesc><extent>{len(L)} {"item" if len(L) == 1 else "items"}</extent></physdesc></did>')
        for b in L:
            num += 1; b['_n'] = num; w = by(b); y = b.get('y')
            X.append(f'<c03 level="item"><did><container type="item">{num}</container>' + (('<origination label="Author">' + ''.join(f'<persname>{esc(x)}</persname>' for x in re.split(r',\s*(?:and\s+)?|\s+and\s+', w) if x and x not in ('et al.', 'others')) + '</origination>') if w else '') + f'<unittitle>{esc(b["t"])}</unittitle>' + (f'<unitdate normal="{y:04d}">{y}</unitdate>' if isinstance(y, int) and y > 0 else '') + (f'<dao xlink:type="simple" xlink:href="{esc(link(b))}" xlink:title="{esc(b["t"])}"/>' if link(b) else '') + '</did>' + (f'<scopecontent><p>{esc(b["s"])}</p></scopecontent>' if b.get('s') else '') + '</c03>')
        X.append('</c02>')
    X.append('</c01>')
when = today.isoformat(); said = f'{MONTHS[today.month - 1]} {today.day}, {today.year}'
ead = f'''<?xml version="1.0" encoding="UTF-8"?>
<ead xmlns="urn:isbn:1-931666-22-9" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="urn:isbn:1-931666-22-9 http://www.loc.gov/ead/ead.xsd">
<eadheader countryencoding="iso3166-1" dateencoding="iso8601" langencoding="iso639-2b" repositoryencoding="iso15511" scriptencoding="iso15924"><eadid url="{SITE}/finding-aid/finding-aid.xml" identifier="{REF}">{REF}</eadid><filedesc><titlestmt><titleproper>Guide to the {TITLE}</titleproper><author>Prepared for Paranoid Reading by Steven Anteau</author></titlestmt><publicationstmt><publisher>Paranoid Reading</publisher><date normal="{when}">{said}</date></publicationstmt></filedesc><profiledesc><creation>Generated from the Paranoid Reading catalogue by a script. <date normal="{when}">{said}</date></creation><langusage>This finding aid is written in <language langcode="eng">English</language>.</langusage><descrules>Describing Archives: A Content Standard (DACS)</descrules></profiledesc></eadheader>
<archdesc level="collection"><did><unitid countrycode="US">{REF}</unitid><unittitle>{TITLE}</unittitle><unitdate type="inclusive" normal="{lo}/{hi}">{lo} to {hi}</unitdate><physdesc><extent>{total} items</extent></physdesc><langmaterial>Mostly in <language langcode="eng">English</language>, with some items in Italian, French, German and Turkish.</langmaterial><repository><corpname>Paranoid Reading</corpname></repository><origination label="Collector"><persname>Anteau, Steven</persname></origination><abstract>{esc(ABS)}</abstract></did>
''' + '\n'.join(f'<{tag}><head>{h}</head>' + ''.join(f'<p>{esc(p)}</p>' for p in ps) + f'</{tag}>' for h, tag, ps in F) + f'\n<prefercite><head>Preferred citation</head><p>{esc(CITE)}</p></prefercite>\n<controlaccess><head>Subjects</head>' + ''.join(f'<subject>{esc(s)}</subject>' for s in SUBJ) + '</controlaccess>\n<dsc type="combined"><head>Container list</head>\n' + '\n'.join(X) + '\n</dsc></archdesc></ead>\n'
strip = lambda s: re.sub(r'<date normal="[^<]*</date>', '', s)
if os.path.exists(stamp) and strip(open(stamp, encoding='utf-8').read()) == strip(ead) and '--force' not in sys.argv: print('Finding aid unchanged.'); raise SystemExit
os.makedirs(P('finding-aid'), exist_ok=True); open(stamp, 'w', encoding='utf-8').write(ead)

# ---------- the page ----------
about = open(P('about/index.html'), encoding='utf-8').read(); shell = about[about.index('<!--pr-shell-->'):about.index('<!--/pr-shell-->') + len('<!--/pr-shell-->')]; DESC = f'The archival finding aid for the {TITLE}: {total} items, with scope, arrangement, access and a full container list.'
def item(b):
    w = by(b); y = b.get('y'); u = link(b); at3d = f'/walk/#{b["id"]}'; gd = b['id'].startswith('gd-')
    return f'<li value="{b["_n"]}"><span class="t">{esc(b["t"])}</span>' + (f' <span class="w">{esc(w)}{" " if w else ""}{f"({y})" if y else "(n.d.)"}</span>' if w or y or not gd else '') + f'<span class="l">' + (f'<a href="{esc(u)}" target="_blank" rel="noopener">Source</a>' if u else '<i>No link on file</i>') + f'<a href="{at3d}">On the shelf</a></span></li>'
body = ''.join(f'<section class="ser" id="series-{sid}"><h3>Series {sid}. {esc(n)}<small>{sum(len(g[1]) for g in gs)} items</small></h3><p>{esc(note)}</p>' + ''.join(f'<details id="s{sid}-{k}"><summary><span class="id">{sid}.{k}</span><span>{esc(g)}</span><small>{len(L)}</small></summary><ol>{"".join(map(item, L))}</ol></details>' for k, (g, L) in enumerate(gs, 1)) + '</section>' for sid, n, gs, note in series)
linkify = lambda s: re.sub(r'(https?://[^\s]+?)(?=[.,]?(?:\s|$))', r'<a href="\1">\1</a>', esc(s)); anchor = lambda h: h.lower().replace(' ', '-')
facts = [('Title', TITLE), ('Reference code', REF), ('Dates', f'{lo} to {hi}, most of them since {bulk}'), ('Extent', f'{total} items'), ('Collector', 'Anteau, Steven'), ('Repository', 'Paranoid Reading'), ('Languages', 'Mostly English, with some items in Italian, French, German and Turkish'), ('Abstract', ABS)]
page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Finding Aid · Paranoid Reading</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="canonical" href="{SITE}/finding-aid/"><link rel="alternate" type="application/xml" title="EAD 2002" href="finding-aid.xml"><meta property="og:site_name" content="Paranoid Reading"><meta property="og:type" content="website"><meta property="og:title" content="Finding Aid · Paranoid Reading"><meta property="og:description" content="{esc(DESC)}"><meta property="og:url" content="{SITE}/finding-aid/"><meta property="og:image" content="{SITE}/img/og-card.png"><meta name="twitter:card" content="summary_large_image">
<meta name="description" content="{esc(DESC)}">
<style>
:root{{color-scheme:dark;--red:var(--c-d7263d,#d7263d);--ink:var(--c-ececec,#ececec);--ink2:var(--c-c8c8c8,#c8c8c8);--gray:var(--c-9a9a9a,#9a9a9a);--line:var(--c-2e2e2e,#2e2e2e);--bg:var(--c-0a0a0a,#0a0a0a)}}
*{{box-sizing:border-box}}html,body{{margin:0}}body{{background:var(--bg);color:var(--ink);font-family:"Inter Tight",Helvetica,Arial,sans-serif;line-height:1.6}}a{{color:var(--red)}}
.fa{{max-width:900px;margin:0 auto;padding:30px 40px 90px;font-size:17px}}.fa h1{{margin:0 0 10px}}.fa .lede{{font-size:19px;color:var(--ink2);margin:0 0 18px;max-width:62ch}}.fa p{{max-width:68ch;margin:0 0 14px}}
.fa .dl{{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 30px}}.fa .dl>*{{background:none;border:1px solid var(--line);color:var(--ink);font-weight:700;font-size:15px;line-height:1;font-family:inherit;padding:13px 16px;text-decoration:none;cursor:pointer}}.fa .dl>*:hover{{border-color:var(--ink)}}
.fa dl{{margin:0 0 34px;border-top:3px solid var(--red)}}.fa dl div{{display:grid;grid-template-columns:170px 1fr;gap:16px;padding:10px 0;border-bottom:1px solid var(--line)}}.fa dt{{font-weight:800}}.fa dd{{margin:0}}
.fa h2{{font-size:25px;font-weight:900;margin:38px 0 10px;letter-spacing:-.01em;text-transform:none}}.fa h3{{font-size:21px;font-weight:900;margin:30px 0 8px;display:flex;justify-content:space-between;gap:14px;text-transform:none}}.fa h3 small,.fa summary small{{font-weight:600;font-size:15px;color:var(--gray);white-space:nowrap}}
.fa details{{border-top:1px solid var(--line)}}.fa details:last-child{{border-bottom:1px solid var(--line)}}.fa summary{{display:grid;grid-template-columns:54px 1fr auto;gap:8px;padding:12px 0;cursor:pointer;font-weight:700;list-style:none}}.fa summary::-webkit-details-marker{{display:none}}.fa summary:hover{{color:var(--red)}}.fa summary .id{{color:var(--gray);font-weight:600}}
.fa ol{{margin:0 0 16px;padding:0 0 0 54px;font-size:16px}}.fa li{{padding:7px 0 7px 6px;line-height:1.45}}.fa li::marker{{color:var(--gray);font-size:14px}}.fa .w{{color:var(--ink2)}}.fa .t{{font-weight:600}}.fa .l{{display:block;font-size:14.5px;color:var(--gray)}}.fa .l>*{{margin-right:16px}}.fa .cite{{border-left:3px solid var(--red);padding:4px 0 4px 16px}}
.fa .contents{{columns:2;margin:0 0 8px;padding:0;list-style:none}}.fa .contents li{{padding:3px 0}}.fa .subj{{padding:0 0 0 20px;list-style:disc}}.fa .subj li{{padding:2px 0}}
@media(max-width:700px){{.fa{{padding:20px 16px 60px}}.fa dl div{{grid-template-columns:1fr;gap:2px}}.fa .contents{{columns:1}}.fa ol{{padding-left:40px}}.fa summary{{grid-template-columns:42px 1fr auto}}}}
@media print{{body{{background:#fff;color:#000}}.fa{{max-width:none;padding:0;font-size:11pt}}.fa *{{color:#000!important}}.fa .dl,.pr-side,.pr-foot,nav{{display:none!important}}.fa li{{break-inside:avoid}}.fa .l a+a{{display:none}}}}
</style>
{shell}
</head>
<body><script src="/assets/pr-shell.js"></script>
<main class="fa">
<h1>Finding Aid</h1>
<p class="lede">A guide to the papers and files behind the locked door of the <a href="/walk/">3D library</a>, written the way an archive describes a collection.</p>
<div class="dl"><a href="finding-aid.xml" download>Download the EAD file (XML)</a><button type="button" id="all">Open every list</button><button type="button" id="pr">Print</button></div>
<dl>{"".join(f"<div><dt>{k}</dt><dd>{esc(v)}</dd></div>" for k, v in facts)}</dl>
<ul class="contents">{"".join(f'<li><a href="#{anchor(h)}">{h}</a></li>' for h, _, _ in F)}<li><a href="#preferred-citation">Preferred citation</a></li><li><a href="#subjects">Subjects</a></li><li><a href="#container-list">Container list</a></li></ul>
{"".join(f'<h2 id="{anchor(h)}">{h}</h2>' + "".join(f"<p>{linkify(p)}</p>" for p in ps) for h, _, ps in F)}
<h2 id="preferred-citation">Preferred citation</h2><p class="cite">{esc(CITE)}</p>
<h2 id="subjects">Subjects</h2><ul class="subj">{"".join(f"<li>{esc(s).replace('--', ', ')}</li>" for s in SUBJ)}</ul>
<h2 id="container-list">Container list</h2><p>Choose a subseries to see its items. Items are numbered in shelf order.</p>
{body}
<p style="margin-top:34px;color:var(--gray)">Described according to DACS. Encoded in EAD 2002. Last changed {said}.</p>
</main>
<script>
const all = [...document.querySelectorAll('.fa details')], b = document.getElementById('all'); b.onclick = () => {{ const open = !all[0].open; all.forEach(d => d.open = open); b.textContent = open ? 'Close every list' : 'Open every list'; }};
document.getElementById('pr').onclick = () => print(); addEventListener('beforeprint', () => all.forEach(d => d.open = true));
const go = () => {{ const d = document.getElementById(location.hash.slice(1)); if (d && d.matches('details')) {{ d.open = true; d.scrollIntoView(); }} }}; addEventListener('hashchange', go); go();
</script>
</body>
</html>
'''
open(P('finding-aid/index.html'), 'w', encoding='utf-8').write(page); print(f'Finding aid: {total} items, {lo} to {hi}.')
