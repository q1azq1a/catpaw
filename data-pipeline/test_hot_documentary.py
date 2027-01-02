import json,tempfile,unittest
from pathlib import Path
from unittest import mock
import build_lists as bl

def payload(rows):
 return {"data":{"advancedTitleSearch":{"total":len(rows),"edges":[{"node":{"title":{"id":i,"titleText":{"text":t},"releaseYear":{"year":y},"titleType":{"text":"TV Series"},"ratingsSummary":{"aggregateRating":8,"voteCount":100},"genres":{"genres":[{"text":"Documentary"}]}}}} for i,t,y in rows]}}}

class TestHotDoc(unittest.TestCase):
 def matcher(self,td):
  with mock.patch.dict('os.environ',{'TMDB_API_KEY':'test'}): return bl.TmdbMatcher(Path(td)/'tmdb-cache.json')
 def test_parse_and_build_filters_recent_latest_season(self):
  rows=[(f'tt{i:07d}',f'Doc{i}',2026) for i in range(1,9)]
  self.assertEqual([x['rank'] for x in bl.parse_imdb_documentary(payload(rows))],list(range(1,9)))
  with tempfile.TemporaryDirectory() as td:
   m=self.matcher(td)
   def fake_match(item):
    n=int(item['imdbId'][-1]); item.update(tmdbId=100+n,id=100+n,title=f'纪录{n}',posterPath='/p.jpg',genreIds=[99]); return item
   def fake_detail(tid):
    # IMDb 101-108 / TMDB 201+；102、202 最新季过旧应过滤
    recent=tid not in (102,202)
    return {'tmdbId':tid,'title':f'纪录{tid}','releaseDate':'2020-01-01','latestSeasonDate':'2026-06-01' if recent else '2024-01-01','latestSeasonNumber':3,'lastAirDate':'2026-06-10','posterPath':'/p.jpg','rating':8,'voteCount':100,'popularity':10,'genreIds':[99],'genreTitle':'纪录','origin':['US'],'description':'x'}
   discover={'results':[{'id':200+i,'name':f'T{i}','poster_path':'/p.jpg','origin_country':['GB']} for i in range(1,9)]}
   with mock.patch.object(bl,'fetch_imdb_documentary',return_value=bl.parse_imdb_documentary(payload(rows))),mock.patch.object(m,'match_imdb',side_effect=fake_match),mock.patch.object(m,'tv_detail',side_effect=fake_detail),mock.patch.object(m,'_tmdb_get',return_value=discover) as get:
    out=bl.build_hot_documentary(m,None,today='2027-01-03')
   self.assertEqual(out['weights'],{'douban':45,'imdb':35,'tmdb':20}); self.assertEqual(out['k'],10)
   self.assertNotIn(102,[x['tmdbId'] for x in out['sources']['imdb']]); self.assertNotIn(202,[x['tmdbId'] for x in out['sources']['tmdb']])
   self.assertEqual([x['rank'] for x in out['sources']['imdb']],list(range(1,8)))
   params=get.call_args.args[1]; self.assertEqual(params['air_date.gte'],'2026-01-03'); self.assertEqual(params['with_genres'],'99')
 def test_detail_cache_incremental(self):
  with tempfile.TemporaryDirectory() as td:
   m=self.matcher(td); detail={'name':'纪录','first_air_date':'2020-01-01','seasons':[{'season_number':1,'air_date':'2020-01-01'},{'season_number':2,'air_date':'2026-05-01'}],'last_episode_to_air':{'air_date':'2026-05-10'},'genres':[{'id':99}],'origin_country':['US'],'poster_path':'/p.jpg','vote_average':8,'vote_count':10,'popularity':5,'overview':'x','status':'Returning Series'}
   with mock.patch.object(bl,'http_get_json',return_value=detail) as get:
    a=m.tv_detail(123); b=m.tv_detail(123)
   self.assertEqual(get.call_count,1); self.assertEqual(a['latestSeasonDate'],'2026-05-01'); self.assertEqual(m.stats['detail_cached'],1)
 def test_failure_retains_previous(self):
  with tempfile.TemporaryDirectory() as td:
   out=Path(td); prev={'generated_at':'old','sources':{'imdb':[1],'tmdb':[2]}}
   (out/'hot-documentary.json').write_text(json.dumps(prev))
   with mock.patch.dict('os.environ',{'TMDB_API_KEY':'test'}),mock.patch.object(bl,'http_post_json',side_effect=bl.FetchError('403')):
    rc=bl.main(['--only','hotdoc','--out',str(out)])
   self.assertEqual(rc,1); self.assertEqual(json.loads((out/'hot-documentary.json').read_text()),prev)
if __name__=='__main__': unittest.main()
