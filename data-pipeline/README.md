# 豆瓣源自建抓取（data-pipeline）

替代借用第三方预抓 JSON：自己抓豆瓣公开榜单，产出与现 Rex 平台补丁模块
（`platform-patched.js` 的 `loadDouban` / `loadDoubanComments` / `loadUpcoming`）
字段兼容的两个文件。

## 用法

```bash
cd ~/workspace/catpawplay/data-pipeline
TMDB_API_KEY=<你的 TMDB v3 key> python3 fetch_douban.py
# 无 key 也能跑：跳过 TMDB 匹配，只出标题/年份，tmdbId/id=0
python3 fetch_douban.py --limit 50 --comments-per-channel 20
```

产出在 `output/`：

- `douban-hot.json` — `{generated_at, source, tv, tv_domestic, tv_american,
  tv_japanese, tv_korean, tv_animation, tv_documentary, show_domestic,
  show_foreign, movie, comments}`，`comments` 键为 `"<mediaType>.<tmdbId>"`
  → `{text, author}`（与模块热评读取方式一致；无 TMDB key 时为空）。
- `douban-upcoming.json` — `{generated_at, source, items}`，条目额外带
  `platform` / `region` / `wishCount`（有才写），`releaseDate` 为豆瓣
  pubdate 的完整日期。来源为豆瓣即将播出榜单 `tv/movie/coming_soon`
  全量（剧+电影），只留精确日期、90 天内（今日上线即使已标已播出也保留），TMDB 必须匹配上，
  清洗同 TMDB 去重/国产动画想看<50/国产高季数>=10 季想看<200，
  按日期升序最多 64 条（2027-01-01 定版）。

每条字段：`title / mediaType / tmdbId / id / doubanId / releaseDate /
genreTitle（逗号分隔）/ rating / doubanRating / posterPath / backdropPath /
description / episodeText`。TMDB 匹配成功时 `id=tmdbId`、`releaseDate` 为
TMDB 首播/上映完整日期、`posterPath/backdropPath` 为 TMDB 路径、`rating`
为 TMDB 分（豆瓣分保留在 `doubanRating`）；未匹配时海报为豆瓣图 URL、
`releaseDate` 只有年份、`id=0`（模块会过滤，不会把豆瓣 id 误当 TMDB id）。

## 数据源（均为豆瓣公开接口，无需登录）

| 内容 | 接口 |
|---|---|
| 热榜各频道 | `m.douban.com/rexxar/api/v2/subject_collection/<collection>/items`（tv_hot/tv_domestic/…/movie_hot） |
| 即将上线候选 | `movie.douban.com/j/new_search_subjects?sort=R&tags=电视剧|电影`，逐条核详情 `pubdate >= 今天` |
| 详情（平台/地区/想看） | `m.douban.com/rexxar/api/v2/<tv\|movie>/<id>` |
| 热评 | `m.douban.com/rexxar/api/v2/<tv\|movie>/<id>/interests?order_by=hot` |
| TMDB 匹配 | `api.themoviedb.org/3/search/<tv\|movie>`，标题+年份打分，宁缺毋滥 |

## 可靠性

- 请求间隔 0.6s、失败退避重试 3 次（豆瓣偶发 403/断连）。
- 先写临时文件校验非空再原子替换；单频道失败沿用上一版该频道；
  整份为空不覆盖旧文件、非零退出——失败保留上一版。
- TMDB 匹配缓存 `output/.tmdb-cache.json`（按豆瓣 id），重复跑不重复查。

## 注意

- 桌面站接口偶发反爬 403，即将上线候选可能某轮偏少；热榜走移动端接口较稳。
- 上线后把模块 `Utils.fetch("douban-hot.json")` 的数据源指到自有托管的
  这两个文件即可，模块代码不用改（字段已对齐）；`movie` 频道为额外产出，
  现模块未用。
- 建议定时：每天 1–2 次足够（榜单变化慢），如 GitHub Actions / NAS cron
  跑完推到托管处。key 只放环境变量/Secret，不要写进仓库。

---

# 芒果 / 看点 / 剧场自建抓取（fetch_data.py）

替代借用的 `mgtv-hot.json` / `qq-teaser.json` / `theater-data.json`，
字段与 `platform-patched.js` 的 `loadMangoTV` / `loadQqTeaserMerged` /
`loadTheater` 消费口径兼容。未复制任何第三方预抓文件。

## 用法

```bash
cd ~/workspace/catpawplay/data-pipeline
TMDB_API_KEY=<你的 TMDB v3 key> python3 fetch_data.py   # 或 TMDB_READ_TOKEN
python3 fetch_data.py --only mgtv --limit 60            # 只跑芒果
python3 fetch_data.py --no-tmdb                         # 只验源数据
```

产出在 `data/`，均带顶层 `generated_at`（北京时间 ISO8601，模块忽略未知键）：

- `mgtv-hot.json` — `{generated_at, tv:[...], show:[...]}`
- `qq-teaser.json` — `{generated_at, channels:{tv,movie,variety,anime:[...]}}`
- `theater-data.json` — `{generated_at, <品牌>:{aired:[...], upcoming:[...]}}`（15 品牌枚举齐全）

条目字段：`tmdbId/id, mediaType, title, description, genreTitle, releaseDate,
lastUpdateDate, posterPath, backdropPath, rating, voteCount, popularity,
episodeText`；看点另有 `source, cid, displayTitle, teaser, tags, genreIds,
originCountry, alsoOn`；剧场可带 `doubanRating`（种子手工填）。

## 数据源与替代说明

| 来源 | 接口 | 状态 |
|---|---|---|
| 芒果TV 热榜/看点 | `pianku.api.mgtv.com/rider/list/pcweb/v3`（channelId 2 剧/1 综/3 电影/50 动漫，sort=c1） | ✅ 实测可抓。片库按地区返回，海外 IP 列表与国内不同：跑 GitHub Actions 芒果国内新剧可能不全，跑 NAS/国内机器最稳；模块内芒果现场抓取可保留兜底，去重已处理 |
| 爱奇艺看点 | `pcw-api.iqiyi.com/search/recommend/list`（channel_id 2/1/6/4） | ✅ 实测可抓，含 focus 看点语/集数/标签 |
| B站国创（动漫） | `api.bilibili.com/pgc/season/rank/web/list?season_type=4` | ✅ 实测可抓 |
| 腾讯视频/优酷看点 | 无稳定公开列表接口（腾讯 pagesheet 已 404、优酷 acs 需签名、频道页无内嵌数据） | ⚠️ 暂缺，替代：`config/teaser_extra.json` 手工补条目（source=qq/yk），自动 TMDB 匹配并去重合并；找到稳定接口后在 fetch_data.py 加 fetch_qq/fetch_youku |
| 剧场品牌成员 | 各平台无公开品牌成员接口 | ⚠️ 种子维护：`config/theaters.json` 手工片单，管线做 TMDB 富集+按首播日拆已播/待播。初始仅代表作（迷雾 9/白夜 4/X 3/正午阳光 8/恋恋 2），其余为空，上线前补全核对；「玛卡巴卡的悬疑剧」为原作者个人片单无法复刻，保持为空或改填自有片单 |

## TMDB 匹配与可靠性

- Rex 端丢弃无 `tmdbId` 条目，正式发布前必须配 `TMDB_API_KEY`（或
  `TMDB_READ_TOKEN`，可选 `TMDB_BASE_URL` 反代）重跑；无 Key 时仍落盘供检查源数据。
- 匹配：标题清洗→TMDB search→二元组相似度+年份加分+热度微调，阈值 0.72；
  B站国创要求原产地含 CN/HK/MO/TW。缓存 `cache/tmdb_cache.json`（命中 30 天/未命中 7 天）。
- 失败保留上一版：构建校验（频道 <10 条、或有 Key 时匹配率 <0.3、或异常）
  不过不覆盖旧文件，原子替换；单源失败只跳过该源。报告 `run-report.json`，
  有产物未更新时退出码非 0。仅标准库，Python 3.10+，建议每天 1 次。

## 2026-12-31 实跑（本机，无 TMDB Key）

mgtv-hot tv/show 各 40 条；qq-teaser tv 78/movie 77/variety 73/anime 120 条；
theater-data 15 品牌、种子 26 条。TMDB 匹配/缓存/失败保留已用假响应单测通过，
真实匹配率待配 Key 实跑确认。


---

# 骨朵 / 巴哈姆特动画疯 / Bangumi 自建抓取（build_lists.py）

替代借用的 `guduo-hot.json` / `anigamer-hot.json` / `anigamer-status.json` /
`bangumi-hot.json`，字段与 `platform-patched.js` 的 `loadGuduo` /
`loadAniGamer` / `loadBangumi` 及 `ultime-patched.js` 的 `fetchRecentHot`
消费口径兼容。未复制任何第三方预抓文件。

## 用法

```bash
cd ~/workspace/catpawplay/data-pipeline
TMDB_API_KEY=<你的 TMDB v3 key> python3 build_lists.py   # 或 TMDB_ACCESS_TOKEN
python3 build_lists.py --only guduo,bangumi              # 无 key 也能跑，tmdbId 为空
python3 -m unittest -v                                   # 离线单测
```

产出在 `data/`，均带顶层 `generated_at`（北京时间 ISO8601）：

- `guduo-hot.json` — `{generated_at, source, days, category_errors,
  categories:{剧集,动漫,综艺,电影:[...]}}`（每类 20 条）
- `bangumi-hot.json` — `{generated_at, source, hot_anime:[...], items:[...]}`
  （trends 5 页 120 条，`--bangumi-pages` 可调）
- `anigamer-hot.json` — `{generated_at, source, lists:{monthly,yearly:
  {"1".."5":[...]}}, filters:{monthly:{tags,categories,targets:{值:
  {"1".."3":[...]}}}}}`；`anigamer-status.json` — `{ok, reason,
  generated_at, retained_previous}`（模块失败时读 reason）
- `pipeline-status.json` — 三源成败/条数/TMDB 统计汇总

条目字段：`rank, id, tmdbId, title, sourceTitle, mediaType, releaseDate,
genreTitle, description, overview, posterPath, backdropPath, rating,
voteCount, popularity` + 源字段（`source, sourceId, sourceUrl, sourceCover`；
骨朵另有 `heat/gdi, gdiRise, platforms, displayTitle`；Bangumi 另有
`originalTitle, episodeText, bgmRating, bgmRank`；动画疯另有 `labels`）。
`posterPath/backdropPath` 只放 TMDB 路径，源站封面在 `sourceCover`。

## 数据源

| 来源 | 接口 | 状态 |
|---|---|---|
| 骨朵热榜 | `d2.guduomedia.com/api/days` + `/api/rank?limit=20`（官方骨朵神器页面自身接口；页面公开展示前 20，只取 20 不绕上限） | ✅ 实测四类各 20 条，含热度/平台/上映日/封面 |
| Bangumi trends | `bgm.tv/anime/browser?sort=trends&page=N`（24 条/页） | ✅ 实测 5 页 120 条，含中文名/原名/评分/票数/首播日 |
| 巴哈姆特动画疯月榜 | `ani.gamer.com.tw/animeList.php?sort=2`（月人气）/`sort=1`（年份），筛选组由月榜池按卡片标签本地派生 | ⚠️ 本机 IP 被站点 WAF 403 拦截（robots 未禁该路径）；脚本与解析器已就绪并单测，换 GitHub Actions/NAS 出口需实测是否放行。失败时保留上一版 + 写 status，不生成伪造榜单 |

## TMDB 匹配与可靠性

- Rex 端丢弃无 `tmdbId` 条目，正式发布前必须配 `TMDB_API_KEY`（或
  `TMDB_ACCESS_TOKEN`）重跑；无 Key 时源字段完整落盘供检查。
- 匹配：标题清洗（去第X季/年番）→ TMDB search（tv/movie 互兜底）→
  标题精确/包含 + 年份 + 热度打分，阈值 70。缓存 `data/tmdb-cache.json`
  （未命中 7 天内不重查，`--rematch` 强制）。
- 失败保留上一版：整源失败不覆盖旧文件（内容/mtime 不动）；骨朵单分类
  失败该分类沿用上一版；首次失败只写状态文件。原子替换，任一源失败
  退出码 1。仅标准库，Python 3.9+，建议每天 1 次。

## 2026-12-31 实跑（本机，无 TMDB Key）

骨朵四类各 20 条（榜单日 2026-12-30，剧集榜首《美顺与长生》72.82）；
Bangumi trends 120 条（榜首《学生会也有洞！》）；动画疯 403 无上一版，
只写 `anigamer-status.json`。单测 5 项全过（解析器/标题清洗/失败保留）。
真实 TMDB 匹配率与动画疯放行情况待配 Key、换出口实测确认。

---

# 最新·动漫预构建（build_anime_latest.py）

Danf「最新·动漫」行管道数据 `data/anime-latest.json`（schema 与
`top-*.json` 对齐：`{generated_at, total, counts, sources, items}`，
条目另带 `source`（bangumi/tmdb/douban）、`region`
（guoman/riman/juchang）、`origin`、`popularity`、`heat`、
`ended`/`airing`）。四源统一过去 180 天窗口（未来不进）、按首播/
上映日期降序合并去重封顶 120：

- Bangumi trends 拉深 10 页（同 `build_lists` 解析），精确开始日期
  + 票数 >=50，预匹配 TMDB（共用 `data/tmdb-cache.json`），按
  TMDB origin 判日漫（movie 改剧场版）。
- TMDB 国漫 discover/tv（动画 + CN + 首播窗口，须海报，
  popularity >=2，取现行最新电影门槛而非新片补充源的 10）。
- 豆瓣动漫频道 `tv_animation`（同 `fetch_douban` 频道），TMDB
  匹配同高分榜口径，第 2 季起用 TMDB season air_date 定季首播日。
- TMDB 剧场版 discover/movie（动画 + JP|CN + 上映窗口，须海报，
  无 popularity 门槛）。

```bash
TMDB_API_KEY=<key> python3 build_anime_latest.py  # 单跑
python3 build_anime_latest.py --check             # 无 key 实拉 Bangumi/豆瓣验条数
python3 build_lists.py --only anime               # 主流程单跑（全跑自动带上）
```

无 TMDB key 整批跳过不写文件；单源失败沿用上一版该源；合并 <30
条保留上一版。workflow 现有 `cp data-pipeline/data/*.json data/`
自动带走产出，无需改 workflow。缓存 `.anime-detail-cache.json` /
`.anime-season-cache.json`（点文件不进 `data/` 托管目录）。

---

# IMDb Most Popular TV/Movies（build_lists.py --only imdb）

产出 `data/imdb-popular.json` — `{generated_at, source, tv:[100],
movies:[100]}`，条目含 `rank / imdbId / sourceTitle / year /
imdbRating / imdbVotes` + TMDB 回填 `tmdbId / id / title（中文名）/
releaseDate / posterPath / backdropPath / genreTitle / genreIds /
origin / rating / voteCount`（`rating` 为 TMDB 分，IMDb 分在
`imdbRating`）。

数据源：GraphQL `https://api.graphql.imdb.com/` 的
`chartTitles(chart:{chartType:MOST_POPULAR_TV_SHOWS /
MOST_POPULAR_MOVIES}, first:100)`，头 `x-imdb-client-name:
imdb-web-next`。IMDb 官方数据集只有评分/票数、无热度榜，Most
Popular 只能走此接口；其响应 `extensions.disclaimer` 明确限制
公开/商业/非私人使用，本管线仅个人非商业用途，公开分发前须自行
评估该限制。

TMDB 匹配走 `find/{imdb_id}?external_source=imdb_id` 精确匹配
（不做标题模糊搜）；movie 结果缺 `origin_country` 时补一次
detail（`production_countries` 兜底）。缓存与标题匹配共用
`data/tmdb-cache.json`（键 `imdb|<tt号>`）：命中不重查、未命中
7 天内不重查、`--rematch` 强制。任一榜抓取失败或解析 <50 条整源
失败、保留上一版并计入 `pipeline-status.json`。无 TMDB key 时
源字段照常落盘、`tmdbId` 为空。`config/ranking.json` 的 `hot`
权重为豆瓣 45 / IMDb 35 / TMDB 20（与 `top` 一致）。
