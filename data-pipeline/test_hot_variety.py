import json,tempfile,unittest
from pathlib import Path
from unittest import mock
import build_lists as bl

def payload(rows):
 return {"data":{"advancedTitleSearch":{"total":len(rows),"edges":[{"node":{"title":{"id":i,"titleText":{"text":t},"releaseYear":{"year":y},"titleType":{"text":"TV Series"},"ratingsSummary":{"aggregateRating":8,"voteCount":100},"genres":{"genres":[{"text":"Reality-TV"}]}}}} for i,t,y in rows]}}}

class TestHotShow(unittest.TestCase):
 def matcher(self,td):
  with mock.patch.dict('os.environ',{'TMDB_API_KEY':'test'}): return bl.TmdbMatcher(Path(td)/'tmdb-cache.json')
 def test_build_filters_recent_and_genre(self):
  rows=[(f'tt{i:07d}',f'Show{i}',2026) for i in range(1,9)]
  with tempfile.TemporaryDirectory() as td:
   m=self.matcher(td)
   def fake_match(item):
    n=int(item['imdbId'][-1]); item.update(tmdbId=100+n,id=100+n,title=f'综艺{n}',posterPath='/p.jpg',genreIds=[10764]); return item
   def fake_detail(tid):
    recent=tid not in (102,202)
    genre=[18] if tid==103 else [10764]
    return {'tmdbId':tid,'title':f'综艺{tid}','releaseDate':'2020-01-01','latestSeasonDate':'2026-06-01' if recent else '2024-01-01','latestSeasonNumber':3,'lastAirDate':'2026-06-10','posterPath':'/p.jpg','rating':8,'voteCount':100,'popularity':10,'genreIds':genre,'genreTitle':'真人秀','origin':['US'],'description':'x'}
   discover={'results':[{'id':200+i,'name':f'T{i}','poster_path':'/p.jpg','origin_country':['GB'],'genre_ids':[10767]} for i in range(1,9)]}
   with mock.patch.object(bl,'fetch_imdb_variety',return_value=bl.parse_imdb_documentary(payload(rows))),mock.patch.object(m,'match_imdb',side_effect=fake_match),mock.patch.object(m,'tv_detail',side_effect=fake_detail),mock.patch.object(m,'_tmdb_get',return_value=discover) as get:
    out=bl.build_hot_variety(m,None,today='2027-01-03')
   self.assertEqual(out['weights'],{'douban':45,'imdb':35,'tmdb':20}); self.assertEqual(out['k'],10)
   ids=[x['tmdbId'] for x in out['sources']['imdb']]
   self.assertNotIn(102,ids); self.assertNotIn(103,ids)
   self.assertNotIn(202,[x['tmdbId'] for x in out['sources']['tmdb']])
   params=get.call_args.args[1]; self.assertEqual(params['with_genres'],'10764|10767'); self.assertEqual(params['air_date.gte'],'2026-01-03')
 def test_failure_retains_previous(self):
  with tempfile.TemporaryDirectory() as td:
   out=Path(td); prev={'generated_at':'old','sources':{'imdb':[1],'tmdb':[2]}}
   (out/'hot-variety.json').write_text(json.dumps(prev))
   with mock.patch.dict('os.environ',{'TMDB_API_KEY':'test'}),mock.patch.object(bl,'http_post_json',side_effect=bl.FetchError('403')):
    rc=bl.main(['--only','hotshow','--out',str(out)])
   self.assertEqual(rc,1); self.assertEqual(json.loads((out/'hot-variety.json').read_text()),prev)
if __name__=='__main__': unittest.main()
