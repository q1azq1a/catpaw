// =============UserScript=============
// @name         影视聚合查询组件
// @version      1.3.6
// @description  聚合查询豆瓣/TMDB/IMDB/BGM影视数据
// @author       Danf
// =============UserScript=============
WidgetMetadata = {
  id: "rex.yingshi.patched",
  title: "高分榜单",
  description: "豆瓣、TMDB、IMDb、Bangumi 高分剧集与电影榜单，分类页做满 250–400 条分页，来源、地区、类型筛选与评分、时间、热度排序，集数与评分角标。（Danf 维护，fork 自阿米诺斯，致谢原作者）",
  author: "Danf",
  site: "https://widgets-xd.vercel.app",
  version: "1.3.53",
  requiredVersion: "0.0.2",
  detailCacheDuration: 3600,
  modules: [
    // =============TMDB模块=============
    // --- 热门模块 ---
    {
      title: "TMDB 热门剧集",
      description: "今日热门电视剧",
      requiresWebView: false,
      functionName: "loadTodayHotTV",
      cacheDuration: 3600,
      params: [
        { 
          name: "sort_by", 
          title: "地区", 
          type: "enumeration", 
          enumOptions: [
            { title: "全部地区", value: "" },
            { title: "中国", value: "CN" },
            { title: "美国", value: "US" },
            { title: "韩国", value: "KR" },
            { title: "日本", value: "JP" },
            { title: "英国", value: "GB" }
          ], 
          value: "" 
        },
        { name: "filter_genre", title: "类型", type: "enumeration", value: "", enumOptions: [{ title: "全部类型", value: "" }, { title: "动作冒险", value: "10759" }, { title: "动画", value: "16" }, { title: "喜剧", value: "35" }, { title: "犯罪", value: "80" }, { title: "纪录", value: "99" }, { title: "剧情", value: "18" }, { title: "家庭", value: "10751" }, { title: "儿童", value: "10762" }, { title: "悬疑", value: "9648" }, { title: "新闻", value: "10763" }, { title: "真人秀", value: "10764" }, { title: "科幻奇幻", value: "10765" }, { title: "肥皂剧", value: "10766" }, { title: "脱口秀", value: "10767" }, { title: "战争政治", value: "10768" }, { title: "西部", value: "37" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "language", title: "语言", type: "language", value: "zh-CN" },
        {
          // 轮播 banner 行专用：开时只返裸 tmdb 身份，宿主原生渲染
          // logo 特效标题图/背景/多源评分（EXPERIENCE 14.12）；关时走角标富集
          name: "native", title: "原生渲染（轮播）", type: "enumeration", value: "off",
          enumOptions: [ { title: "关（角标富集）", value: "off" }, { title: "开（原版轮播）", value: "on" } ]
        },
        { name: "page", title: "页码", type: "page", startPage: 1 }
      ]
    },
    {
      title: "TMDB 热门电影",
      description: "今日热门电影",
      requiresWebView: false,
      functionName: "loadTodayHotMovies",
      cacheDuration: 3600,
      params: [
        { 
          name: "sort_by", 
          title: "地区", 
          type: "enumeration", 
          enumOptions: [
            { title: "全部地区", value: "" },
            { title: "中国", value: "CN" },
            { title: "美国", value: "US" },
            { title: "韩国", value: "KR" },
            { title: "日本", value: "JP" },
            { title: "英国", value: "GB" }
          ], 
          value: "" 
        },
        { name: "filter_genre", title: "类型", type: "enumeration", value: "", enumOptions: [{ title: "全部类型", value: "" }, { title: "动作", value: "28" }, { title: "冒险", value: "12" }, { title: "动画", value: "16" }, { title: "喜剧", value: "35" }, { title: "犯罪", value: "80" }, { title: "纪录", value: "99" }, { title: "剧情", value: "18" }, { title: "家庭", value: "10751" }, { title: "奇幻", value: "14" }, { title: "历史", value: "36" }, { title: "恐怖", value: "27" }, { title: "音乐", value: "10402" }, { title: "悬疑", value: "9648" }, { title: "爱情", value: "10749" }, { title: "科幻", value: "878" }, { title: "电视电影", value: "10770" }, { title: "惊悚", value: "53" }, { title: "战争", value: "10752" }, { title: "西部", value: "37" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "language", title: "语言", type: "language", value: "zh-CN" },
        { name: "page", title: "页码", type: "page", startPage: 1 }
      ]
    },
    // --- 常规发现模块 ---
    {
        title: "TMDB 高分内容",
        description: "高分电影或剧集 (按用户评分排序)",
        requiresWebView: false,
        functionName: "tmdbTopRated",
        cacheDuration: 604800,
        params: [
            { 
                name: "type", 
                title: "🎭类型", 
                type: "enumeration", 
                enumOptions: [
                    { title: "电影", value: "movie" },
                    { title: "剧集", value: "tv" }
                ], 
                value: "movie" 
            },
            { name: "filter_genre", title: "类型", type: "enumeration", value: "", enumOptions: [{ title: "全部类型", value: "" }, { title: "动作（电影）", value: "28" }, { title: "动作冒险（剧集）", value: "10759" }, { title: "冒险", value: "12" }, { title: "动画", value: "16" }, { title: "喜剧", value: "35" }, { title: "犯罪", value: "80" }, { title: "纪录", value: "99" }, { title: "剧情", value: "18" }, { title: "家庭", value: "10751" }, { title: "奇幻（电影）", value: "14" }, { title: "科幻奇幻（剧集）", value: "10765" }, { title: "历史", value: "36" }, { title: "恐怖", value: "27" }, { title: "音乐", value: "10402" }, { title: "悬疑", value: "9648" }, { title: "爱情", value: "10749" }, { title: "科幻（电影）", value: "878" }, { title: "电视电影", value: "10770" }, { title: "惊悚", value: "53" }, { title: "战争（电影）", value: "10752" }, { title: "战争政治（剧集）", value: "10768" }, { title: "西部", value: "37" }, { title: "儿童（剧集）", value: "10762" }, { title: "新闻（剧集）", value: "10763" }, { title: "真人秀（剧集）", value: "10764" }, { title: "肥皂剧（剧集）", value: "10766" }, { title: "脱口秀（剧集）", value: "10767" }] },
            { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
            { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
            { name: "language", title: "语言", type: "language", value: "zh-CN" },
            { name: "page", title: "页码", type: "page", startPage: 1 }
        ]
    },
    // --- 平台筛选模块---
    {
        title: "TMDB 播出平台",
        description: "按播出平台和内容类型筛选剧集内容",
        requiresWebView: false,
        functionName: "tmdbDiscoverByNetwork",
        cacheDuration: 3600,
        params: [
            {
                name: "with_networks",
                title: "播出平台",
                type: "enumeration",
                description: "选择一个平台以查看其剧集内容",
                value: "",
                belongTo: {
                  paramName: "air_status",
                  value: ["released","upcoming",""],
                },
                enumOptions: [
                    { title: "全部", value: "" },
                    { title: "Tencent", value: "2007" },
                    { title: "iQiyi", value: "1330" },
                    { title: "Youku", value: "1419" },
                    { title: "Bilibili", value: "1605" },
                    { title: "MGTV", value: "1631" },
                    { title: "Netflix", value: "213" },
                    { title: "Disney+", value: "2739" },
                    { title: "HBO", value: "49" },
                    { title: "HBO Max", value: "3186" },
                    { title: "Apple TV+", value: "2552" },
                    { title: "Hulu", value: "453" },
                    { title: "Amazon Prime Video", value: "1024" },
                    { title: "FOX", value: "19" },
                    { title: "Paramount", value: "576" },
                    { title: "Paramount+", value: "4330" },
                    { title: "TV Tokyo", value: "94" },
                    { title: "BBC One", value: "332" },
                    { title: "BBC Two", value: "295" },
                    { title: "NBC", value: "6" },
                    { title: "AMC+", value: "174" },
                    { title: "We TV", value: "3732" },
                    { title: "Viu TV", value: "2146" },
                    { title: "TVB", value: "48" }
                ]
            },
            {
                name: "with_genres",
                title: "🎭内容类型",
                type: "enumeration",
                description: "选择要筛选的内容类型",
                value: "",
                belongTo: {
                  paramName: "air_status",
                  value: ["released","upcoming",""],
                },
                enumOptions: [
                    { title: "全部类型", value: "" },
                    { title: "犯罪", value: "80" },
                    { title: "动画", value: "16" },
                    { title: "喜剧", value: "35" },
                    { title: "剧情", value: "18" },
                    { title: "家庭", value: "10751" },
                    { title: "儿童", value: "10762" },
                    { title: "悬疑", value: "9648" },
                    { title: "真人秀", value: "10764" },
                    { title: "脱口秀", value: "10767" },
                    { title: "肥皂剧", value: "10766" },
                    { title: "纪录片", value: "99" },
                    { title: "动作与冒险", value: "10759" },
                    { title: "科幻与奇幻", value: "10765" },
                    { title: "战争与政治", value: "10768" }
                ]
            },
            {
                name: "air_status",
                title: "上映状态",
                type: "enumeration",
                description: "默认已上映",
                value: "released",
                enumOptions: [
                    { title: "已上映", value: "released" },
                    { title: "未上映", value: "upcoming" },
                    { title: "全部", value: "" }
                ]
            },
            {
                name: "sort_by",
                title: "🔢 排序方式",
                type: "enumeration",
                description: "选择内容排序方式,默认上映时间↓",
                value: "first_air_date.desc",
                enumOptions: [
                    { title: "上映时间↓", value: "first_air_date.desc" },
                    { title: "上映时间↑", value: "first_air_date.asc" },
                    { title: "人气最高", value: "popularity.desc" },
                    { title: "评分最高", value: "vote_average.desc" },
                    { title: "最多投票", value: "vote_count.desc" }
                ]
            },
            { name: "page", title: "页码", type: "page", startPage: 1 },
            { name: "language", title: "语言", type: "language", value: "zh-CN" }
        ]
    },
    // --- 出品公司模块 ---
    {
      id: "companies",
      title: "TMDB 出品公司",
      functionName: "tmdbCompanies",
      cacheDuration: 3600,
      params: [
        {
          name: "with_companies",
          title: "出品公司",
          type: "enumeration",
          value: "",
          description: "选择一个公司以查看其剧集内容",
          belongTo: {
            paramName: "air_status",
            value: ["released","upcoming",""],
          },
          enumOptions: [
            { title: "全部", value: "" },
            { title: "Disney", value: "2" },
            { title: "Warner Bros", value: "174" },
            { title: "Columbia", value: "5" },
            { title: "Sony", value: "34" },
            { title: "Universal", value: "33" },
            { title: "Paramount", value: "4" },
            { title: "20th Century", value: "25" },
            { title: "Marvel", value: "420" },
            { title: "Toho", value: "882" },
            { title: "中国电影集团公司", value: "14714" },
            { title: "BBC", value: "3324" },
            { title: "印度", value: "1569" },
            { title: "A24", value: "41077" },
            { title: "Blumhouse", value: "3172" },
            { title: "Working Title Films", value: "10163" }
          ]
        },
        {
          name: "with_genres",
          title: "🎭内容类型",
          type: "enumeration",
          description: "选择要筛选的内容类型",
          value: "",
          belongTo: {
            paramName: "air_status",
            value: ["released","upcoming",""],
          },
          enumOptions: [
            { title: "全部类型", value: "" },
            { title: "冒险", value: "12" },
            { title: "剧情", value: "18" },
            { title: "动作", value: "28" },
            { title: "动画", value: "16" },
            { title: "历史", value: "36" },
            { title: "喜剧", value: "35" },
            { title: "奇幻", value: "14" },
            { title: "家庭", value: "10751" },
            { title: "恐怖", value: "27" },
            { title: "悬疑", value: "9648" },
            { title: "惊悚", value: "53" },
            { title: "战争", value: "10752" },
            { title: "爱情", value: "10749" },
            { title: "犯罪", value: "80" },
            { title: "科幻", value: "878" },
            { title: "记录", value: "99" },
            { title: "西部", value: "37" },
            { title: "音乐", value: "10402" },
            { title: "电视电影", value: "10770" }
          ]
        },
        {
          name: "air_status",
          title: "上映状态",
          type: "enumeration",
          description: "默认已上映",
          value: "released",
          enumOptions: [
            { title: "已上映", value: "released" },
            { title: "未上映", value: "upcoming" },
            { title: "全部", value: "" }
          ]
        },
        {
          name: "sort_by",
          title: "🔢 排序方式",
          type: "enumeration",
          description: "选择内容排序方式,默认上映时间↓",
          value: "primary_release_date.desc",
          enumOptions: [
            { title: "上映时间↓", value: "primary_release_date.desc" },
            { title: "上映时间↑", value: "primary_release_date.asc" },
            { title: "人气最高", value: "popularity.desc" },
            { title: "评分最高", value: "vote_average.desc" },
            { title: "最多投票", value: "vote_count.desc" }
          ]
        },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    // --- 高级筛选模块 ---
    {
        title: "TMDB 即将上映",
        description: "即将上映的电影 (可筛选)",
        requiresWebView: false,
        functionName: "tmdbUpcomingMovies",
        cacheDuration: 3600,
        params: [
            { name: "language", title: "语言", type: "language", value: "zh-CN" },
            { 
                name: "primary_release_date.gte", 
                title: "起始日期 (含)", 
                type: "input", 
                description: "格式：YYYY-MM-DD（默认今天）", 
                value: "",
                placeholder: "例：2023-12-31"
            },
            { 
                name: "primary_release_date.lte", 
                title: "结束日期 (含)", 
                type: "input", 
                description: "格式：YYYY-MM-DD（可选）", 
                value: "",
                placeholder: "例：2024-05-01"
            },
            { 
                name: "with_release_type", 
                title: "发行渠道", 
                type: "enumeration", 
                description: "选择发行渠道（多选用逗号分隔）", 
                value: "2,3",
                enumOptions: [ 
                    { title: "影院上映 (优先)", value: "2,3" },
                    { title: "全部渠道", value: "" }, 
                    { title: "数字发行", value: "4" }, 
                    { title: "实体发行", value: "5" }, 
                    { title: "电视播出", value: "6" }
                ] 
            },
            { 
                name: "with_genres", 
                title: "🎭类型筛选", 
                type: "enumeration", 
                description: "选择电影类型", 
                value: "",
                enumOptions: [ 
                    { title: "任意类型", value: "" }, 
                    { title: "动作", value: "28" }, 
                    { title: "冒险", value: "12" },
                    { title: "动画", value: "16" }, 
                    { title: "喜剧", value: "35" }, 
                    { title: "犯罪", value: "80" },
                    { title: "纪录", value: "99" }, 
                    { title: "剧情", value: "18" }, 
                    { title: "家庭", value: "10751" },
                    { title: "悬疑", value: "9648" }, 
                    { title: "爱情", value: "10749" },
                    { title: "科幻", value: "878" }, 
                    { title: "战争", value: "10752" },
                    { title: "西部", value: "37" }, 
                    { title: "电视电影", value: "10770" }
                ] 
            },
            { 
                name: "vote_average.gte", 
                title: "最低评分", 
                type: "input", 
                description: "输入0-10之间的数字（如7）", 
                value: "",
                placeholder: "0-10"
            },
            { 
                name: "vote_count.gte", 
                title: "最少评价数", 
                type: "input", 
                description: "输入最小评价数量", 
                value: "",
                placeholder: "如：100"
            },
            { 
                name: "with_keywords", 
                title: "关键词", 
                type: "input", 
                description: "英文关键词（如'superhero'）", 
                value: "",
                placeholder: "多个用逗号分隔"
            },
            { name: "page", title: "页码", type: "page", startPage: 1 }
        ]
    },
    // =============屏蔽管理模块=============
    {
      title: "TMDB 搜索屏蔽",
      description: "通过影片名称搜索TMDB并自动添加所有结果到黑名单",
      requiresWebView: false,
      functionName: "searchAndBlock",
      cacheDuration: 0,
      params: [
        {
          name: "action",
          title: "🎯 操作模式",
          type: "enumeration",
          description: "选择操作类型",
          value: "search_only",
          enumOptions: [
            { title: "仅搜索", value: "search_only" },
            { title: "搜索并屏蔽", value: "search_and_block" },
            { title: "手动屏蔽ID", value: "manual_block" }
          ]
        },
        {
          name: "query",
          title: "🔍 影片名称",
          type: "input",
          description: "输入要搜索的影片或剧集名称（搜索模式使用）",
          value: "",
          placeholder: "例如：鬼吹灯、南方公园"
        },
        {
          name: "language",
          title: "🌐 搜索语言",
          type: "enumeration",
          description: "选择搜索语言（搜索模式使用）",
          value: "zh-CN",
          enumOptions: [
            { title: "中文", value: "zh-CN" },
            { title: "English", value: "en-US" },
            { title: "其他语言", value: "en" }
          ]
        },
        {
          name: "tmdb_id",
          title: "🆔 TMDB ID",
          type: "input",
          description: "输入要屏蔽的TMDB ID（手动屏蔽模式使用）",
          value: "",
          placeholder: "例如：550, 1399"
        },
        {
          name: "media_type",
          title: "🎭 媒体类型",
          type: "enumeration",
          description: "选择媒体类型（手动屏蔽模式使用）",
          value: "tv",
          enumOptions: [
            { title: "剧集", value: "tv" },
            { title: "电影", value: "movie" }
          ]
        }
      ]
    },
    {
      title: "TMDB 屏蔽管理",
      description: "查看和管理已屏蔽的内容",
      requiresWebView: false,
      functionName: "manageBlockedItems",
      cacheDuration: 0,
      params: [
        {
          name: "action",
          title: "📋 操作",
          type: "enumeration",
          description: "选择要执行的操作",
          value: "view",
          enumOptions: [
            { title: "查看黑名单", value: "view" },
            { title: "清空黑名单", value: "clear" },
            { title: "取消屏蔽", value: "unblock" },
            { title: "导出配置", value: "export" },
            { title: "导入配置", value: "import" }
          ]
        },
        {
          name: "unblock_id",
          title: "🔓 取消屏蔽ID",
          type: "input",
          description: "输入要取消屏蔽的TMDB ID",
          value: "",
          placeholder: "例如：2190",
          belongTo: { paramName: "action", value: ["unblock"] }
        },
        {
          name: "unblock_media_type",
          title: "🎭 媒体类型",
          type: "enumeration",
          description: "选择要取消屏蔽的媒体类型",
          value: "tv",
          enumOptions: [
            { title: "剧集", value: "tv" },
            { title: "电影", value: "movie" }
          ],
          belongTo: { paramName: "action", value: ["unblock"] }
        },
        {
          name: "import_data",
          title: "📥 导入数据",
          type: "input",
          description: "粘贴要导入的屏蔽ID列表，支持多种格式",
          value: "",
          placeholder: "支持格式：550,1399 或 '550','1399' 或 \"550\",\"1399\"",
          belongTo: { paramName: "action", value: ["import"] }
        }
      ]
    },
    // =============豆瓣模块=============
    // --- 片单解析 ---
    {
      title: "豆瓣自定义片单",
      description: "支持格式:桌面/移动端豆列、官方榜单、App dispatch",
      requiresWebView: false,
      functionName: "loadEnhancedDoubanList",
      cacheDuration: 3600,
      params: [
        {
          name: "url", 
          title: "🔗 片单地址", 
          type: "input", 
          description: "支持格式:桌面/移动端豆列、官方榜单、App dispatch",
          placeholders: [
              { title: "一周电影口碑榜", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/movie_weekly_best/&dt_dapp=1" },
              { title: "华语口碑剧集榜", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/tv_chinese_best_weekly/&dt_dapp=1" },
              { title: "全球口碑剧集榜", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/tv_global_best_weekly/&dt_dapp=1" },
              { title: "国内热播综艺", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/show_domestic/&dt_dapp=1" },
              { title: "国外热播综艺", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/show_foreign/&dt_dapp=1" },
              { title: "当地影院热映", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/movie_showing/&dt_dapp=1" },
              { title: "热门动画", 
              value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/tv_animation/&dt_dapp=1" }
          ]
        },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 }
      ]
    },
    // --- 实时热点 ---
    {
      title: "豆瓣电影实时热榜",
      description: "来自豆瓣的当前热门电影榜单",
      requiresWebView: false,
      functionName: "loadDoubanHotListWithTmdb",
      cacheDuration: 3600,
      params: [
        { name: "url", 
          title: "🔗 列表地址", 
          type: "constant", 
          value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/movie_real_time_hotest/&dt_dapp=1" },
        { name: "type", 
          title: "🎭 类型", 
          type: "constant", 
          value: "movie" },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] }
      ]
    },
    {
      title: "豆瓣剧集实时热榜",
      description: "来自豆瓣的当前热门剧集榜单",
      requiresWebView: false,
      functionName: "loadDoubanHotListWithTmdb",
      cacheDuration: 3600,
      params: [
        { name: "url", 
          title: "🔗 列表地址", 
          type: "constant", 
          value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/tv_real_time_hotest/&dt_dapp=1" },
        { name: "type", 
          title: "🎭 类型", 
          type: "constant", 
          value: "tv" },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] }
      ]
    },
    {
      title: "豆瓣书影音实时热榜",
      description: "来自豆瓣的书影音实时热榜",
      requiresWebView: false,
      functionName: "loadDoubanHotListWithTmdb",
      cacheDuration: 3600,
      params: [
        { name: "url", 
          title: "🔗 列表地址", 
          type: "constant", 
          value: "https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/subject_real_time_hotest/&dt_dapp=1" },
        { name: "type", 
          title: "🎭 类型", 
          type: "constant", 
          value: "subject" },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] }
      ]
    },
    // --- 精选榜单 ---
    {
      title: "豆瓣 Top 250 电影",
      description: "豆瓣评分最高的 250 部电影",
      requiresWebView: false,
      functionName: "loadDoubanItemsFromApi",
      cacheDuration: 604800,
      params: [
        { name: "url", 
          title: "🔗 列表地址", 
          type: "constant", 
          value: "https://m.douban.com/rexxar/api/v2/subject_collection/movie_top250/items" },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "limit", title: "🔢 每页数量", type: "constant", value: "40" }
      ]
    },
    // --- 探索发现 ---
    {
      title: "豆瓣电影推荐",
      description: "按分类、地区、类型标签浏览豆瓣推荐电影",
      requiresWebView: false,
      functionName: "loadDoubanRecommendMovies",
      cacheDuration: 3600,
      params: [
        {
          name: "category", 
          title: "🏷️ 分类", 
          type: "enumeration",
          value: "全部",
          enumOptions: [ 
            { title: "全部", value: "全部" }, 
            { title: "热门电影", value: "热门" }, 
            { title: "最新电影", value: "最新" }, 
            { title: "豆瓣高分", value: "豆瓣高分" }, 
            { title: "冷门佳片", value: "冷门佳片" } 
          ],
        },
        {
          name: "type", 
          title: "🌍 地区", 
          type: "enumeration",
          value: "全部",
          belongTo: {
            paramName: "category",
            value: ["热门","最新","豆瓣高分","冷门佳片"],
          },
          enumOptions: [ 
            { title: "全部", value: "全部" }, 
            { title: "华语", value: "华语" }, 
            { title: "欧美", value: "欧美" }, 
            { title: "韩国", value: "韩国" }, 
            { title: "日本", value: "日本" } 
          ],
        },
        {
          name: "tags", 
          title: "🎭 类型", 
          type: "enumeration",
          value: "",
          belongTo: {
            paramName: "category",
            value: ["全部"],
          },
          enumOptions: [
            { title: "全部", value: "" },
            { title: "动作", value: "动作" },
            { title: "科幻", value: "科幻" },
            { title: "灾难", value: "灾难" },
            { title: "爱情", value: "爱情" },
            { title: "喜剧", value: "喜剧" },
            { title: "悬疑", value: "悬疑" },
            { title: "犯罪", value: "犯罪" },
            { title: "冒险", value: "冒险" },
            { title: "奇幻", value: "奇幻" },
            { title: "战争", value: "战争" },
            { title: "历史", value: "历史" },
            { title: "武侠", value: "武侠" },
            { title: "惊悚", value: "惊悚" },
            { title: "恐怖", value: "恐怖" },
            { title: "情色", value: "情色" },
            { title: "动画", value: "动画" },
            { title: "剧情", value: "剧情" },
            { title: "西部", value: "西部" },
            { title: "家庭", value: "家庭" },
            { title: "音乐", value: "音乐" },
            { title: "运动", value: "运动" },
            { title: "古装", value: "古装" },
            { title: "歌舞", value: "歌舞" },
            { title: "传记", value: "传记" },
            { title: "短片", value: "短片" },
            { title: "纪录片", value: "纪录片" }
          ]
        },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "limit", title: "🔢 每页数量", type: "constant", value: "40" }
      ]
    },
    {
      title: "豆瓣剧集推荐",
      description: "按分类、类型浏览豆瓣推荐剧集",
      requiresWebView: false,
      functionName: "loadDoubanRecommendShows",
      cacheDuration: 3600,
      params: [
        {
          name: "type", 
          title: "🎭 类型", 
          type: "enumeration",
          enumOptions: [
            { title: "综合", value: "tv" }, 
            { title: "国产剧", value: "tv_domestic" }, 
            { title: "欧美剧", value: "tv_american" }, 
            { title: "日剧", value: "tv_japanese" }, 
            { title: "韩剧", value: "tv_korean" }, 
            { title: "动画", value: "tv_animation" }, 
            { title: "纪录片", value: "tv_documentary" } 
          ],
          value: "tv"
        },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "limit", title: "🔢 每页数量", type: "constant", value: "40" }
      ]
    },
    // =============IMDB模块=============
    {
      title: "IMDb Top 250 电影",
      description: "IMDb 用户评分最高的 250 部电影",
      requiresWebView: false,
      functionName: "loadImdbCardItems",
      cacheDuration: 604800,
      params: [
        { name: "url", 
          title: "🔗 列表地址", 
          type: "constant", 
          value: "https://www.imdb.com/chart/top/?ref_=nv_mv_250" },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "limit", title: "🔢 每页数量", type: "constant", value: "40" }
      ]
    },
    {
      title: "IMDb Top 250 剧集",
      description: "IMDb 用户评分最高的 250 部剧集",
      requiresWebView: false,
      functionName: "loadImdbCardItems",
      cacheDuration: 604800,
      params: [
        { name: "url", 
          title: "🔗 列表地址", 
          type: "constant", 
          value: "https://www.imdb.com/chart/toptv/?ref_=nv_tvv_250" },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "limit", title: "🔢 每页数量", type: "constant", value: "40" }
      ]
    },
    {
      title: "IMDB 自定义片单",
      description: "解析 IMDB 热门电影/剧集等网页片单 (需输入 URL)",
      requiresWebView: false,
      functionName: "loadImdbCardItems",
      cacheDuration: 3600,
      params: [
        {
          name: "url", 
          title: "🔗 列表地址", 
          type: "input", 
          description: "输入 IMDB 片单或榜单地址",
          placeholders: [
            { title: "时下热门电影", 
              value: "https://www.imdb.com/chart/moviemeter/?ref_=nv_mv_mpm" },
            { title: "时下热门剧集", 
              value: "https://www.imdb.com/chart/tvmeter/?ref_=nv_tvv_mptv" }
          ]
        },
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "limit", title: "🔢 每页数量", type: "constant", value: "40" }
      ]
    },
    // =============BGM模块=============
{
    title: "Bangumi 近期热门动画",
    description: "浏览近期热门动画",
    requiresWebView: false,
    functionName: "fetchRecentHot_bg",
    cacheDuration: 3600,
    params: [
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 }
    ]
},
{
    title: "Bangumi 近期注目动画",
    description: "二次元近期趋势（官方 trending 数据，补 TMDB 集数角标）",
    requiresWebView: false,
    functionName: "fetchBangumiTrending_bg",
    cacheDuration: 3600,
    params: [
        { name: "sort_type", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "原序", value: "default" }, { title: "评分高→低", value: "rating_desc" }, { title: "年份新→旧", value: "year_desc" }, { title: "年份旧→新", value: "year_asc" }] },
        { name: "filter_year", title: "年份", type: "enumeration", value: "", enumOptions: [{ title: "全部年份", value: "" }, { title: "2027", value: "2027" }, { title: "2026", value: "2026" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }, { title: "2023", value: "2023" }, { title: "2022", value: "2022" }, { title: "2021", value: "2021" }, { title: "2020", value: "2020" }, { title: "2010年代", value: "2010s" }, { title: "2000年代", value: "2000s" }, { title: "2000年前", value: "before2000" }] }
    ]
},
{
    title: "Bangumi 动画总排行",
    description: "按年份、季度/全年、标签、分类、题材、地区、受众等浏览动画排行，并可按作品名筛选",
    requiresWebView: false,
    functionName: "fetchAirtimeRanking_bg",
    cacheDuration: 604800,
    params: [
        { 
            name: "type", 
            title: "分类", 
            type: "enumeration", 
            value: "all", 
            description: "选择动画的放送分类。",
            enumOptions: [
                { title: "全部", value: "all" },
                { title: "TV", value: "tv" },
                { title: "WEB", value: "web" },
                { title: "OVA", value: "ova" },
                { title: "剧场版", value: "movie" },
                { title: "其他", value: "misc" }
            ] 
        },
        { 
            name: "year", 
            title: "年份", 
            type: "input", 
            description: "例如: 2024。留空则浏览所有年份。",
            value: ""
        },
        { 
            name: "month", 
            title: "月份/季度", 
            type: "enumeration", 
            value: "all", 
            description: "选择全年或特定季度对应的月份。仅当填写了年份时有效。", 
            enumOptions: [ 
                { title: "全年", value: "all" }, 
                { title: "冬季 (1月)", value: "1" }, 
                { title: "春季 (4月)", value: "4" }, 
                { title: "夏季 (7月)", value: "7" }, 
                { title: "秋季 (10月)", value: "10" } 
            ]
        },
        { 
            name: "tag", 
            title: "来源/标签 (可选)", 
            type: "input", 
            description: "输入主要标签, 如 原创, 漫画改, 轻小说改, 游戏改等。", 
            value: "",
            placeholders: [
                { title: "原创", value: "原创" }, 
                { title: "漫画改", value: "漫画改" }, 
                { title: "轻小说改", value: "轻小说改" }, 
                { title: "游戏改", value: "游戏改" }, 
                { title: "小说改", value: "小说改" }
            ]
        },
        { 
            name: "genre_tag", 
            title: "题材 (可选)", 
            type: "enumeration", 
            value: "", 
            description: "选择动画题材。",
            enumOptions: [ 
                { title: "全部", value: "" }, 
                { title: "科幻", value: "科幻" }, 
                { title: "喜剧", value: "喜剧" }, 
                { title: "校园", value: "校园" }, 
                { title: "战斗", value: "战斗" }, 
                { title: "恋爱", value: "恋爱" }, 
                { title: "奇幻", value: "奇幻" }, 
                { title: "剧情", value: "剧情" }, 
                { title: "日常", value: "日常" }, 
                { title: "机战", value: "机战" }, 
                { title: "运动", value: "运动" }, 
                { title: "悬疑", value: "悬疑" }, 
                { title: "音乐", value: "音乐" }, 
                { title: "治愈", value: "治愈" }, 
                { title: "百合", value: "百合" }, 
                { title: "惊悚", value: "惊悚" }, 
                { title: "后宫", value: "后宫" }, 
                { title: "推理", value: "推理" }, 
                { title: "耽美", value: "耽美" }, 
                { title: "冒险", value: "冒险" }, 
                { title: "萌系", value: "萌系" }, 
                { title: "穿越", value: "穿越" }, 
                { title: "玄幻", value: "玄幻" }, 
                { title: "乙女向", value: "乙女向" }, 
                { title: "恐怖", value: "恐怖" }, 
                { title: "历史", value: "历史" }, 
                { title: "武侠", value: "武侠" }, 
                { title: "美食", value: "美食" }, 
                { title: "职场", value: "职场" }
            ]
        },
        {
            name: "region", 
            title: "地区 (可选)", 
            type: "enumeration", 
            value: "",
            description: "选择动画地区。",
            enumOptions: [
                { title: "全部", value: "" }, 
                { title: "日本", value: "日本" }, 
                { title: "中国大陆", value: "中国大陆" }, 
                { title: "美国", value: "美国" }, 
                { title: "欧美", value: "欧美" }, 
                { title: "中国香港", value: "中国香港" }, 
                { title: "中国台湾", value: "中国台湾" },
                { title: "韩国", value: "韩国" }, 
                { title: "法国", value: "法国" }, 
                { title: "英国", value: "英国" },
                { title: "加拿大", value: "加拿大" }, 
                { title: "德国", value: "德国" }, 
                { title: "俄罗斯", value: "俄罗斯" },
                { title: "其他", value: "其他"}
            ]
        },
        {
            name: "audience", 
            title: "受众 (可选)", 
            type: "enumeration", 
            value: "",
            description: "选择动画受众。",
            enumOptions: [
                { title: "全部", value: "" }, 
                { title: "少女向", value: "少女向" }, 
                { title: "少年向", value: "少年向" }, 
                { title: "青年向", value: "青年向" }, 
                { title: "女性向", value: "女性向" }, 
                { title: "子供向", value: "子供向" },
                { title: "BL", value: "BL" }, 
                { title: "GL", value: "GL" }
            ]
        },
        { 
            name: "title_keyword", 
            title: "作品名关键词 (可选)", 
            type: "input", 
            description: "输入关键词在当前结果中过滤作品标题。", 
            value: "" 
        },
        { 
            name: "sort", 
            title: "排序方式", 
            type: "enumeration", 
            value: "rank", 
            enumOptions: [ 
                { title: "综合排名", value: "rank" },
                { title: "热度趋势", value: "trends" },
                { title: "名称", value: "title" }    
            ] 
        },
        { name: "page", title: "页码", type: "page", startPage: 1 }
    ]
},
{
    title: "Bangumi 动画放送日历",
    description: "查看动画每日/每周放送时间表 (数据来自Bangumi API)",
    requiresWebView: false,
    functionName: "fetchDailyCalendarApi_bg",
    sectionMode: false,
    cacheDuration: 3600,
    params: [
        {
            name: "filterType",
            title: "筛选范围",
            type: "enumeration",
            value: "today",
            enumOptions: [
                { title: "今日放送", value: "today" },
                { title: "指定单日", value: "specific_day" },
                { title: "整周放送", value: "all_week" }
            ]
        },
        {
            name: "specificWeekday",
            title: "选择星期",
            type: "enumeration",
            value: "1",
            description: "仅当筛选范围为\"指定单日\"时有效。",
            enumOptions: [
                { title: "星期一", value: "1" },
                { title: "星期二", value: "2" },
                { title: "星期三", value: "3" },
                { title: "星期四", value: "4" },
                { title: "星期五", value: "5" },
                { title: "星期六", value: "6" },
                { title: "星期日", value: "7" }
            ],
            belongTo: { paramName: "filterType", value: ["specific_day"] }
        },
        {
            name: "dailySortOrder", 
            title: "排序方式", 
            type: "enumeration",
            value: "popularity_rat_bgm",
            description: "对结果进行排序",
            enumOptions: [
                { title: "热度", value: "popularity_rat_bgm" },
                { title: "评分", value: "score_bgm_desc" },
                { title: "放送日", value: "airdate_desc" },
                { title: "默认", value: "default" }
            ]
        },
        {
            name: "dailyRegionFilter", 
            title: "地区筛选", 
            type: "enumeration", 
            value: "all",
            description: "筛选特定地区的放送内容 (主要依赖TMDB数据)",
            enumOptions: [
                { title: "全部地区", value: "all" },
                { title: "日本", value: "JP" },
                { title: "中国大陆", value: "CN" },
                { title: "欧美", value: "US_EU" },
                { title: "其他/未知", value: "OTHER" }
            ]
        }
    ]
},
{
    title: "Bangumi 动画标签",
    description: "按标签、年份、月份浏览动画列表，支持排序和分页。",
    requiresWebView: false,
    functionName: "fetchBangumiTagPage_bg",
    cacheDuration: 3600,
    params: [
        {
            name: "tag_keyword", 
            title: "动画标签 (可留空)", 
            type: "input", 
            description: "输入单个动画标签如 TV, 漫画改, 原创, 搞笑, 战斗等。支持图片中显示的任意标签。留空则浏览热门标签总览。", 
            value: "", 
            placeholders: [
                { title: "百合", value: "百合" },
                { title: "伪娘", value: "伪娘" },
                { title: "搞笑", value: "搞笑" },
                { title: "原创", value: "原创" },
                { title: "恋爱", value: "恋爱" },
                { title: "校园", value: "校园" },
                { title: "战斗", value: "战斗" },
                { title: "奇幻", value: "奇幻" },
                { title: "漫改", value: "漫改" },
                { title: "日常", value: "日常" },
                { title: "青春", value: "青春" },
                { title: "治愈", value: "治愈" },
                { title: "后宫", value: "后宫" },
                { title: "异世界", value: "异世界" },
                { title: "科幻", value: "科幻" },
                { title: "新房昭之", value: "新房昭之" },
                { title: "虚渊玄", value: "虚渊玄" },
                { title: "宫崎骏", value: "宫崎骏" },
                { title: "庵野秀明", value: "庵野秀明" },
                { title: "新海诚", value: "新海诚" },
                { title: "汤浅政明", value: "汤浅政明" },
                { title: "西尾维新", value: "西尾维新" },
                { title: "今石洋之", value: "今石洋之" },
                { title: "渡边信一郎", value: "渡边信一郎" },
                { title: "押井守", value: "押井守" },
                { title: "京都动画 (京阿尼)", value: "京都动画" },
                { title: "A-1 Pictures", value: "A-1 Pictures" },
                { title: "J.C.STAFF (节操社)", value: "J.C.STAFF" },
                { title: "MADHOUSE", value: "MADHOUSE" },
                { title: "BONES (骨头社)", value: "BONES" },
                { title: "P.A.WORKS", value: "P.A.WORKS" },
                { title: "SHAFT", value: "SHAFT" },
                { title: "动画工房", value: "动画工房" },
                { title: "ufotable (飞碟社)", value: "ufotable" },
                { title: "吉卜力工作室 (吉卜力)", value: "吉卜力工作室" },
                { title: "请输入其他任意标签...", value: "" }
            ]
        },
        {
            name: "airtime_year",
            title: "年份 (可选)",
            type: "input",
            description: "输入4位年份 (如 2024)，或留空以不限年份。可像标签一样自由输入。",
            value: ""
        },
        {
            name: "airtime_month",
            title: "月份 (可选)",
            type: "enumeration",
            description: "选择放送月份。仅当填写了年份时有效。",
            value: "",
            enumOptions: [
                { title: "全年/不限", value: "" },
                { title: "1月", value: "1" },
                { title: "2月", value: "2" },
                { title: "3月", value: "3" },
                { title: "4月", value: "4" },
                { title: "5月", value: "5" },
                { title: "6月", value: "6" },
                { title: "7月", value: "7" },
                { title: "8月", value: "8" },
                { title: "9月", value: "9" },
                { title: "10月", value: "10" },
                { title: "11月", value: "11" },
                { title: "12月", value: "12" }
            ]
        },
        {
            name: "sort", 
            title: "排序方式", 
            type: "enumeration", 
            value: "rank",
            enumOptions: [
                { title: "综合排名", value: "rank" },   
                { title: "标注数", value: "collects" }, 
                { title: "日期", value: "date" },     
                { title: "名称", value: "title" }    
            ]
        },
        { name: "page", title: "页码", type: "page", startPage: 1 }
        ]
    },
    {title:"热门剧集（合并）",description:"多源合并去重，分类可筛来源",requiresWebView:false,id:"loadMergedHotTV",functionName:"loadMergedHotTV",cacheDuration:3600,params:[{name:"source",title:"来源",type:"enumeration",value:"all",enumOptions:[{title:"全部来源",value:"all"},{title:"全球",value:"global"},{title:"豆瓣",value:"douban"},{title:"TMDB",value:"tmdb"}]},{name:"page",title:"页码",type:"page",startPage:1}]},{title:"热门电影（合并）",description:"近180天首映多源合并去重，分类可筛来源/地区/排序",requiresWebView:false,id:"loadMergedHotMovies",functionName:"loadMergedHotMovies",cacheDuration:3600,params:[{name:"source",title:"来源",type:"enumeration",value:"all",enumOptions:[{title:"全部来源",value:"all"},{title:"TMDB周趋势",value:"trending"},{title:"豆瓣",value:"douban"},{title:"IMDb",value:"imdb"},{title:"TMDB热度补充",value:"discover"}]},{name:"region",title:"地区",type:"enumeration",value:"",enumOptions:[{title:"全部地区",value:""},{title:"中国",value:"CN"},{title:"美国",value:"US"},{title:"英国",value:"GB"},{title:"日本",value:"JP"},{title:"韩国",value:"KR"},{title:"其他",value:"OTHER"}]},{name:"sort",title:"排序",type:"enumeration",value:"default",enumOptions:[{title:"默认",value:"default"},{title:"评分降序",value:"rating"},{title:"时间倒序",value:"time_desc"},{title:"时间正序",value:"time_asc"},{title:"评分人数",value:"heat"}]},{name:"page",title:"页码",type:"page",startPage:1}]},{title:"高分剧集（合并）",description:"多源合并去重，分类可筛来源/地区/类型/状态/排序",requiresWebView:false,id:"loadMergedTopTV",functionName:"loadMergedTopTV",cacheDuration:604800,params:[{name:"source",title:"来源",type:"enumeration",value:"all",enumOptions:[{title:"全部来源",value:"all"},{title:"TMDB",value:"tmdb"},{title:"豆瓣",value:"douban"},{title:"IMDb",value:"imdb"}]},{name:"region",title:"地区",type:"enumeration",value:"",enumOptions:[{title:"全部地区",value:""},{title:"中国",value:"CN"},{title:"美国",value:"US"},{title:"英国",value:"GB"},{title:"日本",value:"JP"},{title:"韩国",value:"KR"},{title:"其他欧洲",value:"EU"},{title:"其他",value:"OTHER"}]},{name:"type",title:"类型",type:"enumeration",value:"",enumOptions:[{title:"全部类型",value:""},{title:"剧情",value:"剧情"},{title:"喜剧",value:"喜剧"},{title:"动作",value:"动作"},{title:"犯罪",value:"犯罪"},{title:"悬疑",value:"悬疑"},{title:"科幻",value:"科幻"},{title:"爱情",value:"爱情"},{title:"家庭",value:"家庭"},{title:"历史",value:"历史"},{title:"战争",value:"战争"},{title:"奇幻",value:"奇幻"},{title:"惊悚",value:"惊悚"}]},{name:"status",title:"状态",type:"enumeration",value:"",enumOptions:[{title:"全部状态",value:""},{title:"连载",value:"ongoing"},{title:"完结",value:"ended"}]},{name:"sort",title:"排序",type:"enumeration",value:"default",enumOptions:[{title:"默认",value:"default"},{title:"评分降序",value:"rating"},{title:"时间倒序",value:"time_desc"},{title:"时间正序",value:"time_asc"},{title:"评分人数",value:"heat"}]},{name:"page",title:"页码",type:"page",startPage:1}]},{title:"高分电影（合并）",description:"多源合并去重，分类可筛来源/地区/类型/排序",requiresWebView:false,id:"loadMergedTopMovies",functionName:"loadMergedTopMovies",cacheDuration:604800,params:[{name:"source",title:"来源",type:"enumeration",value:"all",enumOptions:[{title:"全部来源",value:"all"},{title:"TMDB",value:"tmdb"},{title:"豆瓣",value:"douban"},{title:"IMDb",value:"imdb"}]},{name:"region",title:"地区",type:"enumeration",value:"",enumOptions:[{title:"全部地区",value:""},{title:"中国",value:"CN"},{title:"美国",value:"US"},{title:"英国",value:"GB"},{title:"日本",value:"JP"},{title:"韩国",value:"KR"},{title:"其他欧洲",value:"EU"},{title:"其他",value:"OTHER"}]},{name:"type",title:"类型",type:"enumeration",value:"",enumOptions:[{title:"全部类型",value:""},{title:"剧情",value:"剧情"},{title:"喜剧",value:"喜剧"},{title:"动作",value:"动作"},{title:"犯罪",value:"犯罪"},{title:"悬疑",value:"悬疑"},{title:"科幻",value:"科幻"},{title:"爱情",value:"爱情"},{title:"家庭",value:"家庭"},{title:"历史",value:"历史"},{title:"战争",value:"战争"},{title:"奇幻",value:"奇幻"},{title:"惊悚",value:"惊悚"}]},{name:"sort",title:"排序",type:"enumeration",value:"default",enumOptions:[{title:"默认",value:"default"},{title:"评分降序",value:"rating"},{title:"时间倒序",value:"time_desc"},{title:"时间正序",value:"time_asc"},{title:"评分人数",value:"heat"}]},{name:"page",title:"页码",type:"page",startPage:1}]},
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

// ===============屏蔽配置===============
// 使用Widget.storage API的动态屏蔽系统
const STORAGE_KEY = "forward_blocked_items";

let blockedIdCache = null;

function getBlockedIdSet() {
  try {
    if (blockedIdCache) {
      return blockedIdCache;
    }
    
    const stored = Widget.storage.get(STORAGE_KEY);
    const blockedItems = stored ? JSON.parse(stored) : [];
    const idSet = new Set();
    
    for (let i = 0; i < blockedItems.length; i++) {
      const item = blockedItems[i];
      const idStr = String(item.id);
      const idNum = parseInt(item.id);
      
      idSet.add(idStr + "_" + item.media_type);
      idSet.add(idNum + "_" + item.media_type);
      
      idSet.add(idStr);
      idSet.add(idNum);
    }
    
    blockedIdCache = idSet;
    
    return idSet;
  } catch (error) {
    return new Set();
  }
}

function clearBlockedIdCache() {
  blockedIdCache = null;
}

function isItemBlocked(item) {
  if (!item || !item.id) return false;
  
  const blockedIdSet = getBlockedIdSet();
  const itemId = String(item.id);
  const itemIdNum = parseInt(item.id);
  
  if (blockedIdSet.has(itemId) || blockedIdSet.has(itemIdNum)) {
    return true;
  }
  
  if (item.mediaType || item.media_type) {
    const mediaType = item.mediaType || item.media_type;
    if (blockedIdSet.has(itemId + "_" + mediaType) || blockedIdSet.has(itemIdNum + "_" + mediaType)) {
      return true;
    }
  }
  
  if (item.originalDoubanId) {
    const doubanId = String(item.originalDoubanId);
    const doubanIdNum = parseInt(item.originalDoubanId);
    if (blockedIdSet.has(doubanId) || blockedIdSet.has(doubanIdNum)) {
      return true;
    }
  }
  
  return false;
}

function filterBlockedItems(items) {
  if (!Array.isArray(items)) return items;
  
  const filtered = [];
  for (let i = 0; i < items.length; i++) {
    if (!isItemBlocked(items[i])) {
      filtered.push(items[i]);
    }
  }
  return filtered;
}

// ===============辅助函数===============
let tmdbGenresCache = null;

async function fetchTmdbGenres() {
    if (tmdbGenresCache) return tmdbGenresCache;
    
    const [movieGenres, tvGenres] = await Promise.all([
        Widget.tmdb.get('/genre/movie/list', { params: { language: 'zh-CN' } }),
        Widget.tmdb.get('/genre/tv/list', { params: { language: 'zh-CN' } })
    ]);
    
    tmdbGenresCache = {
        movie: movieGenres.genres.reduce((acc, g) => ({ ...acc, [g.id]: g.name }), {}),
        tv: tvGenres.genres.reduce((acc, g) => ({ ...acc, [g.id]: g.name }), {})
    };
    return tmdbGenresCache;
}

function getTmdbGenreTitles(genreIds, mediaType) {
    const genres = tmdbGenresCache?.[mediaType] || {};
    return genreIds // 类型全量（2026-12-30 用户定：副标题全部类型显示，过长模板省略号截断）
        .map(id => genres[id]?.trim() || `\u672a\u77e5\u7c7b\u578b(${id})`)
        .filter(Boolean)
        .join('•');
}

function getDoubanGenreTitles(genres, itemType) {
    if (!genres) {
        return "";
    }
    
    let genreArray = [];
    
    if (typeof genres === 'string') {
        const cleanGenres = genres.trim();
        if (cleanGenres) {
            if (cleanGenres.includes(',')) {
                genreArray = cleanGenres.split(',');
            } else if (cleanGenres.includes('、')) {
                genreArray = cleanGenres.split('、');
            } else if (cleanGenres.includes('/')) {
                genreArray = cleanGenres.split('/');
            } else if (cleanGenres.includes(' ')) {
                genreArray = cleanGenres.split(' ');
            } else {
                genreArray = [cleanGenres];
            }
        }
    } 
    else if (Array.isArray(genres)) {
        genreArray = genres.filter(g => g && g.trim());
    } 
    else {
        const genreStr = String(genres).trim();
        if (genreStr && genreStr !== 'undefined' && genreStr !== 'null') {
            genreArray = [genreStr];
        }
    }
    
    genreArray = genreArray
        .map(g => g.trim())
        .filter(g => g && g !== '')
        .filter((genre, index, arr) => arr.indexOf(genre) === index);
    
    if (genreArray.length === 0) {
        return "";
    }
    
    return genreArray.join('•'); // 类型全量且统一 • 分隔（空格分隔模板切不出多类型）
}

function extractGenresFromText(text) {
    if (!text) return [];
    
    const genreKeywords = [
        '\u52a8\u4f5c', '\u79d1\u5e7b', '\u707e\u96be', '\u7231\u60c5', '\u559c\u5267', '\u60ac\u7591', '\u72af\u7f6a', '\u5192\u9669', '\u5947\u5e7b', '\u6218\u4e89',
        '\u5386\u53f2', '\u6b66\u4fa0', '\u60ca\u609a', '\u6050\u6016', '\u60c5\u8272', '\u52a8\u753b', '\u5267\u60c5', '\u897f\u90e8', '\u5bb6\u5ead', '\u97f3\u4e50',
        '\u8fd0\u52a8', '\u53e4\u88c5', '\u6b4c\u821e', '\u4f20\u8bb0', '\u77ed\u7247', '\u7eaa\u5f55\u7247', '\u6587\u827a', '\u9752\u6625', '\u6821\u56ed', '\u804c\u573a',
        '\u90fd\u5e02', '\u519c\u6751', '\u519b\u4e8b', '\u8b66\u532a', '\u8c0d\u6218', '\u5bab\u5ef7', '\u795e\u8bdd', '\u9b54\u5e7b'
    ];
    
    const foundGenres = [];
    
    const typePattern = /(?:\u7c7b\u578b|genre)[\uff1a:\s]*([^\n\r]+)/i;
    const typeMatch = text.match(typePattern);
    if (typeMatch) {
        const typeText = typeMatch[1];
        const types = typeText.split(/[\/\u3001,\uff0c\s]+/).filter(t => t.trim());
        foundGenres.push(...types);
    }
    
    for (const keyword of genreKeywords) {
        if (text.includes(keyword) && !foundGenres.includes(keyword)) {
            foundGenres.push(keyword);
        }
    }
    
    return foundGenres.slice(0, 3);
}

function formatItemDescription(item) {
    let description = item.description || '';
    const hasRating = /\u8bc4\u5206|rating/i.test(description);
    const hasYear = /\u5e74\u4efd|year/i.test(description);
    const hasType = /\u7c7b\u578b|type/i.test(description);
    
    if (item.itemType && !hasType) {
        description = `\u7c7b\u578b: ${item.itemType} | ${description}`;
    }
    
    if (item.rating && !hasRating) {
        description = `\u8bc4\u5206: ${item.rating} | ${description}`;
    }
    
    if (item.releaseDate && !hasYear) {
        const year = String(item.releaseDate).substring(0,4);
        if (/^\d{4}$/.test(year)) {
            description = `\u5e74\u4efd: ${year} | ${description}`;
        }
    }
    
    return description
        .replace(/^\|\s*/, '')
        .replace(/\s*\|$/, '')
        .trim();
}

function calculatePagination(params) {
    let page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 40;
    
    if (typeof params.start !== 'undefined') {
        page = Math.floor(parseInt(params.start) / limit) + 1;
    }
    
    const start = (page - 1) * limit;
    return { page, limit, start };
}

function getBeijingDate() {
    const now = new Date();
    const beijingTime = now.getTime() + (8 * 60 * 60 * 1000);
    const beijingDate = new Date(beijingTime);
    return `${beijingDate.getUTCFullYear()}-${String(beijingDate.getUTCMonth() + 1).padStart(2, '0')}-${String(beijingDate.getUTCDate()).padStart(2, '0')}`;
}

function parseDoubanAppDispatchUrl(url) {
    const cleanedUrl = url.replace(/\s+/g, '').trim();
    const questionMarkIndex = cleanedUrl.indexOf('?');
    const queryString = cleanedUrl.substring(questionMarkIndex + 1);
    
    const params = {};
    const paramPairs = queryString.split('&');
    for (const pair of paramPairs) {
        const [key, value] = pair.split('=');
        params[decodeURIComponent(key)] = decodeURIComponent(value);
    }
    
    const uriParam = params['uri'];
    const cleanUri = (uriParam.startsWith('/') ? uriParam.substring(1) : uriParam).trim();
    
    if (cleanUri.includes('subject_collection/')) {
        return `https://m.douban.com/${cleanUri}`;
    }
    else if (cleanUri.includes('doulist/')) {
        return `https://www.douban.com/${cleanUri}`;
    }
    
    return null;
}

// ================TMDB功能函数===============
async function fetchTmdbData(api, params) {
    // TMDB 一页20条: 双页合并凑40 (首页行左拉约40, 2026-12-29)
    const p0 = Math.max(1, parseInt(params && params.page, 10) || 1);
    const [dataA, dataB, genres] = await Promise.all([
        Widget.tmdb.get(api, { params: { ...params, page: p0 * 2 - 1 } }),
        Widget.tmdb.get(api, { params: { ...params, page: p0 * 2 } }),
        fetchTmdbGenres()
    ]);
    const data = { results: [...(dataA.results || []), ...(dataB.results || [])].filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i) };

    const filteredResults = data.results
        .filter((item) => {
            return item.poster_path &&
                   item.id &&
                   (item.title || item.name) &&
                   (item.title || item.name).trim().length > 0;
        })
        .map((item) => {
            const mediaType = item.media_type || (item.title ? 'movie' : 'tv');
            const genreIds = item.genre_ids || [];
            const genreTitle = getTmdbGenreTitles(genreIds, mediaType);

            return {
                id: item.id,
                type: "tmdb",
                title: item.title || item.name,
                description: item.overview,
                releaseDate: item.release_date || item.first_air_date,
                backdropPath: item.backdrop_path,
                posterPath: item.poster_path,
                rating: item.vote_average,
                voteCount: Number(item.vote_count) || 0,
                mediaType: mediaType,
                genreTitle: genreTitle
            };
        });

    return filterBlockedItems(filteredResults);
}

// TMDB 一页20条: 双页合并凑40 (首页行左拉约40, 2026-12-29)
async function ysTmdb2(api, params, page) {
  const p0 = Math.max(1, parseInt(page, 10) || 1);
  const [a, b] = await Promise.all([
    Widget.tmdb.get(api, { params: { ...params, page: p0 * 2 - 1 } }),
    Widget.tmdb.get(api, { params: { ...params, page: p0 * 2 } })
  ]);
  return { results: [...(a.results || []), ...(b.results || [])].filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i) };
}
// TMDB 热门剧集/电影：直连宿主 Widget.tmdb trending/{tv,movie}/day（双页凑40），
// 不再借原作者 widgets-xd.vercel.app 的 TMDB_Trending.json 预抓管道
// （2026-12-31 核查该 JSON 已 404，线上实际已走此直连路径，删除零行为变化）。
// 本地筛选/排序 (v1.3.29): 年份取条目真实日期年份; filter_year 选定后
// 无年份条目剔除 (无法证明属该年份, 不误留); 排序缺评分/年份者垫底, 同值保原序。
function __ysYearMatch(year, filter) {
  const f = String(filter || "");
  if (!f) return true;
  const y = parseInt(year, 10);
  if (!y) return false;
  if (f === "2010s") return y >= 2010 && y <= 2019;
  if (f === "2000s") return y >= 2000 && y <= 2009;
  if (f === "before2000") return y < 2000;
  return y === parseInt(f, 10);
}
function __ysItemYear(item) {
  if (!item || typeof item !== "object") return 0;
  const raw = item.releaseDate || item.release_date || item.first_air_date || item.bgm_air_date || item.air_date || item.year || item.originalDoubanYear || "";
  let m = String(raw).match(/^(\d{4})/);
  if (m) return parseInt(m[1], 10);
  m = String(item.subtitle || "").match(/^(\d{4})/);
  if (m) return parseInt(m[1], 10);
  m = String(item.genreTitle || "").match(/首播(\d{4})/);
  if (m) return parseInt(m[1], 10);
  m = String(item.description || "").match(/首播[:：]\s*(\d{4})/);
  return m ? parseInt(m[1], 10) : 0;
}
function __ysSortLocal(items, sortType) {
  const st = String(sortType || "default");
  if (!Array.isArray(items) || (st !== "rating_desc" && st !== "year_desc" && st !== "year_asc")) return items;
  return items.map(function (it, i) { return { it: it, i: i }; }).sort(function (a, b) {
    let d = 0;
    if (st === "rating_desc") {
      const ra = Number(a.it && a.it.rating), rb = Number(b.it && b.it.rating);
      d = (isFinite(rb) && rb > 0 ? rb : -1) - (isFinite(ra) && ra > 0 ? ra : -1);
    } else {
      const ya = __ysItemYear(a.it), yb = __ysItemYear(b.it);
      if (!ya && !yb) d = 0;
      else if (!ya) d = 1;
      else if (!yb) d = -1;
      else d = st === "year_desc" ? yb - ya : ya - yb;
    }
    return d !== 0 ? d : a.i - b.i;
  }).map(function (x) { return x.it; });
}
function __ysApplyLocalFilter(items, params) {
  if (!Array.isArray(items)) return items;
  const fy = String((params && params.filter_year) || "");
  let out = fy ? items.filter(function (it) { return __ysYearMatch(__ysItemYear(it), fy); }) : items;
  return __ysSortLocal(out, params && params.sort_type);
}
// TMDB 热门剧集/电影: 地区走 discover, 否则 trending; filter_genre/filter_year
// 本地后处理 (genre_ids/releaseDate), sort_type 本地排序。默认全空时与旧版一致。
async function __ysLoadHot(params, kind) {
  params = params || {};
  const page = parseInt(params.page) || 1;
  const region = params.sort_by || '';
  const isTv = kind === "tv";
  const api = region ? ("/discover/" + kind) : ("/trending/" + kind + "/day");
  const apiParams = region
    ? { language: params.language || 'zh-CN', with_origin_country: region, sort_by: 'popularity.desc' }
    : { language: params.language || 'zh-CN' };
  const [data, data2] = await Promise.all([ysTmdb2(api, apiParams, page), ysTmdb2(api, apiParams, page + 1).catch(() => null), fetchTmdbGenres()]);
  if (data && Array.isArray(data.results) && data2 && Array.isArray(data2.results)) {
    const seenIds = new Set(data.results.map(r => r && r.id));
    data.results = [...data.results, ...data2.results.filter(r => r && !seenIds.has(r.id))];
  }
  const genreId = parseInt(params.filter_genre, 10) || 0;
  const items = (data.results || [])
    .filter(item => item.poster_path && (region || !item.media_type || item.media_type === kind))
    .filter(item => !genreId || (item.genre_ids || []).indexOf(genreId) >= 0)
    .filter(item => __ysYearMatch(String(item.first_air_date || item.release_date || "").slice(0, 4), params.filter_year))
    .map(item => ({
      id: String(item.id),
      type: "tmdb",
      title: isTv ? item.name : item.title,
      description: item.overview,
      releaseDate: isTv ? item.first_air_date : item.release_date,
      backdropPath: item.backdrop_path,
      posterPath: item.poster_path,
      rating: item.vote_average,
      mediaType: kind,
      genreTitle: getTmdbGenreTitles(item.genre_ids || [], kind)
    }));
  return filterBlockedItems(__ysSortLocal(items, params.sort_type)).slice(0, 40);
}
async function __ysOrig_loadTodayHotTV(params) { return __ysLoadHot(params, "tv"); }
async function __ysOrig_loadTodayHotMovies(params) { return __ysLoadHot(params, "movie"); }
async function __ysOrig_tmdbTopRated(params) {
    params = params || {};
    const type = params.type === 'tv' ? 'tv' : 'movie';
    const sortType = String(params.sort_type || "default");
    const hasFilter = !!(params.filter_genre || params.filter_year) || (sortType !== "default" && sortType !== "");
    if (!hasFilter) {
        return await fetchTmdbData(type + "/top_rated", { language: params.language || 'zh-CN', page: params.page || 1 });
    }
    // 有筛选/排序时走 discover (top_rated 接口不支持 genre/year/sort 参数);
    // vote_count 下限防低票满分条目霸榜, 口径接近 top_rated 的加权门槛。
    const dateField = type === 'tv' ? 'first_air_date' : 'primary_release_date';
    const discoverParams = {
        language: params.language || 'zh-CN',
        page: params.page || 1,
        sort_by: sortType === 'year_desc' ? dateField + '.desc' : sortType === 'year_asc' ? dateField + '.asc' : 'vote_average.desc',
        'vote_count.gte': type === 'tv' ? 100 : 200
    };
    if (params.filter_genre) discoverParams.with_genres = String(params.filter_genre);
    const fy = String(params.filter_year || "");
    if (/^\d{4}$/.test(fy)) {
        discoverParams[type === 'tv' ? 'first_air_date_year' : 'primary_release_year'] = fy;
    } else if (fy === '2010s' || fy === '2000s') {
        const y0 = fy === '2010s' ? 2010 : 2000;
        discoverParams[dateField + '.gte'] = y0 + '-01-01';
        discoverParams[dateField + '.lte'] = (y0 + 9) + '-12-31';
    } else if (fy === 'before2000') {
        discoverParams[dateField + '.lte'] = '1999-12-31';
    }
    return await fetchTmdbData("discover/" + type, discoverParams);
}
async function __ysOrig_tmdbUpcomingMovies(params) {
    const api = "discover/movie";
    const beijingDate = getBeijingDate();
    const discoverParams = {
        language: params.language || 'zh-CN',
        page: params.page || 1,
        sort_by: 'primary_release_date.asc',
        'primary_release_date.gte': params['primary_release_date.gte'] || beijingDate
    };
    // 发行渠道: 未传参默认影院(2,3); 显式选「全部渠道」("") 时不下发该参数,
    // 旧写法 `|| '2,3'` 会把空字符串吞掉, 致全部渠道无效。
    const releaseType = params.with_release_type === undefined ? '2,3' : params.with_release_type;
    if (releaseType) discoverParams.with_release_type = releaseType;
    
    if (params['primary_release_date.lte']) {
        discoverParams['primary_release_date.lte'] = params['primary_release_date.lte'];
    }
    if (params.with_genres) {
        discoverParams.with_genres = params.with_genres;
    }
    if (params['vote_average.gte']) {
        discoverParams['vote_average.gte'] = params['vote_average.gte'];
    }
    if (params['vote_count.gte']) {
        discoverParams['vote_count.gte'] = params['vote_count.gte'];
    }
    if (params.with_keywords) {
        discoverParams.with_keywords = params.with_keywords;
    }
    
    return await fetchTmdbData(api, discoverParams);
}

async function __ysOrig_tmdbDiscoverByNetwork(params = {}) {
    const api = "discover/tv";
    const beijingDate = getBeijingDate();
    const discoverParams = {
        language: params.language || 'zh-CN',
        page: params.page || 1,
        with_networks: params.with_networks,
        sort_by: params.sort_by || "first_air_date.desc",
    };
    
    if (params.air_status === 'released') {
        discoverParams['first_air_date.lte'] = beijingDate;
    } else if (params.air_status === 'upcoming') {
        discoverParams['first_air_date.gte'] = beijingDate;
    }
    
    if (params.with_genres) {
        discoverParams.with_genres = params.with_genres;
    }
    
    return await fetchTmdbData(api, discoverParams);
}

async function __ysOrig_tmdbCompanies(params = {}) {
    const api = "discover/movie";
    const beijingDate = getBeijingDate();
    const withCompanies = String(params.with_companies || '').trim();

    const cleanParams = {
        page: params.page || 1,
        language: params.language || "zh-CN",
        sort_by: params.sort_by || "primary_release_date.desc",
        include_adult: false,
        include_video: false
    };

    if (withCompanies) {
        cleanParams.with_companies = withCompanies;
    }

    if (params.air_status === 'released') {
        cleanParams['primary_release_date.lte'] = beijingDate;
    } else if (params.air_status === 'upcoming') {
        cleanParams['primary_release_date.gte'] = beijingDate;
    }

    if (params.with_genres) {
        cleanParams.with_genres = String(params.with_genres).trim();
    }

    return await fetchTmdbData(api, cleanParams);
}

//=============屏蔽管理功能函数=============
function getBlockedItems() {
  try {
    const stored = Widget.storage.get(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

function saveBlockedItems(items) {
  try {
    Widget.storage.set(STORAGE_KEY, JSON.stringify(items));
    clearBlockedIdCache();
    return true;
  } catch (error) {
    return false;
  }
}

function addBlockedItem(item) {
  const blockedItems = getBlockedItems();
  
  const exists = blockedItems.some(blocked => 
    blocked.id === String(item.id) && blocked.media_type === item.media_type
  );
  
  if (!exists) {
    blockedItems.push({
      id: String(item.id),
      media_type: item.media_type,
      title: item.title,
      poster_path: item.poster_path,
      overview: item.overview,
      blocked_date: new Date().toISOString(),
      vote_average: item.vote_average || 0
    });
    
    return saveBlockedItems(blockedItems);
  }
  
  return false;
}

function removeBlockedItem(id, mediaType) {
  const blockedItems = getBlockedItems();
  const filtered = blockedItems.filter(item => 
    !(item.id === String(id) && item.media_type === mediaType)
  );
  
  return saveBlockedItems(filtered);
}

function clearBlockedItems() {
  try {
    Widget.storage.clear();
    clearBlockedIdCache();
    return true;
  } catch (error) {
    return false;
  }
}

async function searchTMDB(query, language) {
  if (!query || query.trim().length === 0) {
    throw new Error("搜索关键词不能为空");
  }

  try {
    
    const response = await Widget.tmdb.get("/search/multi", {
      params: {
        query: query.trim(),
        language: language || "zh-CN",
        page: 1
      }
    });

    if (!response) {
      throw new Error("TMDB API无响应");
    }

    let results = [];
    if (response.results) {
      results = response.results;
    } else if (response.data && response.data.results) {
      results = response.data.results;
    } else if (Array.isArray(response)) {
      results = response;
    } else {
      throw new Error("无法解析TMDB响应结构");
    }

    const filteredResults = [];
    for (let i = 0; i < results.length && filteredResults.length < 20; i++) {
      const item = results[i];
      if ((item.media_type === "movie" || item.media_type === "tv") &&
          item.id &&
          (item.title || item.name) &&
          item.poster_path) {
        
        const title = item.title || item.name;
        const releaseDate = item.release_date || item.first_air_date;
        const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
        
        filteredResults.push({
          id: String(item.id),
          media_type: item.media_type,
          title: title,
          poster_path: item.poster_path,
          overview: item.overview || "",
          vote_average: item.vote_average || 0,
          release_date: releaseDate,
          year: year
        });
      }
    }
    
    return filteredResults;
    
  } catch (error) {
    throw new Error("搜索失败: " + error.message);
  }
}

async function searchAndBlock(params) {
  const action = params.action || "search_and_block";
  
  if (action === "manual_block") {
    const tmdbId = params.tmdb_id ? params.tmdb_id.trim() : '';
    const mediaType = params.media_type || "movie";
    
    if (!tmdbId) {
      return [{
        id: "no_id",
        type: "info",
        title: "❓ 请输入TMDB ID",
        description: "在上方输入框中输入要屏蔽的TMDB ID，然后重新运行此模块。",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      }];
    }

    if (!/^\d+$/.test(tmdbId)) {
      return [{
        id: "invalid_id",
        type: "error",
        title: "❌ 无效的ID格式",
        description: "TMDB ID应该是纯数字，例如：550、1399",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "error"
      }];
    }

    try {
      const endpoint = mediaType === "movie" ? "/movie/" + tmdbId : "/tv/" + tmdbId;
      
      const response = await Widget.tmdb.get(endpoint, {
        params: { language: "zh-CN" }
      });

      let item = null;
      if (response && response.data) {
        item = response.data;
      } else if (response && (response.title || response.name)) {
        item = response;
      } else {
        throw new Error("无法解析详情响应结构");
      }

      const title = item.title || item.name;
      
      if (!title) {
        return [{
          id: "not_found",
          type: "error",
          title: "❌ 内容不存在",
          description: "未找到ID为 " + tmdbId + " 的" + (mediaType === "movie" ? "电影" : "剧集"),
          posterPath: "",
          backdropPath: "",
          rating: 0,
          mediaType: "error"
        }];
      }

      const blockItem = {
        id: tmdbId,
        media_type: mediaType,
        title: title,
        poster_path: item.poster_path,
        overview: item.overview,
        vote_average: item.vote_average
      };

      const success = addBlockedItem(blockItem);
      const mediaTypeText = mediaType === "movie" ? "电影" : "剧集";
      const ratingText = item.vote_average ? " ⭐" + item.vote_average.toFixed(1) : "";
      
      return [{
        id: "manual_block_result_" + tmdbId,
        type: "info",
        title: success ? "✅ 屏蔽成功" : "ℹ️ 已存在",
        description: success ? 
          mediaTypeText + "\"" + title + "\"" + ratingText + "已添加到黑名单" : 
          mediaTypeText + "\"" + title + "\"" + ratingText + "已在黑名单中",
        posterPath: item.poster_path ? "https://image.tmdb.org/t/p/w500" + item.poster_path : "",
        backdropPath: "",
        rating: item.vote_average || 0,
        mediaType: mediaType
      }];

    } catch (error) {
      return [{
        id: "manual_block_error",
        type: "error", 
        title: "❌ 屏蔽失败",
        description: "错误信息: " + error.message,
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "error"
      }];
    }
  }
  
  const query = params.query ? params.query.trim() : '';
  const language = params.language || "zh-CN";
  
  if (!query) {
    return [{
      id: "no_query",
      type: "info",
      title: "❓ 请输入搜索关键词",
      description: "在上方输入框中输入要搜索的影片或剧集名称，然后重新运行此模块。",
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "info"
    }];
  }

  try {
    const searchResults = await searchTMDB(query, language);
    
    if (searchResults.length === 0) {
      return [{
        id: "no_results",
        type: "info", 
        title: "🔍 未找到匹配结果",
        description: "没有找到与\"" + query + "\"相关的影片或剧集，请尝试其他关键词。",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      }];
    }

    const resultItems = [];
    
    if (action === "search_only") {
      const blockedItems = getBlockedItems();
      const blockedIds = new Set();
      for (let i = 0; i < blockedItems.length; i++) {
        blockedIds.add(blockedItems[i].id + "_" + blockedItems[i].media_type);
      }
      
      for (let i = 0; i < searchResults.length; i++) {
        const item = searchResults[i];
        const isBlocked = blockedIds.has(item.id + "_" + item.media_type);
        const mediaTypeText = item.media_type === "movie" ? "电影" : "剧集";
        const yearText = item.year ? " (" + item.year + ")" : "";
        const ratingText = item.vote_average ? " ⭐" + item.vote_average.toFixed(1) : "";
        const statusText = isBlocked ? " 🚫已屏蔽" : "";
        
        resultItems.push({
          id: "search_" + item.id + "_" + item.media_type,
          type: "info",
          title: item.title + yearText + statusText,
          description: mediaTypeText + ratingText + " (TMDB ID: " + item.id + ") | " + (item.overview || "暂无简介"),
          posterPath: item.poster_path ? "https://image.tmdb.org/t/p/w500" + item.poster_path : "",
          backdropPath: "",
          rating: item.vote_average || 0,
          mediaType: item.media_type
        });
      }
      
      resultItems.unshift({
        id: "search_summary",
        type: "info",
        title: "🔍 搜索结果",
        description: "搜索\"" + query + "\"找到 " + searchResults.length + " 个结果\n\n" +
                     "如需屏蔽这些内容，请选择\"搜索并屏蔽\"模式。",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      });
      
    } else {
      let blockedCount = 0;
      let alreadyBlockedCount = 0;
      
      for (let i = 0; i < searchResults.length; i++) {
        const item = searchResults[i];
        const mediaTypeText = item.media_type === "movie" ? "电影" : "剧集";
        const yearText = item.year ? " (" + item.year + ")" : "";
        const ratingText = item.vote_average ? " ⭐" + item.vote_average.toFixed(1) : "";
        
        const blockItem = {
          id: item.id,
          media_type: item.media_type,
          title: item.title,
          poster_path: item.poster_path,
          overview: item.overview,
          vote_average: item.vote_average
        };
        
        const success = addBlockedItem(blockItem);
        if (success) {
          blockedCount++;
        } else {
          alreadyBlockedCount++;
        }
        
        const status = success ? "✅ 已屏蔽" : "🚫 已存在";
        
        resultItems.push({
          id: "blocked_" + item.id + "_" + item.media_type,
          type: "info",
          title: status + " " + item.title + yearText,
          description: mediaTypeText + ratingText + " (TMDB ID: " + item.id + ") | " + (item.overview || "暂无简介"),
          posterPath: item.poster_path ? "https://image.tmdb.org/t/p/w500" + item.poster_path : "",
          backdropPath: "",
          rating: item.vote_average || 0,
          mediaType: item.media_type
        });
      }
      
      resultItems.unshift({
        id: "block_summary",
        type: "info",
        title: "🎯 屏蔽操作完成",
        description: "搜索\"" + query + "\"找到 " + searchResults.length + " 个结果\n" +
                     "新增屏蔽: " + blockedCount + " 个\n" +
                     "已存在: " + alreadyBlockedCount + " 个\n\n" +
                     "这些内容将不再在任何TMDB榜单中显示。",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      });
    }
    
    return resultItems;
    
  } catch (error) {
    return [{
      id: "error",
      type: "error",
      title: "❌ 搜索失败",
      description: "错误信息: " + error.message,
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "error"
    }];
  }
}

async function manageBlockedItems(params) {
  const action = params.action || "view";
  
  if (action === "unblock") {
    const unblockId = params.unblock_id ? params.unblock_id.trim() : '';
    const mediaType = params.unblock_media_type || "tv";
    
    if (!unblockId) {
      return [{
        id: "no_unblock_id",
        type: "info",
        title: "❓ 请输入要取消屏蔽的ID",
        description: "在上方输入框中输入要取消屏蔽的TMDB ID，然后重新运行。",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      }];
    }

    if (!/^\d+$/.test(unblockId)) {
      return [{
        id: "invalid_unblock_id",
        type: "error",
        title: "❌ 无效的ID格式",
        description: "TMDB ID应该是纯数字，例如：2190、550",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "error"
      }];
    }

    const success = removeBlockedItem(unblockId, mediaType);
    const mediaTypeText = mediaType === "movie" ? "电影" : "剧集";
    
    return [{
      id: "unblock_result",
      type: "info",
      title: success ? "✅ 取消屏蔽成功" : "❌ 操作失败",
      description: success ? 
        mediaTypeText + " ID " + unblockId + " 已从黑名单中移除，将重新在榜单中显示。" : 
        "未找到ID为 " + unblockId + " 的" + mediaTypeText + "，或取消屏蔽时出现错误。",
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "info"
    }];
  }
  
  if (action === "clear") {
    const success = clearBlockedItems();
    return [{
      id: "clear_result",
      type: "info",
      title: success ? "✅ 黑名单已清空" : "❌ 清空失败",
      description: success ? "所有屏蔽项已被移除，Widget存储已清空" : "清空黑名单时出现错误",
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "info"
    }];
  }

  if (action === "export") {
    const blockedItems = getBlockedItems();
    const idList = blockedItems.map(item => item.id).join(',');
    
    return [{
      id: "export_result",
      type: "info",
      title: "📤 导出屏蔽配置",
      description: `当前屏蔽的ID列表（${blockedItems.length}个）：\n\n${idList || '无'}`,
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "info"
    }];
  }

  if (action === "import") {
    const importData = params.import_data ? params.import_data.trim() : '';
    if (!importData) {
      return [{
        id: "import_empty",
        type: "info",
        title: "❓ 请输入导入数据",
        description: "在上方输入框中输入要导入的TMDB ID列表（用逗号分隔），然后重新运行。",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      }];
    }

    try {
      let cleanedData = importData;
      
      cleanedData = cleanedData.replace(/['"]/g, '');
      
      const idArray = cleanedData.split(',');
      const ids = [];
      for (let i = 0; i < idArray.length; i++) {
        const id = idArray[i].trim();
        if (/^\d+$/.test(id)) {
          ids.push(id);
        }
      }
      
      let importedCount = 0;
      const blockedItems = getBlockedItems();

      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const exists = blockedItems.some(item => item.id === id);
        if (!exists) {
          blockedItems.push({
            id: id,
            media_type: "movie",
            title: `TMDB ID: ${id}`,
            poster_path: "",
            overview: "通过ID导入的屏蔽项",
            blocked_date: new Date().toISOString(),
            vote_average: 0
          });
          importedCount++;
        }
      }

      const success = saveBlockedItems(blockedItems);
      
      return [{
        id: "import_result",
        type: "info",
        title: success ? `✅ 导入成功` : "❌ 导入失败",
        description: success ? 
          `成功导入 ${importedCount} 个新的屏蔽项，总计 ${blockedItems.length} 个屏蔽项` :
          "导入过程中出现错误",
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "info"
      }];
    } catch (error) {
      return [{
        id: "import_error",
        type: "error",
        title: "❌ 导入失败",
        description: `错误信息: ${error.message}`,
        posterPath: "",
        backdropPath: "",
        rating: 0,
        mediaType: "error"
      }];
    }
  }
  
  const blockedItems = getBlockedItems();
  
  if (blockedItems.length === 0) {
    return [{
      id: "empty_list",
      type: "info",
      title: "黑名单为空",
      description: "当前没有屏蔽任何内容。使用\"🚫 搜索屏蔽\"功能添加要屏蔽的影片。",
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "info"
    }];
  }

  const sortedItems = [];
  for (let i = 0; i < blockedItems.length; i++) {
    sortedItems.push(blockedItems[i]);
  }
  
  sortedItems.sort(function(a, b) {
    return new Date(b.blocked_date) - new Date(a.blocked_date);
  });

  const resultItems = [];
  
  if (sortedItems.length > 0) {
    resultItems.push({
      id: "unblock_help",
      type: "info",
      title: "💡 取消屏蔽说明",
      description: "要取消屏蔽某个内容，请：📝 记住要取消的TMDB ID,⚙️ 选择\"取消屏蔽\"操作, ✏️ 输入对应的ID和媒体类型",
      posterPath: "",
      backdropPath: "",
      rating: 0,
      mediaType: "info"
    });
  }
  
  for (let i = 0; i < sortedItems.length; i++) {
    const item = sortedItems[i];
    const mediaTypeText = item.media_type === "movie" ? "电影" : "剧集";
    const blockedDate = new Date(item.blocked_date).toLocaleDateString();
    const ratingText = item.vote_average ? " ⭐" + item.vote_average.toFixed(1) : "";
    
    resultItems.push({
      id: "blocked_" + item.id + "_" + item.media_type,
      type: "blocked_item",
      title: "🚫 " + item.title,
      description: mediaTypeText + ratingText + " | TMDB ID: " + item.id + " | 屏蔽于: " + blockedDate + "\n" + (item.overview || "暂无简介"),
      posterPath: item.poster_path ? "https://image.tmdb.org/t/p/w500" + item.poster_path : "",
      backdropPath: "",
      rating: item.vote_average || 0,
      mediaType: item.media_type,
      tmdbId: item.id,
      tmdbMediaType: item.media_type
    });
  }
  
  return resultItems;
}

async function __ysLoadAiringDetail(tmdbId) {
  const item = { id: Number(tmdbId), type: "tmdb", mediaType: "tv" };
  try {
    const response = await Widget.tmdb.get("tv/" + tmdbId, { params: { language: "zh-CN" } });
    const info = response && response.data ? response.data : response;
    if (info && (info.name || info.title)) {
      item.title = String(info.name || info.title || "");
      if (info.poster_path) item.posterPath = String(info.poster_path);
      if (info.backdrop_path) item.backdropPath = String(info.backdrop_path);
      const air = String(info.first_air_date || info.release_date || "");
      if (/^\d{4}-\d{2}-\d{2}$/.test(air)) item.releaseDate = air;
      const rating = Number(info.vote_average);
      if (isFinite(rating) && rating > 0) item.rating = Math.round(rating * 10) / 10;
      if (info.overview) item.description = String(info.overview);
      if (Array.isArray(info.genres) && info.genres.length) {
        const gt = info.genres.map(function (g) { return String((g && g.name) || ""); }).filter(Boolean).join("•");
        if (gt) item.genreTitle = gt;
      }
    }
  } catch (e) {}
  return item;
}

async function loadDetail(link) {
  try {
    const airM = String(link || "").match(/^yingshi-air:tv:(\d+)$/);
    if (airM) return await __ysLoadAiringDetail(airM[1]);

    if (link.startsWith("block://")) {
      const parts = link.replace("block://", "").split("/");
      const [id, mediaType, encodedTitle] = parts;
      const title = decodeURIComponent(encodedTitle);
      
      const endpoint = mediaType === "movie" ? "/movie/" + id : "/tv/" + id;
      
      const response = await Widget.tmdb.get(endpoint, {
        params: { language: "zh-CN" }
      });

      let item = null;
      if (response && response.data) {
        item = response.data;
      } else if (response && (response.title || response.name)) {
        item = response;
      } else {
        throw new Error("无法解析详情响应结构");
      }
      const blockItem = {
        id: id,
        media_type: mediaType,
        title: item.title || item.name,
        poster_path: item.poster_path,
        overview: item.overview,
        vote_average: item.vote_average
      };

      const success = addBlockedItem(blockItem);
      const mediaTypeText = mediaType === "movie" ? "电影" : "剧集";
      const ratingText = item.vote_average ? ` ⭐${item.vote_average.toFixed(1)}` : "";
      
      return {
        videoUrl: "",
        title: success ? "✅ 屏蔽成功" : "ℹ️ 已存在",
        description: success ? 
          `${mediaTypeText}"${title}"${ratingText}已添加到黑名单，将不再在应用中显示。\n\n数据已保存到Widget.storage中，所有榜单都会自动过滤此内容。` : 
          `${mediaTypeText}"${title}"${ratingText}已在黑名单中。`
      };
      
    } else if (link.startsWith("unblock://")) {
      const parts = link.replace("unblock://", "").split("/");
      const [id, mediaType, encodedTitle] = parts;
      const title = decodeURIComponent(encodedTitle);
      
      const success = removeBlockedItem(id, mediaType);
      const mediaTypeText = mediaType === "movie" ? "电影" : "剧集";
      
      return {
        videoUrl: "",
        title: success ? "✅ 取消屏蔽成功" : "❌ 操作失败",
        description: success ? 
          `${mediaTypeText}"${title}"已从黑名单中移除，将重新在应用中显示。\n\nWidget.storage已更新，所有榜单将重新显示此内容。` : 
          `取消屏蔽${mediaTypeText}"${title}"时出现错误。`
      };
    }
    
    return {
      videoUrl: "",
      title: "❌ 无效操作",
      description: "无法识别的操作类型，请使用屏蔽管理器中的功能。"
    };
    
  } catch (error) {
    return {
      videoUrl: "",
      title: "❌ 操作失败", 
      description: `错误信息: ${error.message}`
    };
  }
}

// ===============豆瓣功能函数===============
async function __ysOrig_loadDoubanItemsFromApi(params = {}) {
  const { start, limit } = calculatePagination(params);
  const url = params.url;
  const listIdMatch = params.url.match(/subject_collection\/(\w+)/);
  const referer = listIdMatch ? `https://m.douban.com/subject_collection/${listIdMatch[1]}/` : 'https://m.douban.com/';
  const headers = {
    Referer: referer,
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1",
  };
  // 豆瓣接口偶有短页（start=20&count=20 只回 19 条）：宿主以「返回数<limit」判末页时会提前停，
  // 故按 total 补抓后续窗口凑满 limit（去重），真末页才允许短页。
  const items = [];
  const seenIds = new Set();
  let total = Infinity;
  let cursor = start;
  while (items.length < limit && cursor < total) {
    const need = limit - items.length;
    const apiUrl = `${url}?start=${cursor}&count=${need}&updated_at&items_only=1&for_mobile=1`;
    const response = await Widget.http.get(apiUrl, { headers: headers });
    const data = response.data || {};
    if (typeof data.total === "number") total = data.total;
    const chunk = Array.isArray(data.subject_collection_items) ? data.subject_collection_items : [];
    if (chunk.length === 0) break;
    cursor += chunk.length;
    for (const it of chunk) {
      const key = String(it && it.id);
      if (seenIds.has(key)) continue;
      seenIds.add(key);
      items.push(it);
      if (items.length >= limit) break;
    }
    // cursor 按接口窗口位置推进，chunk 非空即前进，不会死循环
  }
  const processedItems = items.map((item) => {
    let genres = item.genres;
    
    if (!genres || (Array.isArray(genres) && genres.length === 0)) {
        const textToExtract = [
            item.card_subtitle,
            item.description,
            item.abstract
        ].filter(Boolean).join(' ');
        
        if (textToExtract) {
            const extractedGenres = extractGenresFromText(textToExtract);
            if (extractedGenres.length > 0) {
                genres = extractedGenres;
            }
        }
    }
   
    return {
      id: item.id,
      type: "douban",
      subtype: item.subtype,
      title: item.title,
      coverUrl: (item.cover && item.cover.url) || item.cover_url || (item.pic && (item.pic.large || item.pic.normal)),
      description: formatItemDescription({
          description: item.card_subtitle || item.description,
          rating: item.rating?.value,
          releaseDate: item.year || ((item.card_subtitle || "").match(/(\d{4})/) || [])[1]
      }),
      rating: item.rating?.value,
      releaseDate: item.year || ((item.card_subtitle || "").match(/(\d{4})/) || [])[1],
      genreTitle: getDoubanGenreTitles(genres || [], null)
    };
  });
  
  return processedItems;
}

function determineItemType(item, paramType) {
  if (paramType === "movie") return "\u7535\u5f71";
  if (paramType === "tv") return "\u5267\u96c6";
  if (paramType === "subject") {
    if (item.subtype === "movie") return "\u7535\u5f71";
    
    const cardSubtitle = item.card_subtitle || "";
    if (cardSubtitle.includes("\u7535\u5f71")) return "\u7535\u5f71";
    if (cardSubtitle.includes("\u5267\u96c6") || cardSubtitle.includes("\u7535\u89c6\u5267")) return "\u5267\u96c6";
    
    return "\u7efc\u5408";
  }
  return "\u672a\u77e5";
}


function detectItemTypeFromContent(item) {
  const aliases = (item.original_title || item.aka || item.alternate_title || "").toLowerCase();
  if (aliases.includes("\u7535\u5f71\u7248") || aliases.includes("(\u7535\u5f71)") || aliases.includes("movie")) {
    return "movie";
  }
  if (aliases.includes("\u7535\u89c6\u5267\u7248") || aliases.includes("(\u7535\u89c6\u5267)") || aliases.includes("tv") || aliases.includes("series")) {
    return "tv";
  }
  
  const description = (item.card_subtitle || item.description || item.abstract || "").toLowerCase();
  const title = (item.title || "").toLowerCase();
  
  if (description.includes("\u7535\u5f71") && !description.includes("\u7535\u89c6") && !description.includes("\u5267")) {
    return "movie";
  }
  
  if (description.includes("\u7535\u89c6\u5267") || description.includes("\u5267\u96c6") || description.includes("\u96c6\u6570") || 
      description.includes("\u5b63") || description.includes("\u5168") && description.includes("\u96c6")) {
    return "tv";
  }
  
  if (description.includes("\u52a8\u753b") || title.includes("\u52a8\u753b") || 
      description.includes("\u756a\u5267") || description.includes("anime") ||
      description.includes("animation") || aliases.includes("\u52a8\u753b")) {
    
    if (description.includes("\u7535\u5f71") || title.includes("\u7535\u5f71") || 
        description.includes("\u5267\u573a\u7248") || title.includes("\u5267\u573a\u7248")) {
      return "movie";
    }
    
    if (description.includes("\u756a\u5267") || description.includes("\u7b2c") && description.includes("\u5b63") ||
        description.includes("\u96c6") && !description.includes("\u7535\u5f71") ||
        description.includes("tv") || description.includes("series")) {
      return "tv";
    }
    
    return "multi";
  }
  
  if (description.includes("\u5206\u949f") || description.includes("min") || description.includes("\u5c0f\u65f6")) {
    return "movie";
  }
  
  if (title.includes("\u7535\u5f71\u7248")) {
    return "movie";
  }
  if (title.includes("\u7535\u89c6\u5267\u7248") || title.includes("\u5267\u7248")) {
    return "tv";
  }
  
  return null;
}

function detectAndAssignTypePreferences(items) {
  const titleItemsMap = new Map();
  
  for (const item of items) {
    const title = item.title.trim();
    if (!titleItemsMap.has(title)) {
      titleItemsMap.set(title, []);
    }
    titleItemsMap.get(title).push(item);
  }
  
  const multiItemTitles = new Set();
  for (const [title, titleItems] of titleItemsMap.entries()) {
    if (titleItems.length > 1) {
      const hasMultipleTypes = titleItems.some((item, index) => {
        const otherItems = titleItems.filter((_, i) => i !== index);
        const itemType = detectItemTypeFromContent(item);
        return otherItems.some(otherItem => {
          const otherType = detectItemTypeFromContent(otherItem);
          return itemType && otherType && itemType !== otherType;
        });
      });
      
      if (hasMultipleTypes) {
        multiItemTitles.add(title);
      } else {
        multiItemTitles.add(title);
      }
    }
  }
  
  const itemsWithPreferences = [];
  const processedTitles = new Map();
  
  for (const item of items) {
    const title = item.title.trim();
    const isMultiTypeTitle = multiItemTitles.has(title);
    
    let assignedTypePreference = null;
    
    if (isMultiTypeTitle) {
      if (!processedTitles.has(title)) {
        processedTitles.set(title, []);
      }
      
      const sameTitle = processedTitles.get(title);
      const currentCount = sameTitle.length;
      
      if (currentCount === 0) {
        assignedTypePreference = "movie";
      } else if (currentCount === 1) {
        assignedTypePreference = "tv";
      }
      
      sameTitle.push(item.id);
    }
    
    itemsWithPreferences.push({
      ...item,
      isMultiTypeTitle: isMultiTypeTitle,
      assignedTypePreference: assignedTypePreference
    });
  }
  
  return itemsWithPreferences;
}

async function __ysOrig_loadDoubanHotListWithTmdb(params = {}) {
  // 实时热榜为固定 10 条：第二页起返回 [] 让宿主正常判末页，
  // 避免重复返回同一批条目被宿主去重后误判异常。
  if ((parseInt(params.page) || 1) > 1) return [];
  const url = params.url;
  
  const uriMatch = url.match(/uri=([^&]+)/);
  if (!uriMatch) {
    throw new Error("\u65e0\u6cd5\u89e3\u6790\u8c46\u74e3dispatch URL");
  }
  
  const uri = decodeURIComponent(uriMatch[1]);
  const collectionMatch = uri.match(/\/subject_collection\/([^\/]+)/);
  if (!collectionMatch) {
    throw new Error("\u65e0\u6cd5\u4ece URI\u4e2d\u63d0\u53d6collection ID");
  }
  
  const collectionId = collectionMatch[1];

  // 豆瓣热播走自建管道缓存（2027-01-01 用户定：热门缓存到我们这里即可，
  // 不需要触发风控）：管道每日低频抓豆瓣热播剧集 tv_hot / 热映电影
  // movie_showing 并预匹配 TMDB，缓存 catpaw data/douban-hot.json；
  // 模块只拉缓存（raw 优先、jsDelivr 兜底），不直连豆瓣。缓存条目已带
  // tmdbId/海报/评分/集数文案，映射成榜单条目取40；不足40（如新频道
  // 首跑前 movie 仅30）用 TMDB discover 同类热门补尾。缓存拉不到时
  // 返回空榜不回退直连，避免每台设备直连豆瓣触发风控。
  const cacheKind = collectionId === "tv_real_time_hotest" ? "tv"
    : collectionId === "movie_real_time_hotest" ? "movie" : "";
  if (cacheKind && params.type === cacheKind) {
    let cache = null;
    for (const u of ["https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/douban-hot.json",
                     "https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/douban-hot.json"]) {
      try {
        const resp = await Widget.http.get(u, { decodable: true });
        const body = resp && resp.data !== undefined ? resp.data : resp;
        cache = typeof body === "string" ? JSON.parse(body) : body;
        if (cache && typeof cache === "object") break;
      } catch (e) { cache = null; }
    }
    if (!cache) return [];
    const channelItems = cacheKind === "tv" ? (cache.tv || [])
      : ((cache.movie_showing && cache.movie_showing.length) ? cache.movie_showing : (cache.movie || []));
    const seenIds = new Set();
    const items = [];
    for (const raw of channelItems) {
      const tmdbId = Math.floor(Number(raw && (raw.tmdbId || raw.id))) || 0;
      if (!raw || tmdbId <= 0 || seenIds.has(tmdbId)) continue;
      seenIds.add(tmdbId);
      items.push({
        id: tmdbId, type: "tmdb", title: raw.title || "",
        description: [raw.episodeText || "", raw.description || ""].filter(Boolean).join("\n"),
        releaseDate: raw.releaseDate || "",
        backdropPath: raw.backdropPath || "", posterPath: raw.posterPath || "",
        rating: Number(raw.rating) || 0, mediaType: cacheKind,
        genreTitle: String(raw.genreTitle || "").split(",").filter(Boolean).join("•"),
        originalDoubanTitle: raw.title || "", originalDoubanId: raw.doubanId || ""
      });
      if (items.length >= 40) break;
    }
    const noLocalFilter = !params.filter_year && (!params.sort_type || params.sort_type === "default");
    if (items.length >= 40 || !noLocalFilter) return items.slice(0, 40);
    try {
      for (let pg = 1; pg <= 3 && items.length < 40; pg++) {
        const d = await Widget.tmdb.get("discover/" + cacheKind, { params: { language: "zh-CN", sort_by: "popularity.desc", page: pg, "vote_count.gte": 10, include_adult: false } });
        for (const r of (d && d.results) || []) {
          if (!r || !r.id || seenIds.has(r.id) || !r.poster_path) continue;
          seenIds.add(r.id);
          items.push({
            id: r.id, type: "tmdb",
            title: cacheKind === "tv" ? (r.name || r.original_name || "") : (r.title || r.original_title || ""),
            description: r.overview || "",
            releaseDate: cacheKind === "tv" ? (r.first_air_date || "") : (r.release_date || ""),
            backdropPath: r.backdrop_path || "", posterPath: r.poster_path,
            rating: r.vote_average || 0, mediaType: cacheKind,
            genreTitle: (r.genre_ids || []).map(id => mapTmdbGenreIdToChineseName(id)).filter(Boolean).join("•")
          });
          if (items.length >= 40) break;
        }
      }
    } catch (e) { /* 补齐失败保留缓存榜 */ }
    return filterBlockedItems(items).slice(0, 40);
  }

  const apiUrl = `https://m.douban.com/rexxar/api/v2/subject_collection/${collectionId}/items?updated_at&items_only=1&for_mobile=1`;
  const referer = `https://m.douban.com/subject_collection/${collectionId}/`;
  
  const response = await Widget.http.get(apiUrl, {
    headers: {
      Referer: referer,
      "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1",
    },
  });
  
  if (!response.data || !response.data.subject_collection_items) {
    throw new Error("\u83b7\u53d6\u8c46\u74e3\u70ed\u699c\u6570\u636e\u5931\u8d25");
  }
  
  const items = response.data.subject_collection_items;
  
  const processedItems = items.map((item) => {
    let itemType = "multi";
    
    if (params.type === "movie") {
      itemType = "movie";
    } else if (params.type === "tv") {
      itemType = "tv";
    } else if (params.type === "subject") {
      if (item.subtype === "movie") {
        itemType = "movie";
      } else if (item.subtype === "tv") {
        itemType = "tv";
      } else {
        itemType = "multi";
      }
    }
    
    return {
      ...item,
      type: itemType
    };
  });
  
  const processedItemsWithMultiDetection = detectAndAssignTypePreferences(processedItems);

  const imdbItems = await fetchImdbItemsForDouban(processedItemsWithMultiDetection);
  return imdbItems;
}

async function __ysOrig_loadDoubanRecommendMovies(params = {}) {
  return await loadDoubanRecommendItems(params, "movie");
}

async function __ysOrig_loadDoubanRecommendShows(params = {}) {
  return await loadDoubanRecommendItems(params, "tv");
}

async function loadDoubanRecommendItems(params = {}, mediaType = "movie") {
  const { start, limit } = calculatePagination(params);
  const category = params.category || (mediaType === "movie" ? "全部" : "");
  const subType = params.type || "";
  const tags = params.tags || "";
  const encodedTags = encodeURIComponent(tags);
  
  let url;
  if (category === "\u5168\u90e8" || category === "all") {
    url = `https://m.douban.com/rexxar/api/v2/${mediaType}/recommend?refresh=0&start=${start}&count=${limit}&selected_categories=${encodeURIComponent(JSON.stringify(params.selected_categories || {}))}&uncollect=false&score_range=0,10`;
    if (encodedTags) url += `&tags=${encodedTags}`;
    if (params.sort) url += `&sort=${encodeURIComponent(params.sort)}`;
  } else {
    url = `https://m.douban.com/rexxar/api/v2/subject/recent_hot/${mediaType}?start=${start}&count=${limit}&category=${encodeURIComponent(category)}&type=${encodeURIComponent(subType)}`;
  }

  const response = await Widget.http.get(url, {
    headers: {
      Referer: `https://movie.douban.com/explore`,
      "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1",
    },
  });

  const items = (response.data && response.data.subjects) ? response.data.subjects : 
                (response.data && response.data.items ? response.data.items : []);
  
  const mappedItems = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const rating = (item.rating && item.rating.value) || (item.rate ? parseFloat(item.rate) : undefined);
    const releaseYear = item.year || (item.release_date ? item.release_date.substring(0, 4) : undefined);
    const cover = (item.cover && item.cover.url) || (item.pic && item.pic.normal);
    const dynamicDesc = item.card_subtitle || item.description || "";
    
    let genres = item.genres;
    
    if (!genres || (Array.isArray(genres) && genres.length === 0)) {
        const textParts = [];
        if (item.card_subtitle) textParts.push(item.card_subtitle);
        if (item.description) textParts.push(item.description);
        if (item.abstract) textParts.push(item.abstract);
        if (item.intro) textParts.push(item.intro);
        const textToExtract = textParts.join(' ');
        
        if (textToExtract) {
            const extractedGenres = extractGenresFromText(textToExtract);
            if (extractedGenres.length > 0) {
                genres = extractedGenres;
            }
        }
    }

    mappedItems.push({
      id: String(item.id),
      type: "douban",
      subtype: item.subtype,
      title: item.title,
      coverUrl: cover,
      description: formatItemDescription({
        description: dynamicDesc,
        rating: rating,
        releaseDate: releaseYear ? releaseYear + "-01-01" : undefined
      }),
      rating: rating,
      releaseDate: releaseYear ? releaseYear + "-01-01" : undefined,
      genreTitle: getDoubanGenreTitles(genres || [], null)
    });
  }
  
  return mappedItems;
}


async function fetchTmdbDataForDouban(key, mediaType) {
    let searchTypes = [];
    
    if (mediaType === "movie") {
        searchTypes = ["movie"];
    } else if (mediaType === "tv") {
        searchTypes = ["tv"];
    } else if (mediaType === "multi") {
        searchTypes = ["movie", "tv"];
    } else {
        searchTypes = ["movie", "tv"];
    }
    
    const allResults = [];
    
    for (const type of searchTypes) {
        try {
            const tmdbResults = await Widget.tmdb.get(`/search/${type}`, {
                params: {
                    query: key,
                    language: "zh_CN",
                }
            });
            
            if (tmdbResults.results && tmdbResults.results.length > 0) {
                const resultsWithType = tmdbResults.results.map(result => ({
                    ...result,
                    media_type: type
                }));
                allResults.push(...resultsWithType);
            }
        } catch (error) {
        }
    }
    
    return allResults;
}

function calculateSimilarity(str1, str2) {
    const cleanStr1 = str1.toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]/g, '');
    const cleanStr2 = str2.toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]/g, '');
    
    if (cleanStr1 === cleanStr2) return 1.0;
    
    const longer = cleanStr1.length > cleanStr2.length ? cleanStr1 : cleanStr2;
    const shorter = cleanStr1.length > cleanStr2.length ? cleanStr2 : cleanStr1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = getEditDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
}

function getEditDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[str2.length][str1.length];
}

function selectMatches(tmdbResults, originalTitle, originalYear, options = {}) {
    if (tmdbResults.length === 0) return options.returnArray ? [] : null;
    
    const {
        returnArray = false,
        preferredType = null,
        minThreshold = 0.7,
        doubanItem = null
    } = options;
    
    let actualPreferredType = preferredType;
    if (!actualPreferredType && doubanItem) {
        const detectedType = detectItemTypeFromContent(doubanItem);
        if (detectedType) {
            actualPreferredType = detectedType;
        } else if (doubanItem.subtype === "movie") {
            actualPreferredType = "movie";
        } else if (doubanItem.subtype === "tv") {
            actualPreferredType = "tv";
        }
    }
    
    if (!returnArray) {
        if (tmdbResults.length === 1) return tmdbResults[0];
        
        let bestMatch = null;
        let bestScore = 0;
        
        for (const result of tmdbResults) {
            let score = calculateMatchScore(result, originalTitle, originalYear);
            
            if (actualPreferredType && result.media_type === actualPreferredType) {
                score += 1.0;
            }
            
            if (score > bestScore) {
                bestScore = score;
                bestMatch = result;
            }
        }
        
        return bestMatch;
    } else {
        const resultsByType = {};
        for (const result of tmdbResults) {
            const mediaType = result.media_type;
            if (!resultsByType[mediaType]) {
                resultsByType[mediaType] = [];
            }
            resultsByType[mediaType].push(result);
        }
        
        const bestMatches = [];
        for (const [mediaType, results] of Object.entries(resultsByType)) {
            const bestMatch = selectMatches(results, originalTitle, originalYear, { preferredType: mediaType });
            if (bestMatch) {
                const score = calculateMatchScore(bestMatch, originalTitle, originalYear);
                if (score >= minThreshold) {
                    bestMatches.push(bestMatch);
                }
            }
        }
        
        bestMatches.sort((a, b) => {
            const scoreA = calculateMatchScore(a, originalTitle, originalYear);
            const scoreB = calculateMatchScore(b, originalTitle, originalYear);
            return scoreB - scoreA;
        });
        
        return bestMatches;
    }
}

function calculateMatchScore(result, originalTitle, originalYear) {
    const tmdbTitle = result.title || result.name || '';
    const originalName = result.original_title || result.original_name || '';
    
    const titleSimilarity = Math.max(
        calculateSimilarity(originalTitle, tmdbTitle),
        calculateSimilarity(originalTitle, originalName)
    );
    
    let exactMatchBonus = 0;
    if (titleSimilarity >= 0.98) {
        exactMatchBonus = 2.0;
    } else if (titleSimilarity >= 0.9) {
        exactMatchBonus = 1.0;
    }
    
    let yearBonus = 0;
    if (originalYear) {
        const tmdbYear = (result.release_date || result.first_air_date || '').substring(0, 4);
        if (tmdbYear && Math.abs(parseInt(originalYear) - parseInt(tmdbYear)) <= 1) {
            yearBonus = 0.2;
        }
    }
    
    const popularityBonus = Math.min(result.popularity / 10000, 0.05);
    const ratingBonus = Math.min(result.vote_average / 200, 0.025);
    
    return titleSimilarity + exactMatchBonus + yearBonus + popularityBonus + ratingBonus;
}

function generateGenreTitleFromTmdb(tmdbItem, doubanItem) {
    let genres = doubanItem.genres;
    
    if (!genres || (Array.isArray(genres) && genres.length === 0)) {
        const textToExtract = [
            doubanItem.card_subtitle,
            doubanItem.description,
            doubanItem.abstract
        ].filter(Boolean).join(' ');
        
        if (textToExtract) {
            const extractedGenres = extractGenresFromText(textToExtract);
            if (extractedGenres.length > 0) {
                genres = extractedGenres;
            }
        }
    }
    
    if (!genres || (Array.isArray(genres) && genres.length === 0)) {
        if (tmdbItem.genre_ids && tmdbItem.genre_ids.length > 0) {
            genres = tmdbItem.genre_ids.map(id => mapTmdbGenreIdToChineseName(id)).filter(Boolean);
        }
    }
    
    if (!genres || (Array.isArray(genres) && genres.length === 0)) {
        return "";
    }
    
    return getDoubanGenreTitles(genres, determineItemType(doubanItem, doubanItem.type));
}

function mapTmdbGenreIdToChineseName(genreId) {
    const genreMap = {
        28: "\u52a8\u4f5c", 12: "\u5192\u9669", 16: "\u52a8\u753b", 35: "\u559c\u5267", 80: "\u72af\u7f6a",
        99: "\u7eaa\u5f55\u7247", 18: "\u5267\u60c5", 10751: "\u5bb6\u5ead", 14: "\u5947\u5e7b", 36: "\u5386\u53f2",
        27: "\u6050\u6016", 10402: "\u97f3\u4e50", 9648: "\u60ac\u7591", 10749: "\u7231\u60c5", 878: "\u79d1\u5e7b",
        10770: "\u7535\u89c6\u7535\u5f71", 53: "\u60ca\u609a", 10752: "\u6218\u4e89", 37: "\u897f\u90e8",
        
        10759: "\u52a8\u4f5c\u5192\u9669", 16: "\u52a8\u753b", 35: "\u559c\u5267", 80: "\u72af\u7f6a", 99: "\u7eaa\u5f55\u7247",
        18: "\u5267\u60c5", 10751: "\u5bb6\u5ead", 10762: "\u513f\u7ae5", 9648: "\u60ac\u7591", 10763: "\u65b0\u95fb",
        10764: "\u771f\u4eba\u79c0", 10765: "\u79d1\u5e7b\u5947\u5e7b", 10766: "\u80a5\u7682\u5267", 10767: "\u8131\u53e3\u79c0",
        10768: "\u6218\u4e89\u653f\u6cbb", 37: "\u897f\u90e8"
    };
    
    return genreMap[genreId] || null;
}

async function fetchImdbItemsForDouban(scItems) {
    const promises = scItems.map(async (scItem) => {
        const titleNormalizationRules = [
            { pattern: /^\u7f57\u5c0f\u9ed1\u6218\u8bb0/, replacement: '\u7f57\u5c0f\u9ed1\u6218\u8bb0', forceMovieType: true },
            { pattern: /^\u7d2b\u5ddd \u7b2c\u4e8c\u5b63/, replacement: '\u7d2b\u5ddd', forceFirstResult: true },
            { pattern: /^\u5343\u4e0e\u5343\u5bfb/, replacement: '\u5343\u4e0e\u5343\u5bfb', forceMovieType: true },
            { pattern: /^\u54c8\u5c14\u7684\u79fb\u52a8\u57ce\u5821/, replacement: '\u54c8\u5c14\u7684\u79fb\u52a8\u57ce\u5821', forceMovieType: true },
            { pattern: /^\u9b3c\u706d\u4e4b\u5203/, replacement: '\u9b3c\u706d\u4e4b\u5203', forceMovieType: true },
            { pattern: /^\u5929\u6c14\u4e4b\u5b50/, replacement: '\u5929\u6c14\u4e4b\u5b50', forceMovieType: true },
            { pattern: /^\u5742\u672c\u65e5\u5e38 Part 2/, replacement: '\u5742\u672c\u65e5\u5e38' },
            { pattern: /^\u6ca7\u5143\u56fe2 \u5143\u521d\u5c71\u756a\u5916\u7bc7/, replacement: '\u6ca7\u5143\u56fe' },
            { pattern: /^\u82cd\u5170\u8bc02 \u5f71\u4e09\u754c\u7bc7/, replacement: '\u82cd\u5170\u8bc0 \u52a8\u753b\u7248', forceFirstResult: true },
            { pattern: /^\u77f3\u7eaa\u5143 \u7b2c\u56db\u5b63 Part 2/, replacement: '\u77f3\u7eaa\u5143' },
            { pattern: /^\u53cc\u4eba\u72ec\u81ea\u9732\u8425/, replacement: 'ふたりソロキャンプ' },
            { pattern: /^\u5730\u7f1a\u5c11\u5e74\u82b1\u5b50\u541b \u7b2c\u4e8c\u5b63 \u540e\u7bc7/, replacement: '\u5730\u7f1a\u5c11\u5e74\u82b1\u5b50\u541b' },
            { pattern: /^\u66f4\u8863\u4eba\u5076\u5760\u5165\u7231\u6cb3 \u7b2c\u4e8c\u5b63/, replacement: '\u66f4\u8863\u4eba\u5076\u5760\u5165\u7231\u6cb3', forceFirstResult: true },
            { pattern: /^\u574f\u5973\u5b69/, replacement: '\u4e0d\u826f\u5c11\u5973' },
            { pattern: / \u7b2c[^\u5b63]*\u5b63/, replacement: '' },
            { pattern: /^(\u6b4c\u624b|\u5168\u5458\u52a0\u901f\u4e2d)\d{4}$/, replacement: (match, showName) => {
                const showMap = {
                    '\u6b4c\u624b': '\u6211\u662f\u6b4c\u624b',
                    '\u5168\u5458\u52a0\u901f\u4e2d': '\u5168\u5458\u52a0\u901f\u4e2d'
                };
                return showMap[showName] || showName;
            }},
            { pattern: /^\u5954\u8dd1\u5427(?! ?\u5144\u5f1f)/, replacement: '\u5954\u8dd1\u5427\u5144\u5f1f' },
            { pattern: /^(.+?[^0-9])\d+$/, replacement: (match, baseName) => {
                if (/^(\u6b4c\u624b|\u5168\u5458\u52a0\u901f\u4e2d)\d{4}$/.test(match)) {
                    return match;
                }
                return baseName;
            }},
            { pattern: /^([^·]+)·(.*)$/, replacement: (match, part1, part2) => {
                if (part2 && !/^(\u6162\u4eab\u5b63|\u7b2c.*\u5b63)/.test(part2)) {
                    return part1 + part2;
                }
                return part1;
            }}
        ];
        
        let title = scItem.title;
        let forceFirstResult = false;
        let forceMovieType = false;
        for (const rule of titleNormalizationRules) {
            if (rule.pattern.test(title)) {
                if (typeof rule.replacement === 'function') {
                    title = title.replace(rule.pattern, rule.replacement);
                } else {
                    title = title.replace(rule.pattern, rule.replacement);
                }
                if (rule.forceFirstResult) {
                    forceFirstResult = true;
                }
                if (rule.forceMovieType) {
                    forceMovieType = true;
                }
                break;
            }
        }
        
        let year = null;
        if (scItem.year) {
            year = String(scItem.year);
        } else if (scItem.card_subtitle) {
            const yearMatch = scItem.card_subtitle.match(/(\d{4})/);
            if (yearMatch) year = yearMatch[1];
        }

        let searchType = scItem.type;
        
        if (forceMovieType) {
            searchType = "movie";
        } else {
            let detectedType = detectItemTypeFromContent(scItem);
            
            if (scItem.type === "multi") {
                if (detectedType) {
                    searchType = detectedType;
                } else if (scItem.subtype && (scItem.subtype === "movie" || scItem.subtype === "tv")) {
                    searchType = scItem.subtype;
                } else {
                    searchType = "multi";
                }
            }
        }
        
        const tmdbDatas = await fetchTmdbDataForDouban(title, searchType);

        if (tmdbDatas.length !== 0) {
            
            if (scItem.isMultiTypeTitle) {
                const allMatches = selectMatches(tmdbDatas, title, year, { 
                    returnArray: true, 
                    doubanItem: scItem
                });

                return allMatches
                    .filter(match => {
                        return match.poster_path &&
                               match.id &&
                               (match.title || match.name) &&
                               (match.title || match.name).trim().length > 0;
                    })
                    .map(match => ({
                        id: match.id,
                        type: "tmdb",
                        title: match.title ?? match.name,
                        description: match.overview,
                        releaseDate: match.release_date ?? match.first_air_date,
                        backdropPath: match.backdrop_path,
                        posterPath: match.poster_path,
                        rating: match.vote_average,
                        mediaType: match.media_type,
                        genreTitle: generateGenreTitleFromTmdb(match, scItem),
                        originalDoubanTitle: scItem.title,
                        originalDoubanYear: scItem.year,
                        originalDoubanId: scItem.id
                    }));
            } else {
                const bestMatch = forceFirstResult && tmdbDatas.length > 0 ? 
                    tmdbDatas[0] : 
                    selectMatches(tmdbDatas, title, year, { 
                        doubanItem: scItem
                    });
                
                if (bestMatch && bestMatch.poster_path && bestMatch.id && 
                    (bestMatch.title || bestMatch.name) && 
                    (bestMatch.title || bestMatch.name).trim().length > 0) {
                    return {
                        id: bestMatch.id,
                        type: "tmdb",
                        title: bestMatch.title ?? bestMatch.name,
                        description: bestMatch.overview,
                        releaseDate: bestMatch.release_date ?? bestMatch.first_air_date,
                        backdropPath: bestMatch.backdrop_path,
                        posterPath: bestMatch.poster_path,
                        rating: bestMatch.vote_average,
                        mediaType: bestMatch.media_type,
                        genreTitle: generateGenreTitleFromTmdb(bestMatch, scItem),
                        originalDoubanTitle: scItem.title,
                        originalDoubanYear: scItem.year,
                        originalDoubanId: scItem.id
                    };
                }
            }
        }
        return null;
    });

    const results = await Promise.all(promises);
    
    const allItems = [];
    for (const result of results) {
        if (result) {
            if (Array.isArray(result)) {
                allItems.push(...result);
            } else {
                allItems.push(result);
            }
        }
    }
    
    return allItems;
}

async function __ysOrig_loadEnhancedDoubanList(params = {}) {
    const url = params.url;
    
    if (url.includes("douban.com/doulist/")) {
        return loadEnhancedDefaultList(params);
    } 
    else if (url.includes("douban.com/subject_collection/")) {
        return loadEnhancedSubjectCollection(params);
    } 
    else if (url.includes("m.douban.com/doulist/")) {
        const desktopUrl = url.replace("m.douban.com", "www.douban.com");
        return loadEnhancedDefaultList({ ...params, url: desktopUrl });
    }
    else if (url.includes("douban.com/doubanapp/dispatch")) {
        const parsedUrl = parseDoubanAppDispatchUrl(url);
        return __ysOrig_loadEnhancedDoubanList({ ...params, url: parsedUrl });
    }
    
    return [];
}

async function loadEnhancedDefaultList(params = {}) {
    const url = params.url;
    const listId = url.match(/doulist\/(\d+)/)?.[1];
    const page = params.page || 1;
    const count = 25;
    const start = (page - 1) * count;
    if (!listId) return [];

    // 优先走移动端 rexxar 接口：桌面豆列页在未登录请求下常返回 403 登录验证。
    let rexxarTotal = null;
    try {
        const apiUrl = `https://m.douban.com/rexxar/api/v2/doulist/${listId}/items?start=${start}&count=${count}`;
        const apiResp = await Widget.http.get(apiUrl, {
            headers: {
                Referer: `https://m.douban.com/doulist/${listId}/`,
                "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
            },
        });
        const apiData = typeof apiResp.data === "string" ? JSON.parse(apiResp.data) : apiResp.data;
        const apiItems = (apiData && apiData.items) || [];
        rexxarTotal = apiData && typeof apiData.total === "number" ? apiData.total : apiItems.length;
        const subjectItems = [];
        for (const it of apiItems) {
            const uri = String(it.uri || "");
            const itemUrl = String(it.url || "");
            const type = String(it.type || "");
            const isSubject = type === "movie" || type === "tv" || type === "subject" || uri.includes("douban.com/movie/") || uri.includes("douban.com/tv/") || uri.includes("douban.com/subject/") || itemUrl.includes("movie.douban.com/subject/");
            if (!isSubject || !it.title) continue;
            const searchType = type === "tv" || uri.includes("douban.com/tv/") ? "tv" : type === "movie" || uri.includes("douban.com/movie/") ? "movie" : "multi";
            subjectItems.push({
                title: String(it.title).trim().split(" ")[0],
                id: it.target_id || it.id,
                type: searchType,
                subtype: searchType === "multi" ? undefined : searchType,
                cover_url: it.cover_url || "",
                card_subtitle: it.subtitle || "",
                rating: it.rating && typeof it.rating === "object" ? it.rating.value : it.rating,
            });
        }
        if (subjectItems.length > 0) return await fetchImdbItemsForDouban(subjectItems);
    } catch (e) {}

    const pageUrl = `https://www.douban.com/doulist/${listId}/?start=${start}&sort=seq&playable=0&sub_type=`;
    let response;
    try {
        response = await Widget.http.get(pageUrl, {
            headers: {
                Referer: `https://movie.douban.com/explore`,
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            },
        });
    } catch (e) {
        if (rexxarTotal !== null && rexxarTotal > 0) throw new Error("该豆列未包含可识别的影视条目，或豆瓣页面需要登录验证");
        throw new Error("豆瓣豆列页面被登录验证拦截，暂时无法抓取；请确认豆列为公开影视豆列");
    }
    const htmlText = typeof response.data === "string" ? response.data : "";
    const blocked = response.statusCode === 403 || htmlText.includes("error code: 008") || htmlText.includes("accounts.douban.com/passport/login");
    if (blocked) {
        if (rexxarTotal !== null && rexxarTotal > 0) throw new Error("该豆列未包含可识别的影视条目，或豆瓣页面需要登录验证");
        throw new Error("豆瓣豆列页面被登录验证拦截，暂时无法抓取；请确认豆列为公开影视豆列");
    }

    const $doulist = Widget.html.load(response.data);
    let doubanItems = [];
    $doulist(".doulist-item .title a").each(function () {
        const text = $doulist(this).text() || "";
        const chineseTitle = text.trim().split(' ')[0];
        if (chineseTitle) {
            doubanItems.push({ title: chineseTitle, type: "multi" });
        }
    });

    return await fetchImdbItemsForDouban(doubanItems);
}

async function loadEnhancedItemsFromApi(params = {}) {
    const url = params.url;
    const listId = params.url.match(/subject_collection\/(\w+)/)?.[1];
    const response = await Widget.http.get(url, {
        headers: {
            Referer: `https://m.douban.com/subject_collection/${listId}/`,
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        },
    });

    const scItems = response.data.subject_collection_items;
    return await fetchImdbItemsForDouban(scItems);
}

async function loadEnhancedSubjectCollection(params = {}) {
    const listId = params.url.match(/subject_collection\/(\w+)/)?.[1];
    const page = params.page || 1;
    const count = 40;
    const start = (page - 1) * count;
    
    let pageUrl = `https://m.douban.com/rexxar/api/v2/subject_collection/${listId}/items?start=${start}&count=${count}&updated_at&items_only=1&type_tag&for_mobile=1`;
    if (params.type) {
        pageUrl += `&type=${params.type}`;
    }
    
    return await loadEnhancedItemsFromApi({ ...params, url: pageUrl });
}

//===============IMDB功能函数（修复版 v1.3.7）===============
// 根因：imdb.com 榜单页已启用 AWS WAF JS 挑战（HTTP 202 + challenge.js），
// Widget.http 无法执行挑战脚本，ld+json 与 DOM 兜底均拿不到数据。
// 修复：Top250 榜单改用 IMDb 官方数据集（title.ratings + title.basics，
// 2026-12-07 按官方加权公式计算：电影 m=25000 票、剧集 m=5000 票，
// 电影排除纪录片）内嵌名单，运行时经 TMDB find/{imdb_id} 富集中文名/海报/类型，
// 评分显示 IMDb 评分。自定义片单页仍尝试抓取，被 WAF 拦截时给出可读错误；
// 热门榜（moviemeter/tvmeter）以 TMDB trending 兜底。
const IMDB_TOP250_MOVIES = [["tt0111161", 9.3, "1994", "The Shawshank Redemption", "Drama"],
["tt0068646", 9.2, "1972", "The Godfather", "Crime,Drama"],
["tt0468569", 9.1, "2008", "The Dark Knight", "Crime,Thriller"],
["tt0167260", 9.0, "2003", "The Lord of the Rings: The Return of the King", "Adventure,Drama,Fantasy"],
["tt0108052", 9.0, "1993", "Schindler's List", "Biography,Drama,History"],
["tt0071562", 9.0, "1974", "The Godfather Part II", "Crime,Drama"],
["tt0050083", 9.0, "1957", "12 Angry Men", "Crime,Drama"],
["tt0120737", 8.9, "2001", "The Lord of the Rings: The Fellowship of the Ring", "Adventure,Drama,Fantasy"],
["tt1375666", 8.8, "2010", "Inception", "Adventure,Sci-Fi,Thriller"],
["tt0137523", 8.8, "1999", "Fight Club", "Crime,Drama,Thriller"],
["tt0109830", 8.8, "1994", "Forrest Gump", "Drama,Romance"],
["tt0110912", 8.8, "1994", "Pulp Fiction", "Crime,Drama"],
["tt0167261", 8.8, "2002", "The Lord of the Rings: The Two Towers", "Adventure,Drama,Fantasy"],
["tt0060196", 8.8, "1966", "The Good, the Bad and the Ugly", "Adventure,Drama,Western"],
["tt0816692", 8.7, "2014", "Interstellar", "Adventure,Sci-Fi"],
["tt0133093", 8.7, "1999", "The Matrix", "Action,Sci-Fi"],
["tt0080684", 8.7, "1980", "Star Wars: Episode V - The Empire Strikes Back", "Adventure,Fantasy,Sci-Fi"],
["tt0099685", 8.7, "1990", "GoodFellas", "Biography,Crime,Drama"],
["tt0114369", 8.6, "1995", "Seven", "Crime,Drama,Mystery"],
["tt0102926", 8.6, "1991", "The Silence of the Lambs", "Crime,Drama,Horror"],
["tt0120815", 8.6, "1998", "Saving Private Ryan", "Drama,War"],
["tt0076759", 8.6, "1977", "Star Wars: Episode IV - A New Hope", "Action,Adventure,Fantasy"],
["tt0120689", 8.6, "1999", "The Green Mile", "Crime,Drama,Fantasy"],
["tt0103064", 8.6, "1991", "Terminator 2: Judgment Day", "Action,Adventure,Sci-Fi"],
["tt0073486", 8.6, "1975", "One Flew Over the Cuckoo's Nest", "Drama"],
["tt0245429", 8.6, "2001", "Spirited Away", "Adventure,Animation,Family"],
["tt0317248", 8.6, "2002", "City of God", "Crime,Drama"],
["tt0118799", 8.6, "1997", "Life Is Beautiful", "Comedy,Drama,Romance"],
["tt0038650", 8.6, "1946", "It's a Wonderful Life", "Drama,Family,Fantasy"],
["tt0047478", 8.6, "1954", "Seven Samurai", "Action,Drama"],
["tt1853728", 8.5, "2012", "Django Unchained", "Drama,Western"],
["tt0172495", 8.5, "2000", "Gladiator", "Action,Adventure,Drama"],
["tt0482571", 8.5, "2006", "The Prestige", "Drama,Mystery,Sci-Fi"],
["tt0407887", 8.5, "2006", "The Departed", "Crime,Drama,Thriller"],
["tt0088763", 8.5, "1985", "Back to the Future", "Adventure,Comedy,Sci-Fi"],
["tt0110413", 8.5, "1994", "Léon: The Professional", "Action,Crime,Drama"],
["tt0120586", 8.5, "1998", "American History X", "Crime,Drama"],
["tt0110357", 8.5, "1994", "The Lion King", "Adventure,Animation,Drama"],
["tt0114814", 8.5, "1995", "The Usual Suspects", "Crime,Drama,Mystery"],
["tt6751668", 8.5, "2019", "Parasite", "Drama,Thriller"],
["tt2582802", 8.5, "2014", "Whiplash", "Drama,Music"],
["tt1675434", 8.5, "2011", "The Intouchables", "Comedy,Drama"],
["tt0253474", 8.5, "2002", "The Pianist", "Biography,Drama,Music"],
["tt0054215", 8.5, "1960", "Psycho", "Drama,Horror,Mystery"],
["tt15097216", 8.6, "2021", "Jai Bhim", "Crime,Drama"],
["tt0034583", 8.5, "1942", "Casablanca", "Drama,Romance,War"],
["tt9362722", 8.5, "2023", "Spider-Man: Across the Spider-Verse", "Action,Adventure,Animation"],
["tt0095327", 8.5, "1988", "Grave of the Fireflies", "Animation,Drama,War"],
["tt0064116", 8.5, "1968", "Once Upon a Time in the West", "Drama,Western"],
["tt23849204", 8.6, "2023", "12th Fail", "Biography,Drama"],
["tt0095765", 8.5, "1988", "Cinema Paradiso", "Drama,Romance"],
["tt1345836", 8.4, "2012", "The Dark Knight Rises", "Crime,Thriller"],
["tt0361748", 8.4, "2009", "Inglourious Basterds", "Drama,War"],
["tt0027977", 8.5, "1936", "Modern Times", "Comedy,Drama,Romance"],
["tt28089784", 8.7, "2026", "Punjab '95", "Biography,Crime,Drama"],
["tt4154796", 8.4, "2019", "Avengers: Endgame", "Action,Adventure,Sci-Fi"],
["tt0209144", 8.4, "2000", "Memento", "Mystery,Thriller"],
["tt4154756", 8.4, "2018", "Avengers: Infinity War", "Action,Adventure,Sci-Fi"],
["tt0910970", 8.4, "2008", "WALL·E", "Adventure,Animation,Family"],
["tt0119217", 8.4, "1997", "Good Will Hunting", "Drama,Romance"],
["tt0081505", 8.4, "1980", "The Shining", "Drama,Horror"],
["tt0252487", 9.1, "1975", "The Chaos Class", "Comedy"],
["tt0082971", 8.4, "1981", "Raiders of the Lost Ark", "Adventure"],
["tt0078748", 8.4, "1979", "Alien", "Horror,Sci-Fi"],
["tt0090605", 8.4, "1986", "Aliens", "Action,Adventure,Horror"],
["tt4633694", 8.4, "2018", "Spider-Man: Into the Spider-Verse", "Action,Adventure,Animation"],
["tt15239678", 8.4, "2024", "Dune: Part Two", "Action,Adventure,Drama"],
["tt0078788", 8.4, "1979", "Apocalypse Now", "Drama,Mystery,War"],
["tt2380307", 8.4, "2017", "Coco", "Adventure,Animation,Drama"],
["tt10189514", 8.6, "2020", "Soorarai Pottru", "Drama"],
["tt0021749", 8.5, "1931", "City Lights", "Comedy,Drama,Romance"],
["tt10811166", 8.4, "2022", "The Kashmir Files", "Drama"],
["tt0047396", 8.4, "1954", "Rear Window", "Drama,Mystery,Thriller"],
["tt1187043", 8.4, "2009", "3 Idiots", "Comedy,Drama"],
["tt0086879", 8.4, "1984", "Amadeus", "Biography,Drama,Music"],
["tt0405094", 8.4, "2006", "The Lives of Others", "Drama,Mystery,Thriller"],
["tt5311514", 8.4, "2016", "Your Name.", "Animation,Drama,Fantasy"],
["tt45368240", 8.7, "2026", "You Can See Everything", "Biography,Comedy,Crime"],
["tt7286456", 8.3, "2019", "Joker", "Drama,Thriller"],
["tt0043014", 8.4, "1950", "Sunset Boulevard", "Drama,Film-Noir"],
["tt0032553", 8.4, "1940", "The Great Dictator", "Comedy,Drama,War"],
["tt0169547", 8.3, "1999", "American Beauty", "Drama"],
["tt1049413", 8.3, "2009", "Up", "Adventure,Animation,Comedy"],
["tt0086190", 8.3, "1983", "Star Wars: Episode VI - Return of the Jedi", "Action,Adventure,Fantasy"],
["tt0114709", 8.3, "1995", "Toy Story", "Adventure,Animation,Comedy"],
["tt0338013", 8.3, "2004", "Eternal Sunshine of the Spotless Mind", "Drama,Romance,Sci-Fi"],
["tt0112573", 8.3, "1995", "Braveheart", "Drama,War"],
["tt0050825", 8.4, "1957", "Paths of Glory", "Drama,War"],
["tt0056058", 8.6, "1962", "Harakiri", "Drama,Mystery"],
["tt0086250", 8.3, "1983", "Scarface", "Crime,Drama"],
["tt0435761", 8.3, "2010", "Toy Story 3", "Adventure,Animation,Comedy"],
["tt0180093", 8.3, "2000", "Requiem for a Dream", "Drama"],
["tt6019206", 8.7, "2004", "Kill Bill: The Whole Bloody Affair", "Action,Crime,Thriller"],
["tt0113277", 8.3, "1995", "Heat", "Action,Crime,Drama"],
["tt0062622", 8.3, "1968", "2001: A Space Odyssey", "Adventure,Sci-Fi"],
["tt0364569", 8.3, "2003", "Oldboy", "Action,Drama,Mystery"],
["tt33764258", 8.3, "2026", "The Odyssey", "Action,Adventure,Drama"],
["tt0057012", 8.3, "1964", "Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb", "Comedy,War"],
["tt0119698", 8.3, "1997", "Princess Mononoke", "Adventure,Animation,Fantasy"],
["tt2106476", 8.3, "2012", "The Hunt", "Drama"],
["tt0087843", 8.3, "1984", "Once Upon a Time in America", "Crime,Drama"],
["tt0051201", 8.4, "1957", "Witness for the Prosecution", "Crime,Drama,Mystery"],
["tt0056172", 8.3, "1962", "Lawrence of Arabia", "Adventure,Biography,Drama"],
["tt0082096", 8.3, "1981", "Das Boot", "Drama,War"],
["tt0045152", 8.3, "1952", "Singin' in the Rain", "Comedy,Musical,Romance"],
["tt1832382", 8.3, "2011", "A Separation", "Drama"],
["tt33175825", 8.9, "2024", "Attack on Titan: The Last Attack", "Action,Adventure,Animation"],
["tt1255953", 8.3, "2010", "Incendies", "Drama,Mystery,War"],
["tt0993846", 8.2, "2013", "The Wolf of Wall Street", "Biography,Comedy,Crime"],
["tt0372784", 8.2, "2005", "Batman Begins", "Crime"],
["tt1130884", 8.2, "2010", "Shutter Island", "Mystery,Thriller"],
["tt5074352", 8.3, "2016", "Dangal", "Action,Biography,Drama"],
["tt0120382", 8.2, "1998", "The Truman Show", "Comedy,Drama"],
["tt0266697", 8.2, "2003", "Kill Bill: Vol. 1", "Action,Crime,Thriller"],
["tt0986264", 8.3, "2007", "Like Stars on Earth", "Drama,Family"],
["tt0266543", 8.2, "2003", "Finding Nemo", "Adventure,Animation,Comedy"],
["tt0477348", 8.2, "2007", "No Country for Old Men", "Crime,Drama,Thriller"],
["tt0107290", 8.2, "1993", "Jurassic Park", "Adventure,Sci-Fi"],
["tt0105236", 8.2, "1992", "Reservoir Dogs", "Crime,Drama,Thriller"],
["tt0167404", 8.2, "1999", "The Sixth Sense", "Drama,Mystery,Thriller"],
["tt15398776", 8.2, "2023", "Oppenheimer", "Biography,Drama,History"],
["tt0268978", 8.2, "2001", "A Beautiful Mind", "Biography,Drama,Mystery"],
["tt0075314", 8.2, "1976", "Taxi Driver", "Crime,Drama"],
["tt0095016", 8.2, "1988", "Die Hard", "Action,Thriller"],
["tt8267604", 8.4, "2018", "Capernaum", "Drama"],
["tt0208092", 8.2, "2000", "Snatch", "Comedy,Crime"],
["tt0053604", 8.3, "1960", "The Apartment", "Comedy,Drama,Romance"],
["tt1392214", 8.2, "2013", "Prisoners", "Crime,Drama,Mystery"],
["tt0066921", 8.2, "1971", "A Clockwork Orange", "Crime,Sci-Fi"],
["tt1745960", 8.2, "2022", "Top Gun: Maverick", "Action,Drama"],
["tt0097576", 8.2, "1989", "Indiana Jones and the Last Crusade", "Adventure"],
["tt0093058", 8.2, "1987", "Full Metal Jacket", "Drama,War"],
["tt0211915", 8.2, "2001", "Amélie", "Comedy,Romance"],
["tt20850406", 8.5, "2022", "Sita Ramam", "Action,Drama,Musical"],
["tt8579674", 8.2, "2019", "1917", "Drama,War"],
["tt0457430", 8.2, "2006", "Pan's Labyrinth", "Drama,Fantasy,War"],
["tt0469494", 8.2, "2007", "There Will Be Blood", "Drama"],
["tt6966692", 8.2, "2018", "Green Book", "Biography,Comedy,Drama"],
["tt0119488", 8.2, "1997", "L.A. Confidential", "Crime,Drama,Mystery"],
["tt0112641", 8.2, "1995", "Casino", "Crime,Drama"],
["tt12042730", 8.2, "2026", "Project Hail Mary", "Adventure,Comedy,Sci-Fi"],
["tt0084787", 8.2, "1982", "The Thing", "Horror,Mystery,Sci-Fi"],
["tt9263550", 8.6, "2022", "Rocketry: The Nambi Effect", "Biography,Drama"],
["tt0347149", 8.2, "2004", "Howl's Moving Castle", "Adventure,Animation,Family"],
["tt0022100", 8.3, "1931", "M", "Crime,Mystery,Thriller"],
["tt0036775", 8.3, "1944", "Double Indemnity", "Crime,Drama,Film-Noir"],
["tt0033467", 8.2, "1941", "Citizen Kane", "Drama,Mystery"],
["tt0105695", 8.2, "1992", "Unforgiven", "Drama,Western"],
["tt0052357", 8.2, "1958", "Vertigo", "Mystery,Romance,Thriller"],
["tt0363163", 8.2, "2004", "Downfall", "Biography,Drama,History"],
["tt0053125", 8.2, "1959", "North by Northwest", "Action,Adventure,Drama"],
["tt0031381", 8.2, "1939", "Gone with the Wind", "Drama,Romance,War"],
["tt0056592", 8.2, "1962", "To Kill a Mockingbird", "Crime,Drama"],
["tt0053291", 8.2, "1959", "Some Like It Hot", "Comedy,Music,Romance"],
["tt0070735", 8.2, "1973", "The Sting", "Comedy,Crime,Drama"],
["tt0059578", 8.2, "1965", "For a Few Dollars More", "Drama,Western"],
["tt8503618", 8.3, "2020", "Hamilton", "Biography,Drama,History"],
["tt0080678", 8.2, "1980", "The Elephant Man", "Biography,Drama"],
["tt8110330", 8.3, "2020", "Dil Bechara", "Comedy,Drama,Romance"],
["tt0057115", 8.2, "1963", "The Great Escape", "Adventure,Drama,Thriller"],
["tt10272386", 8.2, "2020", "The Father", "Drama,Mystery"],
["tt1305806", 8.2, "2009", "The Secret in Their Eyes", "Drama,Mystery,Romance"],
["tt4729430", 8.2, "2019", "Klaus", "Adventure,Animation,Comedy"],
["tt0091251", 8.3, "1985", "Come and See", "Drama,Thriller,War"],
["tt0325980", 8.1, "2003", "Pirates of the Caribbean: The Curse of the Black Pearl", "Action,Adventure,Fantasy"],
["tt0264464", 8.1, "2002", "Catch Me If You Can", "Biography,Crime,Drama"],
["tt0434409", 8.1, "2005", "V for Vendetta", "Action,Drama,Sci-Fi"],
["tt1392190", 8.1, "2015", "Mad Max: Fury Road", "Action,Adventure,Sci-Fi"],
["tt2267998", 8.1, "2014", "Gone Girl", "Drama,Mystery,Thriller"],
["tt0198781", 8.1, "2001", "Monsters, Inc.", "Adventure,Animation,Comedy"],
["tt10872600", 8.1, "2021", "Spider-Man: No Way Home", "Action,Adventure,Fantasy"],
["tt1201607", 8.1, "2011", "Harry Potter and the Deathly Hallows: Part 2", "Adventure,Family,Fantasy"],
["tt0088247", 8.1, "1984", "The Terminator", "Action,Adventure,Sci-Fi"],
["tt2278388", 8.1, "2014", "The Grand Budapest Hotel", "Comedy,Drama"],
["tt0382932", 8.1, "2007", "Ratatouille", "Adventure,Animation,Comedy"],
["tt3315342", 8.1, "2017", "Logan", "Action,Drama,Sci-Fi"],
["tt2096673", 8.1, "2015", "Inside Out", "Adventure,Animation,Comedy"],
["tt0118715", 8.1, "1998", "The Big Lebowski", "Comedy,Crime"],
["tt0892769", 8.1, "2010", "How to Train Your Dragon", "Action,Adventure,Animation"],
["tt0083658", 8.1, "1982", "Blade Runner", "Action,Drama,Sci-Fi"],
["tt1205489", 8.1, "2008", "Gran Torino", "Drama"],
["tt0017136", 8.2, "1927", "Metropolis", "Drama,Sci-Fi"],
["tt0116282", 8.1, "1996", "Fargo", "Crime,Drama,Thriller"],
["tt2024544", 8.1, "2013", "12 Years a Slave", "Biography,Drama,History"],
["tt0117951", 8.1, "1996", "Trainspotting", "Crime,Drama"],
["tt0405159", 8.1, "2004", "Million Dollar Baby", "Drama,Sport"],
["tt0073195", 8.1, "1975", "Jaws", "Adventure,Drama,Horror"],
["tt0040522", 8.2, "1948", "Bicycle Thieves", "Drama"],
["tt0075148", 8.1, "1976", "Rocky", "Drama,Sport"],
["tt2119532", 8.1, "2016", "Hacksaw Ridge", "Biography,Drama,History"],
["tt7466810", 8.6, "2022", "777 Charlie", "Adventure,Comedy,Drama"],
["tt0097165", 8.1, "1989", "Dead Poets Society", "Comedy,Drama"],
["tt0120735", 8.1, "1998", "Lock, Stock and Two Smoking Barrels", "Comedy,Crime"],
["tt5027774", 8.1, "2017", "Three Billboards Outside Ebbing, Missouri", "Comedy,Crime,Drama"],
["tt0071853", 8.1, "1975", "Monty Python and the Holy Grail", "Adventure,Comedy,Fantasy"],
["tt1950186", 8.1, "2019", "Ford v Ferrari", "Action,Biography,Drama"],
["tt1979320", 8.1, "2013", "Rush", "Biography,Drama,Sport"],
["tt1895587", 8.1, "2015", "Spotlight", "Biography,Crime,Drama"],
["tt1291584", 8.1, "2011", "Warrior", "Action,Drama,Sport"],
["tt1454029", 8.1, "2011", "The Help", "Drama"],
["tt0044741", 8.3, "1952", "Ikiru", "Drama"],
["tt10698680", 8.2, "2022", "K.G.F: Chapter 2", "Action,Crime,Drama"],
["tt0057565", 8.4, "1963", "High and Low", "Crime,Drama,Mystery"],
["tt0070047", 8.1, "1973", "The Exorcist", "Horror"],
["tt0092005", 8.1, "1986", "Stand by Me", "Adventure,Drama"],
["tt3170832", 8.1, "2015", "Room", "Drama,Thriller"],
["tt0032138", 8.1, "1939", "The Wizard of Oz", "Adventure,Family,Fantasy"],
["tt0096283", 8.1, "1988", "My Neighbor Totoro", "Adventure,Animation,Family"],
["tt0055031", 8.3, "1961", "Judgment at Nuremberg", "Drama,History,War"],
["tt0081398", 8.1, "1980", "Raging Bull", "Biography,Drama,Sport"],
["tt0395169", 8.1, "2004", "Hotel Rwanda", "Biography,Drama,History"],
["tt0089881", 8.2, "1985", "Ran", "Action,Drama,War"],
["tt0077416", 8.1, "1978", "The Deer Hunter", "Drama,War"],
["tt0112471", 8.1, "1995", "Before Sunrise", "Comedy,Drama,Romance"],
["tt33014583", 8.2, "2025", "Dhurandhar", "Action,Crime,Thriller"],
["tt5323662", 8.2, "2016", "A Silent Voice: The Movie", "Animation,Drama"],
["tt0071315", 8.1, "1974", "Chinatown", "Drama,Mystery,Thriller"],
["tt0042192", 8.2, "1950", "All About Eve", "Drama"],
["tt1028532", 8.1, "2009", "Hachi: A Dog's Tale", "Biography,Drama,Family"],
["tt0012349", 8.2, "1921", "The Kid", "Comedy,Drama,Family"],
["tt0055630", 8.2, "1961", "Yojimbo", "Action,Drama,Thriller"],
["tt9179430", 8.3, "2022", "Vikram", "Action,Crime,Mystery"],
["tt0040897", 8.2, "1948", "The Treasure of the Sierra Madre", "Adventure,Drama,Western"],
["tt32820897", 8.3, "2025", "Demon Slayer: Kimetsu No Yaiba Infinity Castle", "Action,Adventure,Animation"],
["tt0381681", 8.1, "2004", "Before Sunset", "Drama,Romance"],
["tt4849438", 8.2, "2017", "Baahubali 2: The Conclusion", "Action,Drama"],
["tt10295212", 8.2, "2021", "Shershaah", "Action,Biography,Drama"],
["tt0059742", 8.1, "1965", "The Sound of Music", "Biography,Drama,Family"],
["tt26548265", 8.3, "2024", "Maharaja", "Action,Crime,Drama"],
["tt0353969", 8.1, "2003", "Memories of Murder", "Crime,Drama,Mystery"],
["tt0052618", 8.1, "1959", "Ben-Hur", "Adventure,Drama"],
["tt0129167", 8.1, "1999", "The Iron Giant", "Action,Adventure,Animation"],
["tt0050212", 8.1, "1957", "The Bridge on the River Kwai", "Adventure,Drama,War"],
["tt5354160", 8.8, "2016", "Mirror Game", "Crime,Mystery,Thriller"],
["tt29623480", 8.1, "2024", "The Wild Robot", "Adventure,Animation,Family"],
["tt3011894", 8.1, "2014", "Wild Tales", "Comedy,Drama,Thriller"],
["tt34365591", 8.5, "2024", "Mahavatar Narsimha", "Action,Animation,Drama"],
["tt0113247", 8.1, "1995", "La haine", "Crime,Drama"],
["tt8108198", 8.2, "2018", "Andhadhun", "Comedy,Crime,Mystery"],
["tt2338151", 8.1, "2014", "PK", "Comedy,Drama,Musical"],
["tt1954470", 8.2, "2012", "Gangs of Wasseypur", "Action,Comedy,Crime"],
["tt0050976", 8.1, "1957", "The Seventh Seal", "Drama,Fantasy"],
["tt0848228", 8.0, "2012", "The Avengers", "Action,Sci-Fi"],
["tt0072684", 8.1, "1975", "Barry Lyndon", "Adventure,Drama,War"],
["tt4016934", 8.1, "2016", "The Handmaiden", "Drama,Romance,Thriller"],
["tt4430212", 8.2, "2015", "Drishyam", "Crime,Drama,Mystery"],
["tt0120338", 8.0, "1997", "Titanic", "Drama,Romance"],
["tt31514146", 8.3, "2025", "I Swear", "Biography,Drama"],
["tt2015381", 8.0, "2014", "Guardians of the Galaxy", "Action,Adventure,Comedy"],
["tt0046912", 8.1, "1954", "Dial M for Murder", "Crime,Drama,Mystery"]];
const IMDB_TOP250_TV = [["tt0903747", 9.5, "2008", "Breaking Bad", "Crime,Drama,Thriller"],
["tt0185906", 9.4, "2001", "Band of Brothers", "Action,Drama,History"],
["tt0795176", 9.4, "2006", "Planet Earth", "Documentary,Family"],
["tt5491994", 9.4, "2016", "Planet Earth II", "Documentary,Family"],
["tt7366338", 9.3, "2019", "Chernobyl", "Drama,History,Thriller"],
["tt0417299", 9.3, "2005", "Avatar: The Last Airbender", "Action,Adventure,Animation"],
["tt0306414", 9.3, "2002", "The Wire", "Crime,Drama,Thriller"],
["tt0944947", 9.2, "2011", "Game of Thrones", "Drama,Fantasy"],
["tt0141842", 9.2, "1999", "The Sopranos", "Crime,Drama"],
["tt12392504", 9.2, "2020", "Scam 1992: The Harshad Mehta Story", "Biography,Crime,Drama"],
["tt2395695", 9.2, "2014", "Cosmos: A Spacetime Odyssey", "Documentary,Family"],
["tt6769208", 9.3, "2017", "Blue Planet II", "Documentary,Family"],
["tt0081846", 9.3, "1980", "Cosmos", "Documentary"],
["tt2560140", 9.1, "2013", "Attack on Titan", "Action,Adventure,Animation"],
["tt30263074", 9.2, "2023", "Sapne Vs Everyone", "Drama"],
["tt14392248", 9.1, "2021", "Aspirants", "Drama"],
["tt1355642", 9.1, "2009", "Fullmetal Alchemist: Brotherhood", "Action,Adventure,Animation"],
["tt9253866", 9.2, "2019", "Our Planet", "Documentary,Family"],
["tt7678620", 9.2, "2018", "Bluey", "Animation,Comedy,Family"],
["tt38268282", 9.3, "2026", "Steel Ball Run: JoJo's Bizarre Adventure", "Action,Adventure,Animation"],
["tt1475582", 9.0, "2010", "Sherlock", "Crime,Drama,Mystery"],
["tt3032476", 9.0, "2015", "Better Call Saul", "Crime,Drama"],
["tt0386676", 9.0, "2005", "The Office", "Comedy"],
["tt2861424", 9.0, "2013", "Rick and Morty", "Adventure,Animation,Comedy"],
["tt11126994", 9.0, "2021", "Arcane", "Action,Adventure,Animation"],
["tt0388629", 9.0, "1999", "One Piece", "Action,Adventure,Animation"],
["tt5622316", 9.1, "2017", "The Chosen", "Biography,Drama,History"],
["tt2098220", 9.0, "2011", "Hunter X Hunter", "Action,Adventure,Animation"],
["tt8420184", 9.0, "2020", "The Last Dance", "Biography,Documentary,History"],
["tt0071075", 9.2, "1973", "The World at War", "Documentary,History,War"],
["tt33043892", 9.0, "2025", "Dexter: Resurrection", "Crime,Drama,Mystery"],
["tt0103359", 9.0, "1992", "Batman: The Animated Series", "Action,Adventure,Animation"],
["tt12004706", 9.0, "2020", "Panchayat", "Comedy,Drama"],
["tt14986406", 9.0, "2022", "Bleach: Thousand-Year Blood War", "Action,Adventure,Animation"],
["tt0052520", 9.0, "1959", "The Twilight Zone", "Drama,Fantasy,Horror"],
["tt1533395", 9.1, "2009", "Life", "Documentary"],
["tt1831164", 9.0, "2011", "Leyla and Mecnun", "Adventure,Comedy,Drama"],
["tt9432978", 9.0, "2019", "Kota Factory", "Comedy,Drama"],
["tt10541088", 9.0, "2021", "Clarkson's Farm", "Comedy,Documentary,Reality-TV"],
["tt4742876", 9.0, "2015", "TVF Pitchers", "Comedy,Drama"],
["tt0877057", 8.9, "2006", "Death Note", "Animation,Crime,Drama"],
["tt28227737", 9.0, "2023", "Sandeep Bhaiya", "Drama"],
["tt0303461", 8.9, "2002", "Firefly", "Adventure,Sci-Fi"],
["tt0081912", 9.0, "1981", "Only Fools and Horses", "Comedy"],
["tt1877514", 9.1, "2017", "The Vietnam War", "Documentary,History,War"],
["tt1865718", 8.9, "2012", "Gravity Falls", "Adventure,Animation,Comedy"],
["tt31938062", 8.9, "2025", "The Pitt", "Drama"],
["tt0213338", 8.9, "1998", "Cowboy Bebop", "Action,Adventure,Animation"],
["tt10233448", 8.9, "2019", "Vinland Saga", "Action,Adventure,Animation"],
["tt0296310", 9.0, "2001", "The Blue Planet", "Documentary,Family"],
["tt0200276", 8.9, "1999", "The West Wing", "Drama"],
["tt26471411", 9.0, "2025", "When Life Gives You Tangerines", "Drama,History,Romance"],
["tt22248376", 8.9, "2023", "Frieren: Beyond Journey's End", "Adventure,Animation,Comedy"],
["tt0108778", 8.8, "1994", "Friends", "Comedy,Romance"],
["tt2356777", 8.8, "2014", "True Detective", "Crime,Drama,Mystery"],
["tt2092588", 9.0, "2011", "Frozen Planet", "Documentary,Family"],
["tt2802850", 8.8, "2014", "Fargo", "Crime,Drama,Thriller"],
["tt0098904", 8.8, "1989", "Seinfeld", "Comedy"],
["tt7660850", 8.8, "2018", "Succession", "Comedy,Drama"],
["tt4202274", 9.1, "2011", "The Filthy Frank Show", "Comedy,Short"],
["tt13675832", 9.0, "2021", "As If", "Comedy"],
["tt0472954", 8.8, "2005", "It's Always Sunny in Philadelphia", "Comedy"],
["tt3398228", 8.8, "2014", "BoJack Horseman", "Animation,Comedy,Drama"],
["tt0214341", 8.8, "1996", "Dragon Ball Z", "Action,Adventure,Animation"],
["tt7920978", 8.9, "2018", "Persona", "Crime,Drama,Mystery"],
["tt0264235", 8.8, "2000", "Curb Your Enthusiasm", "Comedy"],
["tt1806234", 9.0, "2011", "Human Planet", "Documentary"],
["tt7137906", 8.8, "2019", "When They See Us", "Biography,Crime,Drama"],
["tt4934214", 9.0, "2015", "Taskmaster", "Comedy,Game-Show"],
["tt2297757", 8.9, "2013", "Nathan for You", "Comedy,Documentary"],
["tt10530900", 9.0, "2019", "Gullak", "Comedy,Drama,Family"],
["tt0072500", 8.8, "1975", "Fawlty Towers", "Comedy"],
["tt0121220", 8.8, "1989", "Dragon Ball Z", "Action,Adventure,Animation"],
["tt3530232", 8.8, "2014", "Last Week Tonight with John Oliver", "Comedy,News,Talk-Show"],
["tt0112130", 8.8, "1995", "Pride and Prejudice", "Drama,Romance"],
["tt21279678", 8.9, "2022", "NCR Days", "Drama"],
["tt1910272", 8.8, "2011", "Steins; Gate", "Animation,Comedy,Drama"],
["tt0268093", 9.0, "1987", "Ramayan", "Adventure,Drama,Family"],
["tt0063929", 8.8, "1969", "Monty Python's Flying Circus", "Comedy"],
["tt0318871", 8.8, "1997", "Berserk", "Action,Adventure,Animation"],
["tt0353049", 8.8, "2003", "Chappelle's Show", "Comedy,Music"],
["tt0434706", 8.8, "2004", "Monster", "Animation,Crime,Drama"],
["tt2442560", 8.7, "2013", "Peaky Blinders", "Crime,Drama"],
["tt2085059", 8.7, "2011", "Black Mirror", "Crime,Drama,Mystery"],
["tt0412142", 8.7, "2004", "House", "Drama"],
["tt0098769", 9.0, "1990", "The Civil War", "Documentary,History,War"],
["tt5753856", 8.7, "2017", "Dark", "Crime,Drama,Mystery"],
["tt2707408", 8.7, "2015", "Narcos", "Biography,Crime,Drama"],
["tt10986410", 8.7, "2020", "Ted Lasso", "Comedy,Sport"],
["tt0121955", 8.7, "1997", "South Park", "Animation,Comedy"],
["tt9735318", 8.9, "2021", "The Beatles: Get Back", "Biography,Documentary,History"],
["tt6741278", 8.7, "2021", "Invincible", "Action,Adventure,Animation"],
["tt0096548", 8.8, "1989", "Blackadder Goes Forth", "Comedy,War"],
["tt0804503", 8.7, "2007", "Mad Men", "Drama"],
["tt5687612", 8.7, "2016", "Fleabag", "Comedy,Drama"],
["tt0098936", 8.7, "1990", "Twin Peaks", "Crime,Drama,Mystery"],
["tt1606375", 8.7, "2010", "Downton Abbey", "Drama,Romance"],
["tt0092337", 8.9, "1989", "Dekalog", "Drama"],
["tt0988824", 8.7, "2007", "Naruto: Shippuden", "Action,Adventure,Animation"],
["tt0384766", 8.7, "2005", "Rome", "Action,Drama,Romance"],
["tt0407362", 8.7, "2004", "Battlestar Galactica", "Action,Adventure,Drama"],
["tt5555260", 8.7, "2016", "This Is Us", "Comedy,Drama,Romance"],
["tt0248654", 8.7, "2001", "Six Feet Under", "Comedy,Drama"],
["tt0193676", 8.7, "1999", "Freaks and Geeks", "Comedy,Drama"],
["tt0092455", 8.7, "1987", "Star Trek: The Next Generation", "Action,Adventure,Drama"],
["tt1628033", 8.7, "2002", "Top Gear", "Adventure,Comedy,Sport"],
["tt1305826", 8.7, "2010", "Adventure Time", "Action,Adventure,Animation"],
["tt14650074", 8.7, "2021", "Dhindora", "Comedy,Drama"],
["tt0118421", 8.7, "1997", "Oz", "Crime,Drama,Thriller"],
["tt35495073", 8.7, "2025", "Heated Rivalry", "Drama,Romance,Sport"],
["tt0994314", 8.7, "2006", "Code Geass: Lelouch of the Rebellion", "Action,Animation,Drama"],
["tt13309742", 8.7, "2023", "Blue Eye Samurai", "Action,Adventure,Animation"],
["tt0286486", 8.7, "2002", "The Shield", "Crime,Drama,Thriller"],
["tt1909015", 8.9, "2011", "Undercover", "Action,Crime,Drama"],
["tt5712554", 8.7, "2016", "The Grand Tour", "Adventure,Comedy,Sport"],
["tt3718778", 8.7, "2014", "Over the Garden Wall", "Adventure,Animation,Comedy"],
["tt0158417", 8.9, "1988", "Mahabharat", "Action,Adventure,Drama"],
["tt8595766", 8.9, "2018", "Yeh Meri Family", "Comedy,Drama,Family"],
["tt5182866", 9.0, "2015", "Reply 1988", "Comedy,Drama,Family"],
["tt2303687", 8.7, "2012", "Line of Duty", "Crime,Drama,Mystery"],
["tt0081834", 8.8, "1985", "Das Boot", "Drama,War"],
["tt0758745", 8.7, "2006", "Friday Night Lights", "Drama,Sport"],
["tt4574334", 8.6, "2016", "Stranger Things", "Drama,Fantasy,Horror"],
["tt0387764", 8.7, "2003", "Peep Show", "Comedy"],
["tt0773262", 8.6, "2006", "Dexter", "Crime,Drama,Mystery"],
["tt8111088", 8.6, "2019", "The Mandalorian", "Action,Adventure,Fantasy"],
["tt1856010", 8.6, "2013", "House of Cards", "Drama,Thriller"],
["tt3322312", 8.6, "2015", "Daredevil", "Action,Crime,Drama"],
["tt1795096", 8.8, "2010", "Behzat Ç: An Ankara Detective Story", "Comedy,Crime,Drama"],
["tt0096697", 8.6, "1989", "The Simpsons", "Animation,Comedy"],
["tt11280740", 8.6, "2022", "Severance", "Drama,Mystery,Sci-Fi"],
["tt5290382", 8.6, "2017", "Mindhunter", "Crime,Drama,Mystery"],
["tt7450814", 9.0, "2017", "Koombiyo", "Crime,Drama,Thriller"],
["tt0367279", 8.6, "2003", "Arrested Development", "Comedy"],
["tt4236770", 8.6, "2018", "Yellowstone", "Drama,Western"],
["tt1266020", 8.6, "2009", "Parks and Recreation", "Comedy"],
["tt10850932", 8.7, "2019", "Crash Landing on You", "Adventure,Comedy,Drama"],
["tt27497448", 8.6, "2026", "A Knight of the Seven Kingdoms", "Adventure,Drama,Fantasy"],
["tt9253284", 8.6, "2022", "Andor", "Adventure,Drama,Fantasy"],
["tt4786824", 8.6, "2016", "The Crown", "Biography,Drama,History"],
["tt16026746", 8.7, "2024", "X-Men '97", "Action,Adventure,Animation"],
["tt7927936", 8.8, "2018", "Flames", "Comedy,Drama,Romance"],
["tt0106179", 8.6, "1993", "The X-Files", "Adventure,Crime,Drama"],
["tt2788316", 8.6, "2024", "Shōgun", "Action,Adventure,Drama"],
["tt15435876", 8.6, "2024", "The Penguin", "Crime,Drama"],
["tt2571774", 8.9, "2013", "Africa", "Documentary,Family"],
["tt4508902", 8.6, "2015", "One Punch Man", "Action,Animation,Comedy"],
["tt3398540", 8.7, "2014", "Haikyuu!!", "Animation,Comedy,Drama"],
["tt7472896", 8.7, "2018", "Mr Inbetween", "Comedy,Crime,Drama"],
["tt9002164", 9.2, "2015", "BB Ki Vines", "Comedy"],
["tt1486217", 8.6, "2009", "Archer", "Action,Animation,Comedy"],
["tt13854248", 9.1, "2021", "The Legend of Hanuman", "Action,Adventure,Animation"],
["tt13991232", 8.6, "2021", "1883", "Drama,Western"],
["tt5788792", 8.6, "2017", "The Marvelous Mrs. Maisel", "Comedy,Drama"],
["tt0096657", 8.6, "1990", "Mr. Bean", "Comedy,Family"],
["tt1870479", 8.6, "2012", "The Newsroom", "Drama"],
["tt1489428", 8.6, "2010", "Justified", "Action,Crime,Drama"],
["tt1508238", 8.9, "2009", "Apocalypse: The Second World War", "Documentary,History,War"],
["tt0348914", 8.6, "2004", "Deadwood", "Crime,Drama,History"],
["tt9544034", 8.6, "2019", "The Family Man", "Action,Comedy,Crime"],
["tt4288182", 8.6, "2016", "Atlanta", "Comedy,Drama,Music"],
["tt9174558", 8.6, "2021", "Dopesick", "Drama"],
["tt1733785", 8.6, "2011", "The Bridge", "Crime,Mystery,Thriller"],
["tt5421602", 8.6, "2017", "Anne with an E", "Drama,Family"],
["tt4834232", 9.0, "2015", "Critical Role", "Adventure,Fantasy"],
["tt1710308", 8.6, "2010", "Regular Show", "Action,Adventure,Animation"],
["tt1190634", 8.5, "2019", "The Boys", "Action,Comedy,Crime"],
["tt10048342", 8.5, "2020", "The Queen's Gambit", "Drama"],
["tt2306299", 8.5, "2013", "Vikings", "Action,Adventure,Drama"],
["tt1442437", 8.5, "2009", "Modern Family", "Comedy,Drama,Romance"],
["tt2359704", 8.6, "2012", "JoJo's Bizarre Adventure", "Action,Adventure,Animation"],
["tt4158110", 8.5, "2015", "Mr. Robot", "Crime,Drama,Thriller"],
["tt1124373", 8.5, "2008", "Sons of Anarchy", "Crime,Drama,Thriller"],
["tt6763664", 8.5, "2018", "The Haunting of Hill House", "Drama,Horror,Mystery"],
["tt1586680", 8.5, "2011", "Shameless", "Comedy,Drama"],
["tt0094525", 8.6, "1989", "Poirot", "Crime,Drama,Mystery"],
["tt14452776", 8.5, "2022", "The Bear", "Comedy,Drama"],
["tt2243973", 8.5, "2013", "Hannibal", "Crime,Drama,Horror"],
["tt1439629", 8.5, "2009", "Community", "Comedy"],
["tt0074006", 8.8, "1976", "I, Claudius", "Biography,Drama,History"],
["tt0149460", 8.5, "1999", "Futurama", "Adventure,Animation,Comedy"],
["tt0436992", 8.5, "2005", "Doctor Who", "Adventure,Drama,Sci-Fi"],
["tt9335498", 8.5, "2019", "Demon Slayer: Kimetsu no Yaiba", "Action,Adventure,Animation"],
["tt3895150", 8.6, "2014", "Your Lie in April", "Animation,Comedy,Drama"],
["tt20859920", 8.7, "2022", "Alchemy of Souls", "Action,Drama,Fantasy"],
["tt12343534", 8.5, "2020", "Jujutsu Kaisen", "Action,Adventure,Animation"],
["tt0979432", 8.5, "2010", "Boardwalk Empire", "Crime,Drama"],
["tt0088484", 8.6, "1986", "Blackadder II", "Comedy"],
["tt36988358", 8.7, "2025", "Takopi's Original Sin", "Animation,Drama,Sci-Fi"],
["tt3230854", 8.5, "2015", "The Expanse", "Drama,Mystery,Sci-Fi"],
["tt4179452", 8.5, "2015", "The Last Kingdom", "Action,Drama,History"],
["tt13111040", 8.6, "2022", "The Offer", "Biography,Crime,Drama"],
["tt7923710", 8.9, "2018", "My Mister", "Drama"],
["tt0111893", 9.1, "1995", "The Beatles Anthology", "Documentary,Music"],
["tt2575988", 8.5, "2014", "Silicon Valley", "Comedy"],
["tt1641384", 8.6, "2010", "Young Justice", "Action,Adventure,Animation"],
["tt3526078", 8.5, "2015", "Schitt's Creek", "Comedy"],
["tt0487831", 8.5, "2006", "The IT Crowd", "Comedy"],
["tt0092324", 8.6, "1987", "Blackadder the Third", "Comedy"],
["tt2049116", 8.6, "2014", "Gomorrah", "Crime,Drama,Thriller"],
["tt0459159", 8.7, "2005", "The Thick of It", "Comedy"],
["tt13868972", 8.8, "2022", "Rocket Boys", "Biography,Drama,History"],
["tt0458290", 8.5, "2008", "Star Wars: The Clone Wars", "Action,Adventure,Animation"],
["tt0111958", 8.6, "1995", "Father Ted", "Comedy"],
["tt0481256", 8.8, "2000", "Fighting Spirit", "Action,Animation,Comedy"],
["tt0290978", 8.5, "2001", "The Office", "Comedy,Drama"],
["tt7908628", 8.5, "2019", "What We Do in the Shadows", "Comedy,Fantasy,Horror"],
["tt0809488", 9.5, "1977", "The Godfather: A Novel for Television", "Crime,Drama,Thriller"],
["tt1518542", 8.8, "2004", "Sarabhai V/S Sarabhai", "Comedy"],
["tt21209876", 8.5, "2024", "Solo Leveling", "Action,Adventure,Animation"],
["tt0086661", 8.7, "1984", "The Adventures of Sherlock Holmes", "Crime,Drama,Mystery"],
["tt9471962", 8.7, "2019", "Halka", "Action,Crime,Drama"],
["tt1534360", 8.6, "2009", "Ezel", "Crime,Drama,Thriller"],
["tt0112159", 8.5, "1995", "Neon Genesis Evangelion", "Action,Animation,Drama"],
["tt6025022", 8.7, "2004", "Justice League Unlimited", "Action,Adventure,Animation"],
["tt5189670", 8.5, "2015", "Making a Murderer", "Crime,Documentary"],
["tt3502248", 8.5, "2014", "Bosch", "Crime,Drama"],
["tt9140342", 8.6, "2021", "It's a Sin", "Drama"],
["tt6077448", 8.5, "2018", "Sacred Games", "Action,Crime,Drama"],
["tt10638036", 8.5, "2022", "Heartstopper", "Drama,Romance"],
["tt4093826", 8.5, "2017", "Twin Peaks", "Crime,Drama,Horror"],
["tt0421357", 8.5, "2003", "Fullmetal Alchemist", "Action,Adventure,Animation"],
["tt2701582", 8.6, "2012", "Endeavour", "Crime,Drama,Mystery"],
["tt0314979", 8.5, "2003", "Battlestar Galactica", "Action,Adventure,Drama"],
["tt1492966", 8.5, "2010", "Louie", "Comedy,Drama"],
["tt21056886", 8.6, "2023", "Scavengers Reign", "Adventure,Animation,Drama"],
["tt7120662", 8.5, "2018", "Derry Girls", "Comedy"],
["tt7562112", 8.6, "2018", "Pose", "Drama"],
["tt0280249", 8.5, "1995", "Dragon Ball", "Action,Adventure,Animation"],
["tt0088509", 8.5, "1986", "Dragon Ball", "Action,Adventure,Animation"],
["tt1983079", 8.6, "2012", "Call the Midwife", "Drama,History"],
["tt3428912", 8.5, "2014", "Happy Valley", "Crime,Drama,Thriller"],
["tt5897304", 8.5, "2016", "Mob Psycho 100", "Action,Animation,Comedy"],
["tt1043822", 9.1, "2007", "The Storks Will Return", "Comedy,Crime,Drama"],
["tt0380136", 8.6, "2003", "QI", "Comedy,Game-Show"],
["tt0863046", 8.5, "2007", "Flight of the Conchords", "Comedy,Music,Musical"],
["tt0068098", 8.5, "1972", "M*A*S*H", "Comedy,Drama,War"],
["tt0278238", 8.5, "2001", "Samurai Jack", "Action,Adventure,Animation"],
["tt0988818", 8.7, "2005", "Gintama", "Action,Animation,Comedy"],
["tt0423731", 8.5, "2004", "Samurai Champloo", "Action,Adventure,Animation"],
["tt27446493", 8.8, "2023", "Twinkling Watermelon", "Comedy,Drama,Fantasy"],
["tt3581920", 8.4, "2023", "The Last of Us", "Action,Adventure,Drama"],
["tt0475784", 8.4, "2016", "Westworld", "Drama,Mystery,Sci-Fi"],
["tt0460681", 8.4, "2005", "Supernatural", "Drama,Fantasy,Horror"],
["tt1632701", 8.4, "2011", "Suits", "Comedy,Drama"],
["tt0187664", 8.5, "1999", "Spaced", "Comedy"],
["tt4299972", 8.5, "2015", "The Jinx: The Life and Deaths of Robert Durst", "Biography,Crime,Documentary"],
["tt5851616", 8.9, "1993", "Tash Ma Tash", "Comedy,Drama"],
["tt2467372", 8.4, "2013", "Brooklyn Nine-Nine", "Comedy,Crime"],
["tt5071412", 8.4, "2017", "Ozark", "Crime,Drama,Thriller"]];
const IMDB_GENRE_CN = {Action:"动作",Adventure:"冒险",Animation:"动画",Biography:"传记",Comedy:"喜剧",Crime:"犯罪",Documentary:"纪录",Drama:"剧情",Family:"家庭",Fantasy:"奇幻","Film-Noir":"黑色电影",History:"历史",Horror:"恐怖",Music:"音乐",Musical:"歌舞",Mystery:"悬疑",Romance:"爱情","Sci-Fi":"科幻",Sport:"运动",Thriller:"惊悚",War:"战争",Western:"西部",Short:"短片",News:"新闻","Reality-TV":"真人秀","Talk-Show":"脱口秀","Game-Show":"游戏节目",Adult:"成人"};

function imdbGenreCn(genresStr) {
  if (!genresStr) return "";
  return String(genresStr).split(",").map(function (g) { return IMDB_GENRE_CN[g.trim()] || g.trim(); }).filter(Boolean).join("•");
}

async function imdbTmdbFind(ttId) {
  const cacheKey = "imdbtmdb:v1:" + ttId;
  try {
    const cached = Widget.storage.get(cacheKey);
    if (cached && cached.ts && (Date.now() - cached.ts) < 7 * 24 * 3600 * 1000) return cached.data || null;
  } catch (e) {}
  let data = null;
  try {
    const body = await Widget.tmdb.get("find/" + ttId, { params: { external_source: "imdb_id", language: "zh-CN" } });
    const movies = (body && body.movie_results) || [];
    const tvs = (body && body.tv_results) || [];
    if (movies.length > 0) data = { mediaType: "movie", item: movies[0] };
    else if (tvs.length > 0) data = { mediaType: "tv", item: tvs[0] };
  } catch (e) {
    return null;
  }
  try { Widget.storage.set(cacheKey, { ts: Date.now(), data: data }); } catch (e) {}
  return data;
}

async function imdbSuggestionCover(ttId) {
  try {
    const letter = ttId.charAt(0) || "t";
    const resp = await Widget.http.get("https://v2.sg.media-imdb.com/suggestion/" + letter + "/" + ttId + ".json", { headers: { "User-Agent": "Mozilla/5.0" } });
    const d = resp && resp.data && resp.data.d;
    if (Array.isArray(d)) {
      for (let i = 0; i < d.length; i++) {
        if (d[i] && d[i].id === ttId && d[i].i && d[i].i.imageUrl) return d[i].i.imageUrl;
      }
    }
  } catch (e) {}
  return undefined;
}

async function imdbBuildItems(rows, startRank, mt) {
  try { await fetchTmdbGenres(); } catch (e) {}
  const out = new Array(rows.length);
  const CONC = 6;
  for (let base = 0; base < rows.length; base += CONC) {
    const slice = rows.slice(base, base + CONC);
    await Promise.all(slice.map(async function (row, j) {
      const rank = startRank + base + j + 1;
      const ttId = row[0], imdbRating = row[1], year = row[2], enTitle = row[3], genres = row[4];
      const found = await imdbTmdbFind(ttId);
      if (found && found.item) {
        const it = found.item;
        const genreTitle = getTmdbGenreTitles(it.genre_ids || [], found.mediaType).split("•").map(function (g) { return IMDB_GENRE_CN[g] || g; }).join("•");
        out[base + j] = {
          id: it.id,
          type: "tmdb",
          mediaType: found.mediaType,
          title: it.title || it.name || enTitle,
          description: "IMDb Top250 第" + rank + "名 · IMDb评分 " + Number(imdbRating).toFixed(1) + (it.overview ? "\n" + it.overview : ""),
          releaseDate: it.release_date || it.first_air_date || (year ? String(year) + "-01-01" : undefined),
          posterPath: it.poster_path,
          backdropPath: it.backdrop_path,
          rating: Number(imdbRating),
          genreTitle: genreTitle ? genreTitle + "•★" + Number(imdbRating).toFixed(1) : "★" + Number(imdbRating).toFixed(1)
        };
      } else {
        const cover = await imdbSuggestionCover(ttId);
        out[base + j] = {
          id: ttId,
          type: "url",
          mediaType: mt,
          link: "https://www.imdb.com/title/" + ttId + "/",
          title: enTitle,
          description: "IMDb Top250 第" + rank + "名 · IMDb评分 " + Number(imdbRating).toFixed(1),
          releaseDate: year ? String(year) + "-01-01" : undefined,
          coverUrl: cover,
          rating: Number(imdbRating),
          genreTitle: imdbGenreCn(genres)
        };
      }
    }));
  }
  return out.filter(Boolean);
}

async function __ysOrig_loadImdbCardItems(params = {}) {
  const url = params.url || "";
  const { start, limit } = calculatePagination(params);
  // Top250 电影 / 剧集：内嵌官方数据集名单
  if (/chart\/top\//.test(url) || /chart\/top($|[?#])/.test(url)) {
    return await imdbBuildItems(IMDB_TOP250_MOVIES.slice(start, start + limit), start, "movie");
  }
  if (/chart\/toptv/.test(url)) {
    return await imdbBuildItems(IMDB_TOP250_TV.slice(start, start + limit), start, "tv");
  }
  // 热门榜：IMDb 页面被 WAF 拦截，以 TMDB trending 兜底（条目为 TMDB 评分）
  if (/moviemeter|tvmeter/.test(url)) {
    const isTv = /tvmeter/.test(url);
    const body = await Widget.tmdb.get(isTv ? "trending/tv/week" : "trending/movie/week", { params: { language: "zh-CN", page: String(Math.floor(start / 20) + 1) } });
    try { await fetchTmdbGenres(); } catch (e) {}
    const results = ((body && body.results) || []).filter(function (it) { return it.poster_path; });
    return results.slice(start % 20, (start % 20) + limit).map(function (it) {
      const mt = isTv ? "tv" : "movie";
      return {
        id: it.id, type: "tmdb", mediaType: mt,
        title: it.title || it.name,
        description: it.overview || "",
        releaseDate: it.release_date || it.first_air_date,
        posterPath: it.poster_path, backdropPath: it.backdrop_path,
        rating: it.vote_average,
        genreTitle: getTmdbGenreTitles(it.genre_ids || [], mt)
      };
    });
  }
  // 自定义片单：尝试抓取并提取 tt 编号；被 WAF 拦截时报可读错误
  let html = "";
  try {
    const resp = await Widget.http.get(url, { headers: { Referer: "https://www.imdb.com/", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "Accept-Language": "en-US,en;q=0.9" } });
    html = (resp && resp.data) || "";
  } catch (e) {
    throw new Error("IMDb 页面被反机器人验证拦截，自定义片单暂时无法抓取；Top250 榜单已恢复可用");
  }
  if (!html || html.indexOf("awsWaf") >= 0 || html.indexOf("challenge-container") >= 0) {
    throw new Error("IMDb 页面被反机器人验证拦截，自定义片单暂时无法抓取；Top250 榜单已恢复可用");
  }
  const seen = {};
  const ids = [];
  const re = /\/title\/(tt\d+)\//g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (!seen[m[1]]) { seen[m[1]] = true; ids.push(m[1]); }
  }
  if (ids.length === 0) throw new Error("未在该 IMDb 页面解析到片单条目，请确认链接为 IMDb 片单/榜单地址");
  const rows = ids.slice(start, start + limit).map(function (tt) { return [tt, 0, "", tt, ""]; });
  const items = await imdbBuildItems(rows, start);
  return items.map(function (it) {
    if (it && it.rating === 0) delete it.rating;
    return it;
  });
}

//===============BGM功能函数===============
const WidgetConfig_bg = {
    MAX_CONCURRENT_DETAILS_FETCH: 10, 
    MAX_CONCURRENT_TMDB_SEARCHES: 4, 
    MAX_CONCURRENT_CALENDAR_ENHANCE: 3,
    MAX_CONCURRENT_TMDB_FULL_DETAILS_FETCH: 3,
    HTTP_RETRIES: 1, 
    HTTP_MAIN_RETRIES: 2,
    HTTP_RETRY_DELAY: 1000, 
    FETCH_FULL_TMDB_DETAILS: false, 
    TMDB_APPEND_TO_RESPONSE: "translations,genres",
    TMDB_SEARCH_STAGE1_YEAR_STRICT_SCORE_BOOST: 12,
    TMDB_SEARCH_STAGE1_HIGH_CONFIDENCE_EXIT_SCORE: 90, 
    CACHE_TTL_MS: 25 * 60 * 1000, 
    PREFETCH_CACHE_TTL_MS: 2 * 60 * 1000,
    MAX_PREFETCHED_PAGES: 5, 
    DEBUG_LOGGING: false, 
    BGM_BASE_URL: "https://bangumi.tv", 
    BGM_API_USER_AGENT: `ForwardWidget/1.2 (forward.media.allinone-bangumi_integration) (https://github.com/InchStudio/ForwardWidgets)`, 
    TTL_TRENDS_MS: 6 * 60 * 60 * 1000, 
    TTL_RANK_MS: 24 * 60 * 60 * 1000, 
    TTL_SEASON_EARLY_MS: 12 * 60 * 60 * 1000,
    TTL_SEASON_LATE_MS: 3 * 24 * 60 * 60 * 1000, 
    TTL_ARCHIVE_MS: 7 * 24 * 60 * 60 * 1000, 
    TTL_CALENDAR_API_MS: 6 * 60 * 60 * 1000, 
    TTL_CALENDAR_ITEM_ENHANCED_MS: 24 * 60 * 60 * 1000,
    TTL_BGM_DETAIL_COVER_MS: 7 * 24 * 60 * 60 * 1000,
    TTL_TMDB_FULL_DETAIL_MS: 24 * 60 * 60 * 1000,
    SEASON_EARLY_WEEKS: 6, 
    MAX_TOTAL_TMDB_QUERIES_TO_PROCESS: 4,
    TMDB_ANIMATION_GENRE_ID: 16,
    TMDB_SCORE_WEIGHT_TITLE: 5.0,
    TMDB_SCORE_WEIGHT_ALIAS: 3.0, 
    TMDB_SCORE_WEIGHT_YEAR: 4.0,
    TMDB_SCORE_WEIGHT_TYPE: 4.0,
    TMDB_SCORE_WEIGHT_LANG: 1.5,
    TMDB_SCORE_WEIGHT_GENRE: 3.0,
    TMDB_SCORE_WEIGHT_SUMMARY: 0.5,
    TMDB_SCORE_WEIGHT_POPULAR: 0.2,
    TMDB_SCORE_WEIGHT_VOTES: 0.2,
    TMDB_SEARCH_YEAR_TOLERANCE_TV: 1,
    TMDB_SEARCH_MIN_SCORE_THRESHOLD: 50, 
    TMDB_PENALTY_LOW_VOTES_VS_BGM_RAW: -150, 
    TMDB_THRESHOLD_LOW_VOTES: 10,
    BGM_THRESHOLD_SIGNIFICANT_VOTES: 50,
    TMDB_PENALTY_NO_CHINESE_OVERVIEW_RAW: -75,
    BGM_USE_BGMD_INDEX: true, 
    TTL_BGMD_INDEX_MS: 24 * 60 * 60 * 1000,
    BGMD_INDEX_URL: "https://unpkg.com/bgmd@0.0.61/data/index.json", 
    BGM_BASE_URL: "https://bangumi.tv", 
    BGM_API_BASE_URL: "https://api.bgm.tv",
    BGM_BROWSE_URL: "https://bangumi.tv", 
};

const CONSTANTS_bg = {
    SCRIPT_VERSION: "6.7.0_aio_bgmd_integration", 
    LOG_PREFIX_GENERAL: `[BGM_AIO_INTEGRATION v6.7.0_aio]`,
    CACHE_KEYS: {
        TMDB_SEARCH: `tmdb_search_computed_bg_v6.7.0_aio`,
        ITEM_DETAIL_COMPUTED: `item_detail_computed_bg_v6.7.0_aio_final`,
        BGM_CALENDAR_API: `bgm_calendar_api_data_bg_v6.7.0_aio`,
        CALENDAR_ITEM_FINAL_DISPLAY: `calendar_item_final_display_bg_v6.7.0_aio`,
        BGM_DETAIL_COVER: `bgm_detail_cover_bg_v6.7.0_aio`,
        TMDB_FULL_DETAIL: `tmdb_full_detail_bg_v6.7.0_aio`,
        BGMD_INDEX_DATA: `bgmd_index_data_v6.7.0_aio`, 
    },
    MEDIA_TYPES: { 
        TV: "tv",
        MOVIE: "movie",
        ANIME: "anime", 
    },
    TMDB_ANIMATION_GENRE_ID: WidgetConfig_bg.TMDB_ANIMATION_GENRE_ID,
    BGM_API_TYPE_MAPPING: { 2: "anime" },
    JS_DAY_TO_BGM_API_ID: { 0: 7, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 },
    REGION_FILTER_US_EU_COUNTRIES: ["US", "GB", "FR", "DE", "CA", "AU", "ES", "IT"],
    SHORT_FILM_KEYWORDS: ["短片", "short film", "short", "动画短片", "short animation", "ショートフィルム", "短篇"], 
};

const CacheUtil_bg = {
    cache: new Map(),
    pendingPromises: new Map(),
    _generateKey: function(type, identifier) {
        if (typeof identifier === 'object' && identifier !== null) {
            try {
                return `${type}_${JSON.stringify(Object.keys(identifier).sort().reduce((obj, key) => { obj[key] = identifier[key]; return obj; }, {}))}`;
            } catch (e) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] 生成对象标识符缓存键失败:`, identifier, e.message);
                let fallbackKeyPart = '';
                if (typeof identifier === 'object' && !Array.isArray(identifier)) {
                    try {
                        Object.keys(identifier).sort().forEach(k => {
                            fallbackKeyPart += `_${k}:${String(identifier[k])}`;
                        });
                        if (fallbackKeyPart) return `${type}${fallbackKeyPart}`;
                    } catch (fallbackError) {
                         if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] 回退缓存键生成失败:`, fallbackError.message);
                    }
                }
                return `${type}_${String(identifier)}_ERROR_POTENTIALLY_NON_UNIQUE`;
            }
        }
        return `${type}_${String(identifier)}`;
    },
    get: function(type, identifier) {
        const key = this._generateKey(type, identifier);
        if (this.pendingPromises.has(key)) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] 等待进行中Promise: ${key.substring(0, 80)}...`);
            return this.pendingPromises.get(key);
        }
        const entry = this.cache.get(key);
        if (entry && Date.now() < entry.expiry) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] 命中缓存: ${key.substring(0, 80)}...`);
            return Promise.resolve(entry.value);
        } else if (entry) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] 缓存过期: ${key.substring(0, 80)}...`);
            this.cache.delete(key);
            this.pendingPromises.delete(key);
        }
        return null;
    },
    set: function(type, identifier, valuePromise, customTtl) {
        const key = this._generateKey(type, identifier);
        this.pendingPromises.set(key, valuePromise);
        const ttlToUse = typeof customTtl === 'number' ? customTtl : WidgetConfig_bg.CACHE_TTL_MS;

        return valuePromise.then(value => {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] 设置缓存: ${key.substring(0, 80)}... (TTL: ${ttlToUse / 1000}s)`);
            this.cache.set(key, { value: value, expiry: Date.now() + ttlToUse });
            this.pendingPromises.delete(key);
            return value;
        }).catch(error => {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [缓存工具] Promise执行失败，从pending移除: ${key.substring(0, 80)}...`, error.message);
            this.pendingPromises.delete(key);
            throw error;
        });
    },
    cachedOrFetch: function(cacheType, identifier, fetchFn, options = {}) {
        const cachedPromise = this.get(cacheType, identifier);
        if (cachedPromise) return cachedPromise;
        
        let ttl = options.ttl;
        if (typeof options.calculateTTL === 'function') {
            ttl = options.calculateTTL(options.ttlIdentifier || identifier, options.context || {});
        }
        return this.set(cacheType, identifier, fetchFn(), ttl);
    }
};

const PrefetchCache_bg = {
    prefetchedHtml: new Map(),
    get: function(url) {
        const entry = this.prefetchedHtml.get(url);
        if (entry && (Date.now() - entry.timestamp < WidgetConfig_bg.PREFETCH_CACHE_TTL_MS)) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 命中: ${url}`);
            return entry.promise;
        }
        if (entry) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 过期或无效: ${url}`);
            this.prefetchedHtml.delete(url);
        }
        return null;
    },
    set: function(url, htmlPromise) {
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 开始预取并设置Promise: ${url}`);
        const entry = { promise: htmlPromise, timestamp: Date.now(), inProgress: true };
        this.prefetchedHtml.set(url, entry);

        htmlPromise.finally(() => { 
             const currentEntry = this.prefetchedHtml.get(url);
             if (currentEntry === entry) { 
                currentEntry.inProgress = false;
                htmlPromise.catch(() => {
                    if (this.prefetchedHtml.get(url) === entry) {
                        this.prefetchedHtml.delete(url);
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 预取失败后删除条目: ${url}`);
                    }
                });
             }
        });
        if (this.prefetchedHtml.size > WidgetConfig_bg.MAX_PREFETCHED_PAGES) {
            let oldestKey = null; let oldestTime = Infinity;
            for (const [key, value] of this.prefetchedHtml.entries()) {
                if (!value.inProgress && value.timestamp < oldestTime) {
                    oldestTime = value.timestamp;
                    oldestKey = key;
                }
            }
            if (oldestKey) {
                this.prefetchedHtml.delete(oldestKey);
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 清理最旧条目: ${oldestKey}`);
            }
        }
        return htmlPromise;
    },
    fetchAndCacheHtml: function(url, headers) {
        let existingEntry = this.prefetchedHtml.get(url);
        if (existingEntry && (existingEntry.inProgress || (Date.now() - existingEntry.timestamp < WidgetConfig_bg.PREFETCH_CACHE_TTL_MS))) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 使用现有预取Promise: ${url}`);
            return existingEntry.promise;
        }
        if (existingEntry) { 
             this.prefetchedHtml.delete(url);
        }
        const newHtmlPromise = fetchWithRetry_bg(url, { headers }, 'get', false, WidgetConfig_bg.HTTP_RETRIES) 
            .then(response => {
                if (!response?.data) throw new Error(`预取 ${url} 无有效数据`);
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 预取成功，获得HTML: ${url}`);
                return response.data;
            })
            .catch(err => {              
                if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [预取缓存] 预取网络请求失败 ${url}: ${err.message}`);
                throw err;
            });
        return this.set(url, newHtmlPromise); 
    }
};

async function fetchWithRetry_bg(url, options, method = 'get', isTmdb = false, customRetries) {
    let attempts = 0;
    const maxRetries = customRetries !== undefined ? customRetries : WidgetConfig_bg.HTTP_MAIN_RETRIES; 
    const retryDelay = WidgetConfig_bg.HTTP_RETRY_DELAY;
    const providedAccessToken = options?.bangumiAccessToken; 
    

    while (attempts <= maxRetries) {
        try {
            const api = isTmdb ? Widget.tmdb : Widget.http; 

            const currentOptions = { ...options }; 
            delete currentOptions.bangumiAccessToken;
            currentOptions.headers = { ...(options.headers || {}) }; 

            if (!isTmdb) { 
                if (url.startsWith(WidgetConfig_bg.BGM_API_BASE_URL) && providedAccessToken) {
                    currentOptions.headers["Authorization"] = `Bearer ${providedAccessToken}`;
                }

                if (url.startsWith(WidgetConfig_bg.BGM_BROWSE_URL) || url.startsWith(WidgetConfig_bg.BGM_API_BASE_URL)) {
                    if (!currentOptions.headers["User-Agent"]) { 
                        currentOptions.headers["User-Agent"] = WidgetConfig_bg.BGM_API_USER_AGENT;
                    }
                }
            }
            
            if (WidgetConfig_bg.DEBUG_LOGGING && currentOptions.headers?.Authorization) {
            } else if (WidgetConfig_bg.DEBUG_LOGGING) {
            }

            const response = await api[method](url, currentOptions);
            
            if (isTmdb && response && response.data === undefined && typeof response === 'object' && response !== null) {
                 return response; 
            }
            return response; 

        } catch (error) {
            attempts++;
            const isAuthError = String(error.message).includes("401") || String(error.message).includes("403");


            if (isAuthError) throw error; 
            if (attempts > maxRetries) throw error; 
            
            const delayMultiplier = attempts; 
            await new Promise(resolve => { if (typeof setTimeout === "function") setTimeout(resolve, retryDelay * delayMultiplier); else resolve(); });
        }
    }
    throw new Error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [HTTP] 达到最大重试次数 ${url}`); 
}

function isEarlySeason_bg(year, month, currentDate = new Date()) {
    if (!year || !month || month === 'all' || year === '' || month === '') return false;
    const currentYear = currentDate.getFullYear();
    const seasonYear = parseInt(year, 10);
    const seasonStartMonth = parseInt(month, 10);
    if (isNaN(seasonYear) || isNaN(seasonStartMonth)) return false;
    if (currentYear < seasonYear) return false; 
    const seasonStartDate = new Date(seasonYear, seasonStartMonth - 1, 1);
    const earlySeasonEndDate = new Date(seasonStartDate);
    earlySeasonEndDate.setDate(seasonStartDate.getDate() + WidgetConfig_bg.SEASON_EARLY_WEEKS * 7);
    return currentDate >= seasonStartDate && currentDate <= earlySeasonEndDate;
}

function calculateContentTTL_bg(identifier, context) {
    const { category, year, month, sort } = identifier; 
    const currentDate = context.currentDate || new Date();
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 传入标识符:`, identifier);

    if (sort === 'trends') return WidgetConfig_bg.TTL_TRENDS_MS;
    
    if (year && year !== "" && month && month !== "" && month !== 'all') { 
        if (isEarlySeason_bg(year, month, currentDate)) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 使用季度早期TTL for ${year}-${month}`);
            return WidgetConfig_bg.TTL_SEASON_EARLY_MS;
        } else {
            const seasonStartDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
            const monthsSinceSeasonStart = (currentDate.getFullYear() - seasonStartDate.getFullYear()) * 12 + (currentDate.getMonth() - seasonStartDate.getMonth());
            if (monthsSinceSeasonStart > 6) { 
                 if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 使用存档TTL for ${year}-${month}`);
                 return WidgetConfig_bg.TTL_ARCHIVE_MS;
            }
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 使用季度后期TTL for ${year}-${month}`);
            return WidgetConfig_bg.TTL_SEASON_LATE_MS;
        }
    } else if (year && year !== "") { 
        if (parseInt(year,10) < currentDate.getFullYear() -1) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 使用存档TTL for year ${year}`);
            return WidgetConfig_bg.TTL_ARCHIVE_MS; 
        }
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 使用排行TTL for year ${year}`);
        return WidgetConfig_bg.TTL_RANK_MS; 
    }
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TTL计算] 使用默认排行TTL`);
    return WidgetConfig_bg.TTL_RANK_MS; 
}

function normalizeTmdbQuery_bg(query) { if (!query || typeof query !== 'string') return ""; return query.toLowerCase().trim().replace(/[\\[\\]【】（）()「」『』:：\\-－_,\\.\\・]/g, ' ').replace(/\\s+/g, ' ').trim();}
function getInfoFromBox_bg($, labelText) { let value = '';const listItems = $('#infobox li');for (let i = 0; i < listItems.length; i++) { const liElement = listItems.eq(i); const tipSpan = liElement.find('span.tip').first(); if (tipSpan.text().trim() === labelText) { value = liElement.clone().children('span.tip').remove().end().text().trim(); return value; } } return value; }
function parseDate_bg(dateStr) { if (!dateStr || typeof dateStr !== 'string') return ''; dateStr = dateStr.trim(); let match; match = dateStr.match(/^(\\d{4})年(\\d{1,2})月(\\d{1,2})日/); if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`; match = dateStr.match(/^(\\d{4})年(\\d{1,2})月(?!日)/); if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}-01`; match = dateStr.match(/^(\\d{4})年(冬|春|夏|秋)/); if (match) { let m = '01'; if (match[2] === '春') m = '04'; else if (match[2] === '夏') m = '07'; else if (match[2] === '秋') m = '10'; return `${match[1]}-${m}-01`; } match = dateStr.match(/^(\\d{4})年(?![\\d月春夏秋冬])/); if (match) return `${match[1]}-01-01`; match = dateStr.match(/^(\\d{4})[-/](\\d{1,2})[-/](\\d{1,2})/); if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`; match = dateStr.match(/^(\\d{4})[-/](\\d{1,2})(?!.*[-/])/); if (match) return `${match[1]}-${String(match[2]).padStart(2, '0')}-01`; match = dateStr.match(/^(\\d{4})$/); if (match) return `${match[1]}-01-01`; if (WidgetConfig_bg.DEBUG_LOGGING && dateStr) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [日期解析] 无法解析日期字符串: "${dateStr}"`); return '';}

function populateItemFromTmdbFullDetail_bg(itemRef, tmdbDetail) {
    if (!tmdbDetail) {
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB填充工具] 未提供TMDB详情对象（TMDB ID ${itemRef.tmdb_id || 'N/A'}, BGM ID ${itemRef.link?.split('/').pop() || itemRef.id}）。`);
        return;
    }
    itemRef.tmdb_overview = tmdbDetail.overview || itemRef.tmdb_overview || "";
    const currentDescription = String(itemRef.description || "");
    const dayPrefixMatch = currentDescription.match(/^\[.*?\]\s*/); 
    const dayPrefix = dayPrefixMatch ? dayPrefixMatch[0] : "";
    const baseDescription = currentDescription.replace(/^\[.*?\]\s*/, ''); 
    itemRef.description = `${dayPrefix}${tmdbDetail.overview || baseDescription}`.trim();
    if (tmdbDetail.genres?.length > 0) {
        itemRef.tmdb_genres = tmdbDetail.genres.map(g => g.name).join(', ');
        itemRef.genreTitle = itemRef.tmdb_genres;
    }
    itemRef.tmdb_tagline = tmdbDetail.tagline || "";
    itemRef.tmdb_status = tmdbDetail.status || "";
    itemRef.tmdb_original_title = tmdbDetail.original_title || tmdbDetail.original_name || "";
    if (tmdbDetail.origin_country && Array.isArray(tmdbDetail.origin_country) && tmdbDetail.origin_country.length > 0) {
        itemRef.tmdb_origin_countries = tmdbDetail.origin_country;
    } else if (tmdbDetail.production_countries && Array.isArray(tmdbDetail.production_countries) && tmdbDetail.production_countries.length > 0) {
        itemRef.tmdb_origin_countries = tmdbDetail.production_countries.map(pc => pc.iso_3166_1);
    } else if (!itemRef.tmdb_origin_countries || itemRef.tmdb_origin_countries.length === 0) {
        itemRef.tmdb_origin_countries = [];
    }
    if (typeof tmdbDetail.vote_count === 'number') {
        itemRef.tmdb_vote_count = tmdbDetail.vote_count;
    }
    let bestChineseTitleFromTmdb = '';
    if (tmdbDetail.translations?.translations) {
        const chineseTranslation = tmdbDetail.translations.translations.find(
            t => t.iso_639_1 === 'zh' && t.iso_3166_1 === 'CN' && t.data && (t.data.title || t.data.name)
        );
        if (chineseTranslation) {
            bestChineseTitleFromTmdb = (chineseTranslation.data.title || chineseTranslation.data.name).trim();
        }
    }
    itemRef.tmdb_preferred_title = bestChineseTitleFromTmdb || itemRef.title; 
    if (bestChineseTitleFromTmdb && bestChineseTitleFromTmdb !== itemRef.title) {
        if(WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB填充工具] 更新 TMDB ID ${itemRef.tmdb_id} 的主标题为 TMDB 中文翻译: "${bestChineseTitleFromTmdb.substring(0,30)}..." (原 BGM 链接 ID: ${itemRef.link?.split('/').pop() || 'N/A'})`);
        itemRef.title = bestChineseTitleFromTmdb;
    }
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB填充工具] 条目 (TMDB ID ${itemRef.tmdb_id}) 已从完整详情填充。`);
}


function scoreTmdbResult_bg(result, query, validYear, searchMediaType, originalTitle, chineseTitle, isLikelyMovieOrShort = false, isShortFilm = false) {

    const bgmItemData = {
        originalTitle_bgm: originalTitle,
        chineseTitle_bgm: chineseTitle,
        year_bgm: validYear, 
        searchMediaType_bgm: searchMediaType,
        isLikelyMovieOrShort_bgm: isLikelyMovieOrShort,
        isShortFilm_bgm: isShortFilm,
    };

    const scoringResult = calculateTmdbMatchScore_bg(result, bgmItemData, WidgetConfig_bg);
    
    return scoringResult.totalScore;
}

function calculateTmdbMatchScore_bg(tmdbResult, bgmItemData, widgetConfig) {
    let totalScore = 0;
    const scoreDetails = {
        title: { score: 0, weightedScore: 0, details: "" },
        alias: { score: 0, weightedScore: 0, details: "(Not implemented)" },
        year: { score: 0, weightedScore: 0, details: "" },
        type: { score: 0, weightedScore: 0, details: "" },
        lang: { score: 0, weightedScore: 0, details: "" },
        genre: { score: 0, weightedScore: 0, details: "" },
        summary: { score: 0, weightedScore: 0, details: "(Not implemented)" },
        popularity: { score: 0, weightedScore: 0, details: "" },
        votes: { score: 0, weightedScore: 0, details: "" },
        adult: { score: 0, weightedScore: 0, details: "" },
        quality: { score: 0, details: "" } 
    };

    const { originalTitle_bgm, chineseTitle_bgm, year_bgm, searchMediaType_bgm, isLikelyMovieOrShort_bgm, isShortFilm_bgm, bgm_rating_total, bgm_summary_exists_in_chinese, bgm_id_for_log } = bgmItemData;

    const resultTitleLower = normalizeTmdbQuery_bg(tmdbResult.title || tmdbResult.name);
    const resultOriginalTitleLower = normalizeTmdbQuery_bg(tmdbResult.original_title || tmdbResult.original_name);
    const queryLower_original = normalizeTmdbQuery_bg(originalTitle_bgm);
    const queryLower_chinese = normalizeTmdbQuery_bg(chineseTitle_bgm);
    
    let titleRawScore = 0;
    if ((queryLower_original && (resultTitleLower === queryLower_original || resultOriginalTitleLower === queryLower_original)) || 
        (queryLower_chinese && (resultTitleLower === queryLower_chinese || resultOriginalTitleLower === queryLower_chinese))) {
        titleRawScore = 100; 
        scoreDetails.title.details = `Exact match with BGM title. BGM(orig: ${queryLower_original}, cn: ${queryLower_chinese}), TMDB(res: ${resultTitleLower}, orig: ${resultOriginalTitleLower})`;
    } else if ((queryLower_original && (resultTitleLower.includes(queryLower_original) || resultOriginalTitleLower.includes(queryLower_original))) || 
               (queryLower_chinese && (resultTitleLower.includes(queryLower_chinese) || resultOriginalTitleLower.includes(queryLower_chinese)))) {
        titleRawScore = 60; 
        scoreDetails.title.details = `Contains BGM title. BGM(orig: ${queryLower_original}, cn: ${queryLower_chinese}), TMDB(res: ${resultTitleLower}, orig: ${resultOriginalTitleLower})`;
    } else {
        const bgmWords = new Set([...(queryLower_original?.split(/\s+/) || []), ...(queryLower_chinese?.split(/\s+/) || [])].filter(w => w.length > 1));
        if (bgmWords.size > 0) {
            const tmdbWords = new Set([...resultTitleLower.split(/\s+/), ...resultOriginalTitleLower.split(/\s+/)].filter(w => w.length > 1));
            let commonWords = 0;
            bgmWords.forEach(bw => { if (tmdbWords.has(bw)) commonWords++; });
            titleRawScore = (commonWords / bgmWords.size) * 40; 
            scoreDetails.title.details = `Word overlap: ${commonWords}/${bgmWords.size} words. BGM(orig: ${queryLower_original}, cn: ${queryLower_chinese}), TMDB(res: ${resultTitleLower}, orig: ${resultOriginalTitleLower})`;
        } else {
            titleRawScore = 0;
            scoreDetails.title.details = `No title match/overlap. BGM(orig: ${queryLower_original}, cn: ${queryLower_chinese}), TMDB(res: ${resultTitleLower}, orig: ${resultOriginalTitleLower})`;
        }
    }
    scoreDetails.title.score = titleRawScore;
    scoreDetails.title.weightedScore = titleRawScore * widgetConfig.TMDB_SCORE_WEIGHT_TITLE;
    totalScore += scoreDetails.title.weightedScore;

    const tmdbDate = tmdbResult.release_date || tmdbResult.first_air_date;
    const tmdbYearStr = tmdbDate ? tmdbDate.substring(0, 4) : null;
    const tmdbYear = tmdbYearStr && /^\d{4}$/.test(tmdbYearStr) ? parseInt(tmdbYearStr, 10) : null;
    const bgmYear = year_bgm && /^\d{4}$/.test(String(year_bgm)) ? parseInt(String(year_bgm), 10) : null;
    let yearRawScore = 0;

    if (bgmYear) {
        if (tmdbYear) {
            const yearDiff = Math.abs(tmdbYear - bgmYear);
            if (isShortFilm_bgm) {
                yearRawScore = (yearDiff === 0) ? 100 : -200; 
                scoreDetails.year.details = `Short film. BGM Year: ${bgmYear}, TMDB Year: ${tmdbYear}. Diff: ${yearDiff}. Raw score: ${yearRawScore}`;
            } else {
                const tolerance = searchMediaType_bgm === CONSTANTS_bg.MEDIA_TYPES.TV ? widgetConfig.TMDB_SEARCH_YEAR_TOLERANCE_TV : 0; 
                if (yearDiff <= tolerance) yearRawScore = 100 - (yearDiff * 30); 
                else yearRawScore = -50 - (yearDiff * 10); 
                scoreDetails.year.details = `Type: ${searchMediaType_bgm}. BGM Year: ${bgmYear}, TMDB Year: ${tmdbYear}. Diff: ${yearDiff}, Tolerance: ${tolerance}. Raw score: ${yearRawScore}`;
            }
        } else { 
            yearRawScore = isShortFilm_bgm ? -150 : -80;
            scoreDetails.year.details = `BGM Year: ${bgmYear}, TMDB Year: N/A. Raw score: ${yearRawScore}`;
        }
    } else { 
        if (tmdbYear) { 
            yearRawScore = isShortFilm_bgm ? -100 : -30;
            scoreDetails.year.details = `BGM Year: N/A, TMDB Year: ${tmdbYear}. Raw score: ${yearRawScore}`;
        } else { 
            yearRawScore = 10; 
            scoreDetails.year.details = `BGM Year: N/A, TMDB Year: N/A. Raw score: ${yearRawScore}`;
        }
    }
    scoreDetails.year.score = yearRawScore;
    scoreDetails.year.weightedScore = yearRawScore * widgetConfig.TMDB_SCORE_WEIGHT_YEAR;
    totalScore += scoreDetails.year.weightedScore;

    
    let typeRawScore = 0;
    const tmdbMediaType = (tmdbResult.media_type || (tmdbResult.title ? 'movie' : (tmdbResult.name ? 'tv' : 'unknown'))).toLowerCase();
    if (searchMediaType_bgm === tmdbMediaType) {
        typeRawScore = 100;
        scoreDetails.type.details = `Exact type match: ${searchMediaType_bgm}. Raw score: ${typeRawScore}`;
    } else {
        typeRawScore = -100; 
        scoreDetails.type.details = `Type mismatch: BGM SearchType=${searchMediaType_bgm}, TMDB Type=${tmdbMediaType}. Raw score: ${typeRawScore}`;
    }
    scoreDetails.type.score = typeRawScore;
    scoreDetails.type.weightedScore = typeRawScore * widgetConfig.TMDB_SCORE_WEIGHT_TYPE;
    totalScore += scoreDetails.type.weightedScore;

    let genreRawScore = 0;
    const isTmdbAnimation = tmdbResult.genre_ids && tmdbResult.genre_ids.includes(widgetConfig.TMDB_ANIMATION_GENRE_ID);
    if (searchMediaType_bgm === CONSTANTS_bg.MEDIA_TYPES.TV) {
        if (isTmdbAnimation) {
            genreRawScore = 100;
            scoreDetails.genre.details = `TV search, TMDB is Animation. Raw score: ${genreRawScore}`;
        } else {
            genreRawScore = -200; 
            scoreDetails.genre.details = `TV search, TMDB is NOT Animation (Genre IDs: ${JSON.stringify(tmdbResult.genre_ids)}). Raw score: ${genreRawScore}`;
        }
    } else { 
        genreRawScore = isTmdbAnimation ? 50 : 0;
        scoreDetails.genre.details = `Movie search. TMDB Animation: ${isTmdbAnimation}. Raw score: ${genreRawScore}`;
    }
    scoreDetails.genre.score = genreRawScore;
    scoreDetails.genre.weightedScore = genreRawScore * widgetConfig.TMDB_SCORE_WEIGHT_GENRE;
    totalScore += scoreDetails.genre.weightedScore;

    let langRawScore = 0;
    if (tmdbResult.original_language === 'ja' && searchMediaType_bgm !== CONSTANTS_bg.MEDIA_TYPES.MOVIE) { 
        langRawScore = 50; 
        scoreDetails.lang.details = `TMDB lang is 'ja'. Raw score: ${langRawScore}`;
    }
    scoreDetails.lang.score = langRawScore;
    scoreDetails.lang.weightedScore = langRawScore * widgetConfig.TMDB_SCORE_WEIGHT_LANG;
    totalScore += scoreDetails.lang.weightedScore;

    const popScore = Math.log10((tmdbResult.popularity || 0) + 1);
    scoreDetails.popularity.score = popScore;
    scoreDetails.popularity.weightedScore = popScore * widgetConfig.TMDB_SCORE_WEIGHT_POPULAR;
    totalScore += scoreDetails.popularity.weightedScore;
    scoreDetails.popularity.details = `Popularity: ${tmdbResult.popularity}, Raw log score: ${popScore.toFixed(2)}`;

    const voteScore = Math.log10((tmdbResult.vote_count || 0) + 1);
    scoreDetails.votes.score = voteScore;
    scoreDetails.votes.weightedScore = voteScore * widgetConfig.TMDB_SCORE_WEIGHT_VOTES;
    totalScore += scoreDetails.votes.weightedScore;
    scoreDetails.votes.details = `Vote Count: ${tmdbResult.vote_count}, Raw log score: ${voteScore.toFixed(2)}`;
    
    scoreDetails.adult.score = 0; 
    scoreDetails.adult.weightedScore = 0;
    scoreDetails.adult.details = "Adult content penalty removed. Adult status no longer negatively impacts score.";

    let qualityAdjustment = 0;
    const tmdbVoteCount = tmdbResult.vote_count || 0;
    const bgmRatingTotalNum = parseInt(bgm_rating_total || 0, 10);

    if (tmdbVoteCount < widgetConfig.TMDB_THRESHOLD_LOW_VOTES && bgmRatingTotalNum > widgetConfig.BGM_THRESHOLD_SIGNIFICANT_VOTES) {
        const voteMismatchPenalty = widgetConfig.TMDB_PENALTY_LOW_VOTES_VS_BGM_RAW;
        qualityAdjustment += voteMismatchPenalty;
        scoreDetails.quality.details += `Low TMDB votes (${tmdbVoteCount}) vs significant BGM votes (${bgmRatingTotalNum}). Penalty: ${voteMismatchPenalty}. `;
    }

    const hasChineseOverviewInTmdbSearch = (tmdbResult.overview && /[\u4e00-\u9fa5]/.test(tmdbResult.overview));
    
    if (!hasChineseOverviewInTmdbSearch && bgm_summary_exists_in_chinese && 
        tmdbResult.original_language && !['zh', 'ko', 'ja', 'yue'].includes(tmdbResult.original_language.toLowerCase())) { 
        const overviewPenalty = widgetConfig.TMDB_PENALTY_NO_CHINESE_OVERVIEW_RAW;
        qualityAdjustment += overviewPenalty;
        scoreDetails.quality.details += `Missing Chinese overview in TMDB (lang: ${tmdbResult.original_language}, overview: ${tmdbResult.overview ? tmdbResult.overview.substring(0,30)+'...' : 'N/A'}) while BGM has one. Penalty: ${overviewPenalty}. `;
    }
    
    if (qualityAdjustment !== 0) {
        totalScore += qualityAdjustment;
        scoreDetails.quality.score = qualityAdjustment; 
    }

    if (widgetConfig.DEBUG_LOGGING) {
        let summaryLog = `${CONSTANTS_bg.LOG_PREFIX_GENERAL} Scores: Title=${scoreDetails.title.weightedScore.toFixed(1)}(${scoreDetails.title.score.toFixed(0)}*${widgetConfig.TMDB_SCORE_WEIGHT_TITLE})`;
        summaryLog += `, Year=${scoreDetails.year.weightedScore.toFixed(1)}(${scoreDetails.year.score.toFixed(0)}*${widgetConfig.TMDB_SCORE_WEIGHT_YEAR})`;
        summaryLog += `, Type=${scoreDetails.type.weightedScore.toFixed(1)}(${scoreDetails.type.score.toFixed(0)}*${widgetConfig.TMDB_SCORE_WEIGHT_TYPE})`;
        summaryLog += `, Genre=${scoreDetails.genre.weightedScore.toFixed(1)}(${scoreDetails.genre.score.toFixed(0)}*${widgetConfig.TMDB_SCORE_WEIGHT_GENRE})`;
        summaryLog += `, Lang=${scoreDetails.lang.weightedScore.toFixed(1)}(${scoreDetails.lang.score.toFixed(0)}*${widgetConfig.TMDB_SCORE_WEIGHT_LANG})`;
        summaryLog += `, Pop=${scoreDetails.popularity.weightedScore.toFixed(1)}(${scoreDetails.popularity.score.toFixed(1)}*${widgetConfig.TMDB_SCORE_WEIGHT_POPULAR})`;
        summaryLog += `, Votes=${scoreDetails.votes.weightedScore.toFixed(1)}(${scoreDetails.votes.score.toFixed(1)}*${widgetConfig.TMDB_SCORE_WEIGHT_VOTES})`;
        summaryLog += `, Adult=${scoreDetails.adult.score.toFixed(0)}`; 
        summaryLog += ` | TOTAL SCORE: ${totalScore.toFixed(2)}`;
    }

    return { totalScore: totalScore, details: scoreDetails };
}

function generateTmdbSearchQueries_bg(originalTitle, chineseTitle, listTitle) {
    const coreQueries = new Set();
    const refineQueryForSearch = (text) => {
        if (!text || typeof text !== 'string') return "";
        let refined = text.trim();
        refined = refined.replace(/\s*\((\d{4}|S\d{1,2}|Season\s*\d{1,2}|第[一二三四五六七八九十零〇]+[季期部篇章])\)/gi, ''); 
        refined = refined.replace(/\s*\[(\d{4}|S\d{1,2}|Season\s*\d{1,2}|第[一二三四五六七八九十零〇]+[季期部篇章])\]/gi, ''); 
        refined = refined.replace(/\s*【(\d{4}|S\d{1,2}|Season\s*\d{1,2}|第[一二三四五六七八九十零〇]+[季期部篇章])】/gi, ''); 
        return normalizeTmdbQuery_bg(refined);
    };
    const addQueryToList = (text, list) => {
        if (!text || typeof text !== 'string') return;
        const refinedBase = refineQueryForSearch(text);
        if (refinedBase) list.add(refinedBase);
        const originalNormalized = normalizeTmdbQuery_bg(text);
        if (originalNormalized && originalNormalized !== refinedBase) list.add(originalNormalized);
        const firstPartOriginal = normalizeTmdbQuery_bg(text.split(/[:：\-\s（(【[]/)[0].trim()); 
        if (firstPartOriginal) list.add(firstPartOriginal);
        const noSeasonSuffix = normalizeTmdbQuery_bg(text.replace(/第.+[期季部篇章]$/g, '').trim());
        if (noSeasonSuffix && noSeasonSuffix !== originalNormalized && noSeasonSuffix !== refinedBase) list.add(noSeasonSuffix);
    };
    addQueryToList(originalTitle, coreQueries);
    addQueryToList(chineseTitle, coreQueries);
    addQueryToList(listTitle, coreQueries);
    [originalTitle, chineseTitle, listTitle].forEach(t => { if (t) { const normalized = normalizeTmdbQuery_bg(t); if (normalized) coreQueries.add(normalized); } });
    let queriesToProcess = Array.from(coreQueries).filter(q => q && q.length > 0);
    queriesToProcess = [...new Set(queriesToProcess)];
    if (queriesToProcess.length > WidgetConfig_bg.MAX_TOTAL_TMDB_QUERIES_TO_PROCESS) {
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索] 查询词过多 (${queriesToProcess.length}), 截断为 ${WidgetConfig_bg.MAX_TOTAL_TMDB_QUERIES_TO_PROCESS} 个`);
        queriesToProcess = queriesToProcess.slice(0, WidgetConfig_bg.MAX_TOTAL_TMDB_QUERIES_TO_PROCESS);
    }
    return queriesToProcess;
}

async function searchTmdb_bg(originalTitle, chineseTitle, listTitle, searchMediaType = CONSTANTS_bg.MEDIA_TYPES.TV, year = '', isLikelyMovieOrShort = false, isShortFilm = false, bgmItemDataForScoringOverride = null) {
    const cacheKeyComponents = { oT: originalTitle, cT: chineseTitle, lT: listTitle, media: searchMediaType, y: year, v: "1.8_prefilter_logic", lmos: isLikelyMovieOrShort, isf: isShortFilm }; 
    if (bgmItemDataForScoringOverride) {
        cacheKeyComponents.bRt = bgmItemDataForScoringOverride.bgm_rating_total;
        cacheKeyComponents.bSc = bgmItemDataForScoringOverride.bgm_summary_exists_in_chinese;
    }
    const cacheKeyParams = cacheKeyComponents;

    return CacheUtil_bg.cachedOrFetch(CONSTANTS_bg.CACHE_KEYS.TMDB_SEARCH, cacheKeyParams, async () => {
        let bestOverallMatch = null; let highestOverallScore = -Infinity;
        const validYear = year && /^\d{4}$/.test(year) ? parseInt(year, 10) : null;
        const searchIdentifierForLog = `(oT:${originalTitle?.substring(0,15)},cT:${chineseTitle?.substring(0,15)},lT:${listTitle?.substring(0,15)},y:${year},m:${searchMediaType})`;
        
        const stage1QuerySource = originalTitle || chineseTitle;
        if (validYear && stage1QuerySource) {
            const preciseQueryText = normalizeTmdbQuery_bg(stage1QuerySource);
            if (preciseQueryText) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} Query: "${preciseQueryText}", Year: ${validYear}`);
                try {
                    const params = { query: preciseQueryText, language: "zh-CN", include_adult: true }; 
                    if (searchMediaType === CONSTANTS_bg.MEDIA_TYPES.TV) {
                        params.first_air_date_year = validYear;
                    } else {
                        params.primary_release_year = validYear;
                    }
                    
                    const tmdbResponse = await fetchWithRetry_bg(`/search/${searchMediaType}`, { params }, 'get', true, WidgetConfig_bg.HTTP_MAIN_RETRIES);
                    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1RawRsp] ${searchIdentifierForLog} Query:"${preciseQueryText}", Raw TMDB Response: ${JSON.stringify(tmdbResponse)?.substring(0, 500)}`);
                    const results = tmdbResponse?.results || (Array.isArray(tmdbResponse) ? tmdbResponse : null);

                    if (results?.length > 0) {
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} Found ${results.length} results from TMDB for query "${preciseQueryText}" with year.`);
                        for (const result of results) {
                            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1ItemEval] ${searchIdentifierForLog} Evaluating TMDB ID: ${result.id}, Title: "${result.title || result.name}", Genres: ${JSON.stringify(result.genre_ids)}`);
                            
                            const tmdbVoteAverage_s1 = result.vote_average || 0;
                            const tmdbOverview_s1 = result.overview || "";
                            const isLowRating_s1 = tmdbVoteAverage_s1 < 3;
                            const hasChineseChars_s1 = /[\u4e00-\u9fa5]/.test(tmdbOverview_s1);
                            if (isLowRating_s1 && !hasChineseChars_s1) { 
                                continue; 
                            }
                            
                            if (searchMediaType === CONSTANTS_bg.MEDIA_TYPES.TV && !(result.genre_ids && result.genre_ids.includes(CONSTANTS_bg.TMDB_ANIMATION_GENRE_ID))) { 
                                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} 跳过非动画TV结果 "${result.name || result.title}" (ID: ${result.id})`); 
                                continue; 
                            }
                            
                            let score = scoreTmdbResult_bg(result, preciseQueryText, validYear, searchMediaType, originalTitle, chineseTitle, isLikelyMovieOrShort, isShortFilm);
                            if (result.release_date?.startsWith(String(validYear)) || result.first_air_date?.startsWith(String(validYear))) {
                                score += WidgetConfig_bg.TMDB_SEARCH_STAGE1_YEAR_STRICT_SCORE_BOOST;
                            }

                            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1ItemScore] ${searchIdentifierForLog} TMDB ID: ${result.id}, Title: "${result.title || result.name}", Score: ${score.toFixed(2)}`);
                            if (score > highestOverallScore) { 
                                highestOverallScore = score; 
                                bestOverallMatch = result; 
                            }
                        }
                        if (bestOverallMatch && WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} Stage 1 Best Match: ID ${bestOverallMatch.id}, Title:"${bestOverallMatch.title || bestOverallMatch.name}", Score: ${highestOverallScore.toFixed(2)}`);
                        if (highestOverallScore >= WidgetConfig_bg.TMDB_SEARCH_STAGE1_HIGH_CONFIDENCE_EXIT_SCORE) {
                            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} Stage 1 High Score Exit.`);
                            return bestOverallMatch;
                        }
                    } else {
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} No results from TMDB for query "${preciseQueryText}" with year.`);
                    }
                } catch (e) { 
                    if (WidgetConfig_bg.DEBUG_LOGGING) console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S1] ${searchIdentifierForLog} API call error:`, e.message); 
                    if (String(e.message).includes("401") || String(e.message).includes("403")) throw e; 
                }
            }
        } else if (WidgetConfig_bg.DEBUG_LOGGING && !stage1QuerySource && validYear){
        }

        const queriesToProcess = generateTmdbSearchQueries_bg(originalTitle, chineseTitle, listTitle);
        if (queriesToProcess.length === 0) { 
            if (WidgetConfig_bg.DEBUG_LOGGING && !bestOverallMatch) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} No queries for Stage 2 and no Stage 1 match.`);
            if (bestOverallMatch && highestOverallScore >= WidgetConfig_bg.TMDB_SEARCH_MIN_SCORE_THRESHOLD) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} No queries, returning acceptable Stage 1 match.`);
                return bestOverallMatch;
            }
            return null;
        }

        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} Queries (${queriesToProcess.length}): ${JSON.stringify(queriesToProcess).substring(0,150)}...`);
        
        const queryPromises = queriesToProcess.map(query => async () => {
            try {
                const params = { query: query, language: "zh-CN", include_adult: true }; 
                const tmdbSearchResponse = await fetchWithRetry_bg(`/search/${searchMediaType}`, { params }, 'get', true, WidgetConfig_bg.HTTP_MAIN_RETRIES);
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2RawRsp] ${searchIdentifierForLog} Query:"${query}", Raw TMDB Response: ${JSON.stringify(tmdbSearchResponse)?.substring(0, 500)}`);
                const searchResults = tmdbSearchResponse?.results || (Array.isArray(tmdbSearchResponse) ? tmdbSearchResponse : null);
                let currentBestForQuery = null; let highScoreForQuery = -Infinity;

                if (searchResults?.length > 0) {
                    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} Found ${searchResults.length} results from TMDB for query "${query}".`);
                    for (const result of searchResults) {
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2ItemEval] ${searchIdentifierForLog} Query:"${query}", Evaluating TMDB ID: ${result.id}, Title: "${result.title || result.name}", Genres: ${JSON.stringify(result.genre_ids)}`);
                        
                        const tmdbVoteAverage_s2 = result.vote_average || 0;
                        const tmdbOverview_s2 = result.overview || "";
                        const isLowRating_s2 = tmdbVoteAverage_s2 < 3;
                        const hasChineseChars_s2 = /[\u4e00-\u9fa5]/.test(tmdbOverview_s2);
                        if (isLowRating_s2 && !hasChineseChars_s2) { 
                            continue; 
                        }
                        
                        if (searchMediaType === CONSTANTS_bg.MEDIA_TYPES.TV && !(result.genre_ids && result.genre_ids.includes(CONSTANTS_bg.TMDB_ANIMATION_GENRE_ID))) { 
                            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} Query:"${query}", 跳过非动画TV结果 "${result.name || result.title}" (ID: ${result.id})`); 
                            continue; 
                        }
                        const scoringDataS2 = bgmItemDataForScoringOverride || {
                            originalTitle_bgm: originalTitle, chineseTitle_bgm: chineseTitle, year_bgm: validYear,
                            searchMediaType_bgm: searchMediaType, isLikelyMovieOrShort_bgm: isLikelyMovieOrShort, isShortFilm_bgm: isShortFilm,
                            bgm_rating_total: 0, bgm_summary_exists_in_chinese: false, 
                            bgm_id_for_log: `S2_${query?.substring(0,10)}`
                        };
                        const score = scoreTmdbResult_bg(result, query, validYear, searchMediaType, originalTitle, chineseTitle, isLikelyMovieOrShort, isShortFilm, scoringDataS2);
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2ItemScore] ${searchIdentifierForLog} Query:"${query}", TMDB ID: ${result.id}, Title: "${result.title || result.name}", Score: ${score.toFixed(2)}`);
                        if (score > highScoreForQuery) { 
                            highScoreForQuery = score; 
                            currentBestForQuery = result; 
                        }
                    }
                } else {
                    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} No results from TMDB for query "${query}".`);
                }
                return { result: currentBestForQuery, score: highScoreForQuery, query };
            } catch (e) { 
                if (WidgetConfig_bg.DEBUG_LOGGING) console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} API call error for query "${query}":`, e.message); 
                if (String(e.message).includes("401")||String(e.message).includes("403")) throw e; 
                return { result: null, score: -Infinity, query }; 
            }
        });

        for (let i = 0; i < queryPromises.length; i += WidgetConfig_bg.MAX_CONCURRENT_TMDB_SEARCHES) {
            const batch = queryPromises.slice(i, i + WidgetConfig_bg.MAX_CONCURRENT_TMDB_SEARCHES).map(p => p());
            try {
                const settledResults = await Promise.allSettled(batch);
                for (const sr of settledResults) {
                    if (sr.status === 'fulfilled' && sr.value.result && sr.value.score > highestOverallScore) { 
                        highestOverallScore = sr.value.score; 
                        bestOverallMatch = sr.value.result; 
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} New Best Overall (from query "${sr.value.query.substring(0,30)}...") ID ${bestOverallMatch.id}, Score: ${highestOverallScore.toFixed(2)}`);
                    }
                    else if (sr.status === 'rejected') { 
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} A query promise was rejected:`, sr.reason?.message); 
                        if (String(sr.reason?.message).includes("401")||String(sr.reason?.message).includes("403")) return null;
                    }
                }
            } catch (batchError) { 
                if (WidgetConfig_bg.DEBUG_LOGGING) console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索S2] ${searchIdentifierForLog} Batch execution error:`, batchError.message); 
                if (String(batchError.message).includes("401")||String(batchError.message).includes("403")) return null; 
            }
        }

        if (bestOverallMatch && highestOverallScore >= WidgetConfig_bg.TMDB_SEARCH_MIN_SCORE_THRESHOLD) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB搜索] ${searchIdentifierForLog} Final Match: ID ${bestOverallMatch.id}, Title:"${bestOverallMatch.title || bestOverallMatch.name}", Score: ${highestOverallScore.toFixed(2)}`);
            return bestOverallMatch;
        }
        return null; 
    });
}

function parseBangumiListItems_bg(htmlContent) {
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM列表解析_V2_DEBUG] 传入HTML内容 (前500字符): ${typeof htmlContent === 'string' ? htmlContent.substring(0, 500) : 'HTML内容非字符串或为空'}`);
    const $ = Widget.html.load(htmlContent); 
    const pendingItems = [];
    const listItemsSelector = 'ul#browserItemList li.item';
    const $listItems = $(listItemsSelector);
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM列表解析_V2_DEBUG] 使用选择器 "${listItemsSelector}" 找到 ${$listItems.length} 个列表项元素。`);

    $listItems.each((index, element) => {
        const $item = $(element); let subjectId = $item.attr('id');
        if (subjectId && subjectId.startsWith('item_')) { subjectId = subjectId.substring(5); } else { 
            if(WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM列表解析_V2_DEBUG] 无法解析条目ID for item at index ${index}:`, $item.find('h3 a.l').text() || '未知条目'); 
            return; 
        }
        const titleElement = $item.find('div.inner > h3 > a.l'); 
        const title = titleElement.text().trim(); 
        const detailLink = titleElement.attr('href');
        if (!detailLink || !detailLink.trim()) { 
            if(WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM列表解析_V2_DEBUG] 条目 "${title}" (ID: ${subjectId}) 没有有效的详情链接，已跳过。`); 
            return; 
        }
        const fullDetailLink = `${WidgetConfig_bg.BGM_BASE_URL}${detailLink}`; 
        let listCoverUrl = $item.find('a.subjectCover img.cover').attr('src');
        if (listCoverUrl && listCoverUrl.startsWith('//')) { listCoverUrl = 'https:' + listCoverUrl; } else if (!listCoverUrl) { listCoverUrl = ''; }
        const rating = $item.find('div.inner > p.rateInfo > small.fade').text().trim(); 
        const infoTextFromList = $item.find('div.inner > p.info.tip').text().trim();
        
        pendingItems.push({ id: subjectId, titleFromList: title, detailLink: fullDetailLink, coverFromList: listCoverUrl, ratingFromList: rating || "0", infoTextFromList: infoTextFromList });
    });
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM列表解析_V2_DEBUG] 函数结束，解析到 ${pendingItems.length} 个潜在条目。`);
    return pendingItems;
}

function buildBaseItemStructure_bg(pendingItem, detailData) {
    const {oTitle, cTitle, bPoster, rDate, dMTWidget, fRating} = detailData;
    const displayTitle = cTitle || oTitle || pendingItem.titleFromList || pendingItem.name_cn || pendingItem.name;
    let initialPoster = bPoster || pendingItem.coverFromList;
    if (!initialPoster && pendingItem.images?.large) {
        initialPoster = pendingItem.images.large.startsWith("//") ? "https:" + pendingItem.images.large : pendingItem.images.large;
    }
    return {
        id:String(pendingItem.id),
        type:"link",
        title:displayTitle,
        posterPath: initialPoster,
        backdropPath:'',
        releaseDate:rDate || pendingItem.air_date || '',
        mediaType:dMTWidget,
        rating:fRating || pendingItem.ratingFromList || (pendingItem.rating?.score ? pendingItem.rating.score.toFixed(1) : "0"),
        description: pendingItem.summary ? `[${pendingItem.weekday_cn || ''}] ${pendingItem.summary}`.trim() : (pendingItem.infoTextFromList || ""),
        genreTitle:null,
        link:pendingItem.detailLink || pendingItem.url || `${WidgetConfig_bg.BGM_BASE_URL}/subject/${pendingItem.id}`,
        tmdb_id:null,
        tmdb_overview:"",
        tmdb_genres:null,
        tmdb_tagline:"",
        tmdb_status:"",
        tmdb_original_title:"",
        tmdb_preferred_title:"",
        tmdb_origin_countries: [],
        tmdb_vote_count: null,
        bgm_id: String(pendingItem.id),
        bgm_score: pendingItem.rating?.score || (parseFloat(pendingItem.ratingFromList) || 0),
        bgm_rating_total: pendingItem.rating?.total || 0,
        bgm_info_text: pendingItem.infoTextFromList || ""
    };
}

let tmdbFullDetailFetchQueue_bg = [];
let isTmdbFullDetailFetchRunning_bg = false;
async function processTmdbFullDetailQueue_bg() {
    if (isTmdbFullDetailFetchRunning_bg || tmdbFullDetailFetchQueue_bg.length === 0) return;
    isTmdbFullDetailFetchRunning_bg = true;
    const batchSize = WidgetConfig_bg.MAX_CONCURRENT_TMDB_FULL_DETAILS_FETCH;
    const currentBatch = tmdbFullDetailFetchQueue_bg.splice(0, batchSize);

    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB完整详情队列] 处理批次大小: ${currentBatch.length}`);
    const promises = currentBatch.map(async (task) => {
        const { itemRef, tmdbSearchType, tmdbId } = task;
        try {
            if (!WidgetConfig_bg.FETCH_FULL_TMDB_DETAILS) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB完整详情队列] 警告: TMDB ID ${tmdbId} 的任务在队列中，但 FETCH_FULL_TMDB_DETAILS 为 false，已跳过。`);
                return;
            }
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB完整详情队列] 正在获取/填充 TMDB ID ${tmdbId} 的详情 (类型: ${tmdbSearchType})`);
            
            const tmdbDetail = await CacheUtil_bg.cachedOrFetch(
                CONSTANTS_bg.CACHE_KEYS.TMDB_FULL_DETAIL,
                { type: tmdbSearchType, id: tmdbId },
                async () => {
                    const response = await fetchWithRetry_bg(
                        `/${tmdbSearchType}/${tmdbId}`,
                        { params: { language: "zh-CN", append_to_response: WidgetConfig_bg.TMDB_APPEND_TO_RESPONSE } },
                        'get', true, WidgetConfig_bg.HTTP_MAIN_RETRIES
                    );
                    return response?.data || response;
                },
                { ttl: WidgetConfig_bg.TTL_TMDB_FULL_DETAIL_MS }
            );
            if (tmdbDetail) {
                populateItemFromTmdbFullDetail_bg(itemRef, tmdbDetail);
            } else if (WidgetConfig_bg.DEBUG_LOGGING) {
            }
        } catch (e) { if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB完整详情队列] 处理 TMDB ID ${tmdbId} 失败:`, e.message, e.stack?.substring(0,100)); }
    });
    await Promise.allSettled(promises);
    isTmdbFullDetailFetchRunning_bg = false;
    if (tmdbFullDetailFetchQueue_bg.length > 0) Promise.resolve().then(processTmdbFullDetailQueue_bg);
    else if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB完整详情队列] 处理完毕。`);
}

async function integrateTmdbDataToItem_bg(baseItem, tmdbResult, tmdbSearchType, bgmOriginalYear, isLikelyMovieOrShort, isShortFilm) {
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [TMDB集成] BGM "${(baseItem.title).substring(0,30)}..." (BGM ID: ${baseItem.bgm_id}, BGM Year: ${bgmOriginalYear || 'N/A'}, isShort: ${isShortFilm}) -> TMDB "${(tmdbResult.title||tmdbResult.name||'').substring(0,30)}..." (ID:${tmdbResult.id}, Year: ${(tmdbResult.release_date || tmdbResult.first_air_date)?.substring(0,4) || 'N/A'})`);
    
    const tmdbYearStr = (tmdbResult.release_date || tmdbResult.first_air_date || "").substring(0, 4);
    const tmdbYear = tmdbYearStr && /^\d{4}$/.test(tmdbYearStr) ? parseInt(tmdbYearStr, 10) : null;
    const bgmYear = bgmOriginalYear && /^\d{4}$/.test(String(bgmOriginalYear)) ? parseInt(String(bgmOriginalYear), 10) : null;

    if (isShortFilm) {
        let yearMismatchForShortFilm = false;
        if (bgmYear && tmdbYear) {
            if (Math.abs(bgmYear - tmdbYear) > 0) { 
                yearMismatchForShortFilm = true;
            }
        } else if (bgmYear || tmdbYear) { 
            yearMismatchForShortFilm = true;
        }

        if (yearMismatchForShortFilm) {
            baseItem.tmdb_id = String(tmdbResult.id); 
            if (WidgetConfig_bg.FETCH_FULL_TMDB_DETAILS) {
                if (!tmdbFullDetailFetchQueue_bg.some(task => task.tmdbId === tmdbResult.id && task.itemRef === baseItem)) {
                     tmdbFullDetailFetchQueue_bg.push({ itemRef: baseItem, tmdbSearchType, tmdbId: tmdbResult.id });
                    if (!isTmdbFullDetailFetchRunning_bg) Promise.resolve().then(processTmdbFullDetailQueue_bg);
                }
            }
            return; 
        }
    }
    
    
    const originalBgmRating = baseItem.rating;
    const originalBgmReleaseDate = baseItem.releaseDate;
    const originalBgmPoster = baseItem.posterPath;

    baseItem.id = String(tmdbResult.id);
    baseItem.type = "tmdb"; 
    baseItem.mediaType = tmdbSearchType;
    baseItem.tmdb_id = String(tmdbResult.id); 
    baseItem.title = (tmdbResult.title || tmdbResult.name || baseItem.title).trim();
    baseItem.posterPath = tmdbResult.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbResult.poster_path}` : originalBgmPoster;
    baseItem.backdropPath = tmdbResult.backdrop_path ? `https://image.tmdb.org/t/p/w780${tmdbResult.backdrop_path}`: '';
    baseItem.releaseDate = parseDate_bg(tmdbResult.release_date || tmdbResult.first_air_date) || originalBgmReleaseDate;
    baseItem.rating = tmdbResult.vote_average ? tmdbResult.vote_average.toFixed(1) : originalBgmRating;
    baseItem.description = tmdbResult.overview || baseItem.description;
    baseItem.genreTitle = null; 
    baseItem.link = null; 
    baseItem.tmdb_origin_countries = tmdbResult.origin_country || [];
    baseItem.tmdb_vote_count = tmdbResult.vote_count;

    if (WidgetConfig_bg.FETCH_FULL_TMDB_DETAILS) {
        if (!tmdbFullDetailFetchQueue_bg.some(task => task.tmdbId === tmdbResult.id && task.itemRef === baseItem)) {
             tmdbFullDetailFetchQueue_bg.push({ itemRef: baseItem, tmdbSearchType, tmdbId: tmdbResult.id });
            if (!isTmdbFullDetailFetchRunning_bg) Promise.resolve().then(processTmdbFullDetailQueue_bg);
        } else if (WidgetConfig_bg.DEBUG_LOGGING) {
        }
    } else {
        const currentDescription = String(baseItem.description || "");
        const dayPrefixMatch = currentDescription.match(/^\[.*?\]\s*/); 
        const dayPrefix = dayPrefixMatch ? dayPrefixMatch[0] : "";
        const baseDesc = currentDescription.replace(/^\[.*?\]\s*/, ''); 
        baseItem.description = `${dayPrefix}${baseDesc || ""}`.trim();
    }
}

async function getBangumiDetailCover_bg(subjectId, subjectDetailUrl, bangumiAccessToken = null, bangumiCookie = null) { 
    const cacheKeyParams = { subjectId }; 
    return CacheUtil_bg.cachedOrFetch(CONSTANTS_bg.CACHE_KEYS.BGM_DETAIL_COVER, cacheKeyParams, async () => {
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情封面] 尝试获取 BGM ID ${subjectId} 的高清封面从 ${subjectDetailUrl}, HasToken: ${!!bangumiAccessToken}`); 
        try {
            const detailCoverFetchOptions = {
                headers: { 
                    "Referer": `${WidgetConfig_bg.BGM_BASE_URL}/`,
                    "Accept-Language": "zh-CN,zh;q=0.9" 
                },
                bangumiAccessToken: bangumiAccessToken, 
            };
            const detailHtmlResponse = await fetchWithRetry_bg(
                subjectDetailUrl,
                detailCoverFetchOptions,
                'get', false, WidgetConfig_bg.HTTP_RETRIES
            );
            if (!detailHtmlResponse?.data) return null;
            const $ = Widget.html.load(detailHtmlResponse.data);
            let bPoster = $('#bangumiInfo .infobox a.thickbox.cover[href*="/l/"]').attr('href') ||
                          $('#bangumiInfo .infobox a.thickbox.cover[href*="/g/"]').attr('href') ||
                          $('#bangumiInfo .infobox img.cover[src*="/l/"]').attr('src') ||
                          $('#bangumiInfo .infobox img.cover[src*="/g/"]').attr('src');
            if (!bPoster) {
                bPoster = $('#bangumiInfo .infobox a.thickbox.cover').attr('href') || $('#bangumiInfo .infobox img.cover').attr('src') || '';
            }
            if (bPoster.startsWith('//')) bPoster = 'https:' + bPoster;
            if (bPoster && bPoster.includes('lain.bgm.tv/pic/cover/')) {
                bPoster = bPoster.replace(/\/(m|c|g|s)\//, '/l/'); 
            }
            if (bPoster && !bPoster.startsWith('http') && bPoster.includes('lain.bgm.tv')) {
                bPoster = (bPoster.startsWith('/') ? 'https:' : 'https:') + bPoster;
            } else if (bPoster && !bPoster.startsWith('http')) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情封面] BGM ID ${subjectId} 的封面路径非预期相对路径: ${bPoster}`);
                return null;
            }
            return bPoster || null;
        } catch (e) { if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情封面] 获取 BGM ID ${subjectId} 封面失败: ${e.message}`); return null; }
    }, { ttl: WidgetConfig_bg.TTL_BGM_DETAIL_COVER_MS });
}

async function getBgmdMap_bg() {
    const logPrefix = `${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGMD MapUtil]`;
    return CacheUtil_bg.cachedOrFetch(
        CONSTANTS_bg.CACHE_KEYS.BGMD_INDEX_DATA,
        'bgmd_index_map_v1', 
        async () => {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${logPrefix} Fetching and processing bgmd index.json from ${WidgetConfig_bg.BGMD_INDEX_URL}`);
            try {
                const response = await fetchWithRetry_bg(WidgetConfig_bg.BGMD_INDEX_URL, {}, 'get', false, WidgetConfig_bg.HTTP_MAIN_RETRIES);
                if (!response || !response.data || !response.data.bangumis || !Array.isArray(response.data.bangumis)) {
                    return new Map(); 
                }
                
                const bangumiArray = response.data.bangumis;
                const bgmdMap = new Map();
                
                for (const item of bangumiArray) {
                    if (item.id && item.tmdb && item.tmdb.id && item.tmdb.type) {
                        bgmdMap.set(String(item.id), {
                            tmdbId: String(item.tmdb.id),
                            tmdbType: String(item.tmdb.type).toLowerCase(), 
                            tmdbName: item.tmdb.name || "",
                            tmdbOriginalName: item.tmdb.original_name || ""
                        });
                    } else {
                    }
                }
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${logPrefix} Successfully processed ${bgmdMap.size} entries from bgmd index.json into map.`);
                return bgmdMap;
            } catch (error) {
                return new Map(); 
            }
        },
        { ttl: WidgetConfig_bg.TTL_BGMD_INDEX_MS }
    );
}

async function fetchItemDetails_bg(pendingItem, categoryHint, rankingContext = {}, bangumiAccessToken = null, bangumiCookie = null) { 
    const logPrefixDetails = `${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限]`;
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${logPrefixDetails} 处理 BGM ID: ${pendingItem.id} ("${pendingItem.titleFromList.substring(0,30)}...") 分类: ${categoryHint}, ContextYear: ${rankingContext?.year}, HasToken: ${!!bangumiAccessToken}`); 

    let oTitle = pendingItem.titleFromList; 
    let cTitleFromBgmDetail = null; 
    let jTitleFromBgmDetail = null; 
    let bPoster = pendingItem.coverFromList;
    let rDate = '';
    let fRating = pendingItem.ratingFromList || "0";
    let yearForTmdb = '';
    let dMTWidget = CONSTANTS_bg.MEDIA_TYPES.ANIME; 
    
    let tmdbSType = CONSTANTS_bg.MEDIA_TYPES.TV; 
    let isLikelyMovieOrShort = false;
    let isShortFilm = false;
    let determinedByInfoboxTV = false;
    let determinedByPageTagTV = false;

    let bgmTypeValueFromInfobox = ""; 

    if (pendingItem.infoTextFromList) {
        const yearMatchList = pendingItem.infoTextFromList.match(/(\d{4})(?:年)?/);
        if (yearMatchList && yearMatchList[1]) {
            yearForTmdb = yearMatchList[1];
        }
        const dateMatchInInfo = pendingItem.infoTextFromList.match(/(\d{4}年\d{1,2}月\d{1,2}日|\d{4}年\d{1,2}月|\d{4}年[春夏秋冬]|\d{4}年)/);
        if (dateMatchInInfo?.[0]) {
            const parsedDateFromList = parseDate_bg(dateMatchInInfo[0]);
            if (parsedDateFromList) rDate = parsedDateFromList;
        }
    }
    if (!rDate && yearForTmdb) rDate = `${yearForTmdb}-01-01`;

    let __bgmdHit = false;
    if (WidgetConfig_bg.BGM_USE_BGMD_INDEX) {
        try { const __m = await getBgmdMap_bg(); const __e = __m.get(String(pendingItem.id)); __bgmdHit = !!(__e && __e.tmdbId && __e.tmdbType); } catch (e) {}
    }
    try {
        if (!__bgmdHit && pendingItem.detailLink) {
            const detailFetchOptions = { 
                headers: { 
                    "Referer": `${WidgetConfig_bg.BGM_BASE_URL}/`, 
                    "Accept-Language": "zh-CN,zh;q=0.9" 
                },
                bangumiAccessToken: bangumiAccessToken, 
            };
            const detailHtmlResponse = await fetchWithRetry_bg( pendingItem.detailLink, detailFetchOptions, 'get', false, WidgetConfig_bg.HTTP_RETRIES );
            if (detailHtmlResponse?.data) {
                const $ = Widget.html.load(detailHtmlResponse.data);
                cTitleFromBgmDetail = getInfoFromBox_bg($, "中文名:");
                jTitleFromBgmDetail = getInfoFromBox_bg($, "日文名:") || getInfoFromBox_bg($, "日本語題:") || getInfoFromBox_bg($, "原作名:");
                bgmTypeValueFromInfobox = getInfoFromBox_bg($, "类型:");

                const pageTags = [];
                $('div#subject_detail div.subject_tag_section a.l').each((i, elem) => {
                    pageTags.push($(elem).text().toLowerCase());
                });
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] BGM ID ${pendingItem.id} - 页面标签: ${JSON.stringify(pageTags)}`);

                const theatricalMovieKeywords = ["剧场版", "动画电影", "电影", "film"];
                const ovaOadKeywords = ["ova", "oad"];
                const webAnimeKeywords = ["web动画", "webアニメ"];
                const shortFilmKeywordsInTags = ["短片", "short film", "short"];

                const lowerInfoboxType = bgmTypeValueFromInfobox.toLowerCase();
                let isTheatricalMovie = theatricalMovieKeywords.some(keyword => lowerInfoboxType.includes(keyword) || pageTags.some(tag => tag.toLowerCase().includes(keyword)));
                let isOvaOrOad = ovaOadKeywords.some(keyword => lowerInfoboxType.includes(keyword) || pageTags.some(tag => tag.toLowerCase().includes(keyword)));
                let isWebAnime = webAnimeKeywords.some(keyword => lowerInfoboxType.includes(keyword) || pageTags.some(tag => tag.toLowerCase().includes(keyword)));
                let hasShortFilmTag = pageTags.some(tag => shortFilmKeywordsInTags.some(keyword => tag.toLowerCase().includes(keyword)));

                if (!determinedByInfoboxTV && !determinedByPageTagTV) { 
                    if (isTheatricalMovie) {
                        tmdbSType = CONSTANTS_bg.MEDIA_TYPES.MOVIE;
                        isLikelyMovieOrShort = true;
                        isShortFilm = false; 
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 明确为剧场版/电影 -> MOVIE.`);
                        if (hasShortFilmTag) { 
                            isShortFilm = true;
                            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 剧场版/电影 同时标记为短片 -> isShortFilm=true.`);
                        }
                    } else if (isOvaOrOad) { 
                        tmdbSType = CONSTANTS_bg.MEDIA_TYPES.TV; 
                        isLikelyMovieOrShort = false;
                        isShortFilm = false;
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 明确为OVA/OAD (且非剧场版) -> TV.`);
                    } else if (isWebAnime) {
                        tmdbSType = CONSTANTS_bg.MEDIA_TYPES.MOVIE; 
                        isLikelyMovieOrShort = true;
                        isShortFilm = false; 
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 明确为WEB动画 -> MOVIE.`);
                        if (hasShortFilmTag) {
                           isShortFilm = true;
                           if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): WEB动画 同时标记为短片 -> isShortFilm=true.`);
                        }
                    } else if (hasShortFilmTag) { 
                        tmdbSType = CONSTANTS_bg.MEDIA_TYPES.MOVIE;
                        isLikelyMovieOrShort = true;
                        isShortFilm = true;
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 仅有短片标签 -> MOVIE, isShortFilm=true.`);
                    } else {
                        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 未匹配特定电影/OVA/WEB/短片类型，维持默认 tmdbSType=${tmdbSType} (通常是TV).`);
                    }
                } else {
                     if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB类型判断 (ID ${pendingItem.id}): 已通过Infobox/页面标签明确判断为TV (determinedByInfoboxTV=${determinedByInfoboxTV}, determinedByPageTagTV=${determinedByPageTagTV}).`);
                }

                let detailPagePoster = await getBangumiDetailCover_bg(String(pendingItem.id), pendingItem.detailLink, bangumiAccessToken, bangumiCookie); 
                if (detailPagePoster) bPoster = detailPagePoster;
                let rDateStrFromDetail = getInfoFromBox_bg($, "放送开始:") || getInfoFromBox_bg($, "上映年度:");
                if (rDateStrFromDetail) {
                    const parsedDetailDate = parseDate_bg(rDateStrFromDetail);
                    if (parsedDetailDate) rDate = parsedDetailDate;
                }
            }
        }
    } catch (htmlError) {
    }
    
    const item = buildBaseItemStructure_bg(pendingItem, { oTitle, cTitle: cTitleFromBgmDetail, bPoster, rDate, dMTWidget, fRating });
    
    if (WidgetConfig_bg.BGM_USE_BGMD_INDEX) {
        try {
            const bgmdMap = await getBgmdMap_bg();
            const bgmdEntry = bgmdMap.get(String(pendingItem.id));

            if (bgmdEntry && bgmdEntry.tmdbId && bgmdEntry.tmdbType) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${logPrefixDetails} Found mapping in BGMD for BGM ID ${pendingItem.id} -> TMDB ID ${bgmdEntry.tmdbId} (Type: ${bgmdEntry.tmdbType})`);
                
                const tmdbDetail = await CacheUtil_bg.cachedOrFetch(
                    CONSTANTS_bg.CACHE_KEYS.TMDB_FULL_DETAIL,
                    { type: bgmdEntry.tmdbType, id: bgmdEntry.tmdbId },
                    async () => {
                        const response = await fetchWithRetry_bg(
                            `/${bgmdEntry.tmdbType}/${bgmdEntry.tmdbId}`,
                            { params: { language: "zh-CN", append_to_response: WidgetConfig_bg.TMDB_APPEND_TO_RESPONSE } },
                            'get', true, WidgetConfig_bg.HTTP_MAIN_RETRIES
                        );
                        return response?.data || response;
                    },
                    { ttl: WidgetConfig_bg.TTL_TMDB_FULL_DETAIL_MS }
                );

                if (tmdbDetail && tmdbDetail.id) {
                    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${logPrefixDetails} Successfully fetched full TMDB details for mapped ID ${bgmdEntry.tmdbId}.`);
                    populateItemFromTmdbFullDetail_bg(item, tmdbDetail); 
                    item.id = String(tmdbDetail.id);
                    item.type = "tmdb";
                    item.mediaType = bgmdEntry.tmdbType; 
                    item.tmdb_id = String(tmdbDetail.id);
                    if (!item.title || item.title === (cTitleFromBgmDetail || oTitle) ) { 
                         item.title = item.tmdb_preferred_title || tmdbDetail.title || tmdbDetail.name || bgmdEntry.tmdbName || bgmdEntry.tmdbOriginalName || item.title;
                    }
                    item.posterPath = tmdbDetail.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbDetail.poster_path}` : item.posterPath;
                    item.backdropPath = tmdbDetail.backdrop_path ? `https://image.tmdb.org/t/p/w780${tmdbDetail.backdrop_path}`: '';
                    item.releaseDate = parseDate_bg(tmdbDetail.release_date || tmdbDetail.first_air_date) || item.releaseDate;
                    item.rating = tmdbDetail.vote_average ? tmdbDetail.vote_average.toFixed(1) : item.rating;
                    item.link = null; 

                    if (WidgetConfig_bg.DEBUG_LOGGING) {
                        const logItemOutput = {...item};
                        if(logItemOutput.tmdb_overview?.length>30) logItemOutput.tmdb_overview = logItemOutput.tmdb_overview.substring(0,27)+"...";
                        if(logItemOutput.description?.length>30) logItemOutput.description = logItemOutput.description.substring(0,27)+"...";
                    }
                    return item; 
                } else {
                    if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${logPrefixDetails} Failed to fetch TMDB details for mapped ID ${bgmdEntry.tmdbId} (BGM ID ${pendingItem.id}). Falling back to search.`);
                }
            } else if (bgmdEntry) {
                 if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${logPrefixDetails} BGMD entry for BGM ID ${pendingItem.id} found but invalid (missing tmdbId or tmdbType). Falling back to search. Entry:`, bgmdEntry);
            }
        } catch (bgmdError) {
        }
    }

    if ((!yearForTmdb || yearForTmdb === '') && item.releaseDate && typeof item.releaseDate === 'string' && item.releaseDate.length >= 4) {
        const yearFromItemReleaseDate = item.releaseDate.substring(0, 4);
        if (/^\d{4}$/.test(yearFromItemReleaseDate)) { 
            yearForTmdb = yearFromItemReleaseDate;
        }
    }
    
    const bgmSummaryForCheck = item.description || pendingItem.summary || getInfoFromBox_bg(Widget.html.load(pendingItem.detailLink ? (await PrefetchCache_bg.fetchAndCacheHtml(pendingItem.detailLink, {})) : ""), "简介") || pendingItem.infoTextFromList || "";
    const bgmHasChineseSummary = /[\u4e00-\u9fa5]/.test(bgmSummaryForCheck);
    const bgmRatingTotalFromBgm = pendingItem.rating?.total || item.bgm_rating_total || 0; 

    const bgmItemDataForScoring = {
        originalTitle_bgm: jTitleFromBgmDetail || oTitle,
        chineseTitle_bgm: cTitleFromBgmDetail || '',
        year_bgm: yearForTmdb,
        searchMediaType_bgm: tmdbSType,
        isLikelyMovieOrShort_bgm: isLikelyMovieOrShort,
        isShortFilm_bgm: isShortFilm,
        bgm_rating_total: bgmRatingTotalFromBgm, 
        bgm_summary_exists_in_chinese: bgmHasChineseSummary,
        bgm_id_for_log: String(pendingItem.id) 
    };
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] bgmItemDataForScoring for BGM ID ${pendingItem.id}: ${JSON.stringify(bgmItemDataForScoring).substring(0,300)}...`);

    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB搜索 for BGM ID ${pendingItem.id}: 原名="${jTitleFromBgmDetail || oTitle}", 中文名="${cTitleFromBgmDetail || ''}", 列表标题="${oTitle}", 最终年份="${yearForTmdb}", 类型="${tmdbSType}", isMovieOrShort=${isLikelyMovieOrShort}, isShort=${isShortFilm}`);
    
    const tmdbRes = await searchTmdb_bg(
        jTitleFromBgmDetail || oTitle, 
        cTitleFromBgmDetail, 
        oTitle, 
        tmdbSType, 
        yearForTmdb, 
        isLikelyMovieOrShort, 
        isShortFilm,
        bgmItemDataForScoring 
    );

    if (tmdbRes?.id) {
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB匹配成功 for BGM ID ${pendingItem.id}. TMDB ID: ${tmdbRes.id}`);
        await integrateTmdbDataToItem_bg(item, tmdbRes, tmdbSType, yearForTmdb, isLikelyMovieOrShort, isShortFilm);
    } else {
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM详情_极限] TMDB匹配失败 for BGM ID ${pendingItem.id}. 将使用 BGM 列表数据并尝试获取BGM详情页数据。`);
        try {
            const detailHtmlResponse = await fetchWithRetry_bg( pendingItem.detailLink, { headers: { "User-Agent": WidgetConfig_bg.BGM_API_USER_AGENT, "Referer": `${WidgetConfig_bg.BGM_BASE_URL}/`, "Accept-Language": "zh-CN,zh;q=0.9" } }, 'get', false, WidgetConfig_bg.HTTP_MAIN_RETRIES );
            if (!detailHtmlResponse?.data) throw new Error(`Bangumi详情页数据为空或无效: ${pendingItem.detailLink}`);
            
            const $ = Widget.html.load(detailHtmlResponse.data);
            item.title = ($('h1.nameSingle > a').first().text().trim()) || item.title;
            const cnTitleFromDetail = getInfoFromBox_bg($, "中文名:");
            if (cnTitleFromDetail) item.title = cnTitleFromDetail;

            let detailPagePoster = await getBangumiDetailCover_bg(String(pendingItem.id), pendingItem.detailLink, bangumiAccessToken, bangumiCookie); 
            if (detailPagePoster) item.posterPath = detailPagePoster;
            
            let rDateStrFromDetail = getInfoFromBox_bg($, "放送开始:") || getInfoFromBox_bg($, "上映年度:");
            item.releaseDate = parseDate_bg(rDateStrFromDetail) || item.releaseDate;
            item.rating = ($('#panelInterestWrapper .global_rating .number').text().trim()) || item.rating;
            const summaryFromDetail = getInfoFromBox_bg($, "简介");
            if(summaryFromDetail) item.description = summaryFromDetail;

        } catch (htmlError) {
        }
    }

    if (WidgetConfig_bg.DEBUG_LOGGING) {
        const logItemOutput = {...item};
        if(logItemOutput.tmdb_overview?.length>30) logItemOutput.tmdb_overview = logItemOutput.tmdb_overview.substring(0,27)+"...";
        if(logItemOutput.description?.length>30) logItemOutput.description = logItemOutput.description.substring(0,27)+"...";
    }
    return item;
}

async function processBangumiPage_bg(url, categoryHint, currentPageString, rankingContextInfo = {}, bangumiAccessToken = null, bangumiCookie = null) { 
    const currentPage = currentPageString ? parseInt(currentPageString, 10) : 0;
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理_V2_DEBUG] 列表页URL: ${url}, 当前页: ${currentPage > 0 ? currentPage : '未知/1'}, Context: ${JSON.stringify(rankingContextInfo)}, HasToken: ${!!bangumiAccessToken}`); 
    
    let listHtml;
    const commonHeaders = { 
        "Referer": `${WidgetConfig_bg.BGM_BASE_URL}/`, 
        "Accept-Language": "zh-CN,zh;q=0.9" 
    };
    const fetchOptions = { headers: commonHeaders, bangumiAccessToken: bangumiAccessToken, bangumiCookieString: bangumiCookie }; 

    const prefetchedHtmlPromise = PrefetchCache_bg.get(url); 
    if (prefetchedHtmlPromise) { 
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 使用预取缓存中的HTML Promise: ${url}`); 
        try { listHtml = await prefetchedHtmlPromise; } 
        catch (e) { 
            if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 预取HTML的Promise解析失败 (${url}): ${e.message}。将尝试重新获取。`); 
            listHtml = null; 
        }
    }

    if (!listHtml) { 
        if (WidgetConfig_bg.DEBUG_LOGGING && !prefetchedHtmlPromise) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 未在预取缓存中找到或预取失败，正常获取HTML: ${url}`); 
        try { 
            const listHtmlResp = await fetchWithRetry_bg(url, fetchOptions, 'get', false, WidgetConfig_bg.HTTP_MAIN_RETRIES); 
            if (!listHtmlResp?.data) throw new Error("列表页响应数据为空或无效"); 
            listHtml = listHtmlResp.data; 
        } catch (e) { 
            throw new Error(`请求Bangumi列表页失败: ${e.message}`); 
        } 
    }
    const pendingItems = parseBangumiListItems_bg(listHtml);

    if (pendingItems.length === 0) { if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 从HTML未解析到任何条目。`); return []; }
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 解析到 ${pendingItems.length} 个条目。开始并发获取详情 (最大并发: ${WidgetConfig_bg.MAX_CONCURRENT_DETAILS_FETCH})...`);
    // 连续并发池（v1.3.32）：原分批屏障等整批最慢一条才开下一批，改 worker 池保序
    const results = new Array(pendingItems.length).fill(null);
    let __nextIdx = 0;
    const __worker = async () => {
        while (__nextIdx < pendingItems.length) {
            const idx = __nextIdx++;
            const item = pendingItems[idx];
            try {
                results[idx] = await CacheUtil_bg.cachedOrFetch(
                    CONSTANTS_bg.CACHE_KEYS.ITEM_DETAIL_COMPUTED,
                    { itemId: item.id, category: categoryHint, scriptVer: CONSTANTS_bg.SCRIPT_VERSION, callingContextYear: rankingContextInfo?.year || 'all' },
                    () => fetchItemDetails_bg(item, categoryHint, rankingContextInfo, bangumiAccessToken, null),
                    { calculateTTL: calculateContentTTL_bg, context: { currentDate: new Date() }, ttlIdentifier: rankingContextInfo }
                );
            } catch (e) { console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 条目详情处理失败 (BGM ID: ${item.id}): `, e.message); }
        }
    };
    await Promise.all(Array.from({ length: Math.min(WidgetConfig_bg.MAX_CONCURRENT_DETAILS_FETCH, pendingItems.length) }, __worker));
    for (let i = results.length - 1; i >= 0; i--) if (!results[i]) results.splice(i, 1);


    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [BGM页面处理] 列表页处理完成。返回 ${results.length} 条有效结果.`);
    return results;
}

// Bangumi 管道优先（v1.3.32）：原刮削链每页 24 条要打 bangumi.tv 50+ 次
// （列表+逐条详情页+逐条封面页+预取下两页）再逐条 TMDB 搜索/详情，
// 真机约一分钟。改走自建管道预匹配 JSON（raw+jsDelivr 双链，条目带
// TMDB id/海报/评分/类型），一页只剩 1 次数据请求 + 富集层集数 detail
// （有 storage 缓存）；管道失败/超页才回退原刮削链，口径不变。
async function __ysBgmPipeline(file, page) {
    const urls = [
        "https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/" + file,
        "https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/" + file
    ];
    // raw 优先保新鲜（jsDelivr 分支缓存可滞后数小时，竞速会命中旧数据），失败切镜像
    let data = null;
    for (const url of urls) {
        try {
            const resp = await Widget.http.get(url);
            const d = resp && typeof resp.data === "string" ? JSON.parse(resp.data) : (resp && resp.data);
            const list = (d && (d.hot_anime || d.items)) || [];
            if (list.filter(function (a) { return a && Number(a.tmdbId || a.id) > 0; }).length >= 10) { data = d; break; }
        } catch (e) { /* 切镜像 */ }
    }
    if (!data) return null;
    const list = data.hot_anime || data.items || [];
    const matched = list.filter(function (a) { return a && Number(a.tmdbId || a.id) > 0; });
    if (matched.length < 10) return null;
    const start = (Math.max(1, parseInt(page, 10) || 1) - 1) * 40;
    const slice = matched.slice(start, start + 40);
    if (!slice.length) return null;
    return slice.map(function (a) {
        return {
            id: Number(a.tmdbId || a.id),
            type: "tmdb",
            title: a.title || a.sourceTitle || "",
            description: a.description || a.overview || "",
            releaseDate: a.releaseDate || "",
            backdropPath: a.backdropPath || "",
            posterPath: a.posterPath || "",
            rating: Number(a.rating) > 0 ? Number(a.rating) : 0,
            mediaType: a.mediaType || "tv",
            genreTitle: a.genreTitle || ""
        };
    });
}

async function __ysOrig_fetchRecentHot_bg(params = {}) { 
    const page = params.page || "1";
    const piped = await __ysBgmPipeline("bangumi-hot.json", page);
    if (piped) return piped;
    const category = CONSTANTS_bg.MEDIA_TYPES.ANIME; 
    const url = `${WidgetConfig_bg.BGM_BASE_URL}/${category}/browser/?sort=trends&page=${page}`;
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [模式] 获取近期热门动画: 页=${page}`);
    try { return await processBangumiPage_bg(url, category, page, { category, sort: 'trends' }); }
    catch (error) { console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [模式] fetchRecentHot_bg(页码:${page}) 发生顶层错误:`, error.message); return []; }
}

// 二次元近期趋势：包装官方 rex.bangumi trending 静态 JSON（条目带 TMDB id），
// 原样映射后走 __ysWrapEntry 富集补集数 tag/副标题（v1.3.26，用户 2026-12-31 要求集数角标）
async function __ysOrig_fetchBangumiTrending_bg(params = {}) {
    try {
        const resp = await Widget.http.get("https://assets.rexnow.tv/scripts/datas/rex/anime/latest_bangumi_trending.json");
        const list = resp && Array.isArray(resp.data) ? resp.data : [];
        return list.filter(function (a) { return a && a.bangumi_name && a.tmdb_info && a.tmdb_info.id; }).map(function (a) {
            const t = a.tmdb_info;
            return {
                id: t.id,
                type: "tmdb",
                title: a.bangumi_name,
                description: t.description || "",
                releaseDate: t.releaseDate || "",
                backdropPath: t.backdropPath || "",
                posterPath: t.posterPath || "",
                rating: t.rating || 0,
                mediaType: t.mediaType || "tv",
                genreTitle: t.genreTitle || ""
            };
        });
    } catch (e) { console.error("[模式] fetchBangumiTrending_bg 失败:", e && e.message); return []; }
}

async function __ysOrig_fetchAirtimeRanking_bg(params = {}) { 
    const category = CONSTANTS_bg.MEDIA_TYPES.ANIME; 
    
    const page = params.page || "1";
    const sort = params.sort || "rank";
    const title_keyword = params.title_keyword ? normalizeTmdbQuery_bg(params.title_keyword) : "";

    const typeFilter = params.type || "all"; 
    const yearFilter = params.year || "";
    const monthFilter = params.month || "all"; 
    const mainTagFilter = params.tag || "";
    const genreTagFilter = params.genre_tag || "";
    const regionFilter = params.region || "";
    const audienceFilter = params.audience || "";

    let baseUrl = `${WidgetConfig_bg.BGM_BASE_URL}/${category}/browser`;
    if (typeFilter !== "all" && typeFilter !== "") {
        baseUrl += `/${typeFilter}`;
    }
    baseUrl += `/?sort=${sort}&page=${page}`;

    let airtimeParam = "";
    if (yearFilter && /^\d{4}$/.test(yearFilter)) {
        airtimeParam = yearFilter;
        if (monthFilter !== "all" && /^\d{1,2}$/.test(monthFilter)) {
            airtimeParam += monthFilter.padStart(2, '0');
        }
    }
    if (airtimeParam) {
        baseUrl += `&airtime=${airtimeParam}`;
    }

    const allTagsToQuery = [mainTagFilter, genreTagFilter, regionFilter, audienceFilter].filter(t => t && t.trim() !== "");
    if (allTagsToQuery.length > 0) {
        allTagsToQuery.forEach(t => {
            baseUrl += `&tag=${encodeURIComponent(t.trim())}`;
        });
    }
    
    const url = baseUrl;
    let rankingContextIdentifierSuffix = `_type-${typeFilter}_year-${yearFilter}_month-${monthFilter}_mainTag-${mainTagFilter}_genre-${genreTagFilter}_region-${regionFilter}_audience-${audienceFilter}`;

    
    try {
        const rankingContextInfo = { 
            category, 
            type: typeFilter,
            year: yearFilter, 
            month: monthFilter, 
            sort, 
            mainTag: mainTagFilter,
            genreTag: genreTagFilter,
            region: regionFilter,
            audience: audienceFilter,
            cache_suffix: rankingContextIdentifierSuffix 
        };
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [fetchAirtimeRanking_bg] rankingContextInfo:`, rankingContextInfo);
        if (typeFilter === "all" && !yearFilter && monthFilter === "all" && sort === "rank" && allTagsToQuery.length === 0 && !title_keyword) {
            const pipedRank = await __ysBgmPipeline("bangumi-rank.json", page);
            if (pipedRank) return pipedRank;
        }
        let results = await processBangumiPage_bg(url, category, page, rankingContextInfo, null, null); 
        
        if (title_keyword && results && results.length > 0) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [fetchAirtimeRanking_bg] 关键词过滤: "${title_keyword}" on ${results.length} items.`);
            results = results.filter(item => {
                const itemTitle = normalizeTmdbQuery_bg(item.title);
                const itemOriginalTitle = normalizeTmdbQuery_bg(item.tmdb_original_title);
                const itemBgmName = normalizeTmdbQuery_bg(item.bgm_name); 
                const itemBgmNameCn = normalizeTmdbQuery_bg(item.bgm_name_cn);
                return itemTitle.includes(title_keyword) || 
                       (itemOriginalTitle && itemOriginalTitle.includes(title_keyword)) ||
                       (itemBgmName && itemBgmName.includes(title_keyword)) ||
                       (itemBgmNameCn && itemBgmNameCn.includes(title_keyword));
            });
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [fetchAirtimeRanking_bg] 关键词过滤后剩余: ${results.length} items.`);
        }
        return results;
    } catch (error) {
        return [];
    }
}

async function enhanceCalendarItemInBackground_bg(apiItemData, initialVideoItem) {
    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送增强] 处理 BGM ID: ${apiItemData.id}, 初始标题: ${initialVideoItem.title.substring(0,30)}`);
    
    let tmdbResultForLogic = null;
    let finalPosterPath = initialVideoItem.posterPath;
    let tmdbSearchType = ''; 

    try {
        const { id: bgmId, name: bgmName, name_cn: bgmNameCn, air_date: bgmAirDate, type: bgmApiType, url: bgmUrl } = apiItemData;
        const itemTitleForSearch = bgmNameCn || bgmName;
        const itemYear = bgmAirDate ? bgmAirDate.substring(0, 4) : '';
        
        tmdbSearchType = CONSTANTS_bg.MEDIA_TYPES.TV; 
        const titleLowerForTypeCheck = (itemTitleForSearch || "").toLowerCase();
        if (titleLowerForTypeCheck.includes("movie") || titleLowerForTypeCheck.includes("剧场版") || titleLowerForTypeCheck.includes("映画")) {
            tmdbSearchType = CONSTANTS_bg.MEDIA_TYPES.MOVIE;
        }

        tmdbResultForLogic = await searchTmdb_bg(bgmName, bgmNameCn, itemTitleForSearch, tmdbSearchType, itemYear);

        if (tmdbResultForLogic?.id) {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送增强] TMDB 匹配成功 for BGM ID ${bgmId}: TMDB ID ${tmdbResultForLogic.id}, 类型: ${tmdbSearchType}`);
            
            initialVideoItem.id = String(tmdbResultForLogic.id);
            initialVideoItem.type = "tmdb";
            initialVideoItem.mediaType = tmdbSearchType;
            initialVideoItem.tmdb_id = String(tmdbResultForLogic.id);
            initialVideoItem.title = (tmdbResultForLogic.title || tmdbResultForLogic.name || itemTitleForSearch).trim();
            finalPosterPath = tmdbResultForLogic.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbResultForLogic.poster_path}` : finalPosterPath;
            initialVideoItem.backdropPath = tmdbResultForLogic.backdrop_path ? `https://image.tmdb.org/t/p/w780${tmdbResultForLogic.backdrop_path}` : '';
            initialVideoItem.releaseDate = parseDate_bg(tmdbResultForLogic.release_date || tmdbResultForLogic.first_air_date) || bgmAirDate;
            initialVideoItem.rating = tmdbResultForLogic.vote_average ? tmdbResultForLogic.vote_average.toFixed(1) : initialVideoItem.rating;
            initialVideoItem.link = null;

            try {
                const basicTmdbDetailResponse = await fetchWithRetry_bg(`/${tmdbSearchType}/${tmdbResultForLogic.id}`, { params: { language: "zh-CN" } }, 'get', true, 1);
                const basicTmdbDetail = basicTmdbDetailResponse?.data || basicTmdbDetailResponse;
                if (basicTmdbDetail) {
                    if (basicTmdbDetail.origin_country && Array.isArray(basicTmdbDetail.origin_country) && basicTmdbDetail.origin_country.length > 0) {
                        initialVideoItem.tmdb_origin_countries = basicTmdbDetail.origin_country;
                    } else if (basicTmdbDetail.production_countries && Array.isArray(basicTmdbDetail.production_countries) && basicTmdbDetail.production_countries.length > 0) {
                        initialVideoItem.tmdb_origin_countries = basicTmdbDetail.production_countries.map(pc => pc.iso_3166_1);
                    } else {
                        initialVideoItem.tmdb_origin_countries = [];
                    }
                    if (typeof basicTmdbDetail.vote_count === 'number') {
                        initialVideoItem.tmdb_vote_count = basicTmdbDetail.vote_count;
                    }
                }
            } catch (e) {
                if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送增强] 获取TMDB ID ${tmdbResultForLogic.id} 初步国家/投票数信息失败: ${e.message}`);
            }

            if (WidgetConfig_bg.FETCH_FULL_TMDB_DETAILS) {
                tmdbFullDetailFetchQueue_bg.push({itemRef: initialVideoItem, tmdbSearchType, tmdbId: tmdbResultForLogic.id });
                if(!isTmdbFullDetailFetchRunning_bg) Promise.resolve().then(processTmdbFullDetailQueue_bg);
            }
        } else {
            if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送增强] TMDB 未匹配 BGM ID ${bgmId}.`);
            initialVideoItem.bgm_score = apiItemData.rating?.score || 0;
            initialVideoItem.bgm_rating_total = apiItemData.rating?.total || 0;
            const bgmDetailUrl = bgmUrl || `${WidgetConfig_bg.BGM_BASE_URL}/subject/${bgmId}`;
            try {
                 const bgmHighResCover = await getBangumiDetailCover_bg(String(bgmId), bgmDetailUrl, bangumiAccessToken, bangumiCookie); 
                 if (bgmHighResCover) finalPosterPath = bgmHighResCover;
            } catch (coverError) { /* ignore */ }
        }
        initialVideoItem.posterPath = finalPosterPath;
        CacheUtil_bg.set(CONSTANTS_bg.CACHE_KEYS.CALENDAR_ITEM_FINAL_DISPLAY, String(bgmId), Promise.resolve({...initialVideoItem}), WidgetConfig_bg.TTL_CALENDAR_ITEM_ENHANCED_MS);
        
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送增强] 处理完成 BGM ID: ${bgmId}. 最终ID: ${initialVideoItem.id}, 类型: ${initialVideoItem.type}`);
        return initialVideoItem;

    } catch (error) {
        initialVideoItem.bgm_score = apiItemData.rating?.score || 0;
        initialVideoItem.bgm_rating_total = apiItemData.rating?.total || 0;
        return initialVideoItem;
    }
}

async function __ysOrig_fetchDailyCalendarApi_bg(params = {}) { 
    const filterType = params.filterType || "today";
    const specificWeekdayParam = (filterType === "specific_day") ? params.specificWeekday : null;
    const sortOrder = params.dailySortOrder || "popularity_rat_bgm";
    const regionFilter = params.dailyRegionFilter || "all";

    if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送] 参数 - 筛选: ${filterType}, 星期: ${specificWeekdayParam}, 排序: ${sortOrder}, 区域: ${regionFilter}`);
    
    const actualApiUrl = `https://api.bgm.tv/calendar`;
    try {
        const apiResponse = await CacheUtil_bg.cachedOrFetch(
            CONSTANTS_bg.CACHE_KEYS.BGM_CALENDAR_API,
            'weekly_broadcast_data_v1.2_bg', 
            async () => {
                const response = await Widget.http.get(actualApiUrl, { headers: { "User-Agent": WidgetConfig_bg.BGM_API_USER_AGENT } });
                if (!response || !response.data) throw new Error("Bangumi 日历 API 响应为空或无效");
                return response.data;
            },
            { ttl: WidgetConfig_bg.TTL_CALENDAR_API_MS }
        );

        if (!Array.isArray(apiResponse)) {
        }

        let filteredApiItems = [];
        const today = new Date();
        const currentJsDay = today.getDay(); 
        let targetBgmApiWeekdayId = null; 

        if (filterType === "today") {
            targetBgmApiWeekdayId = CONSTANTS_bg.JS_DAY_TO_BGM_API_ID[currentJsDay];
        } else if (filterType === "specific_day" && specificWeekdayParam) {
            targetBgmApiWeekdayId = parseInt(specificWeekdayParam, 10); 
             if (isNaN(targetBgmApiWeekdayId) || targetBgmApiWeekdayId < 1 || targetBgmApiWeekdayId > 7) {
                targetBgmApiWeekdayId = CONSTANTS_bg.JS_DAY_TO_BGM_API_ID[currentJsDay]; 
                if (WidgetConfig_bg.DEBUG_LOGGING) console.warn(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送] 无效的指定星期: ${specificWeekdayParam}，已默认为今天。`);
            }
        }
        
        apiResponse.forEach(dayData => {
            if (!dayData.items || !Array.isArray(dayData.items)) return;
            const animeItemsToday = dayData.items.filter(item => item.type === 2); 
            if (animeItemsToday.length === 0) return;

            const dayOfWeekIdFromApi = dayData.weekday?.id; 
            let includeDay = false;
            switch (filterType) {
                case "today": if (dayOfWeekIdFromApi === targetBgmApiWeekdayId) includeDay = true; break;
                case "specific_day": if (dayOfWeekIdFromApi === targetBgmApiWeekdayId) includeDay = true; break;
                case "mon_thu": if (dayOfWeekIdFromApi >= 1 && dayOfWeekIdFromApi <= 4) includeDay = true; break;
                case "fri_sun": if (dayOfWeekIdFromApi >= 5 && dayOfWeekIdFromApi <= 7) includeDay = true; break;
                case "all_week": default: includeDay = true; break;
            }
            if (includeDay) {
                filteredApiItems.push(...animeItemsToday.map(item => ({ ...item, weekday_cn: dayData.weekday?.cn || `周${dayOfWeekIdFromApi}` })));
            }
        });
        
        if (filteredApiItems.length === 0) return [];

        const resultsToReturn = [];
        const enhancementPromises = [];

        for (const item of filteredApiItems) {
            const bgmIdStr = String(item.id);
            const cachedFinalItem = await CacheUtil_bg.get(CONSTANTS_bg.CACHE_KEYS.CALENDAR_ITEM_FINAL_DISPLAY, bgmIdStr);
            if (cachedFinalItem) {
                cachedFinalItem.bgm_rating_total = item.rating?.total || cachedFinalItem.bgm_rating_total || 0;
                cachedFinalItem.bgm_score = item.rating?.score || cachedFinalItem.bgm_score || 0;
                cachedFinalItem.bgm_air_date = item.air_date || cachedFinalItem.bgm_air_date;
                const currentDescription = String(cachedFinalItem.description || "");
                if (!currentDescription.startsWith(`[${item.weekday_cn}]`)) {
                    const baseDesc = currentDescription.replace(/^\[.*?\]\s*/, ''); 
                    cachedFinalItem.description = `[${item.weekday_cn}] ${baseDesc}`.trim();
                }
                resultsToReturn.push(cachedFinalItem);
                continue;
            }

            let cover = item.images?.large || item.images?.common || "";
            if (cover.startsWith("//")) cover = "https:" + cover;
            if (cover && cover.includes('lain.bgm.tv/pic/cover/')) {
                cover = cover.replace(/\/(m|c|g|s)\//, '/l/'); 
            }
            const dayName = item.weekday_cn || "放送日";

            const videoItem = {
                id: bgmIdStr, type: "link",
                title: `${item.name_cn || item.name}`,
                posterPath: cover, backdropPath: "",
                releaseDate: item.air_date || "",
                mediaType: CONSTANTS_bg.MEDIA_TYPES.ANIME, 
                rating: item.rating?.score ? item.rating.score.toFixed(1) : "N/A",
                description: `[${dayName}] ${item.summary || ""}`.trim(),
                link: item.url || `${WidgetConfig_bg.BGM_BASE_URL}/subject/${item.id}`,
                tmdb_id: null,
                bgm_id: String(item.id),
                bgm_collection_count: item.collection?.collect || 0,
                bgm_rating_total: item.rating?.total || 0,
                bgm_score: item.rating?.score || 0,
                bgm_air_date: item.air_date,
                tmdb_origin_countries: [],
                tmdb_vote_count: null,
                tmdb_overview: "", tmdb_genres: null, tmdb_tagline: "", tmdb_status: "", tmdb_original_title:"", tmdb_preferred_title:""
            };
            enhancementPromises.push(enhanceCalendarItemInBackground_bg(item, videoItem));
            resultsToReturn.push(videoItem);
        }
        
        if (enhancementPromises.length > 0) {
             await Promise.allSettled(enhancementPromises);
        }
        
        if (sortOrder !== "default") {
            resultsToReturn.sort((a, b) => {
                try {
                    if (sortOrder === "popularity_rat_bgm") return (b.bgm_rating_total || 0) - (a.bgm_rating_total || 0);
                    if (sortOrder === "score_bgm_desc") return (b.bgm_score || 0) - (a.bgm_score || 0);
                    if (sortOrder === "airdate_desc") {
                        const dateA = a.releaseDate || a.bgm_air_date; const dateB = b.releaseDate || b.bgm_air_date;
                        const timeA = dateA ? new Date(dateA).getTime() : 0; const timeB = dateB ? new Date(dateB).getTime() : 0;
                        if (!timeA && !timeB) return 0; if (!timeA) return 1; if (!timeB) return -1;
                        return timeB - timeA;
                    }
                } catch (e) { console.error(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送排序错误]`, e); return 0; }
                return 0;
            });
        }

        let finalFilteredResults = resultsToReturn;
        if (regionFilter !== "all") {
            finalFilteredResults = resultsToReturn.filter(item => {
                if (item.type === "tmdb" && item.tmdb_id) {
                    const countries = item.tmdb_origin_countries || [];
                    if (countries.length === 0) return regionFilter === "OTHER";
                    if (regionFilter === "JP") return countries.includes("JP");
                    if (regionFilter === "CN") return countries.includes("CN");
                    if (regionFilter === "US_EU") return countries.some(c => CONSTANTS_bg.REGION_FILTER_US_EU_COUNTRIES.includes(c));
                    if (regionFilter === "OTHER") {
                        const isJPCNUSEU = countries.includes("JP") || countries.includes("CN") || countries.some(c => CONSTANTS_bg.REGION_FILTER_US_EU_COUNTRIES.includes(c));
                        return !isJPCNUSEU;
                    }
                    return false;
                } else { 
                    return regionFilter === "all" || regionFilter === "OTHER"; 
                }
            });
        }
        
        if (WidgetConfig_bg.DEBUG_LOGGING) console.log(`${CONSTANTS_bg.LOG_PREFIX_GENERAL} [每日放送 API] 最终处理完成，返回 ${finalFilteredResults.length} 个条目。`);
        return finalFilteredResults;

    } catch (error) {
        return [];
    }
}

async function __ysOrig_fetchBangumiTagPage_bg(params = {}) {
    const category = CONSTANTS_bg.MEDIA_TYPES.ANIME; 
    const tagKeyword = params.tag_keyword || "";
    const sort = params.sort || "rank"; 
    const page = params.page || "1";
    const airtimeYear = params.airtime_year || "";
    const airtimeMonth = params.airtime_month || ""; 
    let url;

    let basePath = `${WidgetConfig_bg.BGM_BROWSE_URL || 'https://bangumi.tv'}/${category}/tag/`;
    const trimmedTag = tagKeyword.trim();

    if (trimmedTag) {
        basePath += `${encodeURIComponent(trimmedTag)}/`; 

        if (airtimeYear && /^\d{4}$/.test(airtimeYear)) {
            basePath += `airtime/`; 
            let airtimeDatePath = airtimeYear; 

            if (airtimeMonth && /^\d{1,2}$/.test(airtimeMonth)) {
                const monthNum = parseInt(airtimeMonth, 10);
                if (monthNum >= 1 && monthNum <= 12) {
                    airtimeDatePath += `-${String(monthNum).padStart(2, '0')}`; 
                }
            }
            basePath += airtimeDatePath; 
        } else {
            if (!basePath.endsWith('/')) {
                basePath += '/';
            }
        }
    } else {
        if (!basePath.endsWith('/')) {
            basePath += '/';
        }
    }
    
    url = `${basePath}?sort=${sort}&page=${page}`;


    try {
        const tagContextInfo = { 
            category, 
            tag: trimmedTag || "_all_tags_", 
            sort,
            airtime_year: airtimeYear,
            airtime_month: airtimeMonth
        };
        return await processBangumiPage_bg(url, category, page, tagContextInfo, null, null); 
    } catch (error) {
        return [];
    }
}



//===============剧集集数（修复版 v1.3.8）：TMDB 分集日期口径===============
const __ysEpisodeInfo = {
  _sem: 0,
  _queue: [],
  _inflight: {},
  empty() { return { total: 0, cur: 0, airCur: -1, ended: false, hasNext: false, failed: false, seasons: [], firstAir: "", genreIds: [], poster: "", backdrop: "", lastSeason: 0, lastEp: 0, nextSeason: 0, nextEp: 0, seasonPremiere: "" }; },
  key(id) { return "yingshi-ep:v4:" + id; }, // v4: 新增 seasonPremiere（新季 NEW 红点）
  airKey(id, season) { return "yingshi-air:v1:" + id + ":" + season; },
  async _acquire() {
    if (this._sem < 6) { this._sem++; return; }
    await new Promise(function (res) { __ysEpisodeInfo._queue.push(res); });
    this._sem++;
  },
  _release() {
    this._sem--;
    const next = this._queue.shift();
    if (next) next();
  },
  async tmdbGet(api, params) {
    await this._acquire();
    try {
      try { return await Widget.tmdb.get(api, { params: params }); }
      catch (e) { return await Widget.tmdb.get(api, { params: params }); }
    } finally { this._release(); }
  },
  _readRaw(key) {
    try {
      const v = Widget.storage.get(key);
      if (!v) return null;
      return typeof v === "string" ? JSON.parse(v) : v;
    } catch (e) { return null; }
  },
  read(id) {
    const v = this._readRaw(this.key(id));
    if (!v || typeof v !== "object" || !Array.isArray(v.seasons)) return null;
    if (!v.ended && typeof v.airCur !== "number") return null;
    if (!v.ended && v.airCur < -1) return null;
    const age = Date.now() - (Number(v.ts) || 0);
    // 总数滞后自愈（2026-12-30 豆瓣热榜 Harry Potter 只显 2、明日乐园只显 10，
    // TMDB 行同剧 2/8、10/18）：新剧开播初期 TMDB detail 的总集数三口径常只跟到
    // 已播集数（total==cur 且有下一集排期），applyToItem 护栏不发总集数 tag 防
    // 模板误判全集，角标只剩当前集数；此状态再按 12 小时缓存会把缺总数冻住，
    // 而其它模块缓存较新时已显 cur/total，两行就此分叉。滞后状态只缓存 1 小时
    // （与热榜入口 cacheDuration 3600、动漫共和国自愈节流同口径），到期强制
    // 重取 detail，TMDB 总数补齐后自动恢复 cur/total；1 小时内仍走缓存防连刷。
    // 旧版已写入的滞后缓存 ts 超过 1 小时即被此规则判过期，升级后首刷自愈，
    // 无需升缓存键。正常连载（total>cur）12 小时、完结 30 天口径不变。
    const laggingTotal = !v.ended && Number(v.cur) > 0 && Number(v.total) > 0 && Number(v.cur) >= Number(v.total);
    const ttl = v.ended ? 30 * 86400000 : (laggingTotal ? 900000 : (Number(v.total) > 0 ? 12 * 3600000 : 7 * 86400000));
    return age >= 0 && age < ttl ? v : null;
  },
  write(id, info) {
    try { Widget.storage.set(this.key(id), Object.assign({}, info, { ts: Date.now() })); } catch (e) {}
  },
  cumulative(seasons, season, episode) {
    let sum = 0;
    for (const pair of seasons || []) if (pair[0] > 0 && pair[0] < season) sum += pair[1];
    return sum + (Number(episode) || 0);
  },
  todayStr() {
    const d = new Date();
    const p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  },
  // air_date ≤ 设备本地今天累计（与 Rex 原生播出日历同口径，含当天集）；
  // -1=分集日期不可用（可缓存），-2=请求失败（不缓存，下次重试自愈）
  async fetchAir(id, info) {
    const seasons = (info.seasons || []).filter(function (pair) { return pair[0] > 0; });
    if (!seasons.length) return -1;
    let latest = 0;
    for (const pair of seasons) if (pair[0] > latest) latest = pair[0];
    let prior = 0;
    for (const pair of seasons) if (pair[0] < latest) prior += pair[1];
    const key = this.airKey(id, latest);
    let dates = null;
    const cached = this._readRaw(key);
    if (cached && Array.isArray(cached.dates)) {
      const age = Date.now() - (Number(cached.ts) || 0);
      if (age >= 0 && age < 12 * 3600000) dates = cached.dates;
    }
    if (!dates) {
      try {
        const s = await this.tmdbGet("tv/" + id + "/season/" + latest, { language: "zh-CN" });
        const eps = (s && Array.isArray(s.episodes)) ? s.episodes : [];
        dates = eps.slice().sort(function (a, b) { return (Number(a && a.episode_number) || 0) - (Number(b && b.episode_number) || 0); }).map(function (e) { return String((e && e.air_date) || ""); });
        try { Widget.storage.set(key, { dates: dates, ts: Date.now() }); } catch (e) {}
      } catch (e) { return -2; }
    }
    if (!dates.some(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); })) return -1;
    const today = this.todayStr();
    let n = 0;
    for (const d of dates) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today) n++;
    // 第四口径（2026-12-30 集数滞后优化）：最新季分集列表长度含未播集，
    // TMDB seasons.episode_count/number_of_episodes 滞后时靠它补总集数，零额外请求
    info.plannedTotal = prior + dates.length;
    return prior + n;
  },
  fetchOne(id) {
    const hit = this.read(id);
    if (hit) return Promise.resolve(hit);
    if (this._inflight[id]) return this._inflight[id];
    const p = this._fetchOne(id).then(function (info) { delete __ysEpisodeInfo._inflight[id]; return info; }, function (e) { delete __ysEpisodeInfo._inflight[id]; throw e; });
    this._inflight[id] = p;
    return p;
  },
  async _fetchOne(id) {
    const info = this.empty();
    let d;
    try {
      d = await this.tmdbGet("tv/" + id, { language: "zh-CN" });
    } catch (e) {
      info.failed = true;
      return info;
    }
    if (!d || typeof d !== "object") { info.failed = true; return info; }
    info.firstAir = String(d.first_air_date || "");
    info.genreIds = (Array.isArray(d.genres) ? d.genres : []).map(function (g) { return Math.floor(Number(g && g.id)) || 0; }).filter(function (x) { return x > 0; });
    info.poster = String(d.poster_path || "");
    info.backdrop = String(d.backdrop_path || "");
    info.seasons = (Array.isArray(d.seasons) ? d.seasons : []).map(function (x) { return [Math.floor(Number(x && x.season_number)) || 0, Math.floor(Number(x && x.episode_count)) || 0]; }).filter(function (pair) { return pair[0] > 0; });
    const seasonSum = info.seasons.reduce(function (sum, pair) { return sum + pair[1]; }, 0);
    const last = d.last_episode_to_air;
    let lastCum = 0;
    if (last && Number(last.season_number) > 0 && Number(last.episode_number) > 0) {
      info.lastSeason = Math.floor(Number(last.season_number));
      info.lastEp = Math.floor(Number(last.episode_number));
      lastCum = this.cumulative(info.seasons, info.lastSeason, info.lastEp);
    }
    const next = d.next_episode_to_air;
    if (next && Number(next.season_number) > 0 && Number(next.episode_number) > 0) {
      info.nextSeason = Math.floor(Number(next.season_number));
      info.nextEp = Math.floor(Number(next.episode_number));
    }
    if (info.lastSeason >= 2) {
      const srow = (Array.isArray(d.seasons) ? d.seasons : []).find(function (x) { return Math.floor(Number(x && x.season_number)) === info.lastSeason; });
      const sad = String((srow && srow.air_date) || "");
      if (/^\d{4}-\d{2}-\d{2}$/.test(sad)) info.seasonPremiere = sad;
      else if (info.lastEp === 1 && last && /^\d{4}-\d{2}-\d{2}$/.test(String(last.air_date || ""))) info.seasonPremiere = String(last.air_date);
    }
    // 总集数三口径取大：number_of_episodes 本身会滞后（武神主宰 702 vs 分季求和 720）
    info.total = Math.max(Math.floor(Number(d.number_of_episodes)) || 0, seasonSum, lastCum);
    info.hasNext = !!(d.next_episode_to_air && Number(d.next_episode_to_air.episode_number) > 0);
    const statusEnded = /^(Ended|Canceled)$/i.test(String(d.status || ""));
    if (statusEnded) {
      info.ended = true;
      info.airCur = info.total;
      info.cur = info.total > 0 ? info.total : lastCum;
    } else {
      try { info.airCur = await this.fetchAir(id, info); } catch (e) { info.airCur = -2; }
      if (Number(info.plannedTotal) > 0) info.total = Math.max(info.total || 0, info.plannedTotal);
      info.cur = info.airCur >= 0 ? info.airCur : lastCum;
      info.ended = info.total > 0 && info.cur >= info.total && !info.hasNext;
    }
    if (info.airCur !== -2 && !info.failed) this.write(id, info);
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
  tvIdOf(item) {
    if (!item || typeof item !== "object") return 0;
    const mt = item.mediaType || item.media_type || "";
    if (mt !== "tv") return 0;
    const raw = item.tmdb_id || item.tmdbId || item.id;
    const id = Math.floor(Number(raw));
    return id > 0 ? id : 0;
  },
  applyToItem(item, info) {
    if (!info || info.failed) return;
    const tmdbId = this.tvIdOf(item);
    const total = Math.floor(Number(info.total)) || 0;
    let cur = Math.floor(Number(info.cur)) || 0;
    if (total > 0 && cur > total) cur = total;
    const ended = !!info.ended;
    // 有下一集排期但总数口径已追平当前集数时，总数不可靠：不发总集数 tag，避免模板误判全集
    const displayTotal = ended ? total : (total > cur ? total : 0);
    let dur = "";
    if (ended) { const t = displayTotal > 0 ? displayTotal : cur; if (t > 0) dur = "全" + t + "集"; }
    else if (cur > 0) dur = "更新至" + cur + "集";
    else if (displayTotal > 0) dur = "全" + displayTotal + "集";
    // 日期回填：裸年/-01-01 垫日期/缺失时用 TMDB 真实首播日，首页 meta 才能显年月
    const rdNow = String(item.releaseDate || "");
    if (info.firstAir && /^\d{4}-\d{2}-\d{2}$/.test(info.firstAir) &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(rdNow) || /-01-01$/.test(rdNow))) {
      item.releaseDate = info.firstAir;
    }
    // 副标题日期统一最新季时间（2027-01-02 用户定）：多季剧取最新季首播日
    // （seasonPremiere），只往后取；releaseDate/首播行/副标题年月同源。
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(info.seasonPremiere || "")) &&
        String(info.seasonPremiere) > String(item.releaseDate || "")) {
      item.releaseDate = String(info.seasonPremiere);
    }
    if (!item.posterPath && info.poster) item.posterPath = info.poster;
    if (!item.backdropPath && info.backdrop) item.backdropPath = info.backdrop;
    if (dur) {
      item.durationText = dur;
      // description 首行再放一份集数：模板可从 durationText 或首行任一通道解析。
      const desc = String(item.description || "");
      const firstLine = desc.split("\n")[0].trim();
      if (firstLine !== dur) item.description = desc ? dur + "\n" + desc : dur;
    }
    // 首播行：模板 meta 日期通道（url 条目 releaseDate 可能到不了模板）
    const rdFull2 = /^\d{4}-\d{2}-\d{2}$/.test(String(item.releaseDate || "")) && !/-01-01$/.test(String(item.releaseDate)) ? String(item.releaseDate) : "";
    if (rdFull2 && /首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(item.description || ""))) {
      item.description = String(item.description).replace(/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/, "首播：" + rdFull2);
    } else if (rdFull2) {
      const lines = String(item.description || "") ? String(item.description).split("\n") : [];
      const at = lines.length && /^(?:更新至\d+集|全\d+集|共\d+集)$/.test(lines[0].trim()) ? 1 : 0;
      lines.splice(at, 0, "首播：" + rdFull2);
      item.description = lines.join("\n");
    }
    const nsDate = this.newSeasonDate(info);
    if (nsDate && !/新季[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(item.description || ""))) {
      const nlines = String(item.description || "") ? String(item.description).split("\n") : [];
      let at2 = nlines.findIndex(function (l) { return /首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(l); });
      at2 = at2 >= 0 ? at2 + 1 : (nlines.length && /^(?:更新至\d+集|全\d+集|共\d+集)$/.test(nlines[0].trim()) ? 1 : 0);
      nlines.splice(at2, 0, "新季：" + nsDate);
      item.description = nlines.join("\n");
    }
    let gt = String(item.genreTitle || "");
    if (!gt.replace(/★[\d.]+/g, "").trim() && Array.isArray(info.genreIds) && info.genreIds.length) {
      gt = info.genreIds.map(function (id) { return mapTmdbGenreIdToChineseName(id); }).filter(Boolean).join("•");
    }
    gt = gt.replace(/(^|[•·,，、\s]+)总\d+集(?=$|[•·,，、\s])/g, "$1").replace(/[•·,，、\s]+$/, "").trim();
    gt = gt.replace(/(^|[•·,，、\s]+)S\d{1,2}:(?:全\d+|\d+-\d+)(?=$|[•·,，、\s])/gi, "$1").replace(/[•·,，、\s]+$/, "").trim();
    // 与已验证链路（动漫共和国/平台剧场）同形：genreTitle 用逗号分隔，评分一位小数
    gt = gt.replace(/[•·]/g, ",");
    const sep = ","; // 模板 splitTags 不切空格，空格分隔会丢总集数 tag（2026-12-30 豆瓣行角标只显当前集数根因）
    const rating = Number(item.rating);
    if (isFinite(rating) && rating > 0) item.rating = Math.round(rating * 10) / 10;
    if (isFinite(rating) && rating > 0 && gt.indexOf("★") < 0) gt = gt ? gt + sep + "★" + rating.toFixed(1) : "★" + rating.toFixed(1);
    if (displayTotal > 0) gt = gt ? gt + sep + "总" + displayTotal + "集" : "总" + displayTotal + "集";
    const stag = this.seasonTag(info, cur, ended);
    if (stag) gt = gt ? gt + sep + stag : stag;
    if (gt) item.genreTitle = gt;
    // Rex 宿主会以 TMDB 元数据覆盖 tmdb 型条目的自定义字段，durationText/总集数 tag
    // 到不了首页模板；转 url 型自带字段，loadDetail 再还原 tmdb 条目进原生详情页。
    // 注意：条目只要还带 tmdbId/tmdb_id 等 TMDB 身份字段，宿主仍会按 TMDB 身份
    // 覆盖 description/genreTitle 并丢弃 durationText（v1.3.9 真机无药丸根因）；
    // 身份只编码进 link，与动漫共和国/平台剧场补丁版已验证形态一致。
    if (dur && tmdbId > 0 && item.type === "tmdb") {
      const link = "yingshi-air:tv:" + tmdbId;
      item.id = link;
      item.type = "url";
      item.link = link;
      // 字段白名单修剪：只保留已验证链路同形字段，其余（tmdb 身份、genreItems、
      // backdropPaths、peoples 等）全部剥离，避免宿主按 TMDB 身份重建或字段表过滤丢弃
      const keep = { id: 1, link: 1, type: 1, title: 1, mediaType: 1, description: 1, genreTitle: 1, releaseDate: 1, posterPath: 1, backdropPath: 1, coverUrl: 1, detailPoster: 1, rating: 1, durationText: 1, subtitle: 1, bgm_id: 1, voteCount: 1 };
      for (const k of Object.keys(item)) { if (!keep[k]) delete item[k]; }
    }
  },
  async apply(items) {
    if (!Array.isArray(items)) return items;
    const jobs = [];
    for (const item of items) {
      const id = this.tvIdOf(item);
      if (!id) continue;
      jobs.push(this.fetchOne(id).then(function (info) { __ysEpisodeInfo.applyToItem(item, info); }).catch(function () {}));
    }
    await Promise.all(jobs);
    return items;
  }
};

//===============副标题最终口径（修复版 v1.3.14，用户 2026-12-11 23:55 定、23:58 补过百规则）===============
// 列表页副标题：剧集「年月·集数段 ★评分」（如 2026-12·11/18 ★8.3、2008-01·62集 ★9.5；
// 年月与集数段用 · 无空格隔开，评分前单个空格、有评分才 append）；电影「年月  ★评分」
// （如 1994-09  ★9.3，年月后两个空格、★作分隔，不加 ·；用户 2026-12-11 23:22 定口径；无评分只写年月）。
// 集数段：连载「当前/总」不带「集」字、完结「全总」（2026-12-12 14:00 用户定：完结副标题全N不带集）、仅当前「当前」、仅总数「共总」；
// 总数>100（严格大于）时不显示总数：连载只写当前集数、完结过百写全N、
// 仅总数时集数段整体省略；总数恰好 100 仍显示。无集数数据时按电影式「年月  ★评分」。
// 类型一律不进列表页副标题；首页副标题是模板侧的事（年月·类型，走 home 模板 metaText），不在此改。
// 集数段合成：durationText（__ysEpisodeInfo.apply 产物）+ genreTitle 尾「总N集」tag——
//  "全N集"原样；"更新至C集"+总T集（T>C）→"C/T"；无总集数 tag 时只写当前集数
//  （"C"，与平台/终极聚合补丁同口径），不编造。无日期不编造（只有集数段时只写集数段+评分）；
//  无集数数据不编造（只有年月+评分时按电影式）；两者皆无不写 subtitle。
// 日期可信度（__ysSubtitleDate，沿用上一轮）：-01-01 一律只认年；日=01 的月-only 垫日期，
// 月本身是真实的，新口径只显年月、不显日，故年月段可信（旧口径显全日期时才需整段丢弃）。
// 日期可信度（只认真实日期，绝不编造月日）：
//  - TMDB 原始字段 release_date/first_air_date：全信；
//  - mediaType tv/movie 的条目：releaseDate 来自 TMDB（直接或经 parseDate_bg 原样保留），
//    全信，但结尾 -01-01 除外（IMDb 兜底 year+"-01-01"，只认年）；
//  - bgm_air_date/air_date（Bangumi 日历 API，恒为完整日期）：全信；
//  - 其余（mediaType anime/缺失：豆瓣、未匹配 TMDB 的 Bangumi）：releaseDate 全日期且日≠01
//    才信；日=01 只认年月（月-only 垫成的 YYYY-MM-01 与真 1 号无法区分，日不可信，
//    电影只取年月无影响）；-01-01 只认年；裸年只认年。
// 残缺口：真 1 月 1 日/每月 1 号首播的剧集在非 TMDB 来源下会丢日期段（只写集数段），
// 换取不把垫出来的 1 月 1 日/1 号当真日期。
function __ysSubtitleDate(item) {
  const out = { full: "", ym: "", year: "" };
  const raw = String(item.release_date || item.first_air_date || "").trim();
  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) { out.full = raw; out.ym = m[1] + "-" + m[2]; out.year = m[1]; return out; }
  const bgm = String(item.bgm_air_date || item.air_date || "").trim();
  m = bgm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) { out.full = bgm; out.ym = m[1] + "-" + m[2]; out.year = m[1]; return out; }
  const trusted = item.mediaType === "tv" || item.mediaType === "movie" || item.media_type === "tv" || item.media_type === "movie";
  const rd = String(item.releaseDate || "").trim();
  m = rd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    out.year = m[1];
    if (m[2] === "01" && m[3] === "01") return out; // 年-only 垫的，只认年
    out.ym = m[1] + "-" + m[2];
    if (trusted || m[3] !== "01") out.full = rd;
    return out;
  }
  if (/^(\d{4})$/.test(rd)) { out.year = rd; return out; }
  const y = __ysSubtitleYear(item);
  if (y) out.year = y;
  return out;
}
// 电影/剧集判定：mediaType 优先；豆瓣裸条目（无 mediaType）看 itemType/subtype；
// 再看入口级 fallbackKind；最后默认电影口径（保留年份·评分，
// 剧集口径在无集数数据时会整段空白）。注意只在副标题内判定，不写回 item，
// 否则 __ysEpisodeInfo 会拿豆瓣 id 当 TMDB id 查集数。
function __ysMediaKind(item, fallbackKind) {
  const mt = item.mediaType || item.media_type || "";
  if (mt === "movie") return "movie";
  if (mt === "tv" || mt === "anime") return "tv";
  const it = String(item.itemType || "");
  if (it === "电影" || it === "movie") return "movie";
  if (it === "剧集" || it === "电视剧" || it === "tv") return "tv";
  const st = String(item.subtype || "");
  if (st === "movie") return "movie";
  if (st === "tv") return "tv";
  if (fallbackKind === "movie" || fallbackKind === "tv") return fallbackKind;
  return "movie";
}
// 剧集副标题集数段：把药丸文案（durationText）+ genreTitle「总N集」tag 合成短格式（不带「集」字）。
// 连载「C/T」、完结「全T」；总集数不可靠（无 tag）时只写当前集数「C」，不编造；
// 未播「共T集」→「共T」；总数>100 时连载只写当前集数（完结一律全N、仅总数时返回 "" 省略整段）。
// 其余形态（「共N期」等）沿用 durationText 原文。
function __ysSubtitleEpSeg(item) {
  const dur = String(item.durationText || "").trim();
  if (!dur) return "";
  const ended = dur.match(/^(?:全|共)(\d+)(集|期|话)$/);
  if (ended) { const t = Number(ended[1]); return "全" + t + (ended[2] === "集" ? "" : ended[2]); }
  const curUnit = dur.match(/^更新至(\d+)(期|话)$/);
  if (curUnit) return curUnit[1] + curUnit[2];
  const cur = dur.match(/^更新至(\d+)集$/);
  if (cur) {
    const total = String(item.genreTitle || "").match(/总(\d+)集/);
    if (total && Number(total[1]) > Number(cur[1])) {
      const t = Number(total[1]);
      return t > 100 ? cur[1] : cur[1] + "/" + total[1];
    }
    return cur[1] + "集";
  }
  const upcoming = dur.match(/^共(\d+)集$/);
  if (upcoming) { const t = Number(upcoming[1]); return t > 100 ? "" : "全" + t; }
  return dur.replace(/^共(\d+)(集|期|话)$/, (m, n, u) => "全" + n + (u === "集" ? "" : u));
}
function __ysApplySubtitle(items, fallbackKind) {
  if (!Array.isArray(items)) return items;
  return items.map(function (item) {
    if (!item || typeof item !== "object" || !item.title) return item;
    const kind = __ysMediaKind(item, fallbackKind);
    const r = Number(item.rating);
    const rating = isFinite(r) && r > 0 ? Math.round(r * 10) / 10 : 0;
    const d = __ysSubtitleDate(item);
    const rTxt = rating > 0 ? "★" + rating.toFixed(1) : "";
    if (kind === "movie") {
      const segs = [];
      if (d.ym) segs.push(d.ym);
      else if (d.year) segs.push(d.year);
      if (rating > 0) segs.push("★" + rating.toFixed(1));
      if (segs.length > 0) item.subtitle = segs.join("  ");
    } else {
      // 剧集新口径（2026-12-11 23:55/23:58）：「年月·集数段 ★评分」，年月与集数段
      // 用 · 无空格隔开，评分前单个空格、有评分才 append；集数段不带「集」字，
      // 总数>100 时连载只写当前集数（完结写全N、仅总数时集数段省略，见
      // __ysSubtitleEpSeg）；无集数数据时按电影式「年月  ★评分」（两个空格）；
      // 无日期只写集数段+评分；两者皆无不写 subtitle。日期段取年月，无则退年份。
      const dateSeg = d.ym || d.year || "";
      const ep = __ysSubtitleEpSeg(item);
      if (dateSeg && ep) item.subtitle = dateSeg + "·" + ep + (rTxt ? " " + rTxt : "");
      else if (dateSeg) item.subtitle = dateSeg + (rTxt ? "  " + rTxt : "");
      else if (ep) item.subtitle = ep + (rTxt ? " " + rTxt : "");
    }
    return item;
  });
}
// 四段扩展保留：年份取自 releaseDate/card_subtitle/description
function __ysSubtitleYear(item) {
  const d = item.releaseDate || item.release_date || item.first_air_date || item.year || "";
  let m = String(d).match(/(\d{4})/);
  if (m) return m[1];
  const extra = [item.card_subtitle, item.cardSubtitle, item.description].filter(Boolean).join(" ");
  m = extra.match(/(?:^|[\s\/·|])((?:19|20)\d{2})(?:\b|[\s\/·|])/);
  return m ? m[1] : "";
}

// 入口包装（v1.3.11）：显式函数声明包装，替代 eval 重绑。
// eval 按字符串找函数名在加密/混淆运行时可能静默失败（try/catch 吞掉），
// 导致集数/副标题 apply 在真机上从未执行；显式声明与入口同名，宿主按名调用即命中。

// 日期富集（v1.3.15）：首页 meta 要「年月 · 类型」，豆瓣裸条目只有年、IMDb 未匹配
// 兜底 -01-01、电影条目无集数富集，月份在源头就丢了。能查 TMDB 的补真实日期：
//  - 有 TMDB id 的电影/剧集：detail 取 release_date/first_air_date；
//  - 豆瓣裸条目：按标题+年份精确匹配 TMDB 搜索（标题全等且年份一致才采信，防错配），
//    只补日期不换 id/海报/标题。查不到保持只有年，不编造月份。结果缓存 30 天。
function __ysFullDate(v) {
  const d = String(v || "");
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !/-01-01$/.test(d) ? d : "";
}
function __ysInsertPremiere(item, forceDate) {
  const d = forceDate || __ysFullDate(item.releaseDate);
  if (!d) return;
  if (/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(item.description || ""))) {
    if (forceDate) item.description = String(item.description).replace(/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/, "首播：" + d);
    return;
  }
  const lines = String(item.description || "") ? String(item.description).split("\n") : [];
  const at = lines.length && /^(?:更新至\d+集|全\d+集|共\d+集)$/.test(lines[0].trim()) ? 1 : 0;
  lines.splice(at, 0, "首播：" + d);
  item.description = lines.join("\n");
}
function __ysSeasonPremiereOf(d) {
  const last = d && d.last_episode_to_air;
  const lastSeason = Math.floor(Number(last && last.season_number)) || 0;
  if (lastSeason < 2) return "";
  const srow = (Array.isArray(d.seasons) ? d.seasons : []).find(function (x) { return Math.floor(Number(x && x.season_number)) === lastSeason; });
  const sad = String((srow && srow.air_date) || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(sad)) return sad;
  if (Math.floor(Number(last.episode_number)) === 1 && /^\d{4}-\d{2}-\d{2}$/.test(String(last.air_date || ""))) return String(last.air_date);
  return "";
}
async function __ysDateEnrich(items) {
  if (!Array.isArray(items)) return items;
  const jobs = [];
  for (const item of items) {
    if (!item || typeof item !== "object" || !item.title) continue;
    if (__ysFullDate(item.releaseDate)) { __ysInsertPremiere(item); continue; }
    const kind = __ysMediaKind(item, "");
    const tmdbId = Math.floor(Number(item.tmdb_id || item.tmdbId || (item.type === "tmdb" ? item.id : 0))) || 0;
    const year = String(item.releaseDate || "").match(/^(\d{4})/);
    const cacheKey = "ys-date:v3:" + (tmdbId > 0 ? kind + ":" + tmdbId : "douban:" + kind + ":" + item.title + ":" + (year ? year[1] : ""));
    jobs.push((async function () {
      let date = "";
      try {
        const cached = Widget.storage.get(cacheKey);
        const cv = typeof cached === "string" ? JSON.parse(cached) : cached;
        if (cv && typeof cv.date === "string" && Date.now() - (Number(cv.ts) || 0) < (cv.date ? 30 * 86400000 : 86400000)) date = cv.date;
      } catch (e) {}
      if (!date) {
        try {
          if (tmdbId > 0) {
            const d = await __ysEpisodeInfo.tmdbGet(kind + "/" + tmdbId, { language: "zh-CN" });
            date = /^\d{4}-\d{2}-\d{2}$/.test(String((d && (d.release_date || d.first_air_date)) || "")) ? String(d.release_date || d.first_air_date) : "";
            // 副标题日期统一最新季时间（2027-01-02 用户定）：detail 已在手，
            // 最新季首播日晚于首播日时取最新季（与 __ysEpisodeInfo 同口径）
            if (kind === "tv" && d) {
              const sp = __ysSeasonPremiereOf(d);
              if (sp && sp > date) date = sp;
            }
            if (date && !item.genreTitle && Array.isArray(d.genres)) {
              item.genreTitle = d.genres.map(function (g) { return mapTmdbGenreIdToChineseName(g && g.id); }).filter(Boolean).join("•");
            }
          } else if (item.type === "douban" && year) {
            const body = await __ysEpisodeInfo.tmdbGet("search/" + kind, { query: item.title, language: "zh-CN", include_adult: "false" });
            const norm = function (t) { return String(t || "").replace(/[\s·・:：\-—_]/g, "").toLowerCase(); };
            for (const r of (body && body.results) || []) {
              const rdRaw = String((r && (r.release_date || r.first_air_date)) || "");
              const rd = /^\d{4}-\d{2}-\d{2}$/.test(rdRaw) ? rdRaw : "";
              if (!rd || Math.abs(Number(rd.slice(0, 4)) - Number(year[1])) > 1) continue;
              const titles = [r.title, r.name, r.original_title, r.original_name];
              if (titles.some(function (t) { return norm(t) === norm(item.title); })) {
                date = rd;
                // 豆瓣裸条目同样统一最新季时间：匹配命中后补一次 detail 取最新季首播
                if (kind === "tv" && Number(r.id) > 0) {
                  try {
                    const dd = await __ysEpisodeInfo.tmdbGet("tv/" + Number(r.id), { language: "zh-CN" });
                    const sp2 = __ysSeasonPremiereOf(dd);
                    if (sp2 && sp2 > date) date = sp2;
                  } catch (e) {}
                }
                break;
              }
            }
          }
        } catch (e) { date = ""; }
        try { Widget.storage.set(cacheKey, { ts: Date.now(), date: date }); } catch (e) {}
      }
      if (date) { item.releaseDate = date; __ysInsertPremiere(item, date); }
    })());
  }
  await Promise.all(jobs);
  return items;
}
async function __ysWrapEntry(orig, params, fallbackKind, localFilter) {
  const items = __ysApplySubtitle(await __ysDateEnrich(await __ysEpisodeInfo.apply(await orig(params))), fallbackKind);
  return localFilter ? __ysApplyLocalFilter(items, params || {}) : items;
}
async function loadTodayHotTV(params) {
  params = params || {};
  // native=on（首页轮播 banner 行，EXPERIENCE 14.12）：不富集转 url 型，
  // 只返裸 tmdb 身份 {id:"tv.<id>", type:"tmdb"}，宿主原生渲染 logo 特效
  // 标题图/背景/多源评分；无有效 TMDB id 的条目直接过滤（本入口源头即
  // TMDB，正常全有 id，过滤只兜异常数据，不编造身份）。
  if (params.native === "on") {
    const items = await __ysOrig_loadTodayHotTV(params);
    return (Array.isArray(items) ? items : []).map(function (it) {
      const id = Math.floor(Number(it && it.id)) || 0;
      return id > 0 ? { id: "tv." + id, type: "tmdb" } : null;
    }).filter(Boolean);
  }
  return __ysWrapEntry(__ysOrig_loadTodayHotTV, params, "tv");
}
async function loadTodayHotMovies(params) { return __ysWrapEntry(__ysOrig_loadTodayHotMovies, params || {}, "movie"); }
async function tmdbTopRated(params) { return __ysWrapEntry(__ysOrig_tmdbTopRated, params || {}); }
async function tmdbUpcomingMovies(params) { return __ysWrapEntry(__ysOrig_tmdbUpcomingMovies, params || {}, "movie"); }
async function tmdbDiscoverByNetwork(params) { return __ysWrapEntry(__ysOrig_tmdbDiscoverByNetwork, params || {}); }
async function tmdbCompanies(params) { return __ysWrapEntry(__ysOrig_tmdbCompanies, params || {}); }
async function loadEnhancedDoubanList(params) { return __ysWrapEntry(__ysOrig_loadEnhancedDoubanList, params || {}, undefined, true); }
async function loadDoubanHotListWithTmdb(params) { return __ysWrapEntry(__ysOrig_loadDoubanHotListWithTmdb, params || {}, undefined, true); }
async function loadDoubanItemsFromApi(params) { return __ysWrapEntry(__ysOrig_loadDoubanItemsFromApi, params || {}, undefined, true); }
async function loadDoubanRecommendMovies(params) { return __ysWrapEntry(__ysOrig_loadDoubanRecommendMovies, params || {}, "movie"); }
async function loadDoubanRecommendShows(params) { return __ysWrapEntry(__ysOrig_loadDoubanRecommendShows, params || {}, "tv"); }
async function loadImdbCardItems(params) { return __ysWrapEntry(__ysOrig_loadImdbCardItems, params || {}, undefined, true); }
async function fetchRecentHot_bg(params) { return __ysWrapEntry(__ysOrig_fetchRecentHot_bg, params || {}, undefined, true); }
async function fetchBangumiTrending_bg(params) { return __ysWrapEntry(__ysOrig_fetchBangumiTrending_bg, params || {}, "tv", true); }
async function fetchAirtimeRanking_bg(params) { return __ysWrapEntry(__ysOrig_fetchAirtimeRanking_bg, params || {}); }
async function fetchDailyCalendarApi_bg(params) { return __ysWrapEntry(__ysOrig_fetchDailyCalendarApi_bg, params || {}); }
async function fetchBangumiTagPage_bg(params) { return __ysWrapEntry(__ysOrig_fetchBangumiTagPage_bg, params || {}); }



// ===== Danf 合并去重入口（热门/高分多源合并，来源可筛）=====
function __ysMergeKeys(it){
  if(!it) return [];
  var keys=[];
  var id=Math.floor(Number(it.tmdb_id||it.tmdbId||0))||0;
  if(!id&&it.type==="tmdb") id=Math.floor(Number(it.id))||0;
  if(!id){ var m=String(it.link||it.url||it.id||"").match(/(?:tv|movie)[:.\/_-](\d+)/); if(m) id=Number(m[1]); }
  if(id) keys.push("tmdb:"+id);
  var t=String(it.title||"").replace(/[\s·・:：\-—_]/g,"").toLowerCase();
  if(t) keys.push("t:"+t);
  return keys;
}
function __ysMergeDupDate(kept,it){
  var kd=String(kept.releaseDate||""), dd=String(it.releaseDate||"");
  var keptTv = kept.mediaType==="tv" || /^(?:更新至\d+集|全\d+集)$/.test(String(kept.durationText||""));
  if(/^\d{4}-\d{2}-\d{2}$/.test(dd)&&(!/^\d{4}-\d{2}-\d{2}$/.test(kd)||(keptTv&&dd>kd))){
    kept.releaseDate=dd; __ysInsertPremiere(kept,dd);
    if(typeof kept.subtitle==="string"&&kept.subtitle){
      kept.subtitle = /^\d{4}-\d{2}/.test(kept.subtitle)
        ? kept.subtitle.replace(/^\d{4}-\d{2}/, dd.slice(0,7))
        : dd.slice(0,7) + (/^\d/.test(kept.subtitle) ? "·" : "  ") + kept.subtitle;
    }
  } else if(/^\d{4}-\d{2}-\d{2}$/.test(kd)){ __ysInsertPremiere(kept,kd); }
}
// 热门合并 RRF（2027-01-03 用户定）：score=Σ 权重/(10+名次)，豆瓣60/TMDB40
// （多源按源权重拆分）；重复条目各源名次都计分，日期补齐同交错版。
function __ysMergeRRF(lists,weights,cap){
  var byKey={},entries=[];
  lists.forEach(function(arr,li){
    var w=Number((weights||[])[li])||0;
    (arr||[]).forEach(function(it,idx){
      if(!it||!it.title) return;
      var ks=__ysMergeKeys(it), e=null;
      ks.forEach(function(k){ if(!e&&byKey[k]) e=byKey[k]; });
      if(!e){ e={it:it,score:0,best:idx+1,ord:entries.length}; entries.push(e); }
      else if(e.it!==it){ __ysMergeDupDate(e.it,it); }
      ks.forEach(function(k){ byKey[k]=e; });
      e.score+=w/(10+idx+1);
      if(idx+1<e.best) e.best=idx+1;
    });
  });
  entries.sort(function(a,b){ return (b.score-a.score)||(a.best-b.best)||(a.ord-b.ord); });
  return entries.slice(0,cap).map(function(e){ return e.it; });
}
function __ysMergeLists(lists,cap,weights){
  if(weights) return __ysMergeRRF(lists,weights,cap);
  var seen={},out=[],idx=0,more=true;
  while(more&&out.length<cap){ more=false;
    for(var li=0;li<lists.length;li++){ var arr=lists[li]||[];
      if(idx<arr.length){ more=true; var it=arr[idx]; var ks=__ysMergeKeys(it);
        var kept=null; ks.forEach(function(k){ if(!kept&&seen[k]) kept=seen[k]; });
        if(it&&it.title&&kept){
          // 重复条目不丢信息：保留条目缺完整日期时，从重复源补首播日期
          // （豆瓣源只有年份/富集未命中时，TMDB/IMDb 源同片有完整日期）
          var kd=String(kept.releaseDate||""), dd=String(it.releaseDate||"");
          var keptTv = kept.mediaType==="tv" || /^(?:更新至\d+集|全\d+集)$/.test(String(kept.durationText||""));
          if(/^\d{4}-\d{2}-\d{2}$/.test(dd)&&(!/^\d{4}-\d{2}-\d{2}$/.test(kd)||(keptTv&&dd>kd))){
            // 重复源日期更完整/更晚（最新季口径）时升级保留条目，副标题年月同步
            kept.releaseDate=dd; __ysInsertPremiere(kept,dd);
            if(typeof kept.subtitle==="string"&&kept.subtitle){
              kept.subtitle = /^\d{4}-\d{2}/.test(kept.subtitle)
                ? kept.subtitle.replace(/^\d{4}-\d{2}/, dd.slice(0,7))
                : dd.slice(0,7) + (/^\d/.test(kept.subtitle) ? "·" : "  ") + kept.subtitle;
            }
          } else if(/^\d{4}-\d{2}-\d{2}$/.test(kd)){ __ysInsertPremiere(kept,kd); }
        }
        if(it&&it.title&&!kept){ ks.forEach(function(k){seen[k]=it;}); out.push(it); if(out.length>=cap)break; } } }
    idx++; }
  return out;
}
async function __ysTmdbRawList(endpoint,params,kind,mapFn,opts){
  // opts.pages: 每页段拉取的 TMDB 页数（默认双页凑40，trending 多拉页过滤用4页）；
  // opts.filter: 客户端过滤（条目带 voteCount/popularity/adult 内部字段供过滤）；
  // opts.raw: true 时返回未富集原始列表，由调用方合并后只富集最终40。
  opts=opts||{};
  var page=Math.max(1,parseInt(params&&params.page)||1);
  var per=Math.max(1,parseInt(opts.pages)||2);
  var jobs=[];
  for(var i=0;i<per;i++)(function(pg){
    jobs.push(Widget.tmdb.get(endpoint,{params:Object.assign({language:"zh-CN",page:pg},mapFn||{})}).catch(function(){return{results:[]};}));
  })((page-1)*per+1+i);
  // genre 名映射依赖 tmdbGenresCache，并行拉取（旧实现未拉，冷启动 genreTitle
  // 会是「未知类型(id)」）；拉不到时下方 genreTitle 留空，不编造类型名。
  jobs.push(fetchTmdbGenres().catch(function(){return null;}));
  var res=await Promise.all(jobs);
  var items=[],seen={};
  res.slice(0,per).forEach(function(r){((r&&r.results)||[]).forEach(function(i){
    if(!i||!i.id||seen[i.id]) return; seen[i.id]=1;
    var date=i.release_date||i.first_air_date||"";
    items.push({id:String(i.id),tmdbId:i.id,type:"tmdb",mediaType:kind,title:i.title||i.name,releaseDate:date,
      genreTitle:tmdbGenresCache?getTmdbGenreTitles(i.genre_ids||[],kind):"",
      posterPath:i.poster_path?("https://image.tmdb.org/t/p/w500"+i.poster_path):"",
      backdropPath:i.backdrop_path?("https://image.tmdb.org/t/p/w780"+i.backdrop_path):"",
      rating:Number(i.vote_average)||0,description:i.overview||"",
      voteCount:Number(i.vote_count)||0,popularity:Number(i.popularity)||0,adult:!!i.adult,
      originCountry:Array.isArray(i.origin_country)?i.origin_country.map(function(c){return String(c||"").toUpperCase();}).filter(Boolean):[],
      originalLanguage:String(i.original_language||"").toLowerCase()});
  });});
  if(typeof opts.filter==="function") items=items.filter(opts.filter);
  // 内部字段（voteCount/popularity/adult/originCountry/originalLanguage）供
  // 客户端过滤/地区判定/heat 排序；raw 模式由调用方用完删除，非 raw 在此删除
  if(opts.raw) return items;
  items.forEach(function(it){delete it.voteCount;delete it.popularity;delete it.adult;delete it.originCountry;delete it.originalLanguage;});
  return __ysWrapEntry(async function(){return items;},{},kind);
}
// weights 可为数组（与 defs 同序）、来源名->权重映射，或函数
// (lists,chosen)=>数组/映射（按实际候选判定，如某源为空回退旧权重）；
// 一律按 chosen 对齐后再进 RRF，单源不走 RRF。未知 source 按全部处理。
function __ysResolveWeights(weights,lists,chosen){
  var w=typeof weights==="function"?weights(lists,chosen):weights;
  if(w&&!Array.isArray(w)&&typeof w==="object"){
    return chosen.map(function(d){return Number(w[d[0]])||0;});
  }
  return w;
}
async function __ysMerged(params,defs,weights){
  params=params||{}; var src=params.source||"all";
  var chosen=defs.filter(function(d){return src==="all"||src===d[0];});
  if(!chosen.length){ chosen=defs; src="all"; }
  var lists=await Promise.all(chosen.map(function(d){return Promise.resolve().then(d[1]).catch(function(){return[];});}));
  lists=lists.map(function(a){return Array.isArray(a)?a:[];});
  if(src!=="all") return lists[0]||[];
  return __ysMergeLists(lists,40,__ysResolveWeights(weights,lists,chosen));
}
async function loadMergedHotTV(params){
  var page=(params&&params.page)||1;
  return __ysMerged(params,[
    ["global",function(){return __ysTmdbRawList("/trending/tv/week",params,"tv");}],
    ["douban",function(){return loadDoubanHotListWithTmdb({url:"https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/tv_real_time_hotest/&dt_dapp=1",type:"tv",page:page});}],
    ["tmdb",function(){return loadTodayHotTV({page:page,language:"zh-CN"});}]
  ]);
}
// 热门电影四源（Danf V2）：TMDB 周趋势 + 豆瓣热映 + IMDb 热门 +
// TMDB 热度补充，四源统一只留首映在最近180天内且不晚于今天的电影
// （旧片/未来片不进热门行；
// trending day 源已移除，loadTodayHotMovies 入口本身保留不动）。
function __ysDateStr(d){
  var p=function(n){return String(n).padStart(2,"0");};
  return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());
}
function __ysRecent90Window(){
  var now=new Date();
  var end=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var start=new Date(end.getFullYear(),end.getMonth(),end.getDate()-180);
  return {start:__ysDateStr(start),end:__ysDateStr(end)};
}
function __ysInRecent90(dateStr,win){
  // 只认完整 YYYY-MM-DD 且为真实日期；缺失/只有年份无法证明在180天内，一律排除
  var s=String(dateStr||"");
  var m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m) return false;
  var d=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
  if(d.getFullYear()!==Number(m[1])||d.getMonth()!==Number(m[2])-1||d.getDate()!==Number(m[3])) return false;
  return s>=win.start&&s<=win.end;
}
// ===== 地区/类型/状态/排序（分类页筛选，热门电影+高分共用）=====
// 字段可得性：TMDB 电影列表条目（trending/discover）无 origin_country，只有
// original_language；origin_country 在 movie detail（及 production_countries）。
// discover 可服务端 with_origin_country 精确过滤；trending/豆瓣候选靠 detail
// 查 origin（缓存30天、语言预筛减调用，见 __ysFilterMoviesByRegion）。
// 高分管道 item 带 origin 数组，直接全量过滤；管道未带某维度字段时该维度
// 不过滤（防过渡期筛成空榜），fallback 条目无该字段时保留（尽力而为）。
var __YS_REGION_LISTED={CN:1,US:1,GB:1,JP:1,KR:1};
var __YS_EUROPE={FR:1,DE:1,IT:1,ES:1,PT:1,NL:1,BE:1,LU:1,CH:1,AT:1,IE:1,DK:1,SE:1,NO:1,FI:1,IS:1,PL:1,CZ:1,SK:1,HU:1,RO:1,BG:1,GR:1,HR:1,SI:1,RS:1,BA:1,ME:1,MK:1,AL:1,EE:1,LV:1,LT:1,MT:1,CY:1,AD:1,MC:1,LI:1,SM:1,VA:1,BY:1,UA:1,MD:1,RU:1,TR:1};
function __ysNormOrigin(v){
  return Array.isArray(v)?v.map(function(c){return String(c||"").toUpperCase();}).filter(Boolean):[];
}
function __ysNormRegion(v,allowEU){
  var r=String(v||"").toUpperCase();
  if(__YS_REGION_LISTED[r]||r==="OTHER") return r;
  if(allowEU&&r==="EU") return r;
  return "";
}
// otherIncludesEurope: 热门电影无「其他欧洲」选项，其他=非中美英日韩（含欧洲）；
// 高分有 EU 选项，其他=非列举国家且非欧洲。多国合拍任一命中即算该地区。
function __ysMatchRegion(origin,region,lang,otherIncludesEurope){
  if(!region) return true;
  var o=__ysNormOrigin(origin);
  if(!o.length){
    // origin 不可得时 original_language 近似：ja→JP、ko→KR、zh→CN 可靠性较高；
    // en 无法区分美/英/加/澳，一律判未知（不命中）；其它语言判「其他」近似
    var l=String(lang||"").toLowerCase();
    if(l==="ja") o=["JP"];
    else if(l==="ko") o=["KR"];
    else if(l==="zh"||l==="cn") o=["CN"];
    else if(l&&l!=="en") o=["__OTHER_LANG__"];
    else return false;
  }
  if(__YS_REGION_LISTED[region]) return o.indexOf(region)>=0;
  if(region==="EU") return o.some(function(c){return !!__YS_EUROPE[c];});
  if(region==="OTHER") return o.some(function(c){
    return c==="__OTHER_LANG__"||(!__YS_REGION_LISTED[c]&&(otherIncludesEurope||!__YS_EUROPE[c]));
  });
  return true;
}
function __ysItemOrigin(it){
  if(!it) return [];
  return __ysNormOrigin(it.__origin||it.origin||it.originCountry||it.origin_country||it.tmdb_origin_countries);
}
function __ysEndedOf(raw){
  if(!raw||typeof raw!=="object") return null;
  if(typeof raw.ended==="boolean") return raw.ended;
  var st=String(raw.status||"");
  if(/ended|canceled|cancelled|完结/i.test(st)) return true;
  if(/returning|in production|planned|pilot|ongoing|连载/i.test(st)) return false;
  var dur=String(raw.durationText||"");
  if(/^全\d+集$/.test(dur)) return true;
  if(/^更新至\d+集$/.test(dur)) return false;
  return null;
}
function __ysMatchType(genreTitle,type){
  if(!type) return true;
  var segs=String(genreTitle||"").split(/[,，•·\/]/).map(function(x){return x.trim();}).filter(Boolean);
  // 关键词包含匹配：科幻⊂科幻奇幻、动作⊂动作冒险、战争⊂战争政治
  return segs.some(function(x){return x===type||x.indexOf(type)>=0;});
}
function __ysNormSort(v){
  return ["rating","time_desc","time_asc","heat"].indexOf(v)>=0?v:"default";
}
// 排序：rating 评分降序 / time_desc 上映·首播倒序 / time_asc 正序（无日期
// 垫底）/ heat 评分人数降序（voteCount，popularity 次序）。同值保原序（稳定）。
function __ysSortItems(items,sort){
  if(!Array.isArray(items)||sort==="default") return items;
  var key=function(it){
    if(sort==="rating") return Number(it.rating)||0;
    if(sort==="heat") return Number(it.__voteCount!=null?it.__voteCount:it.voteCount)||0;
    return String(it.releaseDate||"");
  };
  return items.map(function(it,i){return {it:it,i:i};}).sort(function(a,b){
    var ka=key(a.it),kb=key(b.it),d=0;
    if(sort==="time_desc"||sort==="time_asc"){
      if(!ka&&!kb) d=0;
      else if(!ka) d=1;
      else if(!kb) d=-1;
      else d=ka<kb?-1:(ka>kb?1:0);
      if(sort==="time_desc") d=-d;
    }else{
      d=kb-ka;
      if(d===0&&sort==="heat") d=(Number(b.it.__popularity!=null?b.it.__popularity:b.it.popularity)||0)-(Number(a.it.__popularity!=null?a.it.__popularity:a.it.popularity)||0);
    }
    return d!==0?d:(a.i-b.i);
  }).map(function(x){return x.it;});
}
// 电影 detail 信息（origin/语言/评分人数/热度）缓存：地区判定与豆瓣 heat 共用。
// 有 origin 缓存30天、无 origin 缓存1天、请求失败不缓存（下次重试）。
var __ysMovieInfoInflight={};
async function __ysResolveMovieInfo(item){
  var known=__ysItemOrigin(item);
  var lang=String((item&&item.originalLanguage)||"").toLowerCase();
  if(known.length&&(Number(item.voteCount)>0)) return {origin:known,lang:lang,voteCount:Number(item.voteCount)||0,popularity:Number(item.popularity)||0};
  var id=Math.floor(Number(item&&(item.tmdbId||(item.type==="tmdb"?item.id:0))))||0;
  if(id<=0) return {origin:known,lang:lang,voteCount:Number(item&&item.voteCount)||0,popularity:Number(item&&item.popularity)||0};
  var cacheKey="ys-movie-info:v1:"+id;
  try{
    var cv=Widget.storage.get(cacheKey); cv=typeof cv==="string"?JSON.parse(cv):cv;
    if(cv&&Array.isArray(cv.origin)&&Date.now()-(Number(cv.ts)||0)<(cv.origin.length?30*86400000:86400000)) return cv;
  }catch(e){}
  if(__ysMovieInfoInflight[id]) return __ysMovieInfoInflight[id];
  var p=(async function(){
    try{
      var d=await __ysEpisodeInfo.tmdbGet("movie/"+id,{language:"zh-CN"});
      var origin=__ysNormOrigin(d&&d.origin_country);
      if(!origin.length&&d&&Array.isArray(d.production_countries)){
        origin=d.production_countries.map(function(c){return String((c&&c.iso_3166_1)||"").toUpperCase();}).filter(Boolean);
      }
      var info={origin:origin,lang:String((d&&d.original_language)||lang||"").toLowerCase(),
        voteCount:Number(d&&d.vote_count)||0,popularity:Number(d&&d.popularity)||0,ts:Date.now()};
      try{Widget.storage.set(cacheKey,info);}catch(e){}
      return info;
    }catch(e){
      return {origin:known,lang:lang,voteCount:Number(item.voteCount)||0,popularity:Number(item.popularity)||0};
    }finally{ delete __ysMovieInfoInflight[id]; }
  })();
  __ysMovieInfoInflight[id]=p;
  return p;
}
// 语言预筛：语言与目标地区明显不兼容的候选不查 detail（如地区=中国时
// ja/ko/en 候选直接排除，zh/未知语言才 detail 核 origin 排除港台）。
// 代价：极少数原语言与出品国不一致的合拍片在 trending/豆瓣源可能漏掉，
// discover 源服务端 with_origin_country 精确过滤可补回。豆瓣条目无语言
// 字段，候选逐条 detail（180天过滤后通常≤30，缓存后近零成本）。
var __YS_REGION_LANGS={CN:["zh","cn","yue"],US:["en","es"],GB:["en","cy","gd","ga"],JP:["ja"],KR:["ko"]};
function __ysRegionLangPossible(lang,region){
  var l=String(lang||"").toLowerCase();
  if(!l) return true;
  if(region==="OTHER") return l!=="ja"&&l!=="ko";
  var list=__YS_REGION_LANGS[region];
  return !list||list.indexOf(l)>=0;
}
async function __ysFilterMoviesByRegion(items,region){
  if(!region) return items;
  var flags=await Promise.all(items.map(async function(it){
    var known=__ysItemOrigin(it);
    if(known.length) return __ysMatchRegion(known,region,it.originalLanguage,true);
    if(!__ysRegionLangPossible(it.originalLanguage,region)) return false;
    var info=await __ysResolveMovieInfo(it);
    return __ysMatchRegion(info.origin,region,info.lang||it.originalLanguage,true);
  }));
  return items.filter(function(_,i){return flags[i];});
}
// 豆瓣条目无 vote_count：heat 排序前 detail 补评分人数/热度（与地区共用缓存）
async function __ysFillMovieHeat(items){
  await Promise.all(items.map(async function(it){
    if(Number(it.voteCount)>0) return;
    var info=await __ysResolveMovieInfo(it);
    if(info.voteCount) it.voteCount=info.voteCount;
    if(info.popularity) it.popularity=info.popularity;
  }));
}
// IMDb 热门电影源（管道预构建 data/imdb-popular.json，raw 优先、
// jsDelivr 兜底，同高分管道文件）：schema {generated_at,tv:[],movies:[]}，
// movies 条目 {rank,imdbId,tmdbId,title,mediaType,releaseDate,posterPath,
// backdropPath,genreTitle,genreIds,origin,rating,voteCount}。按 rank 序
// 取 movies，与其它源同口径只留首映在最近180天内且有海报的电影
// （__ysInRecent90，缺失/只有年份排除），无 tmdbId/标题跳过、同 id
// 去重保最佳名次。条目形态同 __ysTmdbRawList 原始条目（tmdb 型 +
// voteCount/popularity/adult/originCountry/originalLanguage 内部字段，
// 供地区判定/heat 排序，出口统一删除）；origin 管道直给，地区过滤
// 不查 detail。segmentSize>0 时按页取段（默认排序防翻页重复），
// =0 返过滤后全量（排序作用于候选全量时）。文件拉不到/movies
// 为空/过滤后为空均返 []，合并权重由入口回退现行口径。
async function __ysLoadImdbPopularMovies(win,page,segmentSize){
  var urls=["https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/imdb-popular.json",
            "https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/imdb-popular.json"];
  var rawList=null;
  for(var i=0;i<urls.length&&!rawList;i++){
    try{
      var resp=await Widget.http.get(urls[i],{decodable:true});
      var body=resp&&resp.data!==undefined?resp.data:resp;
      var data=typeof body==="string"?JSON.parse(body):body;
      if(data&&typeof data==="object"&&Array.isArray(data.movies)) rawList=data.movies;
    }catch(e){}
  }
  if(!rawList||!rawList.length) return [];
  var ordered=rawList.slice(0,50).map(function(raw,idx){return [raw,idx];}).sort(function(a,b){
    var ra=Number(a[0]&&a[0].rank),rb=Number(b[0]&&b[0].rank);
    if(!(ra>0)) ra=Infinity;
    if(!(rb>0)) rb=Infinity;
    return (ra-rb)||(a[1]-b[1]);
  });
  var seen={},items=[];
  ordered.forEach(function(pair){
    var raw=pair[0];
    if(!raw||!raw.title) return;
    if(raw.mediaType&&raw.mediaType!=="movie") return;
    var id=Math.floor(Number(raw.tmdbId))||0;
    if(!id||seen[id]) return;
    var poster=String(raw.posterPath||raw.poster_path||"");
    if(poster.charAt(0)==="/") poster="https://image.tmdb.org/t/p/w500"+poster;
    var date=String(raw.releaseDate||"");
    if(!poster||!__ysInRecent90(date,win)) return;
    seen[id]=1;
    var backdrop=String(raw.backdropPath||raw.backdrop_path||"");
    if(backdrop.charAt(0)==="/") backdrop="https://image.tmdb.org/t/p/w780"+backdrop;
    var gids=Array.isArray(raw.genreIds)?raw.genreIds:(Array.isArray(raw.genre_ids)?raw.genre_ids:[]);
    items.push({id:String(id),tmdbId:id,type:"tmdb",mediaType:"movie",title:raw.title,
      releaseDate:date,
      genreTitle:raw.genreTitle||gids.map(function(g){return mapTmdbGenreIdToChineseName(g);}).filter(Boolean).join("•"),
      posterPath:poster,backdropPath:backdrop,
      rating:Number(raw.rating)>0?Math.round(Number(raw.rating)*10)/10:0,
      description:String(raw.description||""),
      voteCount:Number(raw.voteCount||raw.vote_count)||0,
      popularity:Number(raw.popularity)||0,adult:false,
      originCountry:__ysNormOrigin(raw.origin||raw.origin_country||raw.originCountry),
      originalLanguage:String(raw.originalLanguage||raw.original_language||"").toLowerCase()});
  });
  items=items.slice(0,40); // IMDb 源封顶40
  if(segmentSize>0){
    var p0=Math.max(1,parseInt(page)||1);
    items=items.slice(0,40).slice((p0-1)*Math.min(segmentSize,40),p0*Math.min(segmentSize,40));
  }
  return items;
}
async function loadMergedHotMovies(params){
  params=params||{};
  var page=Math.max(1,parseInt(params.page)||1);
  var src=params.source||"all";
  if(src==="platform") src="discover"; // 旧值兼容：原「平台」即 discover 热度
  if(src==="tmdb") src="trending"; // 旧值兼容：原「TMDB」为 trending day，现周趋势
  var region=__ysNormRegion(params.region,false);
  var sort=__ysNormSort(params.sort);
  // default 交错序按页段取源（page2=下一段候选）；排序时作用于四源合并
  // 候选全量（固定取第一段池）再按页切40，分页为同一排序列表的延续
  var fetchPage=sort==="default"?page:1;
  var win=__ysRecent90Window();
  var recent=function(it){return !!(it&&it.title&&it.posterPath&&!it.adult&&__ysInRecent90(it.releaseDate,win));};
  var discoverParams={sort_by:"popularity.desc","vote_count.gte":10,include_adult:false,
    "primary_release_date.gte":win.start,"primary_release_date.lte":win.end};
  // discover 地区服务端精确过滤（OTHER 无服务端排除参数，走客户端 detail）
  if(__YS_REGION_LISTED[region]) discoverParams.with_origin_country=region;
  var defs=[
    // 第一源：周趋势多拉4页=80候选，180天窗口过滤后参与交错（单源切40）
    ["trending",function(){return __ysTmdbRawList("/trending/movie/week",{page:fetchPage},"movie",null,{pages:4,raw:true,filter:recent});}],
    // 第二源：豆瓣热映管道缓存（movie_showing），releaseDate 为 TMDB 首映日，
    // 同样180天过滤；无完整日期（缺失/只有年份）排除，过滤在富集前、不靠
    // 日期富集救回。只留带 originalDouban* 标记的缓存条目：orig 在缓存不足
    // 40时用 discover 补尾，那批不算豆瓣源且与 discover 源重复，剔除。page>1 返[]
    ["douban",async function(){
      if(fetchPage>1) return [];
      var items=await __ysOrig_loadDoubanHotListWithTmdb({url:"https://www.douban.com/doubanapp/dispatch?uri=/subject_collection/movie_real_time_hotest/&dt_dapp=1",type:"movie",page:1});
      return (Array.isArray(items)?items:[]).filter(function(it){
        return !!(it&&it.title&&("originalDoubanTitle" in it||"originalDoubanId" in it)&&__ysInRecent90(it.releaseDate,win));
      });
    }],
    // 第三源：IMDb 热门（管道文件），180天过滤同其它源；default 按页取段
    // （全部+无地区40一段，地区/单源筛选80一段回填），排序时返过滤后
    // 全量进候选池。origin 管道直给，地区过滤不查 detail
    ["imdb",function(){
      var segmentSize=sort!=="default"?0:((region||src!=="all")?80:40);
      return __ysLoadImdbPopularMovies(win,fetchPage,segmentSize);
    }],
    // 第四源：discover 热度补充，服务端 primary_release_date 窗口 + vote_count
    // 下限，客户端再按同一口径复核（防服务端参数被忽略时旧片/未来片混入）
    ["discover",function(){return __ysTmdbRawList("/discover/movie",{page:fetchPage},"movie",discoverParams,
      {pages:2,raw:true,filter:function(it){
        if(!recent(it)||(Number(it.voteCount)||0)<10) return false;
        // 服务端已按地区过滤；条目若带 origin_country 再客户端复核
        if(__YS_REGION_LISTED[region]&&it.originCountry&&it.originCountry.length) return it.originCountry.indexOf(region)>=0;
        return true;
      }});}]
  ];
  var chosen=defs.filter(function(d){return src==="all"||src===d[0];});
  if(!chosen.length) chosen=defs; // 未知 source 按全部处理，不返空榜
  var lists=await Promise.all(chosen.map(function(d){return Promise.resolve().then(d[1]).catch(function(){return[];});}));
  lists=lists.map(function(a){return filterBlockedItems(Array.isArray(a)?a:[]);});
  // 地区过滤在交错封顶前（候选回填）：discover 列举地区已服务端过滤不查
  // detail，其余源（trending/豆瓣/IMDb/discover-OTHER）客户端判定；
  // IMDb origin 管道直给直接判定，缺失时同其它源 detail 兜底
  if(region){
    lists=await Promise.all(lists.map(function(list,i){
      if(chosen[i][0]==="discover"&&__YS_REGION_LISTED[region]) return list;
      return __ysFilterMoviesByRegion(list,region).catch(function(){return list;});
    }));
  }
  if(sort==="heat"){
    // 豆瓣/IMDb 源缺 vote_count 时补齐后再合并排序
    // （trending/discover 已透传，IMDb 管道 voteCount 预置、缺失才查）
    await Promise.all(lists.map(function(list,i){
      return (chosen[i][0]==="douban"||chosen[i][0]==="imdb")?__ysFillMovieHeat(list).catch(function(){}):null;
    }));
  }
  // RRF k=10（__ysMergeRRF）：豆瓣45/IMDb35/TMDB20（trending13+
  // discover7）；IMDb 候选为空（文件拉不到/为空/180天或地区过滤后
  // 为空）时回退现行权重 trending25/豆瓣60/discover15。权重按
  // chosen 来源名对齐（__ysResolveWeights），单源不走 RRF。
  var weights=function(listsNow,chosenNow){
    var imdbIdx=-1;
    chosenNow.forEach(function(d,i){if(d[0]==="imdb") imdbIdx=i;});
    var hasImdb=imdbIdx>=0&&Array.isArray(listsNow[imdbIdx])&&listsNow[imdbIdx].length>0;
    return hasImdb
      ?{trending:13,douban:45,imdb:35,discover:7}
      :{trending:25,douban:60,imdb:0,discover:15};
  };
  var pool=chosen.length>1?__ysMergeLists(lists,9999,__ysResolveWeights(weights,lists,chosen)):(lists[0]||[]);
  var out=sort==="default"?pool.slice(0,40):__ysSortItems(pool,sort).slice((page-1)*40,page*40);
  out.forEach(function(it){
    delete it.voteCount;delete it.popularity;delete it.adult;
    delete it.originCountry;delete it.originalLanguage;
  });
  // 只富集最终40（集数/日期/副标题），四源候选池不逐条富集
  return __ysWrapEntry(async function(){return out;},{},"movie");
}
// 豆瓣高分剧集多季合并 + TMDB 匹配（2027-01-02 用户：老友记多季重复、进去没季度信息卡）
// 豆瓣按季建条目（老友记第二/五/六…季各一条，40 条里占 10 条），且裸 douban 型
// 无 TMDB 身份，宿主详情无季度/信息卡。处理：剥季号同剧合并一条（保留排序最前
// 即评分最高那条、标题用剧名），再按剧名精确匹配 TMDB 转 tmdb 型，集数富集转
// url 型 yingshi-air，loadDetail 还原原生详情（季度+信息卡）；匹配不到保持豆瓣
// 条目不丢。转 TMDB 身份后与 TMDB/IMDb 源同剧也能按 id 去重。
function __ysBaseTitle(t){
  var s=String(t||"").trim();
  s=s.replace(/[\s·・:：\-—_]*第[0-9一二三四五六七八九十百]+[季部]\s*$/,"");
  s=s.replace(/[\s·・:：\-—_]*Season\s*\d+\s*$/i,"");
  s=s.replace(/\s+$/,"");
  return s||String(t||"").trim();
}
function __ysNormTitle(t){return String(t||"").replace(/[\s·・:：\-—_]/g,"").toLowerCase();}
async function __ysMatchDoubanTv(item){
  var base=__ysBaseTitle(item.title);
  var cacheKey="ys-douban-tmdb:v1:"+__ysNormTitle(base);
  var hit=null;
  try{
    var cv=Widget.storage.get(cacheKey); cv=typeof cv==="string"?JSON.parse(cv):cv;
    if(cv&&typeof cv.id==="number"&&Date.now()-(Number(cv.ts)||0)<(cv.id>0?30*86400000:86400000)) hit=cv;
  }catch(e){}
  var found=hit&&hit.id>0?hit:null;
  if(!hit){
    try{
      var body=await __ysEpisodeInfo.tmdbGet("search/tv",{query:base,language:"zh-CN",include_adult:"false"});
      var yearM=String(item.releaseDate||"").match(/^(\d{4})/);
      var itemYear=yearM?Number(yearM[1]):0;
      var cands=((body&&body.results)||[]).filter(function(r){
        if(![r.name,r.original_name].some(function(t){return __ysNormTitle(t)===__ysNormTitle(base);})) return false;
        var fy=Number(String(r.first_air_date||"").slice(0,4))||0;
        // 季条目年份是该季年份，剧首播年应不晚于季年份，晚于的疑似同名异剧
        return !(itemYear&&fy&&fy>itemYear);
      });
      // 有候选首播年落在季年份 ±1 内优先（同名多版防错配，如白色巨塔 2003），
      // 否则取票数最高（老友记/绝命毒师等长寿剧首播远早于季年份）
      var near=cands.filter(function(r){
        var fy=Number(String(r.first_air_date||"").slice(0,4))||0;
        return itemYear&&fy&&fy>=itemYear-1&&fy<=itemYear;
      });
      var pool=near.length?near:cands;
      pool.sort(function(a,b){return (Number(b.vote_count)||0)-(Number(a.vote_count)||0);});
      var best=pool[0]||null;
      if(best) found={id:Number(best.id),poster:String(best.poster_path||""),backdrop:String(best.backdrop_path||""),firstAir:String(best.first_air_date||"")};
      try{Widget.storage.set(cacheKey,Object.assign({id:found?found.id:0,ts:Date.now()},found||{}));}catch(e){}
    }catch(e){}
  }
  item.title=base;
  if(found&&found.id>0){
    item.id=String(found.id); item.type="tmdb"; item.mediaType="tv";
    if(found.poster) item.posterPath=found.poster;
    if(found.backdrop) item.backdropPath=found.backdrop;
    if(/^\d{4}-\d{2}-\d{2}$/.test(found.firstAir||"")) item.releaseDate=found.firstAir;
    delete item.subtype;
  }
  return item;
}
async function __ysLoadDoubanTopTV(page){
  // 多季合并后条目锐减，拉两页合并后取 40（page 为合并入口页码）
  var pages=await Promise.all([page*2-1,page*2].map(function(pg){
    return loadDoubanRecommendShows({category:"\u5168\u90e8",sort:"S",page:pg,limit:"40"}).catch(function(){return[];});
  }));
  var seen={},out=[];
  pages.forEach(function(arr){(arr||[]).forEach(function(it){
    if(!it||!it.title) return;
    var k=__ysNormTitle(__ysBaseTitle(it.title));
    if(seen[k]) return; seen[k]=1; out.push(it);
  });});
  out=out.slice(0,60);
  await Promise.all(out.map(function(it){return __ysMatchDoubanTv(it).catch(function(){});}));
  // 转 tmdb 型后补集数/季 tag 并转 url 型（详情还原原生季度信息卡），副标题重算
  await __ysEpisodeInfo.apply(out);
  __ysApplySubtitle(out,"tv");
  return out;
}
// 高分剧集排除纪录片/动漫/综艺（下方已有专行含 Bangumi，2027-01-02 用户定）
function __ysIsDocAnimeShow(it){
  var segs=String((it&&it.genreTitle)||"").split(/[,，•·]|\s\/\s/).map(function(x){return x.trim();});
  return segs.some(function(x){return ["纪录片","纪录","动画","真人秀","脱口秀","综艺"].includes(x);});
}
function __ysNoDocAnimeShow(list){return (list||[]).filter(function(it){return !__ysIsDocAnimeShow(it);});}
// 高分现行实时逻辑改名保留为 fallback（管道文件拉不到/条数<40时回退；
// 豆瓣多季合并、IMDb 内嵌、排除纪录片/动漫/综艺、TMDB独有<500排除均在此保留）
async function __ysLoadMergedTopTVFallback(params){
  var page=(params&&params.page)||1;
  var defs=[
    ["tmdb",function(){return tmdbTopRated({type:"tv",language:"zh-CN",page:page});}],
    // 豆瓣无剧集 Top250 合集（tv_top250 实测 404，只有 movie_top250）；
    // 高分剧集走豆瓣剧集推荐官方「高分优先」排序 sort=S（大明王朝1566 9.8 打头），
    // 多季合并 + TMDB 匹配见 __ysLoadDoubanTopTV
    ["douban",function(){return __ysLoadDoubanTopTV(page);}],
    ["imdb",function(){return page>1?[]:loadImdbCardItems({url:"https://www.imdb.com/chart/toptv/?ref_=nv_tvv_250",limit:"80"});}]
  ];
  var src=(params&&params.source)||"all";
  if(src!=="all") return __ysNoDocAnimeShow(await __ysMerged(params,defs));
  var lists=await Promise.all(defs.map(function(d){return Promise.resolve().then(d[1]).catch(function(){return[];});}));
  lists=lists.map(function(a){return __ysNoDocAnimeShow(Array.isArray(a)?a:[]);});
  // TMDB 独有（豆瓣/IMDb 都没有）且评分人数 <500 的排除（2027-01-02 用户定）；
  // 与豆瓣/IMDb 重合的保留（多榜互证），voteCount 缺失不误杀
  var otherKeys={};
  var stripSeason=function(t){return String(t||"").replace(/第[0-9一二三四五六七八九十]+[季部]/g,"");};
  var keysOf=function(it){var ks=__ysMergeKeys(it);var t=stripSeason(it&&it.title).replace(/[\s·・:：\-—_]/g,"").toLowerCase();if(t)ks.push("t:"+t);return ks;};
  lists.slice(1).forEach(function(arr){arr.forEach(function(it){keysOf(it).forEach(function(k){otherKeys[k]=1;});});});
  lists[0]=lists[0].filter(function(it){
    var vc=Number(it&&it.voteCount);
    if(!(vc>0&&vc<500)) return true;
    return keysOf(it).some(function(k){return otherKeys[k];});
  });
  var out=__ysMergeLists(lists,40);
  // voteCount 保留供 heat 排序，wrapper 排序/过滤后统一删除内部字段
  return out;
}
async function __ysLoadMergedTopMoviesFallback(params){
  var page=(params&&params.page)||1;
  return __ysMerged(params,[
    ["tmdb",function(){return tmdbTopRated({type:"movie",language:"zh-CN",page:page});}],
    ["douban",function(){return page>1?[]:loadDoubanItemsFromApi({url:"https://m.douban.com/rexxar/api/v2/subject_collection/movie_top250/items",limit:"40"});}],
    ["imdb",function(){return page>1?[]:loadImdbCardItems({url:"https://www.imdb.com/chart/top/?ref_=nv_mv_250",limit:"40"});}]
  ]);
}

// 高分榜单管道预构建消费（Danf V2）：data/top-tv.json / top-movies.json
// （raw 优先、jsDelivr 兜底）。schema: {generated_at,total,counts,sources:{tmdb,douban,imdb},items}，
// item 轻量 {tmdbId,id,title,mediaType,releaseDate,genreTitle,rating,posterPath,
// backdropPath,description,voteCount?,doubanRating?,imdbRating?,origin?,status?/ended?}。排除纪录片/
// 动漫/综艺、TMDB独有<500、豆瓣多季合并均在管道侧完成；文件拉不到或所选
// 列表有效条数<40 时回退上方现行实时逻辑。宿主 cacheDuration 7天不变，
// 进程内再缓存30分钟免分类分页反复拉整文件（拉取失败不缓存）。
var __ysTopPipelineCache={};
async function __ysFetchTopPipeline(kind){
  var hit=__ysTopPipelineCache[kind];
  if(hit&&Date.now()-hit.ts<30*60*1000) return hit.data;
  var file=kind==="tv"?"top-tv.json":"top-movies.json";
  var urls=["https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/"+file,
            "https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/"+file];
  for(var i=0;i<urls.length;i++){
    try{
      var resp=await Widget.http.get(urls[i],{decodable:true});
      var body=resp&&resp.data!==undefined?resp.data:resp;
      var data=typeof body==="string"?JSON.parse(body):body;
      if(data&&typeof data==="object"&&Array.isArray(data.items)){
        __ysTopPipelineCache[kind]={ts:Date.now(),data:data};
        return data;
      }
    }catch(e){}
  }
  return null;
}
function __ysTopPipelineEntry(raw,kind){
  if(!raw||typeof raw!=="object"||!raw.title) return null;
  var tmdbId=Math.floor(Number(raw.tmdbId))||0;
  if(tmdbId<=0){ var m=String(raw.id||"").match(/(\d+)\s*$/); tmdbId=m?Number(m[1]):0; }
  if(tmdbId<=0) return null;
  var poster=String(raw.posterPath||"");
  if(poster.charAt(0)==="/") poster="https://image.tmdb.org/t/p/w500"+poster;
  var backdrop=String(raw.backdropPath||"");
  if(backdrop.charAt(0)==="/") backdrop="https://image.tmdb.org/t/p/w780"+backdrop;
  // 白名单映射成 tmdb 型条目；origin/status/voteCount 等管道字段以 __ 前缀
  // 内部字段带入供地区/状态/heat 过滤排序，富集前删除不外泄
  return {id:String(tmdbId),tmdbId:tmdbId,type:"tmdb",mediaType:kind,
    title:raw.title,releaseDate:raw.releaseDate||"",genreTitle:raw.genreTitle||"",
    posterPath:poster,backdropPath:backdrop,rating:Number(raw.rating)||0,
    description:raw.description||"",
    __origin:__ysNormOrigin(raw.origin||raw.originCountry||raw.origin_country),
    __ended:__ysEndedOf(raw),
    __voteCount:Number(raw.voteCount)||0,
    __popularity:Number(raw.popularity)||0};
}
function __ysStripInternal(it){
  delete it.__origin;delete it.__ended;delete it.__voteCount;delete it.__popularity;
  delete it.voteCount;delete it.popularity;delete it.adult;
  delete it.originCountry;delete it.originalLanguage;
}
async function __ysLoadMergedTopPipeline(kind,params){
  params=params||{};
  var page=Math.max(1,parseInt(params.page)||1);
  var src=params.source||"all";
  if(["all","tmdb","douban","imdb"].indexOf(src)<0) src="all";
  var region=__ysNormRegion(params.region,true);
  var type=String(params.type||"");
  var status=kind==="tv"&&["ongoing","ended"].indexOf(params.status)>=0?params.status:"";
  var sort=__ysNormSort(params.sort);
  var data=await __ysFetchTopPipeline(kind);
  if(!data) return null;
  var rawList=src==="all"?data.items:((data.sources&&data.sources[src])||null);
  if(!Array.isArray(rawList)) return null;
  var mapped=[];
  rawList.forEach(function(raw){var e=__ysTopPipelineEntry(raw,kind);if(e)mapped.push(e);});
  // 回退阈值看管道全量 items（<40 视为未跑满/数据异常）；单源列表合法地
  // 少于40（如某源去重后条数少）不回退，空列表才回退
  if(data.items.length<40||!mapped.length) return null;
  mapped=filterBlockedItems(mapped);
  // 全量过滤（source 已选全量 → region → type → status）→ 排序 → 分页切40。
  // 某维度字段全量不可得（管道过渡期未带 origin/status）时该维度不过滤，
  // 防筛成空榜；字段可得时未知条目排除。时间排序用 releaseDate（剧集为
  // 管道最新季口径字段）。
  if(region&&mapped.some(function(it){return it.__origin.length;})){
    mapped=mapped.filter(function(it){return __ysMatchRegion(it.__origin,region,"",false);});
  }
  if(type&&mapped.some(function(it){return String(it.genreTitle||"").trim();})){
    mapped=mapped.filter(function(it){return __ysMatchType(it.genreTitle,type);});
  }
  if(status&&mapped.some(function(it){return it.__ended!==null;})){
    mapped=mapped.filter(function(it){return it.__ended===(status==="ended");});
  }
  mapped=__ysSortItems(mapped,sort);
  var slice=mapped.slice((page-1)*40,page*40);
  slice.forEach(__ysStripInternal);
  // 只富集当页40（集数/日期/副标题）；越界页 slice 为空返[]，宿主判末页
  return __ysWrapEntry(async function(){return slice;},{},kind);
}
// fallback 尽力而为：只作用于现行逻辑返回的当页40（无全量池），条目该维度
// 字段不可得时保留不误杀；排序同口径作用于这40条。内部字段最后统一删除。
function __ysApplyTopFallbackFilters(list,kind,params){
  if(!Array.isArray(list)) return list;
  params=params||{};
  var region=__ysNormRegion(params.region,true);
  var type=String(params.type||"");
  var status=kind==="tv"&&["ongoing","ended"].indexOf(params.status)>=0?params.status:"";
  var sort=__ysNormSort(params.sort);
  var out=list.filter(function(it){
    if(region){
      var o=__ysItemOrigin(it);
      if(o.length&&!__ysMatchRegion(o,region,it.originalLanguage,false)) return false;
    }
    if(type&&String(it.genreTitle||"").trim()&&!__ysMatchType(it.genreTitle,type)) return false;
    if(status){
      var ended=__ysEndedOf(it);
      if(ended!==null&&ended!==(status==="ended")) return false;
    }
    return true;
  });
  out=__ysSortItems(out,sort);
  out.forEach(__ysStripInternal);
  return out;
}
async function loadMergedTopTV(params){
  var out=await __ysLoadMergedTopPipeline("tv",params).catch(function(){return null;});
  if(out) return out;
  return __ysApplyTopFallbackFilters(await __ysLoadMergedTopTVFallback(params),"tv",params);
}
async function loadMergedTopMovies(params){
  var out=await __ysLoadMergedTopPipeline("movie",params).catch(function(){return null;});
  if(out) return out;
  return __ysApplyTopFallbackFilters(await __ysLoadMergedTopMoviesFallback(params),"movie",params);
}

// 无播放资源的信息模块：显式声明 stream 入口恒返 []，
// 宿主详情页调用得空即不列为播放资源（否则 url 条目来源模块被列「按需解析」假资源）。
async function loadResource() { return []; }
