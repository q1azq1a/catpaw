# 动漫共和国 Rex 首页包

配合仓库根目录的动漫共和国模块（`dmghg.rex` 订阅，当前 v2.2.17，2026-12-12 版式定版真机确认）使用。版式定版规则见经验库 `~/workspace/custom-skills/rex-modules/EXPERIENCE.md` 第 14 节；改模板内容必须换模板文件名并重新生成 section/item ID 防真机缓存。在 Rex 里走「导入首页列表」选 `.rex` 文件即可，导入会新增一套首页、不影响现有首页；数据走线上模块自动更新。

## 文件

| 文件 | 说明 |
|---|---|
| `landscape/` | 横版名首页包源码（现内容同为竖版）：贴字玻璃角标，右上评分纯数字、右下集数（如 14/18集）、左上 NEW，首页副标题「年月 · 更新时间」 |
| `poster/` | 竖版角标首页包源码：竖海报对齐 Rex 默认首页（114×171、左边距 15、卡间隔 13；模板 height=216、item-ratio=19:36），贴字玻璃角标右上评分、右下集数、左上 NEW，首页副标题「年月 · 更新时间」 |
| `landscape/rex-html/dmghg-badge.html` | 横版角标模板（自研，按 makka11 定高结构） |
| `poster/rex-html/dmghg-poster.html` | 竖版海报角标模板（自研，按官方海报横滑结构） |
| `makkapakka/` | MakkaPakka 分享首页（33 行）+ 我们的角标：12 行剧集榜换角标模板（国产/欧美/韩/日/英国/西语/台剧/横屏短剧/国漫热度/国产动漫/美漫/国产综艺），另 TOP10 Netflix 台湾/纪录片/巴哈姆特月榜/两行 stack 剧场行（v2.2.8 新增）也挂角标模板，副标题「年份 · 类型」；TOP10 排名（Apple/Disney）保持原模板。平台剧场行改指补丁模块 `rex.platform.patched`（仓库根目录 `platform-patched.rex` 订阅，加密文件 `rex.platform-patched.js`）：豆瓣行补 TMDB 总集数/评分/当前集数，欧美/英国/西语/台剧/美漫行改走补丁模块新增的「全球影剧类别」入口（TMDB discover，functionId 与原终极聚合入口一致），看点行集数已恢复，横屏短剧行开播出角标。原模块（makkapakka_hub_list_2.0）不受影响、可并存 |
| `dmghg-home-landscape.rex` / `dmghg-home-poster.rex` / `dmghg-home-makkapakka.rex` | 三个可直接导入的首页包（与源码目录对应） |

打包：进对应目录把四个文件（rex-manifest.json、rex-home.json、rex-layout.json、rex-html/）压成 zip 并改后缀为 .rex。

## 角标数据口径（2026-12-12 定版）

- 集数（右下、贴字玻璃块）：连载「{当前}/{总}集」（如 14/18集）；完结「全{总}集」；仅总数「共{总}集」；总集数 >100 省「集」但仍显当前/总集（如 715/720）；仅当前「{当前}集」；SxxEyy 原样；无集数隐藏。列表页副标题口径不同：连载「2026-12·11/18 ★8.3」、完结「18集」、过百只写当前集数裸数字、电影「2026-01 ★8.1」。
- 评分（右上）：白色纯数字分数（如 8.3），不带星号、无图标，贴字玻璃块（rgba(0,0,0,.45) + backdrop-filter blur(6px)、圆角 6px、padding 2px 6px）；无评分隐藏。药丸方案与圆弧罩已作废。
- 其余：左上 NEW（首播 0–2 天）、背景 #2A2835、点击逻辑不变。

模块条目（播出角标开启时）：`durationText`=「更新至N集/全N集/共N集（未播）」、`genreTitle`=「排期,★评分,原类型...,总N集」（总集数 tag 在末尾，动漫共和国模块 v2.2.17 与平台剧场补丁版同通道，另有「首播YYYY-MM」tag）、`description` 首行集数+「首播：」行+排期行。模板解析优先级：当前集数 durationText → 简介首行 → 类型 tag（Makka 版标题后缀优先）；总集数 genreTitle「总N集」tag → 完结/「共N集」形态 → 宿主透传字段（totalEpisodes 等）；评分 ★tag → 分数 tag → rating 字段；更新时间取排期 tag；年份取首播行/releaseDate。封面用 TMDB 主海报/主横版图（与 Rex 官方 rex-tmdb.js 同口径）。

## 平台剧场补丁版（rex.platform.patched v2.2.10；同批终极聚合 v1.4.2、影视榜单 v1.3.15，合集 makk-collection.rex 标题极简无备注）

基于 MakkaPakka 平台剧场 2.2.3 明文的 fork（入口标题不变、与原模块功能等价，仅数据补全；明文 `platform-patched.js` 另行保管）：

- 豆瓣热榜（airing 开）：按 tmdbId 批量 TMDB detail 补总集数（number_of_episodes，缺失时 seasons 求和、季 0 不计）、完结状态、评分回填（条目评分缺失/0 时用 TMDB vote_average，再缺用豆瓣评分）、当前集数回退（episodeText 缺失时按 last_episode_to_air 的季/集累计集号）；未播显示「共N集」。缓存 tmdbinfo:{id}（有数 30 天/无数 7 天），同批并行、热启动零增量。
- 派生频道（豆瓣数据无地区字段，按 TMDB origin_country/original_language 从豆瓣池过滤）：tv_british 英国、tv_spanish 西语、tv_taiwan 台湾、tv_us_animation 欧美动画；扫描上限 144 条/次、凑满一页即停，缓存命中后近零成本。
- 爱优腾芒哔看点：恢复 episodeText 并同补总集数/评分回填/集号回退。
- 各平台剧场：新增 airing 参数（默认关=原裸条目），开时补集数/总集数/评分。
- v2.2.8 新增「全球影剧类别」入口 loadGenreRank（标题 MD5 与原终极聚合入口一致，首页欧美/英国/西语/美漫/台剧行指回）：TMDB discover，region/genre/order_rule 映射（time→最新上线、rating→评分排序、其余→热度），sort_by=all 时电影+剧集并行取回合并排序，条目建成 url 型走 TmdbInfo.apply 富集（集数/评分 tag）；电影不加集数角标。
- v2.2.8 其余行开播出角标：FlixPatrol TOP10（Netflix 台湾行）、骨朵热榜（国漫热度榜行）、动画疯人气榜（巴哈姆特月榜行）新增 airing 参数（默认关），开时转 url 型走 TmdbInfo.apply 富集；豆瓣热评行 airing 开时富集后还原 description（热评正文不被集数首行覆盖）。Apple/Disney TOP10 排名行保留排名模板，不加角标（排名写在 description 里，富集会破坏它）。
- TmdbInfo 缓存键 v4：`empty()` 增加 poster/backdrop/firstAir 字段，apply 回填缺失的海报/首播日（动画疯条目无海报靠此回填）。

## 模块要点（v2.2.17）

- 8 频道（国漫/日漫/剧场/美漫/特摄/少儿/动态漫/猜你想看）+ 搜索 + 播放资源，按最新更新时间新→旧（透传上游原生序）
- 播出角标默认开：首页副标题「年月 · 更新时间」（完结只年月、未绑定只排期）；列表页副标题规则版式、过百只写当前集数；集数状态三通道冗余（durationText、简介首行、genreTitle tag）
- TMDB 绑定：search 胜者确定后补一次 detail（tv/{id}）取总集数（number_of_episodes，缺失时 seasons 集数求和、季 0 不计）与完结状态（status Ended/Canceled 或当前集数≥总集数，与 continu 完结判定取或）；总集数以「总N集」tag 追加在 genreTitle 末尾。缓存 v4（含总集数/完结字段），热启动零增量请求；detail 失败回退旧绑定总集数、不丢绑定
- 全部线路 app 软件解码（HEVC-in-TS）；详情分集倒序、默认最新集
