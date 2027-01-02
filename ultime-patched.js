/**
 * 终极聚合（角标补丁版）rex.ultime.patched v1.4.1
 * fork 自 MakkaPakka·终极聚合 1.4.0（raw 见 EXPERIENCE 13.16）
 * 改动：入口标题/functionName/params 原样保留；WidgetMetadata 移至文件开头（官方校验要求，年份选项内联为字面量）；
 * identityRoute 改为 enrichRoute，经 UltimeInfo 富集（TMDB 总集数/当前集数/评分）后转 url 型输出角标字段，
 * 新增 loadDetail（ultime: 协议进原生详情页）。其余代码与上游 1.4.0 逐字节一致（除年份选项内联外）。
 */
// ---- 角标补丁：WidgetMetadata 移至文件开头（官方校验只接受文件开头为 WidgetMetadata 字面量；
// 上游原版在 53 行且引用了动态计算的年份选项，校验不通过）。年份选项已按上游同一逻辑
// 在构建时生成字面量内联（默认 2026、选项 2027..1940），重建自动刷新；其余全局配置保持原位。----
// =========================================================================
// 2. 终极聚合版 Widget Metadata (史诗七大阵营)
// =========================================================================
var WidgetMetadata = {
    id: "rex.ultime.patched",
    title: "全球趋势",
    description: "全球影视趋势、流媒体 TOP10、平台分流片库与动漫、电影、综艺聚合榜单；TMDB 集数与评分富集，集数、评分角标与副标题。（Danf 维护，fork 自 MakkaPakka518，致谢原作者）",
    author: "Danf",
    version: "1.4.26",
    requiredVersion: "0.0.1",
    site: "https://t.me/MakkaPakkaOvO",

    globalParams: [
        {
            name: "traktClientId",
            title: "Trakt Client ID",
            type: "input",
            description: "选填，不填则使用内置。Trakt 榜单专用。",
            value: ""
        },
        {
            name: "language",
            title: "语言",
            type: "language",
            value: "zh-CN"
        }
    ],

    modules: [
        // ---------------- 大栏目 1：二次元全境聚合 ----------------
        {
            title: "🌸 动漫全境聚合",
            functionName: "routeAnimeOmni",
            type: "video",
            cacheDuration: 3600,
            params: [
                {
                    name: "anime_source", title: "选择数据源", type: "enumeration", value: "cal",
                    enumOptions: [
                        { title: "Bangumi 追番日历", value: "cal" },
                        { title: "Bilibili 热度榜单", value: "bili" },
                        { title: "Bangumi 近期热门", value: "hot" },
                        { title: "Bangumi 年季度榜", value: "rank" },
                        { title: "Bangumi 每日放送", value: "daily" },
                        { title: "TMDB 热门/新番", value: "tmdb" },
                        { title: "AniList 流行榜单", value: "anilist" },
                        { title: "MAL 权威榜单", value: "mal" }
                    ]
                },
                { name: "cal_day", title: "选择日期", type: "enumeration", value: "today", belongTo: { paramName: "anime_source", value: ["cal"] }, enumOptions: [ { title: "📅 今日更新", value: "today" }, { title: "周一 (月)", value: "1" }, { title: "周二 (火)", value: "2" }, { title: "周三 (水)", value: "3" }, { title: "周四 (木)", value: "4" }, { title: "周五 (金)", value: "5" }, { title: "周六 (土)", value: "6" }, { title: "周日 (日)", value: "7" } ] },
                { name: "bili_sort", title: "榜单分区", type: "enumeration", value: "1", belongTo: { paramName: "anime_source", value: ["bili"] }, enumOptions: [ { title: "📺 B站番剧 (日漫)", value: "1" }, { title: "🇨🇳 B站国创 (国漫)", value: "4" } ] },
                { name: "hot_cat", title: "分类", type: "enumeration", value: "anime", belongTo: { paramName: "anime_source", value: ["hot"] }, enumOptions: [ { title: "动画", value: "anime" } ] },
                { name: "rank_cat", title: "分类", type: "enumeration", value: "anime", belongTo: { paramName: "anime_source", value: ["rank"] }, enumOptions: [ { title: "动画", value: "anime" }, { title: "三次元", value: "real" } ] },
                { name: "rank_year", title: "年份", type: "enumeration", value: "2026", belongTo: { paramName: "anime_source", value: ["rank"] }, enumOptions: [ { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2019", value: "2019" }, { title: "2018", value: "2018" }, { title: "2017", value: "2017" }, { title: "2016", value: "2016" }, { title: "2015", value: "2015" }, { title: "2014", value: "2014" }, { title: "2013", value: "2013" }, { title: "2012", value: "2012" }, { title: "2011", value: "2011" }, { title: "2010", value: "2010" }, { title: "2009", value: "2009" }, { title: "2008", value: "2008" }, { title: "2007", value: "2007" }, { title: "2006", value: "2006" }, { title: "2005", value: "2005" }, { title: "2004", value: "2004" }, { title: "2003", value: "2003" }, { title: "2002", value: "2002" }, { title: "2001", value: "2001" }, { title: "2000", value: "2000" }, { title: "1999", value: "1999" }, { title: "1998", value: "1998" }, { title: "1997", value: "1997" }, { title: "1996", value: "1996" }, { title: "1995", value: "1995" }, { title: "1994", value: "1994" }, { title: "1993", value: "1993" }, { title: "1992", value: "1992" }, { title: "1991", value: "1991" }, { title: "1990", value: "1990" }, { title: "1989", value: "1989" }, { title: "1988", value: "1988" }, { title: "1987", value: "1987" }, { title: "1986", value: "1986" }, { title: "1985", value: "1985" }, { title: "1984", value: "1984" }, { title: "1983", value: "1983" }, { title: "1982", value: "1982" }, { title: "1981", value: "1981" }, { title: "1980", value: "1980" }, { title: "1979", value: "1979" }, { title: "1978", value: "1978" }, { title: "1977", value: "1977" }, { title: "1976", value: "1976" }, { title: "1975", value: "1975" }, { title: "1974", value: "1974" }, { title: "1973", value: "1973" }, { title: "1972", value: "1972" }, { title: "1971", value: "1971" }, { title: "1970", value: "1970" }, { title: "1969", value: "1969" }, { title: "1968", value: "1968" }, { title: "1967", value: "1967" }, { title: "1966", value: "1966" }, { title: "1965", value: "1965" }, { title: "1964", value: "1964" }, { title: "1963", value: "1963" }, { title: "1962", value: "1962" }, { title: "1961", value: "1961" }, { title: "1960", value: "1960" }, { title: "1959", value: "1959" }, { title: "1958", value: "1958" }, { title: "1957", value: "1957" }, { title: "1956", value: "1956" }, { title: "1955", value: "1955" }, { title: "1954", value: "1954" }, { title: "1953", value: "1953" }, { title: "1952", value: "1952" }, { title: "1951", value: "1951" }, { title: "1950", value: "1950" }, { title: "1949", value: "1949" }, { title: "1948", value: "1948" }, { title: "1947", value: "1947" }, { title: "1946", value: "1946" }, { title: "1945", value: "1945" }, { title: "1944", value: "1944" }, { title: "1943", value: "1943" }, { title: "1942", value: "1942" }, { title: "1941", value: "1941" }, { title: "1940", value: "1940" } ] },
                { name: "rank_month", title: "月份/季度", type: "enumeration", value: "all", belongTo: { paramName: "anime_source", value: ["rank"] }, enumOptions: [ { title: "全年", value: "all" }, { title: "冬季 (1月)", value: "1" }, { title: "春季 (4月)", value: "4" }, { title: "夏季 (7月)", value: "7" }, { title: "秋季 (10月)", value: "10" } ] },
                { name: "rank_sort", title: "排序方式", type: "enumeration", value: "collects", belongTo: { paramName: "anime_source", value: ["rank"] }, enumOptions: [ { title: "排名", value: "rank" }, { title: "热度", value: "trends" }, { title: "收藏数", value: "collects" }, { title: "发售日期", value: "date" }, { title: "名称", value: "title" } ] },
                { name: "daily_filter", title: "筛选范围", type: "enumeration", value: "today", belongTo: { paramName: "anime_source", value: ["daily"] }, enumOptions: [ { title: "今日放送", value: "today" }, { title: "指定单日", value: "specific_day" }, { title: "本周一至四", value: "mon_thu" }, { title: "本周五至日", value: "fri_sun" }, { title: "整周放送", value: "all_week" } ] },
                { name: "daily_weekday", title: "指定单日星期", type: "enumeration", value: "1", belongTo: { paramName: "anime_source", value: ["daily"] }, enumOptions: [ { title: "星期一", value: "1" }, { title: "星期二", value: "2" }, { title: "星期三", value: "3" }, { title: "星期四", value: "4" }, { title: "星期五", value: "5" }, { title: "星期六", value: "6" }, { title: "星期日", value: "7" } ] },
                { name: "daily_sort", title: "排序方式", type: "enumeration", value: "popularity_rat_bgm", belongTo: { paramName: "anime_source", value: ["daily"] }, enumOptions: [ { title: "热度(评分人数)", value: "popularity_rat_bgm" }, { title: "评分", value: "score_bgm_desc" }, { title: "放送日(更新日期)", value: "airdate_desc" }, { title: "默认", value: "default" } ] },
                { name: "tmdb_sort", title: "榜单类型", type: "enumeration", value: "trending", belongTo: { paramName: "anime_source", value: ["tmdb"] }, enumOptions: [ { title: "🔥 实时流行 (Trending)", value: "trending" }, { title: "📅 最新首播 (New)", value: "new" }, { title: "👑 高分神作 (Top Rated)", value: "top" } ] },
                { name: "anilist_sort", title: "排序方式", type: "enumeration", value: "TRENDING_DESC", belongTo: { paramName: "anime_source", value: ["anilist"] }, enumOptions: [ { title: "📈 近期趋势 (Trending)", value: "TRENDING_DESC" }, { title: "💖 历史人气 (Popularity)", value: "POPULARITY_DESC" }, { title: "⭐ 评分最高 (Score)", value: "SCORE_DESC" } ] },
                { name: "mal_sort", title: "榜单类型", type: "enumeration", value: "airing", belongTo: { paramName: "anime_source", value: ["mal"] }, enumOptions: [ { title: "🔥 当前热播 Top", value: "airing" }, { title: "🏆 历史总榜 Top", value: "all" }, { title: "🎥 最佳剧场版", value: "movie" }, { title: "🔜 即将上映", value: "upcoming" } ] },
                { name: "page", title: "页码", type: "page" }
            ]
        },

        // ---------------- 大栏目 2：全球影剧类别 ----------------
        {
            title: "🏷️ 全球影剧类别",
            functionName: "loadGenreRank",
            type: "video",
            cacheDuration: 3600,
            params: [
                { name: "sort_by", title: "影视类型", type: "enumeration", value: "all", enumOptions: [ { title: "🌟 全部 (影+剧混合)", value: "all" }, { title: "🎬 电影 (Movie)", value: "movie" }, { title: "📺 电视剧 (TV)", value: "tv" } ] },
                { name: "genre", title: "题材流派", type: "enumeration", value: "all", enumOptions: [ { title: "🌟 全部题材 (All)", value: "all" }, { title: "🛸 科幻 (Sci-Fi)", value: "scifi" }, { title: "🔍 悬疑 (Mystery)", value: "mystery" }, { title: "👻 恐怖 (Horror)", value: "horror" }, { title: "🔪 犯罪 (Crime)", value: "crime" }, { title: "💥 动作 (Action)", value: "action" }, { title: "😂 喜剧 (Comedy)", value: "comedy" }, { title: "❤️ 爱情 (Romance)", value: "romance" }, { title: "🎭 剧情 (Drama)", value: "drama" }, { title: "🐉 奇幻 (Fantasy)", value: "fantasy" }, { title: "🎨 动画 (Animation)", value: "animation" }, { title: "🎥 纪录片 (Documentary)", value: "documentary" } ] },
                { name: "region", title: "国家/地区", type: "enumeration", value: "all", enumOptions: [ { title: "🌍 全球 (所有国家)", value: "all" }, { title: "🇨🇳 中国大陆", value: "cn" }, { title: "🇭🇰 中国香港", value: "hk" }, { title: "🇹🇼 中国台湾", value: "tw" }, { title: "🏮 港台 (香港+台湾)", value: "hktw" }, { title: "🇯🇵 日本", value: "jp" }, { title: "🇰🇷 韩国", value: "kr" }, { title: "🌸 日韩合集", value: "jpkr" }, { title: "🇹🇭 泰国", value: "th" }, { title: "🇸🇬 新加坡", value: "sg" }, { title: "🇲🇾 马来西亚", value: "my" }, { title: "🇮🇳 印度", value: "in" }, { title: "🌏 亚太大区", value: "apac" }, { title: "🇺🇸 美国", value: "us" }, { title: "🇬🇧 英国", value: "gb" }, { title: "🇩🇪 德国", value: "de" }, { title: "🇸🇪 瑞典", value: "se" }, { title: "🇪🇺 欧洲全境", value: "europe" }, { title: "🇪🇸 西班牙", value: "es" }, { title: "🇲🇽 墨西哥", value: "mx" }, { title: "💃 西语/拉丁美洲", value: "latin" } ] },
                { name: "order_rule", title: "排序规则", type: "enumeration", value: "popularity", enumOptions: [ { title: "🔥 热门趋势", value: "popularity" }, { title: "⭐ 评分最高", value: "rating" }, { title: "📅 最新上线", value: "time" } ] },
                { name: "filter_year", title: "年份筛选", type: "enumeration", value: "all", enumOptions: [ { title: "全部年份", value: "all" }, { title: "2027年", value: "2027" }, { title: "2026年", value: "2026" }, { title: "2025年", value: "2025" }, { title: "2024年", value: "2024" }, { title: "2023年", value: "2023" }, { title: "2022年及以前", value: "le2022" } ] },
                { name: "page", title: "页码", type: "page", startPage: 1 }
            ]
        },

        // ---------------- 大栏目 3：全能电影榜 ----------------
        {
            title: "🎬 全能电影榜单",
            functionName: "routeMovieOmni",
            type: "video",
            cacheDuration: 3600,
            params: [
                {
                    name: "movie_source", title: "榜单模式", type: "enumeration", value: "general",
                    enumOptions: [
                        { title: "🔥 电影综合榜", value: "general" },
                        { title: "🏆 年度最佳电影", value: "yearly" },
                        { title: "🏷️ 按类型探索", value: "genre" }
                    ]
                },
                { name: "general_sort", title: "榜单分类", type: "enumeration", value: "popular", belongTo: { paramName: "movie_source", value: ["general"] }, enumOptions: [ { title: "🔥 流行趋势 (Popular)", value: "popular" }, { title: "⭐️ 历史高分 (Top Rated)", value: "top_rated" }, { title: "💰 全球票房榜 (Box Office)", value: "box_office" }, { title: "🏆 奥斯卡佳片 (Oscar)", value: "oscar" } ] },
                { name: "yearly_sort", title: "选择年份", type: "enumeration", value: "2024", belongTo: { paramName: "movie_source", value: ["yearly"] }, enumOptions: [ { title: "2027年 最佳", value: "2027" }, { title: "2026年 最佳", value: "2026" }, { title: "2025年 最佳", value: "2025" }, { title: "2024年 最佳", value: "2024" }, { title: "2023年 最佳", value: "2023" }, { title: "2022年 最佳", value: "2022" }, { title: "2021年 最佳", value: "2021" }, { title: "2020年 最佳", value: "2020" }, { title: "2019年 最佳", value: "2019" }, { title: "2018年 最佳", value: "2018" }, { title: "2017年 最佳", value: "2017" }, { title: "2016年 最佳", value: "2016" }, { title: "2015年 最佳", value: "2015" } ] },
                { name: "genre_sort", title: "选择类型", type: "enumeration", value: "878", belongTo: { paramName: "movie_source", value: ["genre"] }, enumOptions: [ { title: "🛸 科幻 (Sci-Fi)", value: "878" }, { title: "🎭 剧情 (Drama)", value: "18" }, { title: "🤯 悬疑 (Mystery)", value: "9648" }, { title: "💥 动作 (Action)", value: "28" }, { title: "😂 喜剧 (Comedy)", value: "35" }, { title: "❤️ 爱情 (Romance)", value: "10749" }, { title: "👻 恐怖 (Horror)", value: "27" }, { title: "🔪 犯罪 (Crime)", value: "80" }, { title: "🧙‍♂️ 奇幻 (Fantasy)", value: "14" }, { title: "🦄 动画 (Animation)", value: "16" } ] },
                { name: "page", title: "页码", type: "page", startPage: 1 }
            ]
        },

        // ---------------- 大栏目 4：全球综艺频道 ----------------
        {
            title: "📺 全球综艺频道",
            functionName: "loadVarietyShows",
            type: "video",
            cacheDuration: 3600,
            params: [
                {
                    name: "sort_by", title: "国家/地区", type: "enumeration", value: "cn",
                    enumOptions: [
                        { title: "🇨🇳 中国大陆", value: "cn" },
                        { title: "🇰🇷 韩国", value: "kr" },
                        { title: "🇯🇵 日本", value: "jp" },
                        { title: "🇹🇼 中国台湾", value: "tw" },
                        { title: "🇭🇰 中国香港", value: "hk" },
                        { title: "🇺🇸 欧美综合", value: "eu_us" },
                        { title: "🌍 全球综合", value: "all" }
                    ]
                },
                {
                    name: "list_type", title: "排播与榜单", type: "enumeration", value: "hot",
                    enumOptions: [
                        { title: "🔥 近期热播 (Hot)", value: "hot" },
                        { title: "📅 今日更新 (Today)", value: "today" },
                        { title: "🔜 明日预告 (Tomorrow)", value: "tomorrow" },
                        { title: "📈 流行趋势 (5年内热榜)", value: "trend" },
                        { title: "⭐ 高分神级 (Top Rated)", value: "top" }
                    ]
                },
                { name: "filter_year", title: "年份筛选", type: "enumeration", value: "all", enumOptions: [ { title: "全部年份", value: "all" }, { title: "2027年", value: "2027" }, { title: "2026年", value: "2026" }, { title: "2025年", value: "2025" }, { title: "2024年", value: "2024" }, { title: "2023年", value: "2023" }, { title: "2022年及以前", value: "le2022" } ] },
                { name: "page", title: "页码", type: "page", startPage: 1 }
            ]
        },

        // ---------------- 大栏目 5：影剧风向标 (IMDb + 烂番茄 + Trakt + 豆瓣) ----------------
        {
            title: "🧭 影剧流行风向",
            functionName: "routeTrendsHub",
            type: "video",
            cacheDuration: 3600,
            params: [
                {
                    name: "hub_source",
                    title: "选择平台",
                    type: "enumeration",
                    value: "imdb",
                    enumOptions: [
                        { title: "🌍 全球影视趋势", value: "imdb" },
                        { title: "🍅 烂番茄风向标", value: "rt" },
                        { title: "🌍 Trakt 趋势榜", value: "trakt" },
                        { title: "🟢 豆瓣 国内风向", value: "douban" }
                    ]
                },
                {
                    name: "imdb_sort", title: "趋势榜单", type: "enumeration", value: "trending_week",
                    belongTo: { paramName: "hub_source", value: ["imdb"] },
                    enumOptions: [
                        { title: "📅 本周热榜 (Trending Week)", value: "trending_week" }, { title: "🔥 今日热榜 (Trending Day)", value: "trending_day" }, { title: "🌊 流行趋势 (Popular)", value: "popular" }, { title: "💎 高分神作 (Top Rated)", value: "top_rated" }, { title: "🇨🇳 国产剧热度(模拟)", value: "china_tv" }, { title: "🇨🇳 国产电影热度(模拟)", value: "china_movie" }
                    ]
                },
                {
                    name: "mediaType", title: "范围 (仅全球榜有效)", type: "enumeration", value: "all",
                    belongTo: { paramName: "imdb_sort", value: ["trending_week", "trending_day", "popular", "top_rated"] },
                    enumOptions: [ { title: "全部 (剧集+电影)", value: "all" }, { title: "电影", value: "movie" }, { title: "剧集", value: "tv" } ]
                },
                {
                    name: "rt_sort", title: "烂番茄 榜单", type: "enumeration", value: "rt_movies_home",
                    belongTo: { paramName: "hub_source", value: ["rt"] },
                    enumOptions: [
                        { title: "🎬 流媒体热映", value: "rt_movies_home" }, { title: "🍿 院线热映", value: "rt_movies_theater" }, { title: "💎 最佳流媒体", value: "rt_movies_best" }, { title: "📺 热门剧集", value: "rt_tv_popular" }, { title: "🆕 最新上线", value: "rt_tv_new" }
                    ]
                },
                {
                    name: "trakt_sort", title: "Trakt 榜单", type: "enumeration", value: "trending",
                    belongTo: { paramName: "hub_source", value: ["trakt"] },
                    enumOptions: [
                        { title: "🔥 实时热播 (Trending)", value: "trending" }, { title: "🌊 最受欢迎 (Popular)", value: "popular" }, { title: "❤️ 最受期待 (Anticipated)", value: "anticipated" }
                    ]
                },
                {
                    name: "traktType", title: "Trakt 类型", type: "enumeration", value: "all",
                    belongTo: { paramName: "hub_source", value: ["trakt"] },
                    enumOptions: [ { title: "全部 (剧集+电影)", value: "all" }, { title: "剧集", value: "shows" }, { title: "电影", value: "movies" } ]
                },
                {
                    name: "db_sort", title: "豆瓣 榜单", type: "enumeration", value: "db_tv_cn",
                    belongTo: { paramName: "hub_source", value: ["douban"] },
                    enumOptions: [
                        { title: "🇨🇳 热门国产剧", value: "db_tv_cn" }, { title: "🎤 热门综艺", value: "db_variety" }, { title: "🎬 热门电影", value: "db_movie" }, { title: "🇺🇸 热门美剧", value: "db_tv_us" }
                    ]
                },
                {
                    // 轮播 banner 行专用：开时只返裸 tmdb 身份，宿主原生渲染
                    // logo 特效标题图/背景/多源评分（与原版一致）；关时走角标富集
                    name: "native", title: "原生渲染（轮播）", type: "enumeration", value: "off",
                    enumOptions: [ { title: "关（角标富集）", value: "off" }, { title: "开（原版轮播）", value: "on" } ]
                },
                { name: "page", title: "页码", type: "page", startPage: 1 }
            ]
        },

        // ---------------- 大栏目 6：平台分流片库 ----------------
        {
            title: "🔀 平台分流片库",
            functionName: "loadPlatformMatrix",
            type: "video",
            cacheDuration: 3600,
            params: [
                {
                    name: "sort_by", title: "内容分类", type: "enumeration", value: "tv_drama",
                    enumOptions: [
                        { title: "📺 电视剧", value: "tv_drama" },
                        { title: "🎤 综艺", value: "tv_variety" },
                        { title: "🐲 动漫", value: "tv_anime" },
                        { title: "🎬 电影", value: "movie" }
                    ]
                },
                {
                    name: "platform", title: "播出平台", type: "enumeration", value: "2007",
                    enumOptions: [
                        { title: "腾讯视频", value: "2007" }, { title: "爱奇艺", value: "1330" }, { title: "优酷", value: "1419" }, { title: "芒果TV", value: "1631" }, { title: "Bilibili", value: "1605" }, { title: "Netflix", value: "213" }, { title: "Disney+", value: "2739" }, { title: "HBO", value: "49" }, { title: "Apple TV+", value: "2552" }
                    ]
                },
                {
                    name: "sort", title: "排序", type: "enumeration", value: "popularity.desc",
                    enumOptions: [ { title: "🔥 热度最高", value: "popularity.desc" }, { title: "📅 最新首播", value: "first_air_date.desc" }, { title: "⭐ 评分最高", value: "vote_average.desc" } ]
                },
                { name: "filter_year", title: "年份筛选", type: "enumeration", value: "all", enumOptions: [ { title: "全部年份", value: "all" }, { title: "2027年", value: "2027" }, { title: "2026年", value: "2026" }, { title: "2025年", value: "2025" }, { title: "2024年", value: "2024" }, { title: "2023年", value: "2023" }, { title: "2022年及以前", value: "le2022" } ] },
                { name: "page", title: "页码", type: "page", startPage: 1 }
            ]
        },

        // ---------------- 大栏目 7：串流平台TOP10 (FlixPatrol) ----------------
        {
            title: "🥇 流媒体TOP10",
            functionName: "loadOfficialTop10",
            type: "video",
            cacheDuration: 3600,
            params: [
                {
                    name: "sort_by", title: "榜单地区", type: "enumeration", value: "united-states",
                    enumOptions: [
                        { title: "🇺🇸 美国", value: "united-states" }, { title: "🇰🇷 韩国", value: "south-korea" }, { title: "🇹🇼 台湾", value: "taiwan" }, { title: "🇭🇰 香港", value: "hong-kong" }, { title: "🇯🇵 日本", value: "japan" }, { title: "🇬🇧 英国", value: "united-kingdom" }, { title: "🌍 全球", value: "world" }
                    ]
                },
                {
                    name: "platform", title: "流媒体平台", type: "enumeration", value: "netflix",
                    enumOptions: [
                        { title: "Netflix", value: "netflix" }, { title: "HBO", value: "hbo" }, { title: "Disney+", value: "disney" }, { title: "Apple TV+", value: "apple-tv" }, { title: "Amazon Prime", value: "amazon-prime" }
                    ]
                },
                {
                    name: "mediaType", title: "榜单类型", type: "enumeration", value: "tv",
                    enumOptions: [ { title: "📺 剧集 (TV Shows)", value: "tv" }, { title: "🎬 电影 (Movies)", value: "movie" } ]
                },
                { name: "sort_type", title: "排序方式", type: "enumeration", value: "default", enumOptions: [ { title: "默认原序", value: "default" }, { title: "评分最高", value: "rating" }, { title: "年份新→旧", value: "year" } ] },
                { name: "page", title: "页码", type: "page", startPage: 1 }
            ]
        },
    {
      id: "loadResource",
      title: "播放资源",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 300,
      params: []
    }
    ]
};

// 🚀 全新的纯净内存缓存（仅用于动态网页刮削，彻底废弃旧版 JSON 请求）
const ScrapingCache = {
    airtime: {},
    daily: []
};

const DEFAULT_TRAKT_ID = "95b59922670c84040db3632c7aac6f33704f6ffe5cbf3113a056e37cb45cb482";

const GLOBAL_GENRE_MAP_ALL = {
    16: "动画", 10759: "动作冒险", 35: "喜剧", 18: "剧情", 14: "奇幻", 878: "科幻", 9648: "悬疑",
    10749: "爱情", 27: "恐怖", 10765: "科幻奇幻", 80: "犯罪", 99: "纪录片", 10751: "家庭",
    36: "历史", 10402: "音乐", 10770: "电视电影", 53: "惊悚", 10752: "战争", 37: "西部", 28: "动作", 12: "冒险",
    10762: "儿童", 10763: "新闻", 10764: "真人秀", 10766: "肥皂剧", 10767: "脱口秀", 10768: "战综"
};

function getGlobalGenreText(ids) {
    if (!ids || !Array.isArray(ids)) return "影视";
    const genres = ids.map(id => GLOBAL_GENRE_MAP_ALL[id]).filter(Boolean);
    return genres.length > 0 ? genres.join(" / ") : "影视";
}

// 统一 UI 卡片构建工厂
function buildItem({ id, tmdbId, type, title, date, poster, backdrop, genreText, subTitle, desc }) {
    return {
        id: String(id),
        tmdbId: parseInt(tmdbId) || parseInt(id),
        type: "tmdb",
        mediaType: type,
        title: title,
        genreTitle: genreText || (type === "tv" ? "剧集" : "电影"),
        description: desc || "",
        releaseDate: date,
        posterPath: poster ? `https://image.tmdb.org/t/p/w500${poster}` : "",
        backdropPath: backdrop ? `https://image.tmdb.org/t/p/w780${backdrop}` : "",
        subTitle: subTitle
    };
}

// ---- 年份筛选/本地排序/discover 年份参数（v2.2.22 平台 / v1.4.15 终极同口径）----
// filter_year 取值 all/2027..2023/le2022（2022及以前）；年份取 releaseDate 首四位、
// 缺失退 year 字段；无年份条目在年份筛选时剔除（不编造）。未知值回落全部。
function itemYearOf(raw) {
  const m = /^(\d{4})/.exec(String((raw && (raw.releaseDate || raw.first_air_date || raw.release_date || raw.date)) || ""));
  if (m) return Number(m[1]);
  const y = /^(\d{4})/.exec(String((raw && raw.year) || ""));
  return y ? Number(y[1]) : 0;
}
function filterByYear(list, filterYear) {
  const fy = String(filterYear || "all");
  if (!["2027", "2026", "2025", "2024", "2023", "le2022"].includes(fy)) return list || [];
  return (list || []).filter(raw => {
    const y = itemYearOf(raw);
    if (!y) return false;
    return fy === "le2022" ? y <= 2022 : y === Number(fy);
  });
}
// 本地排序：default 原序 / rating 高分优先 / year 年份新到旧（无年份垫底）；稳定排序保原序
function sortByRatingYear(list, sortType) {
  const st = String(sortType || "default");
  if (st !== "rating" && st !== "year") return list || [];
  return [...(list || [])].sort((a, b) => st === "rating"
    ? ((Number(b.rating) || parseFloat(b.doubanRating) || 0) - (Number(a.rating) || parseFloat(a.doubanRating) || 0))
    : (itemYearOf(b) - itemYearOf(a)));
}
// discover 年份参数：具体年份走 *_year，le2022 走 *_date.lte=2022-12-31
function applyDiscoverYear(params, mediaType, filterYear) {
  const fy = String(filterYear || "all");
  if (fy === "le2022") params[mediaType === "movie" ? "primary_release_date.lte" : "first_air_date.lte"] = "2022-12-31";
  else if (["2027", "2026", "2025", "2024", "2023"].includes(fy)) params[mediaType === "movie" ? "primary_release_year" : "first_air_date_year"] = fy;
}



// =========================================================================
// 3. 路由与各分类底层
// =========================================================================

async function routeAnimeOmni(params) {
    const source = params.anime_source || "cal";
    let subParams = { page: params.page || 1 };

    if (source === "cal") { subParams.sort_by = params.cal_day || "today"; return await loadBangumiCalendar(subParams); }
    if (source === "bili") { subParams.sort_by = params.bili_sort || "1"; return await loadBilibiliRank(subParams); }
    if (source === "hot") { subParams.category = params.hot_cat || "anime"; return await fetchRecentHot(subParams); }
    if (source === "rank") {
        subParams.category = params.rank_cat || "anime"; subParams.year = params.rank_year || "2026";
        subParams.month = params.rank_month || "all"; subParams.sort = params.rank_sort || "collects";
        return await fetchAirtimeRanking(subParams);
    }
    if (source === "daily") {
        subParams.filterType = params.daily_filter || "today"; subParams.specificWeekday = params.daily_weekday || "1";
        subParams.dailySortOrder = params.daily_sort || "popularity_rat_bgm"; return await fetchDailyCalendarApi(subParams);
    }
    if (source === "tmdb") { subParams.sort_by = params.tmdb_sort || "trending"; return await loadTmdbAnimeRanking(subParams); }
    if (source === "anilist") { subParams.sort_by = params.anilist_sort || "TRENDING_DESC"; return await loadAniListRanking(subParams); }
    if (source === "mal") { subParams.sort_by = params.mal_sort || "airing"; return await loadMalRanking(subParams); }
    return [];
}

async function routeMovieOmni(params) {
    const source = params.movie_source || "general";
    let subParams = { page: params.page || 1 };

    if (source === "general") { subParams.sort_by = params.general_sort || "popular"; return await loadGeneralMovies(subParams); }
    if (source === "yearly") { subParams.sort_by = params.yearly_sort || "2024"; return await loadYearlyBestMovies(subParams); }
    if (source === "genre") { subParams.sort_by = params.genre_sort || "878"; return await loadGenreMovies(subParams); }
    return [];
}

async function routeTrendsHub(params) {
    const hubSource = params.hub_source || "imdb";
    const page = params.page || 1;

    if (hubSource === "rt") {
        const rtSort = params.rt_sort || "rt_movies_home";
        return await loadRottenTomatoesTrends(rtSort, page);
    }
    if (hubSource === "imdb") {
        const imdbSort = params.imdb_sort || "trending_week";
        const mediaType = params.mediaType || "all";
        return await loadImdbList(imdbSort, mediaType, page);
    }
    if (hubSource === "trakt") {
        const traktSort = params.trakt_sort || "trending";
        const traktType = params.traktType || "all";
        const traktClientId = params.traktClientId || DEFAULT_TRAKT_ID;
        return await handleTraktList(traktSort, traktType, traktClientId, page);
    }
    if (hubSource === "douban") {
        const dbSort = params.db_sort || "db_tv_cn";
        let tag = "热门", type = "tv";
        if (dbSort === "db_tv_cn") { tag = "国产剧"; type = "tv"; }
        else if (dbSort === "db_variety") { tag = "综艺"; type = "tv"; }
        else if (dbSort === "db_movie") { tag = "热门"; type = "movie"; }
        else if (dbSort === "db_tv_us") { tag = "美剧"; type = "tv"; }
        return await fetchDoubanAndMap(tag, type, page);
    }
    return [];
}

const MOVIE_GENRE_MAP = {
    16: "动画", 10759: "动作冒险", 35: "喜剧", 18: "剧情", 14: "奇幻", 878: "科幻", 9648: "悬疑",
    10749: "爱情", 27: "恐怖", 10765: "科幻奇幻", 80: "犯罪", 99: "纪录片", 10751: "家庭",
    36: "历史", 10402: "音乐", 10770: "电视电影", 53: "惊悚", 10752: "战争", 37: "西部", 28: "动作", 12: "冒险"
};
function movie_getGenreText(ids) {
    if (!ids || !Array.isArray(ids)) return "电影";
    const genres = ids.map(id => MOVIE_GENRE_MAP[id]).filter(Boolean);
    return genres.length > 0 ? genres.join(" / ") : "电影";
}
function movie_buildItem(item) {
    if (!item) return null;
    const releaseDate = item.release_date || "";
    return {
        id: String(item.id), tmdbId: parseInt(item.id), type: "tmdb", mediaType: "movie",
        title: item.title, releaseDate: releaseDate, genreTitle: movie_getGenreText(item.genre_ids),
        subTitle: `${releaseDate.substring(0,4)}`,
        posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "",
        backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "",
        description: item.overview || ""
    };
}

async function loadGeneralMovies(params) {
    const sortBy = params.sort_by || "popular";
    let endpoint = "/movie/popular";
    let queryParams = { language: "zh-CN", page: params.page || 1 };

    if (sortBy === "top_rated") endpoint = "/movie/top_rated";
    else if (sortBy === "box_office") { endpoint = "/discover/movie"; queryParams.sort_by = "revenue.desc"; }
    else if (sortBy === "oscar") {
        endpoint = "/discover/movie";
        queryParams.with_keywords = "818";
        queryParams.sort_by = "vote_average.desc";
        queryParams["vote_count.gte"] = 1000;
    }
    try { const res = await Widget.tmdb.get(endpoint, { params: queryParams }); return (res.results || []).map(i => movie_buildItem(i)).filter(Boolean); } catch (e) { return []; }
}
async function loadYearlyBestMovies(params) {
    try {
        let queryParams = { language: "zh-CN", page: params.page || 1, primary_release_year: params.sort_by || "2024", sort_by: "vote_average.desc", "vote_count.gte": 500 };
        const res = await Widget.tmdb.get("/discover/movie", { params: queryParams }); return (res.results || []).map(i => movie_buildItem(i)).filter(Boolean);
    } catch (e) { return []; }
}
async function loadGenreMovies(params) {
    try {
        let queryParams = { language: "zh-CN", page: params.page || 1, with_genres: params.sort_by || "878", sort_by: "popularity.desc" };
        const res = await Widget.tmdb.get("/discover/movie", { params: queryParams }); return (res.results || []).map(i => movie_buildItem(i)).filter(Boolean);
    } catch (e) { return []; }
}

const ADVANCED_GENRE_MAP = {
    "all": { movie: "", tv: "" }, "scifi": { movie: "878", tv: "10765" }, "mystery": { movie: "9648", tv: "9648" }, "horror": { movie: "27", tv: "27" }, "crime": { movie: "80", tv: "80" },
    "action": { movie: "28", tv: "10759" }, "comedy": { movie: "35", tv: "35" }, "romance": { movie: "10749", tv: "10749" }, "drama": { movie: "18", tv: "18" }, "fantasy": { movie: "14", tv: "10765" }, "animation": { movie: "16", tv: "16" }, "documentary": { movie: "99", tv: "99" }
};
const REGION_MAP = { "all": "", "cn": "CN", "hk": "HK", "tw": "TW", "hktw": "HK|TW", "jp": "JP", "kr": "KR", "jpkr": "JP|KR", "th": "TH", "sg": "SG", "my": "MY", "in": "IN", "apac": "CN|HK|TW|JP|KR|TH|SG|MY|IN", "us": "US", "gb": "GB", "de": "DE", "se": "SE", "europe": "GB|DE|FR|IT|ES|SE|NO|DK|FI|NL|BE|CH|AT|IE", "es": "ES", "mx": "MX", "latin": "ES|MX|AR|CO|CL|PE|VE" };

async function fetchGenreRankData(mediaType, genre, region, sort_rule, page, filterYear) {
    const genreId = ADVANCED_GENRE_MAP[genre] ? ADVANCED_GENRE_MAP[genre][mediaType] : "";
    const originCountry = REGION_MAP[region] || "";
    let tmdbSortBy = sort_rule === "rating" ? "vote_average.desc" : (sort_rule === "time" ? (mediaType === "movie" ? "primary_release_date.desc" : "first_air_date.desc") : "popularity.desc");
    const queryParams = { language: "zh-CN", page: page, sort_by: tmdbSortBy, include_adult: false, include_video: false };
    if (genreId) queryParams.with_genres = genreId;
    if (originCountry) queryParams.with_origin_country = originCountry;
    queryParams["vote_count.gte"] = sort_rule === "rating" ? 200 : 10;
    if (sort_rule === "time") {
        const today = new Date(); today.setMonth(today.getMonth() + 1); const maxDate = today.toISOString().split('T')[0];
        if (mediaType === "movie") queryParams["primary_release_date.lte"] = maxDate; else queryParams["first_air_date.lte"] = maxDate;
    }
    applyDiscoverYear(queryParams, mediaType, filterYear);
    try {
        const p0 = Math.max(1, parseInt(page, 10) || 1);
        const [resA, resB] = await Promise.all([
            Widget.tmdb.get(`/discover/${mediaType}`, { params: { ...queryParams, page: p0 * 2 - 1 } }),
            Widget.tmdb.get(`/discover/${mediaType}`, { params: { ...queryParams, page: p0 * 2 } })
        ]);
        return [...(resA.results || []), ...(resB.results || [])].filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i).map(item => {
            const date = item.release_date || item.first_air_date || "";
            return {
                id: String(item.id), tmdbId: parseInt(item.id), type: "tmdb", mediaType: mediaType, title: item.title || item.name,
                genreTitle: getGlobalGenreText(item.genre_ids),
                releaseDate: date,
                subTitle: `${date ? date.substring(0, 4) : "未知"}`,
                description: item.overview || "",
                posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "",
                backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "",
                rating: Number(item.vote_average) || 0,
                _popularity: item.popularity || 0,
                _date: date || "1970-01-01"
            };
        });
    } catch (e) { return []; }
}

async function loadGenreRank(params = {}) {
    const page = parseInt(params.page) || 1;
    const mediaType = params.sort_by || "all";
    const genre = params.genre || "all";
    const region = params.region || "all";
    const sort_rule = params.order_rule || "popularity";

    if (mediaType === "all") {
        const [movies, tvs] = await Promise.all([
            fetchGenreRankData("movie", genre, region, sort_rule, page, params.filter_year),
            fetchGenreRankData("tv", genre, region, sort_rule, page, params.filter_year)
        ]);
        let items = [...movies, ...tvs];
        items.sort((a, b) => {
            if (sort_rule === "popularity") return b._popularity - a._popularity;
            else if (sort_rule === "time") return new Date(b._date) - new Date(a._date);
            else return b.rating - a.rating;
        });
        items = items.slice(0, 40);
        if (items.length === 0) return page === 1 ? [{ id: "empty", type: "text", title: "未找到符合条件" }] : [];
        return items;
    } else {
        const items = await fetchGenreRankData(mediaType, genre, region, sort_rule, page, params.filter_year);
        if (items.length === 0) return page === 1 ? [{ id: "empty", type: "text", title: "未找到符合条件" }] : [];
        return items;
    }
}

async function loadVarietyShows(params = {}) {
    const page = parseInt(params.page) || 1;
    const region = params.sort_by || "cn";
    const list_type = params.list_type || "hot";

    const varietyGenres = "10764|10767";

    const varietyRegionMap = {
        "all": "", "cn": "CN", "kr": "KR", "jp": "JP",
        "tw": "TW", "hk": "HK", "eu_us": "US|GB|DE|FR|IT|ES|CA|AU"
    };
    const originCountry = varietyRegionMap[region] || "";

    let queryParams = { language: "zh-CN", page: page, with_genres: varietyGenres, include_adult: false };
    if (originCountry) queryParams.with_origin_country = originCountry;

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    let tmrw = new Date(now); tmrw.setDate(tmrw.getDate() + 1);
    const tomorrowStr = tmrw.toISOString().split('T')[0];
    let fiveYearsAgo = new Date(now); fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
    const fiveYearsAgoStr = fiveYearsAgo.toISOString().split('T')[0];

    if (list_type === "today") {
        queryParams.sort_by = "popularity.desc"; queryParams["air_date.gte"] = todayStr; queryParams["air_date.lte"] = todayStr;
    } else if (list_type === "tomorrow") {
        queryParams.sort_by = "popularity.desc"; queryParams["air_date.gte"] = tomorrowStr; queryParams["air_date.lte"] = tomorrowStr;
    } else if (list_type === "hot") {
        queryParams.sort_by = "popularity.desc";
    } else if (list_type === "trend") {
        queryParams.sort_by = "popularity.desc"; queryParams["first_air_date.gte"] = fiveYearsAgoStr;
    } else if (list_type === "top") {
        queryParams.sort_by = "vote_average.desc"; queryParams["vote_count.gte"] = 15;
    }
    applyDiscoverYear(queryParams, "tv", params.filter_year);

    try {
        const [resA, resB] = await Promise.all([
            Widget.tmdb.get("/discover/tv", { params: { ...queryParams, page: page * 2 - 1 } }),
            Widget.tmdb.get("/discover/tv", { params: { ...queryParams, page: page * 2 } })
        ]);
        const items = [...(resA.results || []), ...(resB.results || [])].filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i);
        if (items.length === 0) return page === 1 ? [{ id: "empty", type: "text", title: "暂无综艺数据" }] : [];
        return items.map(item => {
            const date = item.release_date || item.first_air_date || "";
            let genreLabel = getGlobalGenreText(item.genre_ids);
            if (genreLabel === "影视") genreLabel = "综艺";
            return {
                id: String(item.id), tmdbId: parseInt(item.id), type: "tmdb", mediaType: "tv", title: item.title || item.name,
                genreTitle: genreLabel, releaseDate: date,
                subTitle: `${date ? date.substring(0, 4) : "未知"}`,
                description: item.overview || "",
                posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "",
                backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : ""
            };
        });
    } catch (e) { return [{ id: "err", type: "text", title: "加载失败" }]; }
}

const RT_URLS = {
    "rt_movies_theater": "https://www.rottentomatoes.com/browse/movies_in_theaters/sort:popular?minTomato=75",
    "rt_movies_home": "https://www.rottentomatoes.com/browse/movies_at_home/sort:popular?minTomato=75",
    "rt_movies_best": "https://www.rottentomatoes.com/browse/movies_at_home/sort:critic_highest?minTomato=90",
    "rt_tv_popular": "https://www.rottentomatoes.com/browse/tv_series_browse/sort:popular?minTomato=75",
    "rt_tv_new": "https://www.rottentomatoes.com/browse/tv_series_browse/sort:newest?minTomato=75"
};

async function loadRottenTomatoesTrends(listType, page) {
    const pageSize = 15;
    const allItems = await fetchRottenTomatoesList(listType);
    if (allItems.length === 0) return page === 1 ? [{ id: "empty", type: "text", title: "无数据" }] : [];
    const start = (page - 1) * pageSize;
    const pageItems = allItems.slice(start, start + pageSize);
    const promises = pageItems.map((item, i) => searchRtTmdb(item, start + i + 1));
    return (await Promise.all(promises)).filter(Boolean);
}

async function fetchRottenTomatoesList(type) {
    const RT_URLS = {
        "rt_movies_theater": "https://www.rottentomatoes.com/browse/movies_in_theaters/sort:popular?minTomato=75",
        "rt_movies_home": "https://www.rottentomatoes.com/browse/movies_at_home/sort:popular?minTomato=75",
        "rt_movies_best": "https://www.rottentomatoes.com/browse/movies_at_home/sort:critic_highest?minTomato=90",
        "rt_tv_popular": "https://www.rottentomatoes.com/browse/tv_series_browse/sort:popular?minTomato=75",
        "rt_tv_new": "https://www.rottentomatoes.com/browse/tv_series_browse/sort:newest?minTomato=75"
    };
    const url = RT_URLS[type] || RT_URLS["rt_movies_home"];

    try {
        const res = await Widget.http.get(url, {
            headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" }
        });
        const html = typeof res === 'string' ? res : (res.data || "");
        const $ = Widget.html.load(html);
        const items = [];

        // 🚀 同步：逆向DOM树遍历解析
        const titleNodes = $('[data-qa="discovery-media-list-item-title"], [data-qa="list-item-title"], .js-tile-link .p--small');

        if (titleNodes.length > 0) {
            titleNodes.each((i, el) => {
                const title = $(el).text().trim();
                if (!title) return;

                // 像爬树一样往上找：匹配最稳定的卡片容器
                let container = $(el).parent();
                for (let level = 0; level < 5; level++) {
                    if (container.find('score-board, score-pairs, score-pairs-deprecated').length > 0) break;
                    if (container.length === 0) break;
                    container = container.parent();
                }

                let tomatoScore = "";
                let popcornScore = "";

                // 兼容最新版 <score-board> 和老版标签
                const scoreTags = ['score-board', 'score-pairs', 'score-pairs-deprecated'];
                for (const tag of scoreTags) {
                    const scoreEl = container.find(tag);
                    if (scoreEl.length > 0) {
                        tomatoScore = scoreEl.attr('tomatometerscore') || scoreEl.attr('critics-score') || scoreEl.attr('criticsscore') || "";
                        popcornScore = scoreEl.attr('audiencescore') || scoreEl.attr('audience-score') || "";
                        break;
                    }
                }

                items.push({
                    title: title,
                    tomatoScore: tomatoScore,
                    popcornScore: popcornScore,
                    mediaType: type.includes("tv") ? "tv" : "movie"
                });
            });
        }

        // 去重防御
        const uniqueItems = [];
        const seen = new Set();
        for (const item of items) {
            const cleanTitle = item.title.replace(/\s+/g, ' ').trim();
            if (cleanTitle && !seen.has(cleanTitle)) {
                seen.add(cleanTitle);
                item.title = cleanTitle;
                uniqueItems.push(item);
            }
        }
        return uniqueItems;
    } catch (e) { return []; }
}

async function searchRtTmdb(rtItem, rank) {
    const cleanTitle = rtItem.title.replace(/\s\(\d{4}\)$/, "");
    try {
        const res = await Widget.tmdb.get(`/search/${rtItem.mediaType}`, { params: { query: cleanTitle, language: "zh-CN" } });
        const match = (res.results || [])[0];
        if (!match) return null;
        let scores = [];
        if (rtItem.tomatoScore) scores.push(`🍅 ${rtItem.tomatoScore}%`);
        if (rtItem.popcornScore) scores.push(`🍿 ${rtItem.popcornScore}%`);
        const customSub = scores.join("  ") || "烂番茄认证";
        const dateStr = match.first_air_date || match.release_date || "";

        return {
            id: String(match.id), tmdbId: match.id, type: "tmdb", mediaType: rtItem.mediaType, title: `${rank}. ${match.name || match.title}`,
            genreTitle: getGlobalGenreText(match.genre_ids) || (rtItem.mediaType === "movie" ? "电影" : "剧集"),
            description: match.overview || "", releaseDate: dateStr, subTitle: customSub,
            posterPath: match.poster_path ? `https://image.tmdb.org/t/p/w500${match.poster_path}` : "",
            backdropPath: match.backdrop_path ? `https://image.tmdb.org/t/p/w780${match.backdrop_path}` : ""
        };
    } catch (e) { return null; }
}

function buildImdbItem(item, forceType) {
    if (!item) return null;
    const type = forceType || item.media_type || (item.title ? "movie" : "tv");
    const fullDate = item.release_date || item.first_air_date || "";
    return {
        id: String(item.id), tmdbId: parseInt(item.id), type: "tmdb", mediaType: type, title: item.title || item.name,
        subTitle: fullDate || "",
        description: item.overview || "",
        releaseDate: fullDate,
        posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "",
        backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "",
        year: fullDate.substring(0, 4),
        genreTitle: getGlobalGenreText(item.genre_ids) || (type === "tv" ? "剧集" : "电影")
    };
}

async function loadImdbList(category, mediaType, page) {
    try {
        let items = [];
        if (category.startsWith("china_")) {
            const isTv = category === "china_tv";
            const endpoint = isTv ? "tv" : "movie";
            const [resA, resB] = await Promise.all([1, 2].map(k => Widget.tmdb.get(`/discover/${endpoint}`, { params: { language: "zh-CN", page: page * 2 - 2 + k, sort_by: "popularity.desc", with_original_language: "zh", "vote_count.gte": 2 } })));
            items = [...(resA.results || []), ...(resB.results || [])].filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i).map(i => buildImdbItem(i, endpoint));
            return items;
        }
        if (category.startsWith("trending_")) {
            const timeWindow = category === "trending_day" ? "day" : "week";
            const resAll = await Promise.all([1, 2, 3].map(k => Widget.tmdb.get(`/trending/${mediaType}/${timeWindow}`, { params: { language: "zh-CN", page: (page - 1) * 2 + k } })));
            items = resAll.flatMap(r => r.results || []).filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i).map(i => buildImdbItem(i)).filter(x => x && x.posterPath).slice(0, 40);
        } else {
            if (mediaType === "all") {
                const [resM, resT] = await Promise.all([ Widget.tmdb.get(`/movie/${category}`, { params: { language: "zh-CN", page: page } }), Widget.tmdb.get(`/tv/${category}`, { params: { language: "zh-CN", page: page } }) ]);
                const movies = (resM.results || []).map(i => buildImdbItem(i, "movie"));
                const tvs = (resT.results || []).map(i => buildImdbItem(i, "tv"));
                items = [...movies, ...tvs].sort((a, b) => { if (category === "top_rated") return b._rating - a._rating; return 0; }).slice(0, 40);
            } else {
                const [resA, resB] = await Promise.all([1, 2].map(k => Widget.tmdb.get(`/${mediaType}/${category}`, { params: { language: "zh-CN", page: page * 2 - 2 + k } })));
                items = [...(resA.results || []), ...(resB.results || [])].filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i).map(i => buildImdbItem(i, mediaType));
            }
        }
        return items;
    } catch (e) { return [{ id: "err", type: "text", title: "加载异常" }]; }
}

async function fetchTraktData(type, list, id, page) {
    try {
        const res = await Widget.http.get(`https://api.trakt.tv/${type}/${list}?limit=15&page=${page}`, { headers: { "Content-Type": "application/json", "trakt-api-version": "2", "trakt-api-key": id } });
        return res.data || [];
    } catch (e) { return []; }
}

async function handleTraktList(listType, traktType, traktClientId, page) {
    let rawData = [];
    if (traktType === "all") {
        const [movies, shows] = await Promise.all([ fetchTraktData("movies", listType, traktClientId, page), fetchTraktData("shows", listType, traktClientId, page) ]);
        rawData = [...movies, ...shows].sort((a, b) => (b.watchers || b.list_count || 0) - (a.watchers || a.list_count || 0));
    } else {
        rawData = await fetchTraktData(traktType, listType, traktClientId, page);
    }
    if (!rawData || rawData.length === 0) return page === 1 ? [] : [];
    const promises = rawData.slice(0, 20).map(async (item, index) => {
        let subject = item.show || item.movie || item;
        const mediaType = item.show ? "tv" : "movie";
        let stats = listType === "trending" ? `🔥 ${item.watchers || 0} 人在看` : (listType === "anticipated" ? `❤️ ${item.list_count || 0} 人想看` : `No. ${(page - 1) * 15 + index + 1}`);
        if (traktType === "all") stats = `[${mediaType === "tv" ? "剧" : "影"}] ${stats}`;
        if (!subject || !subject.ids || !subject.ids.tmdb) return null;
        try {
            const d = await Widget.tmdb.get(`/${mediaType}/${subject.ids.tmdb}`, { params: { language: "zh-CN" } });
            return {
                id: String(d.id), tmdbId: d.id, type: "tmdb", mediaType: mediaType, title: d.name || d.title || subject.title,
                genreTitle: getGlobalGenreText(d.genres?.map(g => g.id)), releaseDate: d.first_air_date || d.release_date || "",
                subTitle: stats,
                description: d.overview || "",
                posterPath: d.poster_path ? `https://image.tmdb.org/t/p/w500${d.poster_path}` : "",
                backdropPath: d.backdrop_path ? `https://image.tmdb.org/t/p/w780${d.backdrop_path}` : ""
            };
        } catch (e) { return null; }
    });
    return (await Promise.all(promises)).filter(Boolean);
}

function mergeDoubanTmdb(target, source) {
    target.id = String(source.id); target.tmdbId = source.id;
    target.posterPath = source.poster_path ? `https://image.tmdb.org/t/p/w500${source.poster_path}` : target.posterPath;
    target.backdropPath = source.backdrop_path ? `https://image.tmdb.org/t/p/w780${source.backdrop_path}` : "";
    const date = source.first_air_date || source.release_date || ""; target.genreTitle = getGlobalGenreText(source.genre_ids) || (target.mediaType === "tv" ? "剧集" : "电影"); target.releaseDate = date;
    target.description = source.overview || ""; target.rating = source.vote_average ? parseFloat(source.vote_average) : 0;
}

async function searchTmdbForDouban(query, type) {
    const q = query.replace(/第[一二三四五六七八九十\d]+[季章]/g, "").trim();
    try {
        const res = await Widget.tmdb.get(`/search/${type}`, { params: { query: encodeURIComponent(q), language: "zh-CN" } });
        return (res.results || [])[0];
    } catch (e) { return null; }
}

async function fetchDoubanAndMap(tag, type, page) {
    const start = (page - 1) * 20;
    try {
        const randomBid = Math.random().toString(36).substring(2, 13);
        const res = await Widget.http.get(`https://movie.douban.com/j/search_subjects?type=${type}&tag=${encodeURIComponent(tag)}&sort=recommend&page_limit=20&page_start=${start}`, {
            headers: {
                "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
                "Referer": "https://movie.douban.com/explore",
                "Host": "movie.douban.com",
                "X-Requested-With": "XMLHttpRequest",
                "Cookie": `bid=${randomBid};`
            }
        });

        const data = (typeof res.data === 'string') ? JSON.parse(res.data) : (res.data || {});
        const list = data.subjects || [];
        if (list.length === 0) return page === 1 ? [{ id: "empty", type: "text", title: "暂无数据" }] : [];

        const promises = list.map(async item => {
            let finalItem = {
                id: `db_${item.id}`, type: "tmdb", mediaType: type,
                title: item.title, subTitle: `豆瓣 ${item.rate}`,
                description: "",
                genreTitle: type === "tv" ? "剧集" : "电影",
                posterPath: item.cover
            };
            const tmdb = await searchTmdbForDouban(item.title, type);
            if (!tmdb) return null;
            mergeDoubanTmdb(finalItem, tmdb);
            return finalItem;
        });
        return (await Promise.all(promises)).filter(Boolean);
    } catch (e) {
        return [{ id: "err", type: "text", title: "豆瓣拒绝了请求", description: "网络IP被豆瓣限制，请切换流量(4G/5G)或更换节点。" }];
    }
}

async function loadPlatformMatrix(params = {}) {
    const category = params.sort_by || "tv_drama";
    const platformId = params.platform || "2007";
    const sort = params.sort || "popularity.desc";
    const page = params.page || 1;

    const foreignPlatforms = ["213", "2739", "49", "2552"];
    if (category === "movie" && !foreignPlatforms.includes(platformId)) return page === 1 ? [{ id: "empty", type: "text", title: "暂不支持国内平台电影", description: "请切换为剧集或国外平台" }] : [];

    const queryParams = { language: "zh-CN", sort_by: sort, page: page, include_adult: false, include_null_first_air_dates: false };
    applyDiscoverYear(queryParams, category === "movie" ? "movie" : "tv", params.filter_year);
    if (category.startsWith("tv_")) {
        queryParams.with_networks = platformId;
        if (category === "tv_anime") queryParams.with_genres = "16";
        else if (category === "tv_variety") queryParams.with_genres = "10764|10767";
        else if (category === "tv_drama") queryParams.without_genres = "16,10764,10767";
        return await loadPlatformMatrixData("tv", queryParams);
    } else if (category === "movie") {
        const usMap = { "213":"8", "2739":"337", "49":"1899|15", "2552":"350" };
        queryParams.watch_region = "US"; queryParams.with_watch_providers = usMap[platformId];
        return await loadPlatformMatrixData("movie", queryParams);
    }
}

async function loadPlatformMatrixData(mediaType, params) {
    try {
        const res = await Widget.tmdb.get(`/discover/${mediaType}`, { params });
        if (!res.results || res.results.length === 0) return params.page === 1 ? [{ id: "empty", type: "text", title: "暂无流媒体数据" }] : [];
        return res.results.map(item => {
            const date = item.first_air_date || item.release_date || "";
            return {
                id: String(item.id), tmdbId: item.id, type: "tmdb", mediaType: mediaType, title: item.name || item.title, date: date, releaseDate: date,
                posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "",
                backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "",
                genreTitle: getGlobalGenreText(item.genre_ids),
                description: item.overview || ""
            };
        });
    } catch (e) { return [{ id: "err", type: "text", title: "流媒体拉取失败" }]; }
}

async function loadOfficialTop10(params = {}) {
    const region = params.sort_by || "united-states";
    const platform = params.platform || "netflix";
    const mediaType = params.mediaType || "tv";

    let titles = await fetchFlixPatrolData(platform, region, mediaType);

    if (titles.length === 0) {
        return sortByRatingYear(await fetchTmdbFallback_Top10(platform, region, mediaType), params.sort_type);
    }

    const searchPromises = titles.slice(0, 10).map((title, index) =>
        searchTmdbForTop10(title, mediaType, index + 1)
    );

    const results = await Promise.all(searchPromises);
    const finalItems = results.filter(r => r !== null);

    if (finalItems.length === 0) {
        return [{ id: "error", title: "匹配失败", description: "获取了榜单但TMDB无数据", type: "text" }];
    }
    return sortByRatingYear(finalItems, params.sort_type);
}

async function fetchFlixPatrolData(platform, region, mediaType) {
    const url = `https://flixpatrol.com/top10/${platform}/${region}/`;
    try {
        const res = await Widget.http.get(url, {
            headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1" }
        });
        const html = typeof res === 'string' ? res : (res.data || "");
        const $ = Widget.html.load(html);
        const tables = $('.card-table tbody');
        if (tables.length === 0) return [];

        // 🚀 同步：修正后的平台表格索引逻辑
        let tableIndex = 0;
        if (platform === "disney") {
            tableIndex = mediaType === "all" ? 0 : (mediaType === "movie" ? 1 : 2);
        } else if (platform === "hbo") {
            tableIndex = mediaType === "movie" ? 0 : 1;
        } else {
            tableIndex = mediaType === "movie" ? 0 : (mediaType === "tv" ? 1 : 2);
        }

        if (tableIndex >= tables.length) tableIndex = tables.length - 1;

        const targetTable = tables.eq(tableIndex);
        const titles = [];
        targetTable.find('tr').each((i, el) => {
            if (i >= 10) return;
            const textLink = $(el).find('a.hover\\:underline').text().trim();
            const textTd = $(el).find('td').eq(2).text().trim();
            const finalTitle = textLink || textTd;
            if (finalTitle && finalTitle.length > 1) {
                titles.push(finalTitle.split('(')[0].trim());
            }
        });
        return titles;
    } catch (e) { return []; }
}

async function searchTmdbForTop10(queryTitle, mediaType, rank) {
    try {
        const data = await Widget.tmdb.get(`/search/${mediaType}`, { params: { query: queryTitle.trim(), language: "zh-CN", page: 1 } });
        if (data && data.results && data.results.length > 0) {
            let item = data.results[0];
            const date = item.first_air_date || item.release_date || "";

            return {
                id: String(item.id), tmdbId: parseInt(item.id), type: "tmdb", mediaType: mediaType, title: item.name || item.title,
                releaseDate: date, year: date.substring(0, 4), rating: Number(item.vote_average) || 0, genreTitle: getGlobalGenreText(item.genre_ids),
                subTitle: `TOP ${rank}`, posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "",
                backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "",
                description: item.overview || ""
            };
        }
    } catch (e) {} return null;
}

async function fetchTmdbFallback_Top10(platform, region, mediaType) {
    const providerMap = { "netflix": "8", "disney": "337", "hbo": "1899|118", "apple-tv": "350", "amazon-prime": "119" };
    const regionMap = { "united-states": "US", "south-korea": "KR", "taiwan": "TW", "hong-kong": "HK", "japan": "JP", "united-kingdom": "GB", "world": "US" };
    try {
        const data = await Widget.tmdb.get(`/discover/${mediaType}`, { params: { watch_region: regionMap[region] || "US", with_watch_providers: providerMap[platform] || "8", sort_by: "popularity.desc", page: 1, language: "zh-CN" } });
        return (data.results || []).slice(0, 10).map((item, index) => {
            const date = item.first_air_date || item.release_date || "";
            return {
                id: String(item.id), tmdbId: parseInt(item.id), type: "tmdb", mediaType: mediaType, title: item.name || item.title,
                releaseDate: date, year: date.substring(0, 4), rating: Number(item.vote_average) || 0, genreTitle: getGlobalGenreText(item.genre_ids), subTitle: `TOP ${index + 1}`,
                posterPath: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "", backdropPath: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "",
                description: item.overview || ""
            };
        });
    } catch (e) { return []; }
}

const GENRE_MAP = {
    16: "动画", 10759: "动作冒险", 35: "喜剧", 18: "剧情", 14: "奇幻",
    878: "科幻", 9648: "悬疑", 10749: "爱情", 27: "恐怖", 10765: "科幻奇幻"
};

function getGenreText(ids) {
    if (!ids || !Array.isArray(ids)) return "动画";
    const genres = ids.filter(id => id !== 16).map(id => GENRE_MAP[id]).filter(Boolean);
    return genres.length > 0 ? genres.join(" / ") : "动画";
}

function parseDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return '';
    let match = dateStr.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日/);
    if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`;
    match = dateStr.match(/^(\d{4})年(\d{1,2})月/);
    if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}-01`;
    match = dateStr.match(/^(\d{4})$/);
    if (match) return `${match[1]}-01-01`;
    return dateStr;
}

async function searchTmdbAnimeStrict(title1, title2, year) {
    async function doSearch(query) {
        if (!query || typeof query !== 'string') return null;
        const cleanQuery = query.replace(/第[一二三四五六七八九十\d]+[季章]/g, "").replace(/Season \d+/i, "").trim();

        try {
            let params = { query: cleanQuery, language: "zh-CN", include_adult: false };
            if (year) params.first_air_date_year = year;

            let res = await Widget.tmdb.get("/search/tv", { params });
            let candidates = res.results || [];

            if (candidates.length === 0 && year) {
                delete params.first_air_date_year;
                res = await Widget.tmdb.get("/search/tv", { params });
                candidates = res.results || [];
            }

            let animeTvs = candidates.filter(r => r.genre_ids?.includes(16));
            if (animeTvs.length > 0) return animeTvs.find(r => r.poster_path) || animeTvs[0];

            let mParams = { query: cleanQuery, language: "zh-CN", include_adult: false };
            if (year) mParams.primary_release_year = year;
            res = await Widget.tmdb.get("/search/movie", { params: mParams });
            candidates = res.results || [];

            if (candidates.length === 0 && year) {
                delete mParams.primary_release_year;
                res = await Widget.tmdb.get("/search/movie", { params: mParams });
                candidates = res.results || [];
            }

            let animeMovies = candidates.filter(r => r.genre_ids?.includes(16));
            if (animeMovies.length > 0) return animeMovies.find(r => r.poster_path) || animeMovies[0];

        } catch (e) {}
        return null;
    }

    let match = await doSearch(title1);
    if (!match && title2 && title1 !== title2) {
        match = await doSearch(title2);
    }
    return match;
}

async function sanitizeAndEnsureTmdb(items) {
    if (!items || !Array.isArray(items)) return [];
    const promises = items.map(async (item) => {
        const title = item.name_cn || item.title || item.name;
        const subTitle = item.title !== title ? item.title : null;
        const rawDate = item.releaseDate || item.description || item.air_date || item.info || "";
        const yearMatch = rawDate.match(/(\d{4})/);
        const year = yearMatch ? yearMatch[1] : null;

        const tmdbMatch = await searchTmdbAnimeStrict(title, subTitle, year);

        if (tmdbMatch) {
            return {
                id: String(tmdbMatch.id),
                tmdbId: parseInt(tmdbMatch.id),
                type: "tmdb",
                mediaType: tmdbMatch.title ? "movie" : "tv",
                title: tmdbMatch.name || tmdbMatch.title || title,
                genreTitle: getGenreText(tmdbMatch.genre_ids),
                description: tmdbMatch.overview || "",
                releaseDate: tmdbMatch.first_air_date || tmdbMatch.release_date || parseDate(rawDate),
                posterPath: tmdbMatch.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbMatch.poster_path}` : "",
                backdropPath: tmdbMatch.backdrop_path ? `https://image.tmdb.org/t/p/w780${tmdbMatch.backdrop_path}` : "",
                rating: tmdbMatch.vote_average ? tmdbMatch.vote_average.toFixed(1) : (item.rating || "0.0")
            };
        }
        return null;
    });

    const results = await Promise.all(promises);
    return results.filter(Boolean);
}

async function loadBangumiCalendar(params = {}) {
    const { sort_by = "today", page = 1 } = params;
    let targetDayId = parseInt(sort_by);
    if (sort_by === "today") {
        const jsDay = new Date().getDay();
        targetDayId = jsDay === 0 ? 7 : jsDay;
    }

    try {
        const res = await Widget.http.get("https://api.bgm.tv/calendar");
        const dayData = (res.data || []).find(d => d.weekday && d.weekday.id === targetDayId);
        if (!dayData) return [];

        const pageSize = 40;
        const pageItems = dayData.items.slice((page - 1) * pageSize, page * pageSize);

        const promises = pageItems.map(async (item) => {
            const cleanTitle = (item.name_cn || item.name).replace(/第[一二三四五六七八九十\d]+[季章]/g, "").trim();
            const year = item.air_date ? item.air_date.substring(0, 4) : null;
            const tmdbItem = await searchTmdbAnimeStrict(cleanTitle, item.name, year);
            if (!tmdbItem) return null;

            return buildItem({
                id: tmdbItem.id,
                tmdbId: tmdbItem.id,
                type: "tv",
                title: tmdbItem.name || tmdbItem.title || item.name_cn || item.name,
                date: tmdbItem.first_air_date || item.air_date,
                poster: tmdbItem.poster_path,
                backdrop: tmdbItem.backdrop_path,
                genreText: getGenreText(tmdbItem.genre_ids),
                desc: tmdbItem.overview || item.summary || "暂无简介"
            });
        });

        const results = await Promise.all(promises);
        return results.filter(Boolean);
    } catch (e) { return []; }
}

// =========================================================================
// 🚀🚀🚀 全新：接入专属 JSON 抓取源 (Bangumi 近期热门)
// =========================================================================
async function fetchRecentHot(params = {}) {
    const urls = [
        "https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/bangumi-hot.json",
        "https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/bangumi-hot.json"
    ];

    try {
        let data = {};
        for (const url of urls) {
            try {
                const res = await Widget.http.get(url);
                data = typeof res.data === "string" ? JSON.parse(res.data) : (res.data || {});
                if (data.hot_anime?.length) break;
            } catch (e) { /* 切镜像 */ }
        }
        const hotList = data.hot_anime || [];

        if (hotList.length === 0) {
            return [{ id: "empty", type: "text", title: "暂无数据", description: "获取到的热门列表为空" }];
        }

        // 分页支持
        const page = parseInt(params.page || "1", 10);
        const pageSize = 40;
        const start = (page - 1) * pageSize;
        const pageItems = hotList.slice(start, start + pageSize);

        return pageItems.map((item, index) => {
            return buildItem({
                id: item.id,
                tmdbId: item.tmdbId,
                type: item.mediaType || "tv",
                title: item.title,
                date: item.releaseDate || "",
                poster: item.posterPath,
                backdrop: item.backdropPath,
                genreText: item.genreTitle,
                subTitle: `🔥 热度 TOP ${start + index + 1}`,
                desc: item.description || item.overview || ""
            });
        });

    } catch (error) {
        return [{ id: "error", type: "text", title: "网络异常", description: "获取热门列表失败" }];
    }
}

// =========================================================================
// 🌐 纯净刮削引擎 (彻底抛弃老旧 GitHub 数据请求)
// =========================================================================
async function fetchAirtimeRanking(params = {}) {
    const category = params.category || "anime";
    const year = params.year || `${new Date().getFullYear()}`;
    const month = params.month || "all";
    const sort = params.sort || "collects";
    const page = parseInt(params.page || "1", 10);

    const cacheKey = `airtime-${category}-${year}-${month}-${sort}-${page}`;
    if (ScrapingCache.airtime[cacheKey]) {
        return await sanitizeAndEnsureTmdb(ScrapingCache.airtime[cacheKey]);
    }

    let url = `https://bgm.tv/${category}/browser/airtime/${year}/${month}?sort=${sort}&page=${page}`;
    const results = await DynamicDataProcessor.processBangumiPage(url, category);
    ScrapingCache.airtime[cacheKey] = results;
    return await sanitizeAndEnsureTmdb(results);
}

async function fetchDailyCalendarApi(params = {}) {
    if (!ScrapingCache.daily || ScrapingCache.daily.length === 0) {
        ScrapingCache.daily = await DynamicDataProcessor.processDailyCalendar();
    }
    let items = ScrapingCache.daily || [];

    const { filterType = "today", specificWeekday = "1", dailySortOrder = "popularity_rat_bgm" } = params;
    const JS_DAY_TO_BGM_API_ID = { 0: 7, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };

    let filteredByDay = [];
    if (filterType === "all_week") {
        filteredByDay = items;
    } else {
        const today = new Date();
        const currentJsDay = today.getDay();
        const targetBgmIds = new Set();
        switch (filterType) {
            case "today": targetBgmIds.add(JS_DAY_TO_BGM_API_ID[currentJsDay]); break;
            case "specific_day": targetBgmIds.add(parseInt(specificWeekday, 10)); break;
            case "mon_thu": [1, 2, 3, 4].forEach(id => targetBgmIds.add(id)); break;
            case "fri_sun": [5, 6, 7].forEach(id => targetBgmIds.add(id)); break;
        }
        filteredByDay = items.filter(item => item.bgm_weekday_id && targetBgmIds.has(item.bgm_weekday_id));
    }

    let sortedResults = [...filteredByDay];
    if (dailySortOrder !== "default") {
        sortedResults.sort((a, b) => {
            if (dailySortOrder === "popularity_rat_bgm") return (b.bgm_rating_total || 0) - (a.bgm_rating_total || 0);
            if (dailySortOrder === "score_bgm_desc") return (b.bgm_score || 0) - (a.bgm_score || 0);
            if (dailySortOrder === "airdate_desc") {
                const dateA = a.air_date || 0;
                const dateB = b.air_date || 0;
                return new Date(dateB).getTime() - new Date(dateA).getTime();
            }
            return 0;
        });
    }
    return await sanitizeAndEnsureTmdb(sortedResults);
}

async function loadBilibiliRank(params = {}) {
    const { sort_by = "1", page = 1 } = params;
    const url = `https://api.bilibili.com/pgc/web/rank/list?day=3&season_type=${sort_by}`;
    try {
        const res = await Widget.http.get(url, { headers: { "User-Agent": "Mozilla/5.0", "Referer": "https://www.bilibili.com/" } });
        const data = res.data || {};
        const fullList = data.result?.list || data.data?.list || [];
        const pageSize = 40;
        const slicedList = fullList.slice((page - 1) * pageSize, page * pageSize);

        const promises = slicedList.map(async (item) => {
            const cleanTitle = item.title.replace(/第[一二三四五六七八九十\d]+[季章]/g, "").trim();
            const tmdbItem = await searchTmdbAnimeStrict(cleanTitle, item.title, null);
            if (!tmdbItem) return null;
            return buildItem({
                id: tmdbItem.id, tmdbId: tmdbItem.id, type: "tv", title: tmdbItem.name || tmdbItem.title,
                date: tmdbItem.first_air_date, poster: tmdbItem.poster_path, backdrop: tmdbItem.backdrop_path,
                genreText: getGlobalGenreText(tmdbItem.genre_ids), desc: tmdbItem.overview, subTitle: item.new_ep?.index_show || "热播中"
            });
        });
        const results = await Promise.all(promises);
        return results.filter(Boolean);
    } catch (e) { return []; }
}

async function loadTmdbAnimeRanking(params = {}) {
    const { sort_by = "trending", page = 1 } = params;
    let queryParams = { language: "zh-CN", page: page, with_genres: "16", with_original_language: "ja" };

    if (sort_by === "trending") queryParams.sort_by = "popularity.desc";
    else if (sort_by === "new") queryParams.sort_by = "first_air_date.desc";
    else if (sort_by === "top") queryParams.sort_by = "vote_average.desc";

    try {
        const res = await Widget.tmdb.get("/discover/tv", { params: queryParams });
        return (res.results || []).map(item => buildItem({
            id: item.id, tmdbId: item.id, type: "tv", title: item.name || item.title, date: item.first_air_date, poster: item.poster_path, backdrop: item.backdrop_path, genreText: getGlobalGenreText(item.genre_ids), desc: item.overview
        }));
    } catch (e) { return []; }
}

async function loadAniListRanking(params = {}) {
    const { sort_by = "TRENDING_DESC", page = 1 } = params;
    const query = `query ($page: Int, $perPage: Int) { Page (page: $page, perPage: $perPage) { media (sort: ${sort_by}, type: ANIME) { title { native romaji english } averageScore seasonYear } } }`;
    try {
        const res = await Widget.http.post("https://graphql.anilist.co", { query, variables: { page, perPage: 20 } });
        const data = res.data?.data?.Page?.media || [];
        const promises = data.map(async (media) => {
            const tmdbItem = await searchTmdbAnimeStrict(media.title.native || media.title.romaji, media.title.english, media.seasonYear);
            if (!tmdbItem) return null;
            return buildItem({ id: tmdbItem.id, tmdbId: tmdbItem.id, type: "tv", title: tmdbItem.name || tmdbItem.title, date: tmdbItem.first_air_date, poster: tmdbItem.poster_path, backdrop: tmdbItem.backdrop_path, genreText: getGlobalGenreText(tmdbItem.genre_ids), desc: tmdbItem.overview });
        });
        const results = await Promise.all(promises);
        return results.filter(Boolean);
    } catch (e) { return []; }
}

async function loadMalRanking(params = {}) {
    const { sort_by = "airing", page = 1 } = params;
    let apiParams = { page: page };
    if (sort_by === "airing") apiParams.filter = "airing";
    else if (sort_by === "upcoming") apiParams.filter = "upcoming";

    try {
        const res = await Widget.http.get("https://api.jikan.moe/v4/top/anime", { params: apiParams });
        const data = res.data?.data || [];
        const promises = data.map(async (item) => {
            const tmdbItem = await searchTmdbAnimeStrict(item.title_japanese || item.title, item.title_english, null);
            if (!tmdbItem) return null;
            return buildItem({ id: tmdbItem.id, tmdbId: tmdbItem.id, type: "tv", title: tmdbItem.name || tmdbItem.title, date: tmdbItem.first_air_date, poster: tmdbItem.poster_path, backdrop: tmdbItem.backdrop_path, genreText: getGlobalGenreText(tmdbItem.genre_ids), desc: tmdbItem.overview });
        });
        const results = await Promise.all(promises);
        return results.filter(Boolean);
    } catch (e) { return []; }
}

const DynamicDataProcessor = (() => {
    function parseBangumiListItems(htmlContent) {
        const $ = Widget.html.load(htmlContent);
        const items = [];
        $('ul#browserItemList li.item').each((_, element) => {
            const $item = $(element);
            const id = $item.attr('id')?.substring(5);
            if (!id) return;
            const title = $item.find('h3 a.l').text().trim();
            const info = $item.find('p.info.tip').text().trim();
            const rating = $item.find('small.fade').text().trim();
            items.push({ id, title, info, rating });
        });
        return items;
    }

    async function processBangumiPage(url, category) {
        try {
            const listHtmlResp = await Widget.http.get(url);
            return parseBangumiListItems(listHtmlResp.data);
        } catch (error) { return []; }
    }

    async function processDailyCalendar() {
        try {
            const apiResponse = await Widget.http.get("https://api.bgm.tv/calendar");
            const allItems = [];
            if (apiResponse && Array.isArray(apiResponse.data)) {
                apiResponse.data.forEach(dayData => {
                    if (dayData && Array.isArray(dayData.items)) {
                        dayData.items.forEach(item => {
                            item.bgm_weekday_id = dayData.weekday?.id;
                            allItems.push(item);
                        });
                    }
                });
            }
            return allItems;
        } catch (error) { return []; }
    }
    return { processBangumiPage, processDailyCalendar };
})();

// Rex 根据 TMDB 身份和客户端语言/海报偏好完成首次元数据渲染。
// ---- 角标补丁：TMDB 信息层（总集数/当前集数/评分，供首页角标模板与列表副标题）----
// 思路与平台补丁 TmdbInfo 一致（一次 detail 取 total/ended/vote/当前集数/海报/首播日，
// 分集播出日期累计与 last_episode_to_air 取大，总集数三口径取大，完结判定收紧，
// 缓存 + 并发上限 + 同 id 去重，失败不缓存）；差异：本模块入口只产出裸 tmdb 身份，
// 无豆瓣 episodeText、无动漫共和国 continu 第三源，当前集数只取 TMDB 两口径；
// 电影只补评分/海报/首播日，不加集数药丸。缓存键独立（ultimeinfo:/ultimeair:），与平台补丁不共享。
// 输出形态遵循 13.8/13.10/13.11 定版：tmdb 型条目会被宿主用 TMDB 元数据重建并覆盖
// 模块自加字段，故转 type:"url" 自带字段，剥离全部 TMDB 身份字段（身份只编码进 link），
// link 用自有协议 ultime:tv:{id}，loadDetail 还原 tmdb 条目进原生详情页。

// 带剧名 backdrop 选图（2026-12-13 用户截图：原版横图带剧名艺术字、修复版无字剧照）。
// 根因：原版返裸 tmdb 身份，宿主原生渲染时从 TMDB images 里选带语言标记的 backdrop；
// 富集转 url 型后 backdropPath 写死 detail 的 backdrop_path（主图多为无字 iso_639_1=null）。
// 修法：detail 请求 append_to_response=images 同请求带回图库（不加请求数），
// 优先 zh、其次 en、再其它带语言标记图（同语言按评分/票数/宽度取优），无带字图回退 backdrop_path。
function pickTitledBackdrop(images) {
  const list = (images && Array.isArray(images.backdrops)) ? images.backdrops : [];
  const titled = list.filter(b => b && b.file_path && b.iso_639_1 &&
    (!b.aspect_ratio || (b.aspect_ratio > 1.5 && b.aspect_ratio < 2.1)));
  if (!titled.length) return "";
  const rank = b => b.iso_639_1 === "zh" ? 0 : (b.iso_639_1 === "en" ? 1 : 2);
  titled.sort((a, b) => rank(a) - rank(b) ||
    (Number(b.vote_average) || 0) - (Number(a.vote_average) || 0) ||
    (Number(b.vote_count) || 0) - (Number(a.vote_count) || 0) ||
    (Number(b.width) || 0) - (Number(a.width) || 0));
  return String(titled[0].file_path || "");
}

const UltimeInfo = {
  empty() { return { total: 0, maintained: 0, ended: false, vote: 0, cur: 0, airCur: -1, genres: [], seasons: [], hasNext: false, hasNextKnown: false, poster: "", backdrop: "", firstAir: "", title: "", overview: "", lastSeason: 0, lastEp: 0, nextSeason: 0, nextEp: 0, seasonPremiere: "" }; },
  // 缓存键升 v1（本补丁首版）；连载 12 小时/完结 30 天/无总集数 7 天，与平台补丁同 TTL
  key(mediaType, id) { return "ultimeinfo:v5:" + mediaType + ":" + id; }, // v5: 新增 seasonPremiere（新季 NEW 红点）
  _sem: 0,
  _queue: [],
  _inflight: {},
  async _acquire() {
    if (this._sem < 6) { this._sem++; return; }
    await new Promise(res => this._queue.push(res));
    this._sem++;
  },
  _release() {
    this._sem--;
    const next = this._queue.shift();
    if (next) next();
  },
  async detailGet(api) {
    let d;
    try { d = await this.tmdbGet(api, { language: "zh-CN", append_to_response: "images", include_image_language: "zh,en,null" }); }
    catch (e) { d = await this.tmdbGet(api, { language: "zh-CN" }); }
    // App 内 Widget.tmdb 代理可能剥离 append_to_response（测试页代理透传、真机无艺术字实证），
    // images 缺失时走独立 images 接口兜底（普通路径，代理必透传）；失败不影响富集主流程
    if (d && typeof d === "object" && !d.images) {
      try { d.images = await this.tmdbGet(api + "/images", { include_image_language: "zh,en,null" }); } catch (e) {}
    }
    return d;
  },
  async tmdbGet(api, params) {
    await this._acquire();
    try {
      try { return await Widget.tmdb.get(api, { params }); }
      catch (e) { return await Widget.tmdb.get(api, { params }); }
    } finally { this._release(); }
  },
  read(mediaType, id) {
    try {
      const v = Widget.storage.get(this.key(mediaType, id));
      if (!v || typeof v !== "object" || !Array.isArray(v.seasons)) return null;
      if (!v.ended && typeof v.airCur !== "number") return null;
      if (!v.ended && v.airCur < -1) return null; // 请求失败标记不算有效缓存，下次重试
      const age = Date.now() - (Number(v.ts) || 0);
      // 总数滞后自愈（2026-12-30，与影视榜单同修）：未完结且 cur>=total>0 时
      // 总集数大概率滞后于已播集数，护栏不发总集数 tag 只显当前集数；
      // 此状态只缓存 1 小时到期重取，正常连载 12 小时/完结 30 天不变。
      const laggingTotal = !v.ended && Number(v.cur) > 0 && Number(v.total) > 0 && Number(v.cur) >= Number(v.total);
      const ttl = v.ended ? 30 * 86400000 : (laggingTotal ? 900000 : (Number(v.total) > 0 ? 12 * 3600000 : 7 * 86400000));
      return age >= 0 && age < ttl ? v : null;
    } catch (e) { return null; }
  },
  write(mediaType, id, info) {
    try { Widget.storage.set(this.key(mediaType, id), Object.assign({}, info, { ts: Date.now() })); } catch (e) {}
  },
  cumulative(seasons, season, episode) {
    let sum = 0;
    for (const pair of seasons || []) {
      if (pair[0] > 0 && pair[0] < season) sum += pair[1];
    }
    return sum + (Number(episode) || 0);
  },
  todayStr() {
    const d = new Date();
    const p = n => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  },
  // TMDB 分集播出日期累计（与 Rex 原生播出日历同口径：air_date ≤ 设备本地今天）；
  // last_episode_to_air 不含当天播出的集，天然慢一天，故连载剧补一次最新季分集请求。
  // 返回 -1 表示日期不可用（日期全缺失，可缓存）；-2 表示请求失败（不缓存，下次重试）。
  async fetchAir(id, info) {
    const seasons = (info.seasons || []).filter(pair => pair[0] > 0);
    if (!seasons.length) return -1;
    const latest = Math.max(...seasons.map(pair => pair[0]));
    const prior = seasons.filter(pair => pair[0] < latest).reduce((sum, pair) => sum + pair[1], 0);
    const key = "ultimeair:v1:" + id + ":" + latest;
    let dates = null;
    try {
      const v = Widget.storage.get(key);
      if (v && Array.isArray(v.dates)) {
        const age = Date.now() - (Number(v.ts) || 0);
        if (age >= 0 && age < 12 * 3600000) dates = v.dates;
      }
    } catch (e) {}
    if (!dates) {
      try {
        const s = await this.tmdbGet("tv/" + id + "/season/" + latest, { language: "zh-CN" });
        const eps = (s && Array.isArray(s.episodes)) ? s.episodes : [];
        dates = eps.slice()
          .sort((a, b) => (Number(a && a.episode_number) || 0) - (Number(b && b.episode_number) || 0))
          .map(e => String((e && e.air_date) || ""));
        try { Widget.storage.set(key, { dates, ts: Date.now() }); } catch (e) {}
      } catch (e) { return -2; }
    }
    if (!dates.some(d => /^\d{4}-\d{2}-\d{2}$/.test(d))) return -1;
    const today = this.todayStr();
    let n = 0;
    for (const d of dates) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today) n++;
    // 第四口径（2026-12-30 集数滞后优化）：最新季分集列表长度含未播集，
    // TMDB seasons.episode_count/number_of_episodes 滞后时靠它补总集数，零额外请求
    info.plannedTotal = prior + dates.length;
    return prior + n;
  },
  // 同 id 并发去重：首页多行同时富集同一部剧时只发一次请求、共享同一结果
  fetchOne(mediaType, id) {
    const ck = mediaType + ":" + id;
    const hit = this.read(mediaType, id);
    if (hit) return Promise.resolve(hit);
    if (this._inflight[ck]) return this._inflight[ck];
    const p = this._fetchOne(mediaType, id).then(info => { delete this._inflight[ck]; return info; }, e => { delete this._inflight[ck]; throw e; });
    this._inflight[ck] = p;
    return p;
  },
  async _fetchOne(mediaType, id) {
    let info = this.empty();
    try {
      if (mediaType === "movie") {
        const d = await this.detailGet("movie/" + id);
        if (!d || typeof d !== "object") return info;
        info.vote = Number(d.vote_average) || 0;
        info.genres = (Array.isArray(d.genres) ? d.genres : []).map(g => Math.floor(Number(g && g.id)) || 0).filter(x => x > 0);
        info.poster = String(d.poster_path || "");
        const titledBackdrop = pickTitledBackdrop(d.images);
        info.backdrop = titledBackdrop || String(d.backdrop_path || "");
        info.backdropTitled = !!titledBackdrop;
        info.firstAir = String(d.release_date || "");
        info.title = String(d.title || "");
        info.overview = String(d.overview || "");
        this.write(mediaType, id, info);
        return info;
      }
      const d = await this.detailGet("tv/" + id);
      if (!d || typeof d !== "object") return info;
      info.seasons = (Array.isArray(d.seasons) ? d.seasons : [])
        .map(x => [Math.floor(Number(x && x.season_number)) || 0, Math.floor(Number(x && x.episode_count)) || 0])
        .filter(pair => pair[0] > 0);
      info.ended = /^(Ended|Canceled)$/i.test(String(d.status || ""));
      info.vote = Number(d.vote_average) || 0;
      const last = d.last_episode_to_air;
      if (last && Number(last.season_number) > 0 && Number(last.episode_number) > 0) {
        info.lastSeason = Math.floor(Number(last.season_number));
        info.lastEp = Math.floor(Number(last.episode_number));
        info.cur = this.cumulative(info.seasons, info.lastSeason, info.lastEp);
      }
      const next = d.next_episode_to_air;
      if (next && Number(next.season_number) > 0 && Number(next.episode_number) > 0) {
        info.nextSeason = Math.floor(Number(next.season_number));
        info.nextEp = Math.floor(Number(next.episode_number));
      }
      if (info.lastSeason >= 2) {
        const srow = (Array.isArray(d.seasons) ? d.seasons : []).find(x => Math.floor(Number(x && x.season_number)) === info.lastSeason);
        const sad = String((srow && srow.air_date) || "");
        if (/^\d{4}-\d{2}-\d{2}$/.test(sad)) info.seasonPremiere = sad;
        else if (info.lastEp === 1 && last && /^\d{4}-\d{2}-\d{2}$/.test(String(last.air_date || ""))) info.seasonPremiere = String(last.air_date);
      }
      // 总集数三口径取大（与动漫共和国 v2.2.14 / 平台补丁 v2.2.7 同口径）：
      // number_of_episodes 对长寿剧会滞后于 seasons 集数与 last_episode_to_air
      const seasonsSum = info.seasons.reduce((sum, pair) => sum + pair[1], 0);
      info.maintained = Math.max(Math.floor(Number(d.number_of_episodes)) || 0, seasonsSum);
      info.total = Math.max(info.maintained, info.cur || 0);
      info.hasNext = !!d.next_episode_to_air;
      info.hasNextKnown = true;
      info.genres = (Array.isArray(d.genres) ? d.genres : []).map(g => Math.floor(Number(g && g.id)) || 0).filter(x => x > 0);
      info.poster = String(d.poster_path || "");
      const titledBackdrop = pickTitledBackdrop(d.images);
      info.backdrop = titledBackdrop || String(d.backdrop_path || "");
      info.backdropTitled = !!titledBackdrop;
      info.firstAir = String(d.first_air_date || "");
      info.title = String(d.name || d.title || "");
      info.overview = String(d.overview || "");
      if (!info.ended) {
        try { info.airCur = await this.fetchAir(id, info); } catch (e) { info.airCur = -2; }
        if (Number(info.plannedTotal) > 0) { info.maintained = Math.max(info.maintained || 0, info.plannedTotal); info.total = Math.max(info.total || 0, info.plannedTotal); }
      }
    } catch (e) {
      return info;
    }
    // 请求失败（airCur=-2）不写缓存：下次打开自动重试，不让一次限流把集数冻 12 小时
    if (info.airCur !== -2) this.write(mediaType, id, info);
    return info;
  },

  // 最新季角标 tag（2026-12-29 用户定：角标/进度按最新季，S05 3/12）：
  // genreTitle 末尾追加 S05:3-12 / 季完结 S05:全12（不含 /，防模板切分 tag）。
  // 单季剧不发（保持 3/12）；cur 为全剧累计集数，按 seasons 换算季内集数；
  // 季集数对不上（TMDB 季数据滞后/占位）不发，模板回退全剧口径。

  // 新季 NEW（2026-12-29 用户定）：最新季（>=2）首集播出距今 0-3 天（UTC+8）
  // 也算 NEW，description 插「新季：YYYY-MM-DD」行供模板红点判定；只在窗口内
  // 发射，旧模板不解析该行、零副作用。季首集日取 seasons 该季 air_date，
  // 缺失时退 last_episode_to_air（仅当其为季首集 episode_number=1），
  // 连载中每集更新不亮、不扩大口径。
  newSeasonDate(info) {
    const d = String((info && info.seasonPremiere) || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return "";
    const p = d.split("-");
    const rel = Date.UTC(+p[0], +p[1] - 1, +p[2]);
    const now8 = new Date(Date.now() + 8 * 3600 * 1000);
    const today = Date.UTC(now8.getUTCFullYear(), now8.getUTCMonth(), now8.getUTCDate());
    const diff = Math.round((today - rel) / 86400000);
    return diff >= 0 && diff <= 3 ? d : "";
  },
  seasonTag(info, cur, ended) {
    const seasons = (info.seasons || []).filter(p => p[0] > 0 && p[1] > 0).sort((a, b) => a[0] - b[0]);
    if (seasons.length < 2 || !(cur > 0)) return "";
    const byS = {}; seasons.forEach(p => { byS[p[0]] = p[1]; });
    const prior = s => seasons.filter(p => p[0] < s).reduce((a, p) => a + p[1], 0);
    const pad = n => String(n).padStart(2, "0");
    if (ended) {
      const S = info.lastSeason > 0 ? info.lastSeason : seasons[seasons.length - 1][0];
      return byS[S] && S >= 2 ? "S" + pad(S) + ":全" + byS[S] : "";
    }
    // 本季已播完、下一季首集已排期：显本季全N，不显 S06 0/12
    if (info.nextSeason > 0 && info.nextEp === 1 && info.lastSeason >= 2 && info.lastSeason < info.nextSeason && byS[info.lastSeason]) {
      return "S" + pad(info.lastSeason) + ":全" + byS[info.lastSeason];
    }
    let S = 0, sc = 0;
    if (info.lastSeason > 0 && byS[info.lastSeason]) { S = info.lastSeason; sc = cur - prior(S); }
    if (!(sc >= 1 && sc <= byS[S])) {
      let acc = 0; S = 0; sc = 0;
      for (const p of seasons) { if (cur <= acc + p[1]) { S = p[0]; sc = cur - acc; break; } acc += p[1]; }
    }
    if (S < 2 || !(sc >= 1) || sc > byS[S]) return "";
    if (sc === byS[S]) {
      // 季末集但下一集仍在本季 = 季集数滞后，不冒充季完结
      if (info.nextSeason === S) return "";
      return "S" + pad(S) + ":全" + byS[S];
    }
    return "S" + pad(S) + ":" + sc + "-" + byS[S];
  },
  // 裸 tmdb 身份 -> url 型富集条目（字段白名单，见 13.11：剥离 tmdbId 等身份字段，
  // 身份只编码进 link；description 首行同步集数文本，供模板首行通道兜底）
  buildItem(mediaType, id, info) {
    const rating = info.vote > 0 ? Math.round(info.vote * 10) / 10 : 0;
    let gt = getGlobalGenreText(info.genres);
    let dur = "";
    let epSeg = ""; // 列表页副标题用短集数段（不带「集」字，与 durationText 药丸口径不同，见下）
    let emitTotal = false;
    let stag = "";
    const total = info.total > 0 ? info.total : 0;
    if (mediaType === "tv") {
      let cur = 0;
      if (typeof info.airCur === "number" && info.airCur > 0) cur = info.airCur;
      if (info.cur > 0) cur = Math.max(cur, info.cur);
      // 完结判定收紧（与平台补丁 v2.2.7 同口径）：cur>=total 单独不再判完结，
      // 须 TMDB 确认无下一集排期（hasNextKnown && !hasNext）才成立；占位条目
      // （cur 追平滞后总数但未追平维护口径总数）不判完结。
      const maintained = typeof info.maintained === "number" ? info.maintained : total;
      const cappedEnded = total > 0 && cur >= total && cur <= maintained && info.hasNextKnown && !info.hasNext;
      const ended = info.ended || cappedEnded;
      emitTotal = total > 0 && !(cur >= 1 && total < cur) && !(cur >= 1 && total === cur && !ended);
      if (ended) { const t = Math.max(total, cur); if (t > 0) { dur = "全" + t + "集"; epSeg = "全" + t; } }
      else if (cur > 0 && total > 0) { dur = "更新至" + cur + "集"; epSeg = total > 100 ? String(cur) : (cur >= total ? cur + "集" : cur + "/" + total); }
      else if (cur > 0) { dur = "更新至" + cur + "集"; epSeg = cur + "集"; }
      else if (total > 0) { dur = "全" + total + "集"; epSeg = total > 100 ? "" : "全" + total; }
      stag = this.seasonTag(info, cur, ended);
    }
    if (rating > 0) gt = gt ? gt + " / ★" + rating.toFixed(1) : "★" + rating.toFixed(1);
    if (mediaType === "tv" && emitTotal) gt = gt ? gt + " / 总" + total + "集" : "总" + total + "集";
    if (mediaType === "tv" && stag) gt = gt ? gt + " / " + stag : stag;
    // 列表页副标题新口径（用户 2026-12-11 23:55 定、23:58 补过百规则）：
    // 剧集「YYYY-MM·集数段 ★评分」（年月与集数段用 · 无空格隔开，评分前单个空格，
    // 有评分才 append）；集数段：连载「当前/总」不带「集」字、完结「全总」（2026-12-12 14:00 用户定：完结副标题全N不带集）、
    // 仅当前「当前」、仅总数写裸数字；总数>100（严格大于）时不显示总数：连载只写
    // 当前集数、完结写全N、仅总数时集数段整体省略；总数恰好 100
    // 仍显示。无集数数据时按电影式「YYYY-MM  ★评分」（两个空格）；无日期只写
    // 集数段+评分；两者皆无不写 subtitle、不编造。电影口径不变「YYYY-MM  ★评分」。
    // 首页模板副标题另走 metaText「年月·类型」，与 subtitle 无关；durationText
    // （右上角集数药丸）与 genreTitle（★评分/总N集 tag）保持原口径不动
    // （dur 仍为「更新至N集」/「全N集」/「共N集」）。
    // 副标题日期统一最新季时间（2027-01-02 用户定）：多季剧取最新季首播日
    // （seasonPremiere），只往后取；单季/电影保持首播日。releaseDate 同源。
    let dateStr = typeof info.firstAir === "string" && /^\d{4}-\d{2}-\d{2}/.test(info.firstAir) ? info.firstAir.slice(0, 10) : "";
    if (mediaType === "tv" && /^\d{4}-\d{2}-\d{2}$/.test(String(info.seasonPremiere || "")) && String(info.seasonPremiere) > dateStr) dateStr = String(info.seasonPremiere);
    const ym = dateStr ? dateStr.slice(0, 7) : "";
    const rTxt = rating > 0 ? "★" + rating.toFixed(1) : "";
    let subtitle = "";
    if (mediaType === "movie") {
      if (ym) subtitle = ym + (rTxt ? "  " + rTxt : "");
      else if (rTxt) subtitle = rTxt;
    } else {
      if (ym && epSeg) subtitle = ym + "·" + epSeg + (rTxt ? " " + rTxt : "");
      else if (ym) subtitle = ym + (rTxt ? "  " + rTxt : "");
      else if (epSeg) subtitle = epSeg + (rTxt ? " " + rTxt : "");
    }
    const item = {
      id: "tmdb:" + mediaType + ":" + id,
      link: "ultime:" + mediaType + ":" + id,
      type: "url",
      mediaType: mediaType,
      title: info.title,
      description: [dur, dateStr ? "首播：" + dateStr : "", mediaType === "tv" && this.newSeasonDate(info) ? "新季：" + this.newSeasonDate(info) : "", info.overview || ""].filter(Boolean).join("\n"),
      genreTitle: gt,
      releaseDate: dateStr || info.firstAir,
      posterPath: info.poster,
      backdropPath: info.backdrop,
      rating: rating
    };
    if (dur) item.durationText = dur;
    if (subtitle) item.subtitle = subtitle;
    return item;
  },
  // 入口返回的裸身份列表 -> 富集条目列表；text 条目原样透传；detail 失败退回裸身份（宿主自行渲染，不丢条目）
  async apply(items) {
    const list = Array.isArray(items) ? items : [];
    const out = await Promise.all(list.map(async (it) => {
      if (!it) return null;
      if (it.type === "text") return it;
      const m = /^(movie|tv)\.(\d+)$/.exec(String(it.id || ""));
      if (!m) return null;
      const mediaType = m[1];
      const id = Number(m[2]);
      let info;
      try { info = await this.fetchOne(mediaType, id); } catch (e) { info = this.empty(); }
      if (!info || !info.title) return { id: mediaType + "." + id, type: "tmdb" };
      return this.buildItem(mediaType, id, info);
    }));
    return out.filter(Boolean);
  }
};

function toRexTmdbIdentities(items) {
    return (Array.isArray(items) ? items : []).map(item => {
        if (!item) return null;
        if (item.type === "text") return item;
        const mediaType = item.mediaType;
        const tmdbId = Number(item.tmdbId || item.id);
        if (!tmdbId || !["movie", "tv"].includes(mediaType)) return null;
        return { id: `${mediaType}.${tmdbId}`, type: "tmdb" };
    }).filter(Boolean);
}

// 角标补丁：上游 identityRoute 只返裸 tmdb 身份（宿主会覆盖模块自加字段，
// 集数/评分到不了模板，见 EXPERIENCE 13.8）；改为 enrichRoute：先取身份，
// 再经 UltimeInfo 富集转 url 型输出（durationText/★评分 tag/总N集 tag/副标题）。
function enrichRoute(handler) {
    return async function(params = {}) {
        const identities = toRexTmdbIdentities(await handler(params));
        // native=on（首页轮播 banner 行）：不富集转 url 型，只返裸 tmdb 身份，
        // 宿主按原版原生渲染 logo 特效标题图、背景图与多源评分；
        // url 型条目宿主只会显示纯文本标题（2026-12-13 用户截图实证）
        if (params.native === "on") return identities;
        return UltimeInfo.apply(identities);
    };
}

routeAnimeOmni = enrichRoute(routeAnimeOmni);
loadGenreRank = enrichRoute(loadGenreRank);
routeMovieOmni = enrichRoute(routeMovieOmni);
loadVarietyShows = enrichRoute(loadVarietyShows);
routeTrendsHub = enrichRoute(routeTrendsHub);
loadPlatformMatrix = enrichRoute(loadPlatformMatrix);
loadOfficialTop10 = enrichRoute(loadOfficialTop10);

// ---- 角标补丁：url 型条目点按进原生详情页（link 自有协议 ultime:tv:{id}）----
async function loadDetail(link) {
  const m = /^ultime:(movie|tv):(\d+)$/.exec(String(link || ""));
  if (!m) return null;
  const mediaType = m[1];
  const id = Number(m[2]);
  let info;
  try { info = await UltimeInfo.fetchOne(mediaType, id); } catch (e) { info = null; }
  if (!info || !info.title) return { id: String(id), type: "tmdb", mediaType: mediaType };
  return {
    id: String(id),
    type: "tmdb",
    mediaType: mediaType,
    title: info.title,
    description: info.overview || "",
    posterPath: info.poster,
    backdropPath: info.backdrop,
    rating: info.vote > 0 ? Math.round(info.vote * 10) / 10 : 0,
    genreTitle: getGlobalGenreText(info.genres),
    releaseDate: info.firstAir
  };
}

// 无播放资源的信息模块：显式声明 stream 入口恒返 []，
// 宿主详情页调用得空即不列为播放资源（否则 url 条目来源模块被列「按需解析」假资源）。
async function loadResource() { return []; }
