"""Regenerate data/*.json from the NextShow verification pipeline output.

Usage: python3 -I scripts/export_seed.py <pipeline site folder> data

Only verified films reach site-data.json, so the seed holds verified data only.
The same helpers that build the static site write the news articles, so both stay in step.
"""
import json, re, sys
SITE = sys.argv[1]  # folder holding build_pages.py and site-data.json
src = open(SITE + '/build_pages.py').read()
cut = src.index('ART = build_articles()')
g = {'__file__': SITE + '/build_pages.py', '__name__': 'x'}
exec(compile(src[:cut], 'bp', 'exec'), g)
arts = g['build_articles']()
slug, praise, good_hl, plat = g['slug'], g['praise'], g['good_hl'], g['plat']
D = g['D']
def yt(u):
    m = re.search(r'(?:v=|youtu\.be/|embed/)([A-Za-z0-9_-]{11})', u or '')
    return m.group(1) if m else None
pnames = {p['name'].lower(): p['slug'] for p in g['PEOPLE']}
movies = []
for m in g['MOVIES']:
    aud = [a.strip() for a in re.split(r'[,/]', m.get('ott_languages') if m.get('ott_languages') not in (None, '', 'Not announced') else m.get('audio') or '') if a.strip()]
    movies.append({
      'id': m['id'], 'slug': m['slug'], 'title': m['title'], 'aka': m.get('aka') or [], 'year': int(m['year']) if str(m.get('year') or '').isdigit() else None,
      'originalLanguage': m['original_language'], 'dubbed': bool(m.get('dubbed')),
      'stage': {'Upcoming':'upcoming','In theatres':'in_theatres','On OTT':'on_ott'}[m['stage']],
      'theatricalDate': m['theatrical_date'] if re.match(r'\d{4}-', m['theatrical_date'] or '') else None,
      'directToOtt': m['theatrical_date'] == 'Direct to OTT',
      'ottDate': m.get('ott_date') or None, 'ottPlatform': plat(m.get('ott_platform')) or None,
      'ottUrl': m.get('ott_url') or None, 'bookingUrl': m.get('booking_url') or None,
      'audio': aud, 'subtitles': m.get('subtitles') or [],
      'certificate': m.get('certificate') or None, 'runtimeMin': int(m['runtime_min']) if str(m.get('runtime_min') or '').isdigit() else None,
      'genres': m.get('genres') or [], 'tagline': m.get('tagline') or None, 'synopsis': m.get('synopsis') or '',
      'production': m.get('production') or [], 'crew': m.get('crew') or {}, 'cast': m.get('cast') or [],
      'songs': m.get('songs') or [], 'trailerYoutubeId': yt(m.get('trailer')),
      'criticsPraise': praise(m.get('critics')) or None, 'highlights': good_hl(m.get('highlights')),
      'boxOffice': m.get('box_office') or [], 'sources': m.get('sources') or [],
      'postCredit': m.get('post_credit'), 'familyFriendly': m.get('family_friendly'),
      'expectedOttWindowDays': m.get('expected_ott_window_days'),
      'tvChannel': m.get('tv_channel') or None, 'tvPremiereDate': m.get('tv_premiere_date') or None,
      'factCheck': m.get('fact_check') or '',
    })
people = []
for p in g['PEOPLE']:
    q = {k: v for k, v in p.items()}
    people.append(q)
news = []
for a in arts:
    news.append({'slug': a['slug'], 'title': a['title'], 'date': a['date'], 'category': a['cat'],
                 'summary': a['summary'], 'body': [b for b in a['body'] if b], 'movieId': a['movie']['id'],
                 'sources': a.get('sources') or a['movie'].get('sources') or []})
out = sys.argv[2]
json.dump({'asOf': D['as_of'], 'movies': movies}, open(out + '/movies.json', 'w'), indent=1, ensure_ascii=False)
json.dump(people, open(out + '/people.json', 'w'), indent=1, ensure_ascii=False)
json.dump(news, open(out + '/news.json', 'w'), indent=1, ensure_ascii=False)
print(len(movies), len(people), len(news))
