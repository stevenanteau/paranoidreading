#!/usr/bin/env python3
"""Lists the public videos on the channel page (not Shorts, which Steven asked to leave out; unlisted and private ones never appear there) into walk/youtube.json,
and their thumbnails into walk/yt/. Run after a new upload, then python3 walk/build_walk.py"""
import json, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P = lambda *a: os.path.join(ROOT, *a); os.makedirs(P('walk/yt'), exist_ok=True)
def get(u): return subprocess.run(['curl', '-sL', '--fail', '-m', '60', '-A', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140.0 Safari/537.36', '-H', 'Accept-Language: en-US', u], capture_output=True).stdout
def find(o, k):
    if isinstance(o, dict):
        for a, b in o.items():
            if a == k: yield b
            yield from find(b, k)
    elif isinstance(o, list):
        for x in o: yield from find(x, k)
rss = get('https://www.youtube.com/feeds/videos.xml?channel_id=UCQIoj0TNQ1ZinsFYGjiBM3w').decode(); day = dict(re.findall(r'<yt:videoId>([\w-]+)</yt:videoId>.*?<published>(\d{4}-\d\d-\d\d)', rss, re.S)); out = []
d = json.loads(re.search(r'var ytInitialData = (\{.*?\});</script>', get('https://www.youtube.com/@ParanoidReading/videos').decode(), re.S)[1])
for x in find(d, 'lockupViewModel'):
    v = dict(id=x['contentId'], t=x['metadata']['lockupMetadataViewModel']['title']['content'].strip(), len=next((b['text'] for b in find(x, 'thumbnailBadgeViewModel') if re.match(r'[\d:]+$', b.get('text', ''))), ''))
    if v['id'] in day: v['d'] = day[v['id']]
    for s in ('maxresdefault', 'hq720', 'hqdefault'):
        b = get(f"https://i.ytimg.com/vi/{v['id']}/{s}.jpg")
        if len(b) > 3000: open(P('walk/yt', v['id'] + '.jpg'), 'wb').write(b); break
    out.append(v)
if not out: raise SystemExit('YouTube sent nothing, so the old list stays')
old = {v['id']: v for v in json.load(open(P('walk/youtube.json')))} if os.path.exists(P('walk/youtube.json')) else {}
for v in out:                                      # the feed only dates the newest videos, so keep the dates already known
    if 'd' not in v and 'd' in old.get(v['id'], {}): v['d'] = old[v['id']]['d']
json.dump(out, open(P('walk/youtube.json'), 'w'), ensure_ascii=False, indent=0); print(len(out), 'public videos')
