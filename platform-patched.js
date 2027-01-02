/**
 * 玛卡巴卡云端剧场 Forward Widget
 * 聚合骨朵、豆瓣、精选剧场、热门番剧、芒果TV、FlixPatrol、动画疯与新剧即将上线榜单
 */

WidgetMetadata = {
  id: "rex.platform.patched",
  title: "影剧榜单",
  description: "热门与最新国产剧、海外剧、电影、动漫、纪录片、综艺，最新动漫、高分纪录片、高分少儿、即将播出与即将上映；豆瓣、TMDB、Bangumi 多源合并去重，来源、地区、类型、状态筛选与评分、时间、热度排序，集数与评分角标，最新栏目主页副标题年月日+首个类型、列表页年月。（Danf 维护，fork 自 MakkaPakka518，致谢原作者）",
  author: "Danf",
  site: "https://t.me/MakkaPakkaOvO",
  version: "2.2.53",
  requiredVersion: "0.0.1",

  modules: [
    {
      title: "豆瓣熱榜",
      description: "豆瓣實時熱門影劇綜",
      functionName: "loadDouban",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "channel",
          title: "榜單分類",
          type: "enumeration",
          value: "tv",
          enumOptions: [
            { title: "全部劇集", value: "tv" },
            { title: "大陸劇集", value: "tv_domestic" },
            { title: "歐美劇集", value: "tv_american" },
            { title: "日本劇集", value: "tv_japanese" },
            { title: "南韓劇集", value: "tv_korean" },
            { title: "動漫番劇", value: "tv_animation" },
            { title: "紀錄片", value: "tv_documentary" },
            { title: "大陸綜藝", value: "show_domestic" },
            { title: "國外綜藝", value: "show_foreign" },
            { title: "英國劇集（補丁派生）", value: "tv_british" },
            { title: "西語劇集（補丁派生）", value: "tv_spanish" },
            { title: "台灣劇集（補丁派生）", value: "tv_taiwan" },
            { title: "歐美動畫（補丁派生）", value: "tv_us_animation" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "最近更新", value: "updated" },
            { title: "最近發佈", value: "recent" },
            { title: "流行趨勢", value: "trending" },
            { title: "高分優先", value: "rating" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "page",
          title: "頁碼",
          type: "page",
          startPage: 1
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "豆瓣熱榜-熱評",
      description: "豆瓣實時熱門，简介替换为该条目的豆瓣热评",
      functionName: "loadDoubanComments",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "channel",
          title: "榜單分類",
          type: "enumeration",
          value: "tv",
          enumOptions: [
            { title: "全部劇集", value: "tv" },
            { title: "大陸劇集", value: "tv_domestic" },
            { title: "歐美劇集", value: "tv_american" },
            { title: "日本劇集", value: "tv_japanese" },
            { title: "南韓劇集", value: "tv_korean" },
            { title: "動漫番劇", value: "tv_animation" },
            { title: "紀錄片", value: "tv_documentary" },
            { title: "大陸綜藝", value: "show_domestic" },
            { title: "國外綜藝", value: "show_foreign" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "最近更新", value: "updated" },
            { title: "最近發佈", value: "recent" },
            { title: "流行趨勢", value: "trending" },
            { title: "高分優先", value: "rating" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "page",
          title: "頁碼",
          type: "page",
          startPage: 1
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "新剧即将上线",
      description: "豆瓣即将播出/上映主源 + TMDB 补充源；支持按热度/时间排序、按来源/地区/类型筛选",
      functionName: "loadUpcoming",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "sort",
          title: "排序方式",
          type: "enumeration",
          value: "time",
          enumOptions: [
            { title: "按時間", value: "time" },
            { title: "按熱度", value: "hot" }
          ]
        },
        {
          name: "region",
          title: "地區",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部", value: "all" },
            { title: "國產", value: "domestic" },
            { title: "歐美", value: "western" },
            { title: "日劇", value: "japanese" },
            { title: "韓劇", value: "korean" },
            { title: "其他", value: "other" }
          ]
        },
        {
          name: "category",
          title: "分類",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部", value: "all" },
            { title: "劇集", value: "tv" },
            { title: "電影", value: "movie" },
            { title: "紀錄片", value: "documentary" },
            { title: "動漫", value: "anime" }
          ]
        },
        {
          name: "genre",
          title: "類型",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部", value: "all" },
            { title: "劇情", value: "剧情" },
            { title: "動畫", value: "动画" },
            { title: "喜劇", value: "喜剧" },
            { title: "愛情", value: "爱情" },
            { title: "懸疑", value: "悬疑" },
            { title: "科幻", value: "科幻" },
            { title: "奇幻", value: "奇幻" },
            { title: "犯罪", value: "犯罪" },
            { title: "動作", value: "动作" },
            { title: "冒險", value: "冒险" },
            { title: "歷史", value: "历史" },
            { title: "戰爭", value: "战争" },
            { title: "恐怖", value: "恐怖" },
            { title: "家庭", value: "家庭" },
            { title: "紀錄片", value: "纪录片" },
            { title: "驚悚", value: "惊悚" },
            { title: "動作冒險", value: "动作冒险" },
            { title: "科幻奇幻", value: "科幻奇幻" },
            { title: "戰爭政治", value: "战争政治" }
          ]
        },
        {
          name: "source",
          title: "來源",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部來源", value: "all" },
            { title: "豆瓣", value: "douban" },
            { title: "TMDB補充", value: "tmdb" }
          ]
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "各平臺劇場",
      description: "網路平臺劇場榜單",
      functionName: "loadTheater",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "brand",
          title: "劇場品牌",
          type: "enumeration",
          value: "迷霧劇場",
          enumOptions: [
            { title: "迷霧劇場", value: "迷雾剧场" },
            { title: "白夜劇場", value: "白夜剧场" },
            { title: " X 劇場", value: "X剧场" },
            { title: "瑪卡的片單", value: "玛卡巴卡的悬疑剧" },
            { title: "橫屏短劇", value: "横屏短剧" },
            { title: "生花劇場", value: "生花剧场" },
            { title: "大家劇場", value: "大家剧场" },
            { title: "小逗劇場", value: "小逗剧场" },
            { title: "十分劇場", value: "十分剧场" },
            { title: "板凳單元", value: "板凳单元" },
            { title: "螢火單元", value: "萤火单元" },
            { title: "正午陽光", value: "正午阳光" },
            { title: "戀戀劇場", value: "恋恋剧场" },
            { title: "懸疑劇場", value: "悬疑剧场" },
            { title: "微塵劇場", value: "微尘剧场" }
          ]
        },
        {
          name: "status",
          title: "播出狀態",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部", value: "all" },
            { title: "已開播", value: "aired" },
            { title: "即將推出", value: "upcoming" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "最近更新", value: "updated" },
            { title: "最近發佈", value: "recent" },
            { title: "熱度最高", value: "heat" },
            { title: "流行趨勢", value: "trending" },
            { title: "高分優先", value: "rating" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "page",
          title: "頁碼",
          type: "page",
          startPage: 1
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "熱門番劇",
      description: "Bangumi 實時熱榜",
      functionName: "loadBangumi",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "genre",
          title: "番劇類型",
          type: "enumeration",
          value: "",
          enumOptions: [
            { title: "全部", value: "" },
            { title: "動作", value: "28" },
            { title: "冒險", value: "12" },
            { title: "動畫", value: "16" },
            { title: "喜劇", value: "35" },
            { title: "奇幻", value: "14" },
            { title: "劇情", value: "18" },
            { title: "科幻", value: "878" },
            { title: "懸疑", value: "9648" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "最近更新", value: "updated" },
            { title: "最近發佈", value: "recent" },
            { title: "熱度最高", value: "heat" },
            { title: "流行趨勢", value: "trending" },
            { title: "高分優先", value: "rating" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "page",
          title: "頁碼",
          type: "page",
          startPage: 1
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "芒果TV熱榜",
      description: "最新芒果TV熱播劇集與綜藝",
      functionName: "loadMangoTV",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "sort_by",
          title: "類型",
          type: "enumeration",
          value: "tv",
          enumOptions: [
            { title: "全部劇集", value: "tv" },
            { title: "王牌綜藝", value: "show" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "最近更新", value: "updated" },
            { title: "最近發佈", value: "recent" },
            { title: "熱度最高", value: "heat" },
            { title: "流行趨勢", value: "trending" },
            { title: "高分優先", value: "rating" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "page",
          title: "頁碼",
          type: "page",
          startPage: 1
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "流媒體 TOP 10",
      description: "FlixPatrol 全球與主要地區榜單",
      functionName: "loadFlixPatrol",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "country",
          title: "國家/地區",
          type: "enumeration",
          value: "united-states",
          enumOptions: [
            { title: "全球", value: "world" },
            { title: "美國", value: "united-states" },
            { title: "台灣", value: "taiwan" },
            { title: "香港", value: "hong-kong" },
            { title: "新加坡", value: "singapore" },
            { title: "韓國", value: "south-korea" },
            { title: "日本", value: "japan" }
          ]
        },
        {
          name: "platform",
          title: "流媒體平台",
          type: "enumeration",
          value: "netflix",
          enumOptions: [
            { title: "全部平台", value: "all" },
            { title: "Netflix", value: "netflix" },
            { title: "Disney+", value: "disney" },
            { title: "Apple TV", value: "apple-tv" },
            { title: "Amazon Prime", value: "amazon-prime" },
            { title: "HBO Max", value: "hbo-max" },
            { title: "Paramount+", value: "paramount-plus" },
            { title: "Hulu", value: "hulu" },
            { title: "Peacock", value: "peacock" }
          ]
        },
        {
          name: "chart",
          title: "榜單類型",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "電影 + 劇集", value: "all" },
            { title: "電影 TOP 10", value: "movies" },
            { title: "劇集 TOP 10", value: "tv" },
            { title: "綜合 TOP 10", value: "overall" },
            { title: "兒童電影", value: "kids_movies" },
            { title: "兒童劇集", value: "kids_tv" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "高分優先", value: "rating" },
            { title: "年份新→舊", value: "year" }
          ]
        },
        { name: "page", title: "頁碼", type: "page", startPage: 1 },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "流媒體 TOP 10（排名）",
      description: "FlixPatrol 真排名次，配合排名卡片使用",
      functionName: "loadFlixPatrolRanked",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "country",
          title: "國家/地區",
          type: "enumeration",
          value: "united-states",
          enumOptions: [
            { title: "全球", value: "world" },
            { title: "美國", value: "united-states" },
            { title: "台灣", value: "taiwan" },
            { title: "香港", value: "hong-kong" },
            { title: "新加坡", value: "singapore" },
            { title: "韓國", value: "south-korea" },
            { title: "日本", value: "japan" }
          ]
        },
        {
          name: "platform",
          title: "流媒體平台",
          type: "enumeration",
          value: "netflix",
          enumOptions: [
            { title: "Netflix", value: "netflix" },
            { title: "Disney+", value: "disney" },
            { title: "Apple TV", value: "apple-tv" },
            { title: "Amazon Prime", value: "amazon-prime" },
            { title: "HBO Max", value: "hbo-max" },
            { title: "Paramount+", value: "paramount-plus" },
            { title: "Hulu", value: "hulu" },
            { title: "Peacock", value: "peacock" }
          ]
        },
        {
          name: "chart",
          title: "榜單類型",
          type: "enumeration",
          value: "tv",
          enumOptions: [
            { title: "劇集 TOP 10", value: "tv" },
            { title: "電影 TOP 10", value: "movies" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "高分優先", value: "rating" },
            { title: "年份新→舊", value: "year" }
          ]
        },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "爱优腾芒哔-看点",
      description: "爱奇艺/优酷/腾讯/芒果看点，动漫另含哔哩哔哩国创榜；带类型标签，可筛选排序",
      functionName: "loadQqTeaserMerged",
      type: "video",
      // 数据每天 11:30 更新；芒果现场抓取较慢，保持 12 小时缓存，需要时由用户手动清理。
      cacheDuration: 3600,
      params: [
        {
          name: "channel",
          title: "頻道",
          type: "enumeration",
          value: "tv",
          enumOptions: [
            { title: "電視劇", value: "tv" },
            { title: "電影", value: "movie" },
            { title: "動漫", value: "anime" },
            { title: "綜藝", value: "variety" }
          ]
        },
        {
          name: "tag",
          title: "類型標籤",
          type: "input",
          value: "all",
          placeholders: [
            { title: "全部標籤", value: "all" },
            { title: "古裝", value: "古裝" },
            { title: "懸疑", value: "懸疑" },
            { title: "愛情", value: "愛情" },
            { title: "喜劇", value: "喜劇" },
            { title: "都市", value: "都市" },
            { title: "家庭", value: "家庭" },
            { title: "動作", value: "動作" },
            { title: "科幻", value: "科幻" },
             { title: "動畫", value: "動畫" },
             { title: "哔哩哔哩国创", value: "哔哩哔哩国创" },
            { title: "遊戲節目", value: "遊戲節目" },
            { title: "真人秀", value: "真人秀" },
            { title: "紀錄", value: "紀錄" }
          ]
        },
        {
          name: "sort",
          title: "排序",
          type: "enumeration",
          value: "heat",
          enumOptions: [
            { title: "熱度優先", value: "heat" },
            { title: "最近更新", value: "updated" },
            { title: "最新上線", value: "new" },
            { title: "高分優先", value: "rating" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        { name: "page", title: "頁碼", type: "page", startPage: 1 },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "骨朵熱榜",
      description: "每日全網劇集、動漫、綜藝與電影榜單",
      functionName: "loadGuduo",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "榜單分類",
          type: "enumeration",
          value: "剧集",
          enumOptions: [
            { title: "陸劇", value: "剧集" },
            { title: "國漫", value: "动漫" },
            { title: "綜藝", value: "综艺" },
            { title: "電影", value: "电影" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        {
          name: "sort_type",
          title: "排序方式",
          type: "enumeration",
          value: "default",
          enumOptions: [
            { title: "默認原序", value: "default" },
            { title: "高分優先", value: "rating" },
            { title: "年份新→舊", value: "year" }
          ]
        },
        { name: "page", title: "頁碼", type: "page", startPage: 1 },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "動畫瘋人氣榜",
      description: "GitHub 定時抓取的月人氣與年份榜",
      functionName: "loadAniGamer",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "sort", title: "排序", type: "enumeration", value: "monthly", enumOptions: [{ title: "月人氣排行", value: "monthly" }, { title: "年份排序", value: "yearly" }] },
        { name: "filter", title: "篩選方式", type: "enumeration", value: "all", belongTo: { paramName: "sort", value: ["monthly"] }, enumOptions: [{ title: "全部", value: "all" }, { title: "屬性", value: "tags" }, { title: "類型", value: "categories" }, { title: "對象", value: "targets" }] },
        { name: "tag", title: "屬性", type: "enumeration", value: "動作", belongTo: { paramName: "filter", value: ["tags"] }, enumOptions: [{ title: "動作", value: "動作" }, { title: "冒險", value: "冒險" }, { title: "奇幻", value: "奇幻" }, { title: "異世界", value: "異世界" }, { title: "科幻", value: "科幻" }, { title: "校園", value: "校園" }, { title: "喜劇", value: "喜劇" }, { title: "戀愛", value: "戀愛" }, { title: "懸疑", value: "懸疑" }, { title: "運動", value: "運動" }, { title: "特攝", value: "特攝" }, { title: "BL", value: "BL" }, { title: "GL", value: "GL" }] },
        { name: "category", title: "類型", type: "enumeration", value: "電影", belongTo: { paramName: "filter", value: ["categories"] }, enumOptions: [{ title: "電影", value: "電影" }, { title: "OVA", value: "OVA" }, { title: "雙語", value: "雙語" }, { title: "泡麵番", value: "泡麵番" }, { title: "真人演出", value: "真人演出" }] },
        { name: "target", title: "對象", type: "enumeration", value: "闔家觀賞", belongTo: { paramName: "filter", value: ["targets"] }, enumOptions: [{ title: "闔家觀賞", value: "闔家觀賞" }, { title: "付費會員", value: "付費會員" }, { title: "年齡限制", value: "年齡限制" }] },
        { name: "page", title: "頁碼", type: "page", startPage: 1 },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "🏷️ 全球影剧类别",
      description: "全球影剧类别榜单（TMDB discover，补总集数/评分/当前集数）",
      functionName: "loadGenreRank",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "sort_by",
          title: "影视类型",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "🌟 全部 (影+剧混合)", value: "all" },
            { title: "🎬 电影 (Movie)", value: "movie" },
            { title: "📺 电视剧 (TV)", value: "tv" }
          ]
        },
        {
          name: "genre",
          title: "题材流派",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "🌟 全部题材 (All)", value: "all" },
            { title: "🛸 科幻 (Sci-Fi)", value: "scifi" },
            { title: "🔍 悬疑 (Mystery)", value: "mystery" },
            { title: "👻 恐怖 (Horror)", value: "horror" },
            { title: "🔪 犯罪 (Crime)", value: "crime" },
            { title: "💥 动作 (Action)", value: "action" },
            { title: "😂 喜剧 (Comedy)", value: "comedy" },
            { title: "❤️ 爱情 (Romance)", value: "romance" },
            { title: "🎭 剧情 (Drama)", value: "drama" },
            { title: "🐉 奇幻 (Fantasy)", value: "fantasy" },
            { title: "🎨 动画 (Animation)", value: "animation" },
            { title: "🎥 纪录片 (Documentary)", value: "documentary" }
          ]
        },
        {
          name: "region",
          title: "国家/地区",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "🌍 全球 (所有国家)", value: "all" },
            { title: "🇨🇳 中国大陆", value: "cn" },
            { title: "🇭🇰 中国香港", value: "hk" },
            { title: "🇹🇼 中国台湾", value: "tw" },
            { title: "🏮 港台 (香港+台湾)", value: "hktw" },
            { title: "🇯🇵 日本", value: "jp" },
            { title: "🇰🇷 韩国", value: "kr" },
            { title: "🌸 日韩合集", value: "jpkr" },
            { title: "🇹🇭 泰国", value: "th" },
            { title: "🇸🇬 新加坡", value: "sg" },
            { title: "🇲🇾 马来西亚", value: "my" },
            { title: "🇮🇳 印度", value: "in" },
            { title: "🌏 亚太大区", value: "apac" },
            { title: "🇺🇸 美国", value: "us" },
            { title: "🇬🇧 英国", value: "gb" },
            { title: "🇩🇪 德国", value: "de" },
            { title: "🇸🇪 瑞典", value: "se" },
            { title: "🇪🇺 欧洲全境", value: "europe" },
            { title: "🇪🇸 西班牙", value: "es" },
            { title: "🇲🇽 墨西哥", value: "mx" },
            { title: "💃 西语/拉丁美洲", value: "latin" }
          ]
        },
        {
          name: "order_rule",
          title: "排序规则",
          type: "enumeration",
          value: "popularity",
          enumOptions: [
            { title: "🔥 热门趋势", value: "popularity" },
            { title: "⭐ 评分最高", value: "rating" },
            { title: "📅 最新上线", value: "time" }
          ]
        },
        {
          name: "filter_year",
          title: "年份篩選",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部年份", value: "all" },
            { title: "2027年", value: "2027" },
            { title: "2026年", value: "2026" },
            { title: "2025年", value: "2025" },
            { title: "2024年", value: "2024" },
            { title: "2023年", value: "2023" },
            { title: "2022年及以前", value: "le2022" }
          ]
        },
        { name: "page", title: "頁碼", type: "page", startPage: 1 },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      title: "📅 追新日历",
      description: "近7天有新集播出的剧集日历（TMDB discover air_date 窗口），按最新一集播出日排序，角标显示更新集数",
      functionName: "loadCalendar",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "days",
          title: "日历范围",
          type: "enumeration",
          value: "7",
          enumOptions: [
            { title: "近3天", value: "3" },
            { title: "近7天", value: "7" },
            { title: "近14天", value: "14" }
          ]
        },
        { name: "page", title: "頁碼", type: "page", startPage: 1 },
        { name: "language", title: "語言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedLatestJpKr",
      title: "最新日韩剧（合并）",
      functionName: "loadMergedLatestJpKr",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（日剧+韩剧）", value: "all" }, { title: "日剧", value: "japanese" }, { title: "韩剧", value: "korean" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedHotShows",
      title: "热门综艺（合并）",
      functionName: "loadMergedHotShows",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（豆瓣+IMDb+TMDB）", value: "all" }, { title: "国内综艺", value: "domestic" }, { title: "国外综艺", value: "foreign" }, { title: "IMDb", value: "imdb" }, { title: "TMDB", value: "tmdb" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "国内", value: "cn" }, { title: "美国", value: "us" }, { title: "韩国", value: "kr" }, { title: "日本", value: "jp" }, { title: "其他", value: "other" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "真人秀", value: "真人秀" }, { title: "脱口秀", value: "脱口秀" }, { title: "综艺", value: "综艺" }, { title: "喜剧", value: "喜剧" }, { title: "音乐", value: "音乐" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedHotAnime",
      title: "热门动漫（合并）",
      functionName: "loadMergedHotAnime",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（国漫+Bangumi）", value: "all" }, { title: "国漫", value: "guoman" }, { title: "Bangumi", value: "bangumi" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "国漫", value: "cn" }, { title: "日漫", value: "jp" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "动作", value: "动作" }, { title: "冒险", value: "冒险" }, { title: "喜剧", value: "喜剧" }, { title: "奇幻", value: "奇幻" }, { title: "科幻", value: "科幻" }, { title: "悬疑", value: "悬疑" }, { title: "爱情", value: "爱情" }, { title: "剧情", value: "剧情" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedHotDomesticTV",
      title: "热门国产剧（合并）",
      functionName: "loadMergedHotDomesticTV",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（豆瓣+TMDB）", value: "all" }, { title: "豆瓣国产热榜", value: "douban" }, { title: "TMDB国产热门", value: "tmdb" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "中国大陆", value: "cn" }, { title: "港台", value: "hktw" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "剧情", value: "剧情" }, { title: "喜剧", value: "喜剧" }, { title: "爱情", value: "爱情" }, { title: "悬疑", value: "悬疑" }, { title: "犯罪", value: "犯罪" }, { title: "动作", value: "动作" }, { title: "科幻", value: "科幻" }, { title: "奇幻", value: "奇幻" }, { title: "历史", value: "历史" }, { title: "战争", value: "战争" }, { title: "家庭", value: "家庭" }, { title: "惊悚", value: "惊悚" }, { title: "恐怖", value: "恐怖" }, { title: "冒险", value: "冒险" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedHotOverseasTV",
      title: "热门海外剧（合并）",
      functionName: "loadMergedHotOverseasTV",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（欧美+日剧+韩剧+IMDb+TMDB）", value: "all" }, { title: "欧美剧", value: "western" }, { title: "日剧", value: "japanese" }, { title: "韩剧", value: "korean" }, { title: "IMDb", value: "imdb" }, { title: "TMDB欧美热门", value: "tmdb" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "美国", value: "us" }, { title: "英国", value: "gb" }, { title: "日本", value: "jp" }, { title: "韩国", value: "kr" }, { title: "其他", value: "other" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "剧情", value: "剧情" }, { title: "喜剧", value: "喜剧" }, { title: "爱情", value: "爱情" }, { title: "悬疑", value: "悬疑" }, { title: "犯罪", value: "犯罪" }, { title: "动作", value: "动作" }, { title: "科幻", value: "科幻" }, { title: "奇幻", value: "奇幻" }, { title: "历史", value: "历史" }, { title: "战争", value: "战争" }, { title: "家庭", value: "家庭" }, { title: "惊悚", value: "惊悚" }, { title: "恐怖", value: "恐怖" }, { title: "冒险", value: "冒险" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedHotDocumentary",
      title: "热门纪录片（合并）",
      functionName: "loadMergedHotDocumentary",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（豆瓣+IMDb+TMDB）", value: "all" }, { title: "豆瓣纪录片热榜", value: "douban" }, { title: "IMDb", value: "imdb" }, { title: "TMDB", value: "tmdb" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "中国", value: "cn" }, { title: "美国", value: "us" }, { title: "英国", value: "gb" }, { title: "其他", value: "other" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "历史", value: "历史" }, { title: "传记", value: "传记" }, { title: "自然", value: "自然" }, { title: "社会", value: "社会" }, { title: "音乐", value: "音乐" }, { title: "体育", value: "体育" }, { title: "犯罪", value: "犯罪" }, { title: "剧情", value: "剧情" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedLatestDomestic",
      title: "最新国产剧（合并）",
      functionName: "loadMergedLatestDomestic",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（国产剧+国产综艺+纪录片）", value: "all" }, { title: "国产剧", value: "domestic" }, { title: "国产综艺", value: "shows" }, { title: "纪录片", value: "documentary" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "中国大陆", value: "cn" }, { title: "港台", value: "hktw" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "剧情", value: "剧情" }, { title: "喜剧", value: "喜剧" }, { title: "爱情", value: "爱情" }, { title: "悬疑", value: "悬疑" }, { title: "犯罪", value: "犯罪" }, { title: "动作", value: "动作" }, { title: "科幻", value: "科幻" }, { title: "奇幻", value: "奇幻" }, { title: "历史", value: "历史" }, { title: "战争", value: "战争" }, { title: "家庭", value: "家庭" }, { title: "惊悚", value: "惊悚" }, { title: "恐怖", value: "恐怖" }, { title: "冒险", value: "冒险" }, { title: "纪录片", value: "纪录片" }, { title: "真人秀", value: "真人秀" }, { title: "脱口秀", value: "脱口秀" }, { title: "综艺", value: "综艺" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedLatestOverseas",
      title: "最新海外剧（合并）",
      functionName: "loadMergedLatestOverseas",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（欧美+日剧+韩剧+综艺+纪录片）", value: "all" }, { title: "欧美剧", value: "western" }, { title: "日剧", value: "japanese" }, { title: "韩剧", value: "korean" }, { title: "综艺", value: "shows" }, { title: "纪录片", value: "documentary" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "美国", value: "us" }, { title: "英国", value: "gb" }, { title: "日本", value: "jp" }, { title: "韩国", value: "kr" }, { title: "其他", value: "other" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "剧情", value: "剧情" }, { title: "喜剧", value: "喜剧" }, { title: "爱情", value: "爱情" }, { title: "悬疑", value: "悬疑" }, { title: "犯罪", value: "犯罪" }, { title: "动作", value: "动作" }, { title: "科幻", value: "科幻" }, { title: "奇幻", value: "奇幻" }, { title: "历史", value: "历史" }, { title: "战争", value: "战争" }, { title: "家庭", value: "家庭" }, { title: "惊悚", value: "惊悚" }, { title: "恐怖", value: "恐怖" }, { title: "冒险", value: "冒险" }, { title: "纪录片", value: "纪录片" }, { title: "真人秀", value: "真人秀" }, { title: "脱口秀", value: "脱口秀" }, { title: "综艺", value: "综艺" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedTopDocumentary",
      title: "高分纪录片（合并）",
      functionName: "loadMergedTopDocumentary",
      type: "video",
      cacheDuration: 604800,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（TMDB+豆瓣+IMDb）", value: "all" }, { title: "TMDB", value: "tmdb" }, { title: "豆瓣", value: "douban" }, { title: "IMDb", value: "imdb" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "中国", value: "cn" }, { title: "美国", value: "us" }, { title: "英国", value: "gb" }, { title: "其他", value: "other" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "历史", value: "历史" }, { title: "传记", value: "传记" }, { title: "自然", value: "自然" }, { title: "社会", value: "社会" }, { title: "音乐", value: "音乐" }, { title: "体育", value: "体育" }, { title: "犯罪", value: "犯罪" }, { title: "剧情", value: "剧情" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      id: "loadMergedTopKids",
      title: "高分少儿（合并）",
      functionName: "loadMergedTopKids",
      type: "video",
      cacheDuration: 604800,
      params: [
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（豆瓣+CSM+IMDb+TMDB）", value: "all" }, { title: "豆瓣", value: "douban" }, { title: "CSM适龄", value: "csm" }, { title: "IMDb", value: "imdb" }, { title: "TMDB", value: "tmdb" }] },
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "中国", value: "cn" }, { title: "美国", value: "us" }, { title: "英国", value: "gb" }, { title: "其他", value: "other" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "default", enumOptions: [{ title: "默认", value: "default" }, { title: "评分最高", value: "rating" }, { title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "热度优先", value: "heat" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "type", title: "类型", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "儿童", value: "儿童" }, { title: "动画", value: "动画" }, { title: "家庭", value: "家庭" }, { title: "喜剧", value: "喜剧" }, { title: "冒险", value: "冒险" }, { title: "剧情", value: "剧情" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
      ]
    },
    {
      // 无 id 字段：functionId 由宿主按标题 MD5 派生（最新·动漫
      // = 1a09e4529e67e73c7fafc84f3fb2f1ff），Danf 首页行按此绑定，
      // 标题逐字不可改。
      title: "最新·动漫",
      description: "最新动漫合并榜（Bangumi+TMDB+豆瓣管道预构建），支持按国漫/日漫/剧场版、来源、连载/完结筛选与时间/评分/热度排序",
      functionName: "loadMergedLatestAnime",
      type: "video",
      cacheDuration: 3600,
      params: [
        { name: "region", title: "地区", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "国漫", value: "cn" }, { title: "日漫", value: "jp" }, { title: "剧场版", value: "theater" }] },
        { name: "source", title: "来源", type: "enumeration", value: "all", enumOptions: [{ title: "全部（Bangumi+TMDB+豆瓣）", value: "all" }, { title: "Bangumi", value: "bangumi" }, { title: "TMDB", value: "tmdb" }, { title: "豆瓣", value: "douban" }] },
        { name: "status", title: "播出状态", type: "enumeration", value: "all", enumOptions: [{ title: "全部", value: "all" }, { title: "连载", value: "airing" }, { title: "完结", value: "ended" }] },
        { name: "sort", title: "排序", type: "enumeration", value: "time_desc", enumOptions: [{ title: "时间倒序", value: "time_desc" }, { title: "时间正序", value: "time_asc" }, { title: "评分最高", value: "rating" }, { title: "热度优先", value: "heat" }] },
        { name: "page", title: "页码", type: "page", startPage: 1 },
        { name: "language", title: "语言", type: "language", value: "zh-CN" }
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

// ============================================
// Handler Functions
// ============================================

const Utils = {
  emptyTips: [{ id: "empty", type: "text", title: "⚠️ 加载失败", description: "请检查网络连线" }],

  async fetch(filename) {
    const urls = [
      `https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/${filename}`,
      `https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/${filename}`
    ];
    for (const url of urls) {
      try {
        const resp = await Widget.http.get(url, { decodable: true });
        if (!resp?.data) continue;
        return typeof resp.data === "string" ? JSON.parse(resp.data) : resp.data;
      } catch (e) {
        console.error(`[Error] ${url}: ${e.message}`);
      }
    }
    return this.emptyTips;
  },

  // 新片来袭专用：只用自有管道 data/douban-upcoming.json
  // （2027-01-01 用户定用自己的数据，makk 数据源残留已清理）。
  async fetchUpcoming() {
    const urls = [
      "https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/douban-upcoming.json",
      "https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/douban-upcoming.json"
    ];
    for (const url of urls) {
      try {
        const resp = await Widget.http.get(url, { decodable: true });
        if (!resp?.data) continue;
        const data = typeof resp.data === "string" ? JSON.parse(resp.data) : resp.data;
        if (data && Array.isArray(data.items) && data.items.length) return data;
      } catch (e) {
        console.error(`[Error] ${url}: ${e.message}`);
      }
    }
    return this.emptyTips;
  },

  // 完全纯本地的同步排序逻辑，速度极快
  sortList(list, sortType) {
    if (!list || !Array.isArray(list) || list.length === 0) return list || [];
    if (!sortType || sortType === "default") return list;

    // 复制数组以防污染原数据
    return [...list].sort((a, b) => {
      switch (sortType) {
        case "updated":
          // 优先取爬虫抓好的 lastUpdateDate，如果没有则回退到 releaseDate (首播)
          const updateA = a.lastUpdateDate ? new Date(a.lastUpdateDate).getTime() : (a.releaseDate ? new Date(a.releaseDate).getTime() : 0);
          const updateB = b.lastUpdateDate ? new Date(b.lastUpdateDate).getTime() : (b.releaseDate ? new Date(b.releaseDate).getTime() : 0);
          return updateB - updateA;
        case "recent":
          const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0;
          const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0;
          return dateB - dateA;
        case "heat":
          const heatA = parseFloat(a.voteCount || a.vote_count) || 0;
          const heatB = parseFloat(b.voteCount || b.vote_count) || 0;
          return heatB - heatA;
        case "trending":
          const trendA = parseFloat(a.popularity) || 0;
          const trendB = parseFloat(b.popularity) || 0;
          return trendB - trendA;
        case "rating":
          const rateA = parseFloat(a.rating) || 0;
          const rateB = parseFloat(b.rating) || 0;
          return rateB - rateA;
        default:
          return 0;
      }
    });
  },

  paginate(list, pageNum, pageSize = 40) {
    if (!list || !Array.isArray(list)) return [];
    const p = parseInt(pageNum) || 1;
    const start = (p - 1) * pageSize;
    return list.slice(start, start + pageSize);
  },

  toVideoItem(item) {
    if (!item || item.type === "text") return item;
    const id = Number(item.tmdbId || item.id);
    if (!Number.isFinite(id) || id <= 0) return null;
    const mediaType = item.mediaType || "tv";
    if (!["movie", "tv"].includes(mediaType)) return null;
    return { id: `${mediaType}.${id}`, type: "tmdb" };
  },

  toVideoItems(list) {
    return (list || []).map(item => this.toVideoItem(item)).filter(Boolean);
  }
};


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

// ---- 角标补丁：TMDB 信息层（总集数/评分/当前集数/原产地，供首页角标模板与派生频道）----
function parseEpisodeState(value) {
  const s = String(value || "").trim();
  if (!s) return null;
  let m = /^S(\d{1,2})E(\d{1,4})$/i.exec(s);
  if (m) return { se: true, seSeason: Number(m[1]), seEpisode: Number(m[2]), unit: "集" };
  m = /^S(\d{1,2})\s*(?:更新至|更至)\s*(?:第\s*)?(\d+)\s*(?:集|话)$/i.exec(s);
  if (m) return { se: true, seSeason: Number(m[1]), seEpisode: Number(m[2]), unit: "集" };
  m = /^(\d+)\s*(集|期|话)全$/.exec(s);
  if (m) return { cur: Number(m[1]), total: Number(m[1]), ended: true, unit: m[2] === "期" ? "期" : "集" };
  m = /^全\s*(?:第\s*)?(\d+)\s*(集|期|话)$/.exec(s);
  if (m) return { cur: Number(m[1]), total: Number(m[1]), ended: true, unit: m[2] === "期" ? "期" : "集" };
  m = /^(?:更新至|更至)\s*(?:第\s*)?(\d+)\s*(集|期|话)$/.exec(s);
  if (m) return { cur: Number(m[1]), unit: m[2] === "期" ? "期" : "集" };
  m = /^共\s*(?:第\s*)?(\d+)\s*(集|期|话)$/.exec(s);
  if (m) return { total: Number(m[1]), unit: m[2] === "期" ? "期" : "集" };
  return null;
}

// ---- 动漫共和国集数源（动画第三源）：AES 认证头 + RSA/AES 响应解密，移植自 dmghg.rex.js 最小必要代码 ----
var DMG_BASE = "http://bkbfdm.cenmo.fun";
var DMG_AUTH_KEY = "ziISjqkXPsGUMRNGyWigxDGtJbfTdcGv";
var DMG_AUTH_IV = "WonrnVkxeIxDcFbv";
var DMG_RSA_N_HEX = "bdb1e04c2ec2e43729b1cec63c366d0f967da905e884e6f9743bf2b760319059cc3454ac4c5aefb30ff98e405010da311651c936e0ff9bcb22b4d593f1e08612db4eab0223aa14df2cbd3c692790787c0eb63d61e33b7839a1a9933279552d8c478c016c06ec77dfa2996181be1778b67c641294af31d166f05bb4a2458b52cb36f3a1aca6c5cf4394f4bbec321332fb71f7bda9f1364e5b008d988055ac958828f89ee543d224c4418b873a2abe39f3f56f822ce77aefc91140c8dee0bdfb7133d38c6a2a31a9d588cb570640e6c1ac5eac2566d85be351933ce97b8cf91498b29cff8bace433dfabb99834b1e8b4ab63052ea093d1f63f166f012bcab2791d";
var DMG_RSA_D_HEX = "11b2607c7af84f961ddbaab0afb95c1f5228d2f5ec2549ef07baf7ffc7879831e86d116129966a3a48493dce1e2a1450f40619417768213ea8343aa09cb6178bf6cdb602731550f12919566370ff775e0b7950ecaae847650901eaeb908a33bf9c852134d4c886be644aeedfcdbe1ed2d773f68fcc70575ac51da912626e8700a8e68844ff3d4ea3e3c2d8e1a25d1b95a019b819672405d3e2d57c8aff99c83667049173750340e72f3aa548c052caa156cf792541c2972bd285a038cb2f49216b552acb3e58bf9603fed19e0bb8c366b2e67d2ac93973855da1d95d7879c9f90bada851933e625c43f43ea815a6ee0b1ad55142d9df6c590b90d332c630c279";
// ===== UTF-8 =====
function dmgUtf8Encode(str) {
    var bytes = [];
    str = String(str);
    for (var i = 0; i < str.length; i++) {
        var c = str.charCodeAt(i);
        if (c < 0x80) {
            bytes.push(c);
        } else if (c < 0x800) {
            bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
        } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
            var c2 = str.charCodeAt(i + 1);
            if (c2 >= 0xdc00 && c2 <= 0xdfff) {
                var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
                bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
                i++;
            } else {
                bytes.push(0xef, 0xbf, 0xbd);
            }
        } else {
            bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
        }
    }
    return bytes;
}
function dmgUtf8Decode(bytes) {
    var out = "";
    var i = 0;
    while (i < bytes.length) {
        var b = bytes[i] & 0xff;
        var cp;
        if (b < 0x80) { cp = b; i += 1; }
        else if ((b & 0xe0) === 0xc0) { cp = ((b & 0x1f) << 6) | (bytes[i + 1] & 0x3f); i += 2; }
        else if ((b & 0xf0) === 0xe0) { cp = ((b & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f); i += 3; }
        else if ((b & 0xf8) === 0xf0) { cp = ((b & 0x07) << 18) | ((bytes[i + 1] & 0x3f) << 12) | ((bytes[i + 2] & 0x3f) << 6) | (bytes[i + 3] & 0x3f); i += 4; }
        else { cp = 0xfffd; i += 1; }
        if (cp < 0x10000) out += String.fromCharCode(cp);
        else { cp -= 0x10000; out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff)); }
    }
    return out;
}

// ===== Base64 =====
var DMG_B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var DMG_B64_VAL = {};
for (var b64i = 0; b64i < DMG_B64_CHARS.length; b64i++) DMG_B64_VAL[DMG_B64_CHARS[b64i]] = b64i;
function dmgB64Encode(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i += 3) {
        var b0 = bytes[i] & 0xff;
        var has1 = i + 1 < bytes.length, has2 = i + 2 < bytes.length;
        var b1 = has1 ? bytes[i + 1] & 0xff : 0;
        var b2 = has2 ? bytes[i + 2] & 0xff : 0;
        out += DMG_B64_CHARS[b0 >> 2];
        out += DMG_B64_CHARS[((b0 & 0x03) << 4) | (b1 >> 4)];
        out += has1 ? DMG_B64_CHARS[((b1 & 0x0f) << 2) | (b2 >> 6)] : "=";
        out += has2 ? DMG_B64_CHARS[b2 & 0x3f] : "=";
    }
    return out;
}
function dmgB64Decode(str) {
    var s = String(str).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
    var bytes = [];
    var buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
        var ch = s[i];
        if (ch === "=") break;
        var v = DMG_B64_VAL[ch];
        if (v === undefined) continue;
        buf = (buf << 6) | v;
        bits += 6;
        if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 0xff); }
    }
    return bytes;
}

// ===== AES (CBC, PKCS7) =====
var DMG_AES_SBOX = [
    0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
    0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
    0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
    0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
    0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
    0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
    0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
    0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
    0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
    0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
    0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
    0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
    0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
    0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
    0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
    0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];
var DMG_AES_INV_SBOX = [
    0x52,0x09,0x6a,0xd5,0x30,0x36,0xa5,0x38,0xbf,0x40,0xa3,0x9e,0x81,0xf3,0xd7,0xfb,
    0x7c,0xe3,0x39,0x82,0x9b,0x2f,0xff,0x87,0x34,0x8e,0x43,0x44,0xc4,0xde,0xe9,0xcb,
    0x54,0x7b,0x94,0x32,0xa6,0xc2,0x23,0x3d,0xee,0x4c,0x95,0x0b,0x42,0xfa,0xc3,0x4e,
    0x08,0x2e,0xa1,0x66,0x28,0xd9,0x24,0xb2,0x76,0x5b,0xa2,0x49,0x6d,0x8b,0xd1,0x25,
    0x72,0xf8,0xf6,0x64,0x86,0x68,0x98,0x16,0xd4,0xa4,0x5c,0xcc,0x5d,0x65,0xb6,0x92,
    0x6c,0x70,0x48,0x50,0xfd,0xed,0xb9,0xda,0x5e,0x15,0x46,0x57,0xa7,0x8d,0x9d,0x84,
    0x90,0xd8,0xab,0x00,0x8c,0xbc,0xd3,0x0a,0xf7,0xe4,0x58,0x05,0xb8,0xb3,0x45,0x06,
    0xd0,0x2c,0x1e,0x8f,0xca,0x3f,0x0f,0x02,0xc1,0xaf,0xbd,0x03,0x01,0x13,0x8a,0x6b,
    0x3a,0x91,0x11,0x41,0x4f,0x67,0xdc,0xea,0x97,0xf2,0xcf,0xce,0xf0,0xb4,0xe6,0x73,
    0x96,0xac,0x74,0x22,0xe7,0xad,0x35,0x85,0xe2,0xf9,0x37,0xe8,0x1c,0x75,0xdf,0x6e,
    0x47,0xf1,0x1a,0x71,0x1d,0x29,0xc5,0x89,0x6f,0xb7,0x62,0x0e,0xaa,0x18,0xbe,0x1b,
    0xfc,0x56,0x3e,0x4b,0xc6,0xd2,0x79,0x20,0x9a,0xdb,0xc0,0xfe,0x78,0xcd,0x5a,0xf4,
    0x1f,0xdd,0xa8,0x33,0x88,0x07,0xc7,0x31,0xb1,0x12,0x10,0x59,0x27,0x80,0xec,0x5f,
    0x60,0x51,0x7f,0xa9,0x19,0xb5,0x4a,0x0d,0x2d,0xe5,0x7a,0x9f,0x93,0xc9,0x9c,0xef,
    0xa0,0xe0,0x3b,0x4d,0xae,0x2a,0xf5,0xb0,0xc8,0xeb,0xbb,0x3c,0x83,0x53,0x99,0x61,
    0x17,0x2b,0x04,0x7e,0xba,0x77,0xd6,0x26,0xe1,0x69,0x14,0x63,0x55,0x21,0x0c,0x7d
];
var DMG_AES_RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36,0x6c,0xd8,0xab,0x4d];
function dmgAesExpandKey(key) {
    var Nk = key.length / 4;
    var Nr = Nk + 6;
    var w = [];
    var i;
    for (i = 0; i < Nk * 4; i++) w[i] = key[i] & 0xff;
    for (i = Nk; i < 4 * (Nr + 1); i++) {
        var t0 = w[(i - 1) * 4], t1 = w[(i - 1) * 4 + 1], t2 = w[(i - 1) * 4 + 2], t3 = w[(i - 1) * 4 + 3];
        if (i % Nk === 0) {
            var r = t0;
            t0 = DMG_AES_SBOX[t1] ^ DMG_AES_RCON[i / Nk - 1];
            t1 = DMG_AES_SBOX[t2];
            t2 = DMG_AES_SBOX[t3];
            t3 = DMG_AES_SBOX[r];
        } else if (Nk > 6 && i % Nk === 4) {
            t0 = DMG_AES_SBOX[t0]; t1 = DMG_AES_SBOX[t1]; t2 = DMG_AES_SBOX[t2]; t3 = DMG_AES_SBOX[t3];
        }
        w[i * 4] = w[(i - Nk) * 4] ^ t0;
        w[i * 4 + 1] = w[(i - Nk) * 4 + 1] ^ t1;
        w[i * 4 + 2] = w[(i - Nk) * 4 + 2] ^ t2;
        w[i * 4 + 3] = w[(i - Nk) * 4 + 3] ^ t3;
    }
    return {w: w, Nr: Nr};
}
function dmgAesXtime(x) { return ((x << 1) ^ ((x & 0x80) ? 0x1b : 0)) & 0xff; }
function dmgAesMul(a, b) {
    var r = 0;
    while (b) { if (b & 1) r ^= a; a = dmgAesXtime(a); b >>= 1; }
    return r & 0xff;
}
// MixColumns 乘法查表 (2/3/9/11/13/14), 避免逐位乘法
var DMG_AES_MUL = {};
[2, 3, 9, 11, 13, 14].forEach(function (c) {
    var t = [];
    for (var x = 0; x < 256; x++) t[x] = dmgAesMul(x, c);
    DMG_AES_MUL[c] = t;
});
function dmgAesAddRoundKey(s, w, round) {
    for (var i = 0; i < 16; i++) s[i] ^= w[round * 16 + i];
}
function dmgAesEncryptBlock(block, ek) {
    var s = block.slice(0, 16);
    var Nr = ek.Nr, w = ek.w;
    dmgAesAddRoundKey(s, w, 0);
    for (var round = 1; round < Nr; round++) {
        var i;
        for (i = 0; i < 16; i++) s[i] = DMG_AES_SBOX[s[i]];
        var t = s.slice();
        for (i = 0; i < 4; i++) for (var r2 = 0; r2 < 4; r2++) s[r2 + i * 4] = t[r2 + ((i + r2) % 4) * 4];
        for (i = 0; i < 4; i++) {
            var a0 = s[i * 4], a1 = s[i * 4 + 1], a2 = s[i * 4 + 2], a3 = s[i * 4 + 3];
            s[i * 4] = DMG_AES_MUL[2][a0] ^ DMG_AES_MUL[3][a1] ^ a2 ^ a3;
            s[i * 4 + 1] = a0 ^ DMG_AES_MUL[2][a1] ^ DMG_AES_MUL[3][a2] ^ a3;
            s[i * 4 + 2] = a0 ^ a1 ^ DMG_AES_MUL[2][a2] ^ DMG_AES_MUL[3][a3];
            s[i * 4 + 3] = DMG_AES_MUL[3][a0] ^ a1 ^ a2 ^ DMG_AES_MUL[2][a3];
        }
        dmgAesAddRoundKey(s, w, round);
    }
    for (var j = 0; j < 16; j++) s[j] = DMG_AES_SBOX[s[j]];
    var t2 = s.slice();
    for (var c = 0; c < 4; c++) for (var r3 = 0; r3 < 4; r3++) s[r3 + c * 4] = t2[r3 + ((c + r3) % 4) * 4];
    dmgAesAddRoundKey(s, w, Nr);
    return s;
}
function dmgAesDecryptBlock(block, ek) {
    var s = block.slice(0, 16);
    var Nr = ek.Nr, w = ek.w;
    dmgAesAddRoundKey(s, w, Nr);
    for (var round = Nr - 1; round >= 1; round--) {
        var t = s.slice();
        for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) s[r + c * 4] = t[r + ((c - r + 4) % 4) * 4];
        for (var i = 0; i < 16; i++) s[i] = DMG_AES_INV_SBOX[s[i]];
        dmgAesAddRoundKey(s, w, round);
        for (var col = 0; col < 4; col++) {
            var a0 = s[col * 4], a1 = s[col * 4 + 1], a2 = s[col * 4 + 2], a3 = s[col * 4 + 3];
            s[col * 4] = DMG_AES_MUL[14][a0] ^ DMG_AES_MUL[11][a1] ^ DMG_AES_MUL[13][a2] ^ DMG_AES_MUL[9][a3];
            s[col * 4 + 1] = DMG_AES_MUL[9][a0] ^ DMG_AES_MUL[14][a1] ^ DMG_AES_MUL[11][a2] ^ DMG_AES_MUL[13][a3];
            s[col * 4 + 2] = DMG_AES_MUL[13][a0] ^ DMG_AES_MUL[9][a1] ^ DMG_AES_MUL[14][a2] ^ DMG_AES_MUL[11][a3];
            s[col * 4 + 3] = DMG_AES_MUL[11][a0] ^ DMG_AES_MUL[13][a1] ^ DMG_AES_MUL[9][a2] ^ DMG_AES_MUL[14][a3];
        }
    }
    var t2 = s.slice();
    for (var c2 = 0; c2 < 4; c2++) for (var r2 = 0; r2 < 4; r2++) s[r2 + c2 * 4] = t2[r2 + ((c2 - r2 + 4) % 4) * 4];
    for (var j = 0; j < 16; j++) s[j] = DMG_AES_INV_SBOX[s[j]];
    dmgAesAddRoundKey(s, w, 0);
    return s;
}
function dmgAesCbcEncrypt(plainBytes, keyBytes, ivBytes) {
    var ek = dmgAesExpandKey(keyBytes);
    var pad = 16 - (plainBytes.length % 16);
    var data = plainBytes.slice();
    for (var i = 0; i < pad; i++) data.push(pad);
    var out = [];
    var prev = ivBytes.slice(0, 16);
    for (var off = 0; off < data.length; off += 16) {
        var block = [];
        for (var j = 0; j < 16; j++) block.push(data[off + j] ^ prev[j]);
        var enc = dmgAesEncryptBlock(block, ek);
        for (var k = 0; k < 16; k++) out.push(enc[k]);
        prev = enc;
    }
    return out;
}
function dmgAesCbcDecrypt(cipherBytes, keyBytes, ivBytes) {
    var ek = dmgAesExpandKey(keyBytes);
    var out = [];
    var prev = ivBytes.slice(0, 16);
    for (var off = 0; off + 16 <= cipherBytes.length; off += 16) {
        var block = cipherBytes.slice(off, off + 16);
        var dec = dmgAesDecryptBlock(block, ek);
        for (var j = 0; j < 16; j++) out.push(dec[j] ^ prev[j]);
        prev = block;
    }
    if (out.length) {
        var pad = out[out.length - 1];
        if (pad >= 1 && pad <= 16 && pad <= out.length) {
            var ok = true;
            for (var k = out.length - pad; k < out.length; k++) if (out[k] !== pad) ok = false;
            if (ok) out = out.slice(0, out.length - pad);
        }
    }
    return out;
}
function dmgAesEncryptB64(plain, keyStr, ivStr) {
    return dmgB64Encode(dmgAesCbcEncrypt(dmgUtf8Encode(plain), dmgUtf8Encode(keyStr), dmgUtf8Encode(ivStr)));
}
function dmgAesDecryptB64ToUtf8(b64, keyBytes, ivBytes) {
    return dmgUtf8Decode(dmgAesCbcDecrypt(dmgB64Decode(b64), keyBytes, ivBytes));
}

// ===== RSA (BigInt 窗口法 dmgModexp, PKCS#1 v1.5) =====
var DMG_RSA_N_BIG = BigInt("0x" + DMG_RSA_N_HEX);
var DMG_RSA_D_BIG = BigInt("0x" + DMG_RSA_D_HEX);
// 固定窗口 w=5: 预计算 b^0..b^31, 指数按 5 位窗口从高位处理。
// 2048 位指数下乘法次数由约 1024 降至约 440, 结果与逐位平方乘一致。
function dmgModexp(b, e, m) {
    if (m === 1n) return 0n;
    b = b % m;
    if (e === 0n) return 1n;
    var W = 5, WSIZE = 32;
    var table = [1n];
    for (var i = 1; i < WSIZE; i++) table.push((table[i - 1] * b) % m);
    var bits = e.toString(2);
    var r = 1n;
    var pos = 0;
    var firstLen = bits.length % W;
    if (firstLen) {
        r = table[parseInt(bits.slice(0, firstLen), 2)];
        pos = firstLen;
    }
    while (pos < bits.length) {
        for (var s = 0; s < W; s++) r = (r * r) % m;
        var wv = parseInt(bits.slice(pos, pos + W), 2);
        if (wv) r = (r * table[wv]) % m;
        pos += W;
    }
    return r;
}
function dmgHexToBytes(hex) {
    var a = [];
    for (var i = 0; i < hex.length; i += 2) a.push(parseInt(hex.substr(i, 2), 16));
    return a;
}
// RSA CRT 加速 (v2.2.3): 每个上游响应都要做一次 1024 位私钥模幂, 实测约 28ms/次
// (本机 VM; 手机 JS 引擎更慢), 多响应串行解密是冷开慢的重要成分。
// 由 (e=65537, d, N) 可分解出 p、q (ed-1 的平方根因子法), 验证 p*q=N 后用 CRT 做
// 两次 512 位模幂, 约快 3 倍。参数派生一次后存 Widget.storage 复用; 派生或校验失败
// 一律回退原窗口法, 结果与原实现逐字节一致 (测试含等价断言)。
function dmgGcdBig(a, b) { while (b !== 0n) { var t = a % b; a = b; b = t; } return a; }
function dmgModInvBig(a, m) {
    var b0 = m, x0 = 0n, x1 = 1n, aa = ((a % m) + m) % m;
    if (m === 1n) return 0n;
    while (aa > 1n) {
        var q = aa / b0;
        var t = b0; b0 = aa % b0; aa = t;
        t = x0; x0 = x1 - q * x0; x1 = t;
    }
    if (x1 < 0n) x1 += m;
    return x1;
}
function dmgRsaCrtDerive() {
    var e = 65537n, d = DMG_RSA_D_BIG, n = DMG_RSA_N_BIG;
    var k = e * d - 1n;
    if (k <= 0n) return null;
    var r = k, t = 0;
    while ((r & 1n) === 0n) { r >>= 1n; t++; }
    var bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n];
    for (var bi = 0; bi < bases.length; bi++) {
        var x = dmgModexp(bases[bi], r, n);
        if (x === 1n || x === n - 1n) continue;
        for (var i = 0; i < t; i++) {
            var y = (x * x) % n;
            if (y === 1n) {
                var p = dmgGcdBig(x - 1n, n);
                if (p > 1n && p < n) {
                    var q = n / p;
                    if (p * q === n) {
                        if (p < q) { var tmp = p; p = q; q = tmp; }
                        var crt = {p: p, q: q, dp: d % (p - 1n), dq: d % (q - 1n), qinv: dmgModInvBig(q, p)};
                        // 自检: CRT 解密 e 加密的探针值须还原
                        if (dmgRsaCrtApply(dmgModexp(42n, e, n), crt) === 42n) return crt;
                        return null;
                    }
                }
                break;
            }
            if (y === n - 1n) break;
            x = y;
        }
    }
    return null;
}
function dmgRsaCrtApply(c, crt) {
    var m1 = dmgModexp(c % crt.p, crt.dp, crt.p);
    var m2 = dmgModexp(c % crt.q, crt.dq, crt.q);
    var h = (crt.qinv * (m1 - m2)) % crt.p;
    if (h < 0n) h += crt.p;
    return m2 + h * crt.q;
}
var DMG_RSA_CRT = undefined; // undefined=未解析, false=派生失败走原法, 对象=CRT 参数
var DMG_RSA_DECRYPTS = 0;
function dmgRsaCrtFromStorage() {
    if (!dmgStorageAvailable()) return null;
    var v = null;
    try { v = Widget.storage.get("pp-rsacrt:v1"); } catch (e) { return null; }
    if (v == null) return null;
    if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { return null; } }
    if (!v || !v.p || !v.q || !v.dp || !v.dq || !v.qinv) return null;
    try {
        var crt = {p: BigInt("0x" + v.p), q: BigInt("0x" + v.q), dp: BigInt("0x" + v.dp), dq: BigInt("0x" + v.dq), qinv: BigInt("0x" + v.qinv)};
        if (crt.p * crt.q !== DMG_RSA_N_BIG) return null;
        if (dmgRsaCrtApply(dmgModexp(42n, 65537n, DMG_RSA_N_BIG), crt) !== 42n) return null;
        return crt;
    } catch (e) { return null; }
}
function dmgRsaCrtToStorage(crt) {
    if (!dmgStorageAvailable()) return;
    try {
        Widget.storage.set("pp-rsacrt:v1", {p: crt.p.toString(16), q: crt.q.toString(16), dp: crt.dp.toString(16), dq: crt.dq.toString(16), qinv: crt.qinv.toString(16)});
    } catch (e) {}
}
function dmgRsaDecryptBig(c) {
    if (DMG_RSA_CRT === undefined) DMG_RSA_CRT = dmgRsaCrtFromStorage();
    if (!DMG_RSA_CRT && DMG_RSA_CRT !== false) {
        // 首次派生约需数次模幂, 单请求调用不值得: 本次运行第 3 次解密起才派生
        DMG_RSA_DECRYPTS++;
        if (DMG_RSA_DECRYPTS >= 3) {
            var der = null;
            try { der = dmgRsaCrtDerive(); } catch (e) { der = null; }
            if (der) { DMG_RSA_CRT = der; dmgRsaCrtToStorage(der); }
            else DMG_RSA_CRT = false;
        }
    }
    if (DMG_RSA_CRT) {
        // storage 被清空 (用户清模块数据) 时回写参数, 免下次运行重新派生
        if (dmgStorageAvailable()) {
            var has = false;
            try { has = Widget.storage.get("pp-rsacrt:v1") != null; } catch (e) {}
            if (!has) dmgRsaCrtToStorage(DMG_RSA_CRT);
        }
        return dmgRsaCrtApply(c, DMG_RSA_CRT);
    }
    return dmgModexp(c, DMG_RSA_D_BIG, DMG_RSA_N_BIG);
}
function dmgRsaDecryptKeyBytes(b64) {
    var bytes = dmgB64Decode(b64);
    var c = 0n;
    for (var i = 0; i < bytes.length; i++) c = (c << 8n) | BigInt(bytes[i]);
    var m = dmgRsaDecryptBig(c);
    var mhex = m.toString(16).padStart(512, "0");
    var mb = dmgHexToBytes(mhex);
    var j = 2;
    while (j < mb.length && mb[j] !== 0) j++;
    return mb.slice(j + 1);
}

// ===== 上游接口 =====
function dmgApiDecrypt(body) {
    var txt = String(body == null ? "" : body).trim();
    try { return JSON.parse(txt); } catch (e) {}
    var parts = txt.split(".");
    if (parts.length !== 2) throw new Error("接口响应解密失败");
    var keyBytes = dmgRsaDecryptKeyBytes(parts[0]);
    var ivBytes = keyBytes.slice().reverse();
    return JSON.parse(dmgAesDecryptB64ToUtf8(parts[1], keyBytes, ivBytes));
}
// 在途请求去重 (v2.2.3): 同一入口内相同 path+params 的并发请求合并为一次
// (认证头含时间戳, 但同参响应等价)。仅合并在途请求, 完成即清除, 不做结果缓存。
var DMG_API_INFLIGHT = {};
async function dmgApiGet(path, params, timeoutSec) {
    var key = path + "|" + JSON.stringify(params || {});
    if (DMG_API_INFLIGHT[key]) return DMG_API_INFLIGHT[key];
    var p = dmgApiGetOnce(path, params, timeoutSec);
    DMG_API_INFLIGHT[key] = p;
    try { return await p; } finally { if (DMG_API_INFLIGHT[key] === p) delete DMG_API_INFLIGHT[key]; }
}
async function dmgApiGetOnce(path, params, timeoutSec) {
    var ts = String(Date.now());
    var plainB64 = dmgB64Encode(dmgUtf8Encode("0.1.0-" + ts + "-3-1.0.0-win32"));
    var auth = dmgAesEncryptB64(plainB64, DMG_AUTH_KEY, DMG_AUTH_IV);
    var url = DMG_BASE + path;
    var qs = [];
    for (var k in params) {
        var v = params[k];
        if (v !== null && v !== undefined && v !== "") qs.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
    }
    if (qs.length) url += "?" + qs.join("&");
    var res = await Widget.http.request({
        url: url,
        method: "GET",
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "x-version": "2024-09-24",
            "appid": "4150439554430627",
            "system": "3",
            "requrl": DMG_BASE,
            "ts": ts,
            "authentication": auth
        },
        timeout: timeoutSec || 15,
        decodable: false
    });
    var obj = dmgApiDecrypt(res.data);
    if (Number(obj && obj.code) !== 20000) throw new Error("接口请求未成功(code " + (obj && obj.code) + ")");
    return obj.data;
}

function dmgParseContinu(continu) {
    var s = String(continu == null ? "" : continu).trim();
    if (!s) return null;
    var n = 0, m;
    if ((m = s.match(/^\s*(\d+)\s*[|#]/))) n = Number(m[1]);
    else if ((m = s.match(/更新至\s*(\d+)\s*集/))) n = Number(m[1]);
    else if ((m = s.match(/全\s*(\d+)\s*集/))) n = Number(m[1]);
    else if ((m = s.match(/(\d+)\s*集全/))) n = Number(m[1]);
    else if ((m = s.match(/^\s*(\d+)\s*全/))) n = Number(m[1]);
    else if ((m = s.match(/^\s*第\s*(\d+)\s*集/))) n = Number(m[1]);
    else if ((m = s.match(/^\s*(\d+)\s*集/))) n = Number(m[1]);
    else if ((m = s.match(/^\s*(\d+)\s*$/))) n = Number(m[1]);
    if (!(n >= 1) || n > 100000) {
        var sch0 = s.replace(/更$/, "").trim();
        return sch0 ? {episode: 0, ended: false, schedule: sch0} : null;
    }
    // 完结判定: 含完结/全集字样, 或集数后无排期信号 (更/连载/休播/更新/播出);
    // 「1180#休播中」为休播非完结, 仍出更新至N集
    var ended = /完结|完結|全集|集全/.test(s) || /全\s*\d+\s*集/.test(s) || /^\s*\d+\s*全/.test(s) || !/更|连载|休播|更新|播出/.test(s);
    var schedule = "";
    if (!ended) {
        var sep = Math.max(s.indexOf("|"), s.indexOf("#"));
        var rest = sep >= 0 ? s.slice(sep + 1)
            : s.replace(/更新至\s*\d+\s*集/, "").replace(/^\s*第\s*\d+\s*集/, "").replace(/^\s*\d+\s*(集全|集|全)?/, "");
        schedule = rest.replace(/更新$/, "").replace(/更$/, "").trim();
    }
    return {episode: n, ended: ended, schedule: schedule};
}
function dmgStripSeason(title) {
    var t = String(title || "").trim();
    for (var i = 0; i < 3; i++) {
        var nt = t.replace(/第[0-9一二三四五六七八九十百零]+[季部]/g, "")
                  .replace(/\s*第[0-9一二三四五六七八九十百零]+[篇章]\s*$/, "")
                  .replace(/\s*(年番|剧场版|特别篇|总集篇|最终季|OVA|SP)\s*$/i, "")
                  .trim();
        if (nt === t) break;
        t = nt;
    }
    var q = t.replace(/\s+/g, "");
    return q || String(title || "").replace(/\s+/g, "");
}
function dmgStorageAvailable() {
    return typeof Widget !== "undefined" && Widget && Widget.storage && typeof Widget.storage.get === "function" && typeof Widget.storage.set === "function";
}
function dmgNormTitle(s) {
    return String(s == null ? "" : s).replace(/[\s·：:（）()【】\[\]《》「」『』・\-—_~～!！?？,，.。/、|｜"'’‘“”]/g, "").toLowerCase();
}

// 动漫共和国当前集数（动画第三源）：标题强匹配（精确/去季号后缀精确）才采信 continu 集数
const DmghgCur = {
  inflight: {},
  key(id, title) { return "dmgcur:v2:" + (Number(id) > 0 ? Number(id) : dmgNormTitle(title)); },
  read(id, title) {
    try {
      const v = Widget.storage.get(this.key(id, title));
      if (v && typeof v === "object" && typeof v.cur === "number") {
        const age = Date.now() - (Number(v.ts) || 0);
        if (age >= 0 && age < 12 * 3600000) return v.cur;
      }
    } catch (e) {}
    return null;
  },
  write(id, title, cur) {
    try { Widget.storage.set(this.key(id, title), { cur, ts: Date.now() }); } catch (e) {}
  },
  async fetch(title, id) {
    const t = String(title || "").trim();
    if (!t) return 0;
    const hit = this.read(id, t);
    if (hit !== null) return hit;
    const k = this.key(id, t);
    if (this.inflight[k]) return this.inflight[k];
    const p = (async () => {
      let data;
      // 单次请求不重试：上游对高频搜索返回 429209 限流，重试只会加重；失败不写负缓存，下次加载再试
      try { data = await dmgApiGet("/pc/video/search", { key: t, page: 1, limit: 40 }, 10); }
      catch (e) { return 0; }
      const items = (data && Array.isArray(data.items)) ? data.items : [];
      const qn = dmgNormTitle(t), qs = dmgNormTitle(dmgStripSeason(t));
      let cur = 0;
      for (const o of items) {
        if (!o || !o.name) continue;
        const b = dmgParseContinu(o.continu);
        if (!b || !(b.episode > 0)) continue;
        const cn = dmgNormTitle(o.name);
        const cs = dmgNormTitle(dmgStripSeason(o.name));
        if (cn === qn || (cs && qs && cs === qs)) cur = Math.max(cur, b.episode);
      }
      this.write(id, t, cur);
      return cur;
    })();
    this.inflight[k] = p;
    try { return await p; } finally { if (this.inflight[k] === p) delete this.inflight[k]; }
  }
};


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

const TmdbInfo = {
  empty() { return { total: 0, maintained: 0, ended: false, vote: 0, voteCount: 0, cur: 0, airCur: -1, genres: [], origin: [], lang: "", seasons: [], hasNext: false, hasNextKnown: false, poster: "", backdrop: "", firstAir: "", lastSeason: 0, lastEp: 0, nextSeason: 0, nextEp: 0, seasonPremiere: "", lastAir: "" }; },
  // v2.2.8：缓存键升 v4，刷掉 v3 的旧口径缓存（v3 条目无 poster/backdrop/firstAir，
  // 动画疯等无海报源回填时会读不到；新口径见 _fetchOne 回填字段）
  key(id) { return "tmdbinfo:v8:" + id; }, // v2.2.30 回退 v8：v9 升键使全行缓存冷启动、逐条重查 detail 致宿主「持续高负载」暂停；lastAir 随新写入 v8 条目，旧条目缺 lastAir 时日历排序退热度、不失效
  // TMDB 请求并发上限 + 失败重试一次：首页多行并发调用时无上限爆发会触发限流，
  // season 请求失败曾使 airCur=-1 并被缓存，频道间集数就此分叉
  _sem: 0,
  _queue: [],
  _inflight: {},
  async _acquire() {
    if (this._sem < 4) { this._sem++; return; }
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
  read(id) {
    try {
      const v = Widget.storage.get(this.key(id));
      if (!v || typeof v !== "object" || !Array.isArray(v.seasons)) return null;
      if (!v.ended && typeof v.airCur !== "number") return null; // v2.2.5 前缓存无分集日期累计，强制重取一次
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
  write(id, info) {
    try { Widget.storage.set(this.key(id), Object.assign({}, info, { ts: Date.now() })); } catch (e) {}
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
    const key = "tmdbair:v2:" + id + ":" + latest;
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
  // 同 id 并发去重：首页多行/多频道同时富集同一部剧时只发一次请求、共享同一结果，
  // 避免一成一败写出互相矛盾的集数
  fetchOne(id) {
    const hit = this.read(id);
    if (hit) return Promise.resolve(hit);
    if (this._inflight[id]) return this._inflight[id];
    const p = this._fetchOne(id).then(info => { delete this._inflight[id]; return info; }, e => { delete this._inflight[id]; throw e; });
    this._inflight[id] = p;
    return p;
  },
  async _fetchOne(id) {
    let info = this.empty();
    try {
      const d = await this.detailGet("tv/" + id);
      if (!d || typeof d !== "object") return info;
      info.seasons = (Array.isArray(d.seasons) ? d.seasons : [])
        .map(x => [Math.floor(Number(x && x.season_number)) || 0, Math.floor(Number(x && x.episode_count)) || 0])
        .filter(pair => pair[0] > 0);
      info.ended = /^(Ended|Canceled)$/i.test(String(d.status || ""));
      info.vote = Number(d.vote_average) || 0;
      info.voteCount = Number(d.vote_count) || 0; // 热度排序用；旧 v8 缓存缺失按 0 垫底，不升缓存键
      const last = d.last_episode_to_air;
      if (last && Number(last.season_number) > 0 && Number(last.episode_number) > 0) {
        info.lastSeason = Math.floor(Number(last.season_number));
        info.lastEp = Math.floor(Number(last.episode_number));
        info.cur = this.cumulative(info.seasons, info.lastSeason, info.lastEp);
        if (/^\d{4}-\d{2}-\d{2}$/.test(String(last.air_date || ""))) info.lastAir = String(last.air_date);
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
      // v2.2.7 总集数三口径取大（与动漫共和国 v2.2.14 同口径）：TMDB 的
      // number_of_episodes 对长寿剧会滞后于 seasons 集数与 last_episode_to_air
      // （实测武神主宰 number=702、seasons 求和=720、last=715）；旧口径优先
      // number 时 cur 一旦追上滞后总数就被钳回并误判「全N集」完结。
      const seasonsSum = info.seasons.reduce((sum, pair) => sum + pair[1], 0);
      info.maintained = Math.max(Math.floor(Number(d.number_of_episodes)) || 0, seasonsSum);
      info.total = Math.max(info.maintained, info.cur || 0);
      info.hasNext = !!d.next_episode_to_air;
      info.hasNextKnown = true;
      info.origin = (Array.isArray(d.origin_country) ? d.origin_country : []).map(c => String(c || "").toUpperCase()).filter(Boolean);
      info.lang = String(d.original_language || "").toLowerCase();
      info.genres = (Array.isArray(d.genres) ? d.genres : []).map(g => Math.floor(Number(g && g.id)) || 0).filter(x => x > 0);
      info.poster = String(d.poster_path || "");
      const titledBackdrop = pickTitledBackdrop(d.images);
      info.backdrop = titledBackdrop || String(d.backdrop_path || "");
      info.backdropTitled = !!titledBackdrop;
      info.firstAir = String(d.first_air_date || d.release_date || "");
      if (!info.ended) {
        try { info.airCur = await this.fetchAir(id, info); } catch (e) { info.airCur = -2; }
        if (Number(info.plannedTotal) > 0) { info.maintained = Math.max(info.maintained || 0, info.plannedTotal); info.total = Math.max(info.total || 0, info.plannedTotal); }
      }
    } catch (e) {
      return info;
    }
    // 请求失败（airCur=-2）不写缓存：下次打开自动重试，不让一次限流把集数冻 12 小时
    if (info.airCur !== -2) this.write(id, info);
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
  syncFirstLine(item, dur) {
    if (typeof item.description !== "string") { item.description = dur; return; }
    const lines = item.description.split("\n");
    if (parseEpisodeState(lines[0])) lines[0] = dur;
    else lines.unshift(dur);
    item.description = lines.join("\n");
  },
  // items: 已构建的 url 型条目；批量补总集数 tag、★评分 tag、当前集数回退与完结/共N集改写
  // opts.exposeAiring（Danf V2 热门国产/海外软排除真老剧专用）：为真时把
  // info 的 ended/lastAir/seasonPremiere 透出为条目内部字段
  // _ended/_lastAir/_seasonPremiere，供合并入口过滤后剥离；默认不透出，
  // 且主动剥离条目上可能残留的同名字段，内部字段绝不泄漏到宿主。
  // opts.exposeOrigin 同理透出 _origin（info.origin 数组，地区筛选
  // 专用；条目预置的 _origin 如 trending origin_country 在 detail
  // origin 为空时保留作兜底）。电影条目不发 detail 请求，_origin
  // 保持预置值或空数组（地区不可得，合并入口按未知处理）。
  // opts.exposeHeat 同理透出 _voteCount/_popularity（热度排序专用，
  // 条目预置的 trending/discover/管道值保留，tv detail vote_count
  // 可得时覆盖）。_ended 预置 null 表状态未知（电影/无 detail），
  // tv 富集后为布尔；状态筛选只认 true/false，null 两边都不进。
  async apply(items, opts) {
    const exposeAiring = !!(opts && opts.exposeAiring);
    const exposeOrigin = !!(opts && opts.exposeOrigin);
    const exposeHeat = !!(opts && opts.exposeHeat);
    // 列表页副标题日期恒 YYYY-MM（2027-01-02 用户定：最新栏目主页
    // fulldate 模板显年月日+首个类型，分类进去与其它行同一样式年月）。
    const jobs = [];
    for (const it of items) {
      if (!it) continue;
      if (exposeAiring) { it._ended = null; it._lastAir = ""; it._seasonPremiere = ""; }
      else { delete it._ended; delete it._lastAir; delete it._seasonPremiere; }
      if (exposeOrigin) { if (!Array.isArray(it._origin)) it._origin = []; }
      else delete it._origin;
      if (exposeHeat) {
        if (typeof it._voteCount !== "number") it._voteCount = 0;
        if (typeof it._popularity !== "number") it._popularity = 0;
      } else { delete it._voteCount; delete it._popularity; delete it._updateDate; }
      if (it.mediaType === "movie") {
        // 列表页副标题（用户 2026-12-11 23:22 再改，取代 23:21：电影评分不用加 ·，已有 ★
        // 作分隔，年月后加两个空格）：电影「年月  ★评分」（如 2026-12  ★8.0；rating 来自
        // discover/豆瓣已带的分，不另发 TMDB 请求；无评分只写年月，无日期不写 subtitle、不编造）
        const mr = Number(it.rating) > 0 ? Math.round(Number(it.rating) * 10) / 10 : 0;
        const mdate = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(it.releaseDate || ""));
        if (mdate) {
          it.subtitle = (mdate[1] + "-" + mdate[2]) + (mr > 0 ? "  ★" + mr.toFixed(1) : "");
          // 首页 meta 日期通道：简介补首播行（url 条目 releaseDate 可能到不了模板）
          if (!/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(it.description || ""))) {
            it.description = "首播：" + String(it.releaseDate) + (it.description ? "\n" + it.description : "");
          }
        }
        continue;
      }
      if (it.mediaType !== "tv") continue;
      // durationText「共N集/期/话」统一「全N集/期/话」（2027-01-02 用户定，纪录片残留）
      if (typeof it.durationText === "string") it.durationText = it.durationText.replace(/^共\s*(\d+)\s*(集|期|话)$/, "全$1$2");
      // 兜底副标题（同步先写，富集成功后覆盖）：防富集失败/跳过时宿主拿
      // durationText「全N集」当副标题；已有 subtitle 完结段一并归一为「全N」
      // （2026-12-12 14:00 用户定：完结副标题全N不带集，防挤掉 ★评分；期/话保留全N期/全N话）。
      if (typeof it.subtitle === "string" && it.subtitle) {
        const normEnded = (pre, n, unit) => unit === "集" ? pre + "全" + n : pre + "全" + n + unit;
        it.subtitle = it.subtitle.replace(/(?:全|共)\s*(\d+)\s*(集|期|话)/g, (m, n, unit) => normEnded("", n, unit))
          .replace(/共\s*(\d+)(?![\d集期话])/g, (m, n) => normEnded("", n, "集"))
          .replace(/全\s*(\d+)(?![\d集期话])/g, (m, n) => normEnded("", n, "集"))
          .replace(/·(\d+)(集|期|话)(?=\s★|$)/g, (m, n, unit) => normEnded("·", n, unit))
          .replace(/^(\d+)(集|期|话)(?=\s★|$)/g, (m, n, unit) => normEnded("", n, unit));
      } else {
        const fst = parseEpisodeState(it.durationText) || {};
        const fym = /^\d{4}-\d{2}-\d{2}$/.test(String(it.releaseDate || "")) && !/-01-01$/.test(String(it.releaseDate)) ? String(it.releaseDate).slice(0, 7) : "";
        const fu = fst.unit && fst.unit !== "集" ? fst.unit : "";
        let fseg = "";
        if (fst.ended && fst.total > 0) fseg = "全" + fst.total + fu;
        else if (fst.cur > 0 && fst.total > fst.cur) fseg = fst.total > 100 ? String(fst.cur) : fst.cur + "/" + fst.total + fu;
        else if (fst.cur > 0) fseg = fst.cur > 100 && !fu ? String(fst.cur) : fst.cur + (fu || "集");
        else if (fst.total > 0) fseg = fst.total > 100 ? "" : "全" + fst.total + fu;
        const fr = Number(it.rating) > 0 ? "★" + (Math.round(Number(it.rating) * 10) / 10).toFixed(1) : "";
        if (fym && fseg) it.subtitle = fym + "·" + fseg + (fr ? " " + fr : "");
        else if (fseg) it.subtitle = fseg + (fr ? " " + fr : "");
      }
      const m = /^(?:douban-airing|tmdb):tv:(\d+)$/.exec(String(it.link || it.id || ""));
      if (!m) continue;
      jobs.push(this.fetchOne(Number(m[1])).then(async info => {
        if (exposeAiring) {
          it._ended = !!info.ended;
          it._lastAir = String(info.lastAir || "");
          it._seasonPremiere = String(info.seasonPremiere || "");
        }
        if (exposeOrigin && Array.isArray(info.origin) && info.origin.length) it._origin = info.origin.slice();
        if (exposeHeat && Number(info.voteCount) > 0) it._voteCount = Number(info.voteCount);
        // 评分回填：条目评分 > TMDB vote_average > 豆瓣评分
        let rating = Number(it.rating) > 0 ? Number(it.rating) : 0;
        if (!rating && info.vote > 0) rating = info.vote;
        if (!rating) { const dr = parseFloat(it.doubanRating); if (dr > 0) rating = dr; }
        if (rating > 0) it.rating = Math.round(rating * 10) / 10;
        // 海报/首播日回填：仅补条目缺失的字段（动画疯等源无海报数据时用 TMDB detail 补齐）
        if (!it.posterPath && info.poster) it.posterPath = info.poster;
        if (info.backdrop && (info.backdropTitled || !it.backdropPath)) it.backdropPath = info.backdrop;
        if (!it.releaseDate && info.firstAir) it.releaseDate = info.firstAir;
        // 当前集数三源取大：豆瓣 episodeText / TMDB 分集播出日期累计 / 动漫共和国 continu（动画）
        const firstLine = typeof it.description === "string" ? it.description.split("\n")[0] : "";
        const st = parseEpisodeState(it.durationText) || parseEpisodeState(firstLine) || {};
        const total = info.total > 0 ? info.total : (st.total || 0);
        let baseCur = st.cur || 0;
        if (st.se) baseCur = this.cumulative(info.seasons, st.seSeason, st.seEpisode);
        let tmdbCur = (typeof info.airCur === "number" && info.airCur > 0) ? info.airCur : 0;
        // 护栏：TMDB 分集日期被批量填错会虚高到全集——tmdbCur 已达总集数但豆瓣明确连载未完结时不采信
        if (tmdbCur > 0 && total > 0 && tmdbCur >= total && baseCur > 0 && !st.ended && !info.ended) tmdbCur = 0;
        let dmgCur = 0;
        const isAnime = (Array.isArray(info.genres) && info.genres.includes(16)) || /动画/.test(String(it.genreTitle || ""));
        if (isAnime && !info.ended && !st.ended) {
          try { dmgCur = await DmghgCur.fetch(it.title, Number(m[1])); } catch (e) { dmgCur = 0; }
        }
        let cur = Math.max(baseCur, tmdbCur, dmgCur, (!st.ended && info.cur > 0) ? info.cur : 0);
        const unit = st.unit || "集";
        // v2.2.7 完结判定收紧（与动漫共和国 v2.2.14 同口径）：cur>=total 单独不再
        // 判完结——TMDB 总数随播出上调、口径滞后时旧总数会把连载剧误判完结；
        // 须 TMDB 确认无下一集排期（hasNextKnown && !hasNext）才成立。有排期或
        // 总数已小于 cur 时总数视为滞后：不钳 cur、不发总集数 tag（防模板拼假「全N集」）。
        // 审计修正：占位条目（number=1、seasons 求和远小于 cur、无排期数据）不是
        // 「确认无下一集」——cur 须追平 TMDB 维护口径总数（max(number, 分季求和)，
        // 不含 last_episode_to_air 撑起的部分）才判完结，否则连载剧仍显「全N集」。
        const maintained = typeof info.maintained === "number" ? info.maintained : total;
        const cappedEnded = total > 0 && cur >= total && cur <= maintained && info.hasNextKnown && !info.hasNext;
        const ended = info.ended || !!st.ended || cappedEnded;
        const emitTotal = total > 0 && !(cur >= 1 && total < cur) && !(cur >= 1 && total === cur && !ended);
        let dur = "";
        if (ended) { const t = Math.max(total, cur); if (t > 0) dur = "全" + t + unit; }
        else if (st.se && it.durationText && cur === baseCur) dur = it.durationText;
        else if (cur > 0 && st.cur === cur && it.durationText) dur = it.durationText;
        else if (cur > 0) dur = "更新至" + cur + unit;
        else if (total > 0) dur = "全" + total + unit;
        if (dur) { it.durationText = dur; this.syncFirstLine(it, dur); }
        // v2.2.9 首页副标题通道补齐：FlixPatrol/动画疯等 builder 的 genreTitle 写空、
        // 简介无「首播：」行，模板 metaText 拼不出「年月 · 类型」（TOP10/巴哈姆特行
        // 标题下整行不显示，骨朵行缺年月）。无真实类型时用 TMDB genres 回填（已有
        // 类型不重复补，避免与豆瓣/骨朵/看点标签叠两份）；简介缺首播行时插入，
        // 位置在集数首行之后，与豆瓣 builder 的 [集数, 首播, 简介] 结构一致，
        // 不覆盖集数首行通道。日期取回填后的 releaseDate、缺失退 TMDB 首播日，
        // 全日期才补、不编造。
        const gtSegs = String(it.genreTitle || "").split(/[,，•·]|\s\/\s/).map(s => s.trim()).filter(Boolean)
          .filter(s => s.indexOf("★") < 0 && !/^总\d+(?:集|期|话)$/.test(s) && !/^S\d{1,2}:(?:全\d+|\d+-\d+)$/i.test(s));
        if (!gtSegs.length) {
          const gtxt = genreRankGenreText(info.genres);
          if (gtxt) it.genreTitle = gtxt;
        }
        const rdFull = /^\d{4}-\d{2}-\d{2}$/.test(String(it.releaseDate || "")) ? String(it.releaseDate) : "";
        const faFull = /^\d{4}-\d{2}-\d{2}$/.test(String(info.firstAir || "")) ? String(info.firstAir) : "";
        // -01-01 是年-only 垫日期：TMDB 有真实首播日时优先用真实日期纠正月份
        let airDate = (rdFull && !/-01-01$/.test(rdFull)) ? rdFull : (faFull || rdFull);
        // 副标题日期统一最新季时间（2027-01-02 用户定，全行全模块）：多季剧取
        // 最新季首播日（seasonPremiere，detail 已有、缓存 v8 已存，不升缓存键），
        // 如法律与秩序 S28 显 2026-10 而非 1999-09；单季/无季数据保持首播日。
        // 只往后取（max），防季数据异常把日期改早。releaseDate/首播行/副标题年月同源。
        const spFull = /^\d{4}-\d{2}-\d{2}$/.test(String(info.seasonPremiere || "")) ? String(info.seasonPremiere) : "";
        if (spFull && spFull > airDate) airDate = spFull;
        if (airDate && airDate !== rdFull) it.releaseDate = airDate;
        if (airDate && /首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(it.description || ""))) {
          it.description = String(it.description).replace(/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/, "首播：" + airDate);
        }
        if (airDate && !/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(it.description || ""))) {
          const lines = typeof it.description === "string" && it.description ? it.description.split("\n") : [];
          while (lines.length && lines[lines.length - 1] === "") lines.pop();
          const at = lines.length && parseEpisodeState(lines[0]) ? 1 : 0;
          lines.splice(at, 0, "首播：" + airDate);
          it.description = lines.join("\n");
        }
        const nsDate = unit === "集" ? this.newSeasonDate(info) : "";
        if (nsDate && !/新季[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(String(it.description || ""))) {
          const nlines = typeof it.description === "string" && it.description ? it.description.split("\n") : [];
          let at2 = nlines.findIndex(l => /首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(l));
          at2 = at2 >= 0 ? at2 + 1 : (nlines.length && parseEpisodeState(nlines[0]) ? 1 : 0);
          nlines.splice(at2, 0, "新季：" + nsDate);
          it.description = nlines.join("\n");
        }
        // genreTitle 末尾追加 ★评分 tag 与「总N集」tag（不污染 meta 前段类型）
        const sep = it.genreTitle && it.genreTitle.indexOf(" / ") >= 0 ? " / " : ",";
        let gt = it.genreTitle || "";
        if (rating > 0 && gt.indexOf("★") < 0) gt = gt ? gt + sep + "★" + (Math.round(rating * 10) / 10).toFixed(1) : "★" + (Math.round(rating * 10) / 10).toFixed(1);
        if (emitTotal) gt = gt ? gt + sep + "总" + total + "集" : "总" + total + "集";
        const stag = unit === "集" ? this.seasonTag(info, cur, ended) : "";
        if (stag) gt = gt ? gt + sep + stag : stag;
        if (gt) it.genreTitle = gt;
        // 列表页副标题新口径（用户 2026-12-11 23:55 定、23:58 补过百规则）：
        // 剧集「YYYY-MM·集数段 ★评分」（年月与集数段用 · 无空格隔开，评分前单个空格，
        // 有评分才 append）；集数段：连载「当前/总」不带「集」字、完结「全总」（2026-12-12 14:00 用户定：完结副标题全N不带集、期/话保留单位）、
        // 仅当前「当前」、仅总数「共总」；总数>100（严格大于）时不显示总数：连载只写
        // 当前集数、完结写全N、仅总数时集数段整体省略；总数恰好 100
        // 仍显示。无集数数据时按电影式「YYYY-MM  ★评分」（两个空格）；无日期只写
        // 集数段+评分；两者皆无不写 subtitle、不编造。unit 为「期」时保留单位
        // （用户只要求去「集」）；SxxEyy 原样。集数段与右上药丸 durationText 分开算
        // （药丸仍用「更新至N集/全N集/共N集」旧形态，见 EXPERIENCE 13.21 待确认问题）。
        // 首页模板副标题另走 metaText「年月·类型」，与 subtitle 无关。
        const ym = airDate ? airDate.slice(0, 7) : "";
        const u = unit === "集" ? "" : unit;
        let epSeg = "";
        if (ended) { const t = Math.max(total, cur); if (t > 0) epSeg = "全" + t + u; }
        else if (/^S\d+E\d+$/i.test(dur)) epSeg = dur;
        else if (cur > 0 && total > 0 && emitTotal) epSeg = total > 100 ? String(cur) : cur + "/" + total + u;
        else if (cur > 0) epSeg = cur > 100 && !u ? String(cur) : cur + (u || "集");
        else if (total > 0) epSeg = total > 100 ? "" : "全" + total + u;
        const rTxt = rating > 0 ? "★" + (Math.round(rating * 10) / 10).toFixed(1) : "";
        if (ym && epSeg) it.subtitle = ym + "·" + epSeg + (rTxt ? " " + rTxt : "");
        else if (ym) it.subtitle = ym + (rTxt ? "  " + rTxt : "");
        else if (epSeg) it.subtitle = epSeg + (rTxt ? " " + rTxt : "");
      }).catch(() => {}));
    }
    await Promise.all(jobs);
    return items;
  }
};

// 派生频道：豆瓣数据无地区字段，按 TMDB origin_country/original_language 从现有池过滤
const DERIVED_CHANNELS = {
  tv_british: {
    pools: ["tv_american", "tv"],
    pred: (raw, info) => info.origin.includes("GB")
  },
  tv_spanish: {
    pools: ["tv_american", "tv"],
    pred: (raw, info) => info.lang === "es" || info.origin.some(c => ["ES", "MX", "AR", "CO", "CL", "PE", "VE", "UY", "EC", "BO", "PY", "GT", "CU", "DO", "PR"].includes(c))
  },
  tv_taiwan: {
    pools: ["tv_domestic", "tv"],
    pred: (raw, info) => info.origin.includes("TW")
  },
  tv_us_animation: {
    pools: ["tv_animation", "tv"],
    pred: (raw, info) => /动画/.test(String(raw.genreTitle || "")) && info.origin.some(c => ["US", "GB", "CA", "AU", "FR", "DE", "IE"].includes(c))
  }
};

async function loadDerivedList(data, channel, sortType, page, filterYear) {
  const cfg = DERIVED_CHANNELS[channel];
  const seen = new Set();
  const pool = [];
  for (const name of cfg.pools) {
    for (const raw of (Array.isArray(data && data[name]) ? data[name] : [])) {
      if (!raw || (raw.mediaType || "tv") !== "tv") continue;
      const key = "tv." + Number(raw.tmdbId || raw.id);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push(raw);
    }
  }
  const sorted = Utils.sortList(filterByYear(pool, filterYear), sortType);
  const want = Math.max(1, parseInt(page, 10) || 1) * 24;
  const collected = [];
  let scanned = 0;
  for (let i = 0; i < sorted.length && collected.length < want && scanned < 144; i += 24) {
    const batch = sorted.slice(i, i + 24);
    scanned += batch.length;
    const infos = await Promise.all(batch.map(raw => TmdbInfo.fetchOne(Number(raw.tmdbId || raw.id))));
    batch.forEach((raw, j) => { if (cfg.pred(raw, infos[j])) collected.push(raw); });
  }
  return Utils.paginate(collected, page);
}

// 看点集数归一：保留可解析形态，剔除日期期号/评分串入/片长数字
function normalizeEpisodeText(value, mediaType) {
  const s = String(value || "").trim();
  if (!s || mediaType === "movie") return "";
  if (/^\d{4}-\d{1,2}-\d{1,2}期$/.test(s)) return "";
  if (/^S\d{1,2}E\d{1,4}$/i.test(s)) return s.toUpperCase();
  if (/^(?:更新至|更至)\s*(?:第\s*)?\d+\s*(?:集|期|话)$/.test(s)) return s;
  if (/^\d+\s*(?:集|期|话)全$/.test(s)) return s;
  if (/^全\s*(?:第\s*)?\d+\s*(?:集|期|话)$/.test(s)) return s;
  return "";
}

/**
 * 模块 1：加载豆瓣榜单
 */

// 短频道补齐约40（2027-01-01）：豆瓣频道源头总量不足40（韩剧28/日剧21/
// 纪录片29/国产综艺34且匹配后更少），首页左滑条数少；不足时用 TMDB
// discover 同类（地区/类型）热门补齐去重，源榜单在前口径不变。
const __supplementSpec = {
  tv_korean: { with_origin_country: "KR" },
  tv_japanese: { with_origin_country: "JP" },
  tv_documentary: { with_genres: "99" },
  show_domestic: { with_origin_country: "CN", with_genres: "10764|10767" },
  show_foreign: { with_genres: "10764|10767" }
};
async function __supplementTo40(list, channel) {
  const spec = __supplementSpec[channel];
  const matched = (list || []).filter(x => Number(x && (x.tmdbId || x.id)) > 0);
  if (!spec || matched.length >= 40) return list;
  // Danf V2 补充源质量门槛：纪录片最多 40（其余补充频道保持 48）；
  // discover vote_count.gte 2→10 滤掉低票噪声；纪录片 vote_average≥6.5、
  // 综艺≥6.0 的补充条目排前面（组内保 discover 热度原序，低分不硬删、
  // 只垫后；豆瓣官方条目恒在前不动）。日/韩剧补充无评分门槛、保原序。
  const cap = channel === "tv_documentary" ? 40 : 48;
  const ratingFloor = channel === "tv_documentary" ? 6.5
    : (channel === "show_domestic" || channel === "show_foreign") ? 6.0 : 0;
  try {
    const seen = new Set(matched.map(x => Number(x.tmdbId || x.id)));
    const extra = [];
    for (let pg = 1; pg <= 3 && matched.length + extra.length < cap; pg++) {
      const d = await Widget.tmdb.get("discover/tv", { params: Object.assign({ language: "zh-CN", sort_by: "popularity.desc", page: pg, "vote_count.gte": 10 }, spec) });
      for (const r of (d && d.results) || []) {
        if (!r || !r.id || seen.has(r.id) || !r.poster_path) continue;
        seen.add(r.id);
        extra.push({ title: r.name || r.original_name || "", mediaType: "tv", tmdbId: r.id, id: r.id,
          releaseDate: r.first_air_date || "", genreTitle: "", rating: r.vote_average || 0,
          voteCount: Number(r.vote_count) || 0, popularity: Number(r.popularity) || 0,
          posterPath: r.poster_path, backdropPath: r.backdrop_path || "", description: r.overview || "", episodeText: "" });
        if (matched.length + extra.length >= cap) break;
      }
    }
    if (ratingFloor > 0) {
      const preferred = extra.filter(x => Number(x.rating) >= ratingFloor);
      const rest = extra.filter(x => Number(x.rating) < ratingFloor);
      extra.length = 0;
      extra.push(...preferred, ...rest);
    }
    // 未匹配条目 id=0 本就被 toVideoItem 过滤不显示，留在列表只占分页
    // 名额（综艺34条匹配24，补后分页48仍只显38）；补齐时剔除未匹配。
    return [...matched, ...extra];
  } catch (e) { return list; }
}

async function loadDouban(params = {}) {
  const data = await Utils.fetch("douban-hot.json");
  if (data === Utils.emptyTips) return data;

  let page;
  if (DERIVED_CHANNELS[params.channel]) {
    page = await loadDerivedList(data, params.channel, params.sort_type, params.page, params.filter_year);
  } else {
    let list = data?.[params.channel] || [];
    // 剧集频道（国产/欧美/日/韩）：热门（default）排除纪录片/动漫/综艺
    // （下方已有专行）；最新（recent）纳入纪录片与综艺、只排除动漫
    // （2027-01-03 用户定：最新纪录片/综艺放回各自国内外剧集行）。
    // 动漫/纪录片/综艺频道本身不受影响。
    if (["tv_domestic", "tv_american", "tv_japanese", "tv_korean"].includes(params.channel)) {
      list = params.sort_type === "recent" ? __pfNoAnime(list) : __pfNoDocAnimeShow(list);
    }
    list = Utils.sortList(filterByYear(list, params.filter_year), params.sort_type);
    if (!params._noSupplement && (!params.page || Number(params.page) === 1) && (!params.filter_year || params.filter_year === "all")) list = await __supplementTo40(list, params.channel);
    // 最新行：补充源按热度追加，必须并入后按首播日重排，不能排在日期序尾部
    if (params.sort_type === "recent") list = Utils.sortList(list, "recent");
    // 纪录片最多 40（Danf V2），其余补充频道保持 48、普通频道 40；
    // _candidatePages=2（热门单源筛选专用）一次取两页段作候选池，
    // 合并入口软排除老剧后切 40；page>1 时取对应两页段、不与上一页重叠。
    const baseSize = params.channel === "tv_documentary" ? 40 : (__supplementSpec[params.channel] ? 48 : 40);
    const candidatePages = Math.max(1, Math.min(2, parseInt(params._candidatePages, 10) || 1));
    page = Utils.paginate(list, params.page, baseSize * candidatePages);
  }
  const airingItems = page.map(raw => {
    const item = Utils.toVideoItem(raw);
    if (!item || item.type !== "tmdb") return item;
    const { title, mediaType, description, genreTitle, releaseDate, posterPath, backdropPath, rating, episodeText, doubanRating } = raw;
    const link = `douban-airing:${item.id.replace(".", ":")}`;
    // 首页可能只收到年份；完整首播日和集数走已能透传的简介。
    const premiere = /^\d{4}-\d{2}-\d{2}$/.test(releaseDate) ? `首播：${releaseDate}` : "";
    return { id: link, link, type: "url", title, mediaType,
      description: episodeText || premiere ? [episodeText, premiere, description].filter(Boolean).join("\n") : description,
      genreTitle, releaseDate, posterPath, backdropPath, rating, doubanRating,
      ...(params._exposeHeat ? { _voteCount: Number(raw.voteCount || raw.vote_count) || 0, _popularity: Number(raw.popularity) || 0 } : {}),
      ...(episodeText ? { durationText: episodeText } : {}) };
  }).filter(Boolean);
  const enriched = await TmdbInfo.apply(airingItems, { exposeAiring: !!params._exposeAiring, exposeOrigin: !!params._exposeOrigin, exposeHeat: !!params._exposeHeat });
  // 富集后 releaseDate 为展示口径（最新季首播）：recent 按展示日期降序，
  // 与副标题年月日一致；无完整日期垫底、同日保原序。
  if (params.sort_type === "recent") {
    // 补充源条目 genreTitle 预富集为空，富集后按类型再滤动漫（最新行只排除动漫）
    const pool = ["tv_domestic", "tv_american", "tv_japanese", "tv_korean"].includes(params.channel)
      ? __pfNoAnime(enriched) : enriched;
    return pool.map((it, i) => [it, i]).sort((a, b) => {
      const da = /^\d{4}-\d{2}-\d{2}/.test(String(a[0].releaseDate || "")) ? String(a[0].releaseDate).slice(0, 10) : "";
      const db = /^\d{4}-\d{2}-\d{2}/.test(String(b[0].releaseDate || "")) ? String(b[0].releaseDate).slice(0, 10) : "";
      if (!da && !db) return a[1] - b[1];
      if (!da) return 1;
      if (!db) return -1;
      return db.localeCompare(da) || (a[1] - b[1]);
    }).map(pair => pair[0]);
  }
  return enriched;
}

/**
 * 模块 1B：豆瓣熱榜-熱評
 * 榜单与「豆瓣熱榜」完全一致；仅把 description 换成该条目的豆瓣热评。
 * 没有热评的条目保留原始简介，不影响任何历史榜单。
 */
async function loadDoubanComments(params = {}) {
  const data = await Utils.fetch("douban-hot.json");
  if (data === Utils.emptyTips) return data;

  let list = data?.[params.channel] || [];
  list = Utils.sortList(filterByYear(list, params.filter_year), params.sort_type);
  const comments = data?.comments || {};
  // tmdb 类型会被宿主用官方简介覆盖 description；这里改用 url 类型自带字段，
  // 热评才能原样进入卡片，同时保留原始 tmdb ID 供详情页还原。
  const items = (Utils.paginate(list, params.page) || []).map(raw => {
    if (!raw || raw.type === "text") return raw;
    const mediaType = raw.mediaType || "tv";
    const tmdbId = Number(raw.tmdbId || raw.id);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return null;
    if (!["movie", "tv"].includes(mediaType)) return null;
    const key = `${mediaType}.${tmdbId}`;
    const comment = comments[key];
    // 热评末尾带上豆瓣作者，卡片按“—— 昵称”显示；无作者时只放正文。
    const review = comment && comment.text
      ? comment.text + (comment.author ? ` —— ${comment.author}` : "")
      : "";
    return {
      id: `tmdb:${mediaType}:${tmdbId}`,
      type: "url",
      link: `tmdb:${mediaType}:${tmdbId}`,
      title: raw.title,
      description: review || raw.description || "",
      posterPath: raw.posterPath,
      backdropPath: raw.backdropPath,
      rating: raw.rating,
      mediaType,
      genreTitle: raw.genreTitle,
      releaseDate: raw.releaseDate
    };
  }).filter(Boolean);
  // 热评是卡片正文：富集只补角标字段，description 原样还原，不被集数首行覆盖
  const desc = new Map(items.map(it => [it.link, it.description]));
  const enriched = await TmdbInfo.apply(items);
  for (const it of enriched) if (desc.has(it.link)) {
    it.description = desc.get(it.link);
    // 还原热评会抹掉 apply 补的首播行：全日期时补回，保首页 meta 年月通道
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(it.releaseDate || "")) && !/首播[:：]/.test(it.description)) {
      it.description = "首播：" + it.releaseDate + (it.description ? "\n" + it.description : "");
    }
  }
  return enriched;
}

/**
 * 热评条目的详情：还原成 tmdb 条目，交回 Rex 原生详情页。
 */
async function loadDetail(link) {
  const match = /^(?:tmdb|douban-airing|douban-upcoming):(movie|tv):(\d+)$/.exec(String(link || ""));
  if (!match) return null;
  const mediaType = match[1], tmdbId = match[2];
  const key = `${mediaType}.${tmdbId}`;
  // douban-upcoming 链接在 douban-upcoming.json 里找，详情带上线日期与平台
  if (String(link || "").startsWith("douban-upcoming:")) {
    const data = await Utils.fetchUpcoming();
    if (data === Utils.emptyTips) return null;
    const raw = (data.items || []).find(entry =>
      `${entry.mediaType || "tv"}.${Number(entry.id)}` === key);
    if (!raw) return { id: tmdbId, type: "tmdb", mediaType };
    const meta = [];
    if (raw.platform) meta.push(raw.platform);
    if (raw.releaseDate) meta.push(raw.releaseDate + " 上线");
    return {
      id: tmdbId, type: "tmdb", mediaType,
      title: seasonTitle(raw.title),
      description: meta.length
        ? meta.join(" · ") + (raw.description ? "\n" + raw.description : "")
        : raw.description,
      posterPath: raw.posterPath, backdropPath: raw.backdropPath || raw.posterPath,
      rating: raw.rating, genreTitle: raw.genreTitle, releaseDate: raw.releaseDate
    };
  }
  const data = await Utils.fetch("douban-hot.json");
  if (data === Utils.emptyTips) return null;
  for (const channel of Object.keys(data)) {
    const list = data[channel];
    if (!Array.isArray(list)) continue;
    const raw = list.find(entry => `${entry.mediaType || "tv"}.${Number(entry.tmdbId || entry.id)}` === key);
    if (!raw) continue;
    return {
      id: tmdbId,
      type: "tmdb",
      title: raw.title,
      description: raw.description,
      posterPath: raw.posterPath,
      backdropPath: raw.backdropPath,
      rating: raw.rating,
      mediaType,
      genreTitle: raw.genreTitle,
      releaseDate: raw.releaseDate
    };
  }
  return { id: tmdbId, type: "tmdb", mediaType };
}

// 播出地区归组：douban-upcoming.json 的 region（pubdate 括号里的地区，
// 如 中国大陆/美国/日本/韩国网络…）→ 筛选项
function upcomingGroupRegion(region) {
  const r = String(region || "");
  if (!r) return "other";
  if (/中国|大陆|香港|台湾|港台/.test(r)) return "domestic";
  if (/日本/.test(r)) return "japanese";
  if (/韩国/.test(r)) return "korean";
  if (/美国|英国|法国|德国|加拿大|澳大利亚|西班牙|意大利|俄罗斯|印度|爱尔兰|荷兰|瑞典|挪威|丹麦|芬兰|比利时|瑞士|奥地利|葡萄牙|希腊|土耳其|巴西|墨西哥|阿根廷|新西兰|南非|以色列/.test(r)) return "western";
  return "other";
}

// 剧名去季数：只展示剧名，如“匹兹堡医护前线 第三季”→“匹兹堡医护前线”，
// “Jet Lag: The Game Season 20”→“Jet Lag: The Game”。只去掉末尾的季数
// 或冒号前的季数（如“魏家逆子成首辅第十二季：文正篇”去掉“第十二季”）。
function stripSeason(title) {
  var t = String(title || "").trim();
  t = t.replace(/\s*第[一二三四五六七八九十百\d]+季\s*$/, "");
  t = t.replace(/\s*第[一二三四五六七八九十百\d]+季(?=\s*[：:])/, "");
  t = t.replace(/\s*Season\s*\d+\s*$/i, "");
  t = t.trim();
  return t || String(title || "").trim();
}

// 新剧来袭标题（2027-01-01 用户定）：新季用第几季显示，不去季数；
// 英文 Season N 统一写第N季，如“Jet Lag Season 20”→“Jet Lag 第20季”。
function seasonTitle(title) {
  var t = String(title || "").trim();
  t = t.replace(/\s*Season\s*(\d+)\s*$/i, " 第$1季");
  return t || String(title || "").trim();
}

// 上线角标文字：今日/明日/后天/M.DD + 上线，有平台再追加平台，
// 如“今日上线”、“明日上线 · 爱奇艺”、“12.25上线 · 腾讯视频”。
function upcomingBadge(releaseDate, platform) {
  var d = String(releaseDate || "");
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  var label = "";
  var ymOnly = /^(\d{4})-(\d{2})$/.exec(d);
  if (!m && ymOnly) label = Number(ymOnly[2]) + "月上线";
  if (m) {
    var target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diff = Math.round((target - today) / 86400000);
    if (diff === 0) label = "今日";
    else if (diff === 1) label = "明日";
    else if (diff === 2) label = "后天";
    else label = Number(m[2]) + "." + Number(m[3]);
    label += "上线";
  }
  if (platform) label = label ? label + " · " + platform : platform;
  return label;
}

// 即将上线条目：保留首播日期、播出平台、想看人数、播出地区，供首页组件用。
// 没有横图的用海报兜底（首张 16:9 卡）；没有想看人数/平台/地区的不写。
// 剧名保留季数（新季显示第几季，2027-01-01 用户定）。
function toUpcomingItem(item) {
  if (!item || item.type === "text") return null;
  const id = Number(item.id);
  if (!Number.isFinite(id) || id <= 0) return null;
  const mediaType = item.mediaType || "tv";
  if (!["movie", "tv"].includes(mediaType)) return null;
  const out = {
    id: `${mediaType}.${id}`, type: "tmdb", mediaType,
    title: seasonTitle(item.title), posterPath: item.posterPath,
    backdropPath: item.backdropPath || item.posterPath,
    description: item.description, genreTitle: item.genreTitle,
    releaseDate: item.releaseDate
  };
  if (item.rating > 0) out.rating = item.rating;
  if (item.platform) out.platform = item.platform;
  if (typeof item.wishCount === "number" && item.wishCount > 0) out.wishCount = item.wishCount;
  if (item.region) out.region = item.region;
  out.source = item.source === "tmdb" ? "tmdb" : "douban";
  if (item.doubanId) out.doubanId = String(item.doubanId);
  return out;
}

// 播出角标开启时：在 tmdb 条目上补角标字段（不再换成 url 条目）。
// 教训：url 条目会被宿主精简投影，releaseDate/subtitle 这些展示字段
// 到不了首页组件，角标就画不出来；tmdb 条目是标准媒体条目，
// releaseDate 才能透传给组件画角标，subtitle 才能在卡片上显示。
// 角标文字给 episodeText 与 durationText（首页卡片用）；列表页副标题
// 另按用户 2026-12-11 23:55/23:58 新口径写：待播剧无集数段，按无集数数据走电影式
// 「YYYY-MM  ★评分」（有评分 append，两个空格；无评分只写年月）；电影同口径。
// 无日期不写 subtitle、不编造。
function toUpcomingAiringItem(item) {
  const base = toUpcomingItem(item);
  if (!base) return null;
  const badge = upcomingBadge(item.releaseDate, item.platform);
  const meta = [];
  if (item.platform) meta.push(item.platform);
  if (item.releaseDate) meta.push(item.releaseDate + " 上线");
  if (meta.length) {
    // 首播行是首页模板副标题的日期通道（模板 premiereDate 只认「首播：日期」
    // 或 releaseDate，宿主投影不透传 releaseDate 时靠它拼「完整日期 上线 · 类型」）
    const premiere = /^\d{4}-\d{2}-\d{2}$/.test(String(item.releaseDate || ""))
      ? "首播：" + item.releaseDate : "";
    base.description = [meta.join(" · "), premiere, base.description].filter(Boolean).join("\n");
  }
  if (badge) {
    base.episodeText = badge;
    base.durationText = badge;
  }
  const ud = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(String(item.releaseDate || ""));
  if (ud) {
    const ur = Number(item.rating) > 0 ? Math.round(Number(item.rating) * 10) / 10 : 0;
    base.subtitle = ud[1] + "-" + ud[2] + (ur > 0 ? "  ★" + ur.toFixed(1) : "");
  }
  return base;
}

/**
 * 子模块：新剧即将上线（豆瓣即将播出榜单，GitHub 提前抓好的数据）
 * 整页返回（不分页），首页组件靠它渲染完整榜单与“共 N 部”计数。
 */
async function loadUpcoming(params = {}) {
  const data = await Utils.fetchUpcoming();
  if (data === Utils.emptyTips) return data;

  let items = (data.items || []).slice();
  // 来源筛选：豆瓣主源 / TMDB 补充源（旧数据无 source 字段按豆瓣算）
  const source = String(params.source || "all");
  if (source !== "all") {
    items = items.filter(item => (item.source === "tmdb" ? "tmdb" : "douban") === source);
  }
  // 地区筛选：按播出地区归组
  const region = String(params.region || "all");
  if (region !== "all") {
    items = items.filter(item => upcomingGroupRegion(item.region) === region);
  }
  // 分类筛选：剧集/电影按 mediaType，纪录片/动漫按 genreTitle 命中
  // （纪录片与动漫新片保留入榜，靠此筛选单独看）
  const category = String(params.category || "all");
  if (category !== "all") {
    items = items.filter(item => {
      const genres = String(item.genreTitle || "").split(",").map(g => g.trim());
      if (category === "documentary") return genres.includes("纪录片");
      if (category === "anime") return genres.includes("动画") || genres.includes("动漫");
      return item.mediaType === category;
    });
  }
  // 类型筛选：genreTitle 是逗号拼接的多个类型，命中其一即可
  const genre = String(params.genre || "all");
  if (genre !== "all") {
    items = items.filter(item =>
      String(item.genreTitle || "").split(",").map(g => g.trim()).includes(genre));
  }
  // 排序：默认按时间（首播日期升序）；按热度用 wishCount 降序，没数据的按 0 算，同热度按时间
  const sort = String(params.sort || "time");
  if (sort === "hot") {
    items.sort((a, b) => {
      const wa = typeof a.wishCount === "number" ? a.wishCount : 0;
      const wb = typeof b.wishCount === "number" ? b.wishCount : 0;
      if (wb !== wa) return wb - wa;
      return String(a.releaseDate).localeCompare(String(b.releaseDate));
    });
  } else {
    items.sort((a, b) => String(a.releaseDate).localeCompare(String(b.releaseDate)));
  }
  // 恒返回带上线日期角标的条目（v2.2.22 起无开关，忽略旧 params.airing），去掉剧名里的季数。
  return items.map(toUpcomingAiringItem).filter(Boolean);
}


/**
 * 模块 2：加载精选剧场
 */
async function loadTheater(params = {}) {
  const data = await Utils.fetch("theater-data.json");
  if (data === Utils.emptyTips) return data;

  const brand = params.brand || "迷雾剧场";
  const status = params.status || "all";

  const brandData = data[brand];
  if (!brandData) return [];

  let list = [];
  if (status === "aired") {
    list = brandData.aired || [];
  } else if (status === "upcoming") {
    list = brandData.upcoming || [];
  } else {
    list = [...(brandData.upcoming || []), ...(brandData.aired || [])];
  }

  list = Utils.sortList(filterByYear(list, params.filter_year), params.sort_type); // 同步调用
  const page = Utils.paginate(list, params.page);
  const airingItems = page.map(raw => {
    if (!raw || (raw.mediaType || "tv") !== "tv") return Utils.toVideoItem(raw);
    const id = Number(raw.tmdbId || raw.id);
    if (!Number.isFinite(id) || id <= 0) return null;
    const link = `tmdb:tv:${id}`;
    const premiere = /^\d{4}-\d{2}-\d{2}$/.test(raw.releaseDate || "") ? `首播：${raw.releaseDate}` : "";
    return { id: link, link, type: "url", title: raw.title, mediaType: "tv",
      description: [premiere, raw.description].filter(Boolean).join("\n"),
      genreTitle: raw.genreTitle, releaseDate: raw.releaseDate,
      posterPath: raw.posterPath, backdropPath: raw.backdropPath,
      rating: raw.rating, doubanRating: raw.doubanRating };
  }).filter(Boolean);
  return TmdbInfo.apply(airingItems);
}

/**
 * 模块 3：加载热门番剧 (Bangumi)
 */
async function loadBangumi(params = {}) {
  const data = await Utils.fetch("bangumi-hot.json");
  if (data === Utils.emptyTips) return data;

  let list = data?.hot_anime || data?.items || [];

  if (params.genre && params.genre !== "") {
    const genreNames = { "28": "动作", "12": "冒险", "16": "动画", "35": "喜剧", "14": "奇幻", "18": "剧情", "878": "科幻", "9648": "悬疑" };
    const genreName = genreNames[params.genre];
    list = list.filter(item => genreName && String(item.genreTitle || "").includes(genreName));
  }

  list = Utils.sortList(filterByYear(list, params.filter_year), params.sort_type); // 同步调用
  const page = Utils.paginate(list, params.page, 40 * Math.max(1, Math.min(2, parseInt(params._candidatePages, 10) || 1)));
  // v2.2.22 恒富集角标（仿骨朵 builder）：转 url 型经 TmdbInfo.apply 补总集数/评分/当前集数；
  // 非 tv 或无 tmdbId 条目回退裸身份不丢弃，榜单口径不变。
  const airingItems = page.map(raw => {
    if (!raw || (raw.mediaType || "tv") !== "tv") return Utils.toVideoItem(raw);
    const tmdbId = Number(raw.tmdbId || raw.id);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return Utils.toVideoItem(raw);
    const link = `tmdb:tv:${tmdbId}`;
    return { id: link, link, type: "url", title: raw.title || "", mediaType: "tv",
      description: raw.description || "", genreTitle: raw.genreTitle || "", releaseDate: raw.releaseDate || "",
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Number(raw.rating) : undefined,
      ...(params._exposeHeat ? { _voteCount: Number(raw.voteCount || raw.vote_count) || 0, _popularity: Number(raw.popularity) || 0 } : {}),
      ...(params._exposeHeat ? { _updateDate: String(raw.lastUpdateDate || raw.updateDate || "") } : {}),
      ...(raw.episodeText ? { durationText: raw.episodeText } : {}) };
  }).filter(Boolean);
  return TmdbInfo.apply(airingItems, { exposeAiring: !!params._exposeAiring, exposeHeat: !!params._exposeHeat });
}

/**
 * 模块 4：加载芒果TV热榜
 */
async function loadMangoTV(params = {}) {
  const data = await Utils.fetch("mgtv-hot.json");
  if (data === Utils.emptyTips) return data;

  const sort_by = params.sort_by || "tv";
  let list = data?.[sort_by] || [];

  list = Utils.sortList(filterByYear(list, params.filter_year), params.sort_type); // 同步调用
  const page = Utils.paginate(list, params.page);
  // 恒富集分支（仿骨朵 builder）：转 url 型经 TmdbInfo.apply，
  // 列表页副标题按规则写；无 tmdbId 的条目回退裸身份不丢弃，榜单口径不变。
  const airingItems = page.map(raw => {
    if (!raw || (raw.mediaType || "tv") !== "tv") return Utils.toVideoItem(raw);
    const tmdbId = Number(raw.tmdbId || raw.id);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return Utils.toVideoItem(raw);
    const link = `tmdb:tv:${tmdbId}`;
    const premiere = /^\d{4}-\d{2}-\d{2}$/.test(raw.releaseDate || "") ? `首播：${raw.releaseDate}` : "";
    return { id: link, link, type: "url", title: raw.title || "", mediaType: "tv",
      description: [premiere, raw.description].filter(Boolean).join("\n"),
      genreTitle: raw.genreTitle || "", releaseDate: raw.releaseDate || "",
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Number(raw.rating) : undefined,
      ...(raw.episodeText ? { durationText: raw.episodeText } : {}) };
  }).filter(Boolean);
  return TmdbInfo.apply(airingItems);
}

/**
 * 模块 5：加载骨朵热榜
 */
async function loadGuduo(params = {}) {
  const data = await Utils.fetch("guduo-hot.json");
  if (data === Utils.emptyTips) return data;
  let list = sortByRatingYear(filterByYear(data?.categories?.[params.category || "剧集"] || [], params.filter_year), params.sort_type);
  // 骨朵官方只给前20，动漫类用豆瓣动漫榜补齐约40（源榜在前）
  if ((params.category || "剧集") === "动漫" && (!params.page || Number(params.page) === 1) && list.length >= 10 && list.length < 40) {
    try {
      const dh = await Utils.fetch("douban-hot.json");
      const seen = new Set(list.map(x => Number(x.tmdbId || x.id)));
      for (const raw of (dh && dh.tv_animation) || []) {
        const id = Number(raw && (raw.tmdbId || raw.id));
        if (!id || seen.has(id)) continue;
        seen.add(id); list.push(raw);
        if (list.length >= 40) break;
      }
    } catch (e) {}
  }
  const pageItems = Utils.paginate(list, params.page, 40 * Math.max(1, Math.min(2, parseInt(params._candidatePages, 10) || 1)));
  const airingItems = pageItems.map(raw => {
    if (!raw || (raw.mediaType || "tv") !== "tv") return Utils.toVideoItem(raw);
    const tmdbId = Number(raw.tmdbId || raw.id);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return null;
    const link = `tmdb:tv:${tmdbId}`;
    return { id: link, link, type: "url", title: raw.title || "", mediaType: "tv",
      description: raw.description || "", genreTitle: raw.genreTitle || "", releaseDate: raw.releaseDate || "",
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Number(raw.rating) : undefined,
      ...(params._exposeHeat ? { _voteCount: Number(raw.voteCount || raw.vote_count) || 0, _popularity: Number(raw.popularity) || 0, _updateDate: String(raw.lastUpdateDate || raw.updateDate || "") } : {}) };
  }).filter(Boolean);
  return TmdbInfo.apply(airingItems, { exposeAiring: !!params._exposeAiring, exposeHeat: !!params._exposeHeat });
}

/**
 * 模块 7：加载动画疯人气榜
 */
async function loadAniGamer(params = {}) {
  try {
    const data = await Utils.fetch("anigamer-hot.json");
    if (data === Utils.emptyTips || !data?.lists) throw new Error("动画疯榜单 JSON 格式不正确");
    const sort = params.sort === "yearly" ? "yearly" : "monthly";
    const filter = ["tags", "categories", "targets"].includes(params.filter) ? params.filter : "all";
    const values = { tags: ["動作", "冒險", "奇幻", "異世界", "科幻", "校園", "喜劇", "戀愛", "懸疑", "運動", "特攝", "BL", "GL"], categories: ["電影", "OVA", "雙語", "泡麵番", "真人演出"], targets: ["闔家觀賞", "付費會員", "年齡限制"] };
    const selectedValue = filter === "tags" ? params.tag : filter === "categories" ? params.category : params.target;
    const pageLimit = sort === "monthly" && filter !== "all" ? 3 : 5;
    const page = String(Math.min(pageLimit, Math.max(1, Number(params.page) || 1)));
    const list = sort === "monthly" && filter !== "all" && values[filter].includes(selectedValue)
      ? data.filters?.monthly?.[filter]?.[selectedValue]?.[page] || []
      : data.lists[sort]?.[page] || [];
    const airingItems = list.map(raw => {
      if (!raw || (raw.mediaType || "tv") !== "tv") return Utils.toVideoItem(raw);
      const tmdbId = Number(raw.tmdbId || raw.id);
      if (!Number.isFinite(tmdbId) || tmdbId <= 0) return null;
      const link = `tmdb:tv:${tmdbId}`;
      return { id: link, link, type: "url", title: raw.sourceTitle || raw.title || "", mediaType: "tv",
        description: "", genreTitle: "", releaseDate: "",
        posterPath: "", backdropPath: "", rating: undefined };
    }).filter(Boolean);
    return TmdbInfo.apply(airingItems);
  } catch (error) {
    let reason = error.message || String(error);
    const status = await Utils.fetch("anigamer-status.json");
    if (status !== Utils.emptyTips && status?.ok === false && status.reason) reason = status.reason;
    console.error("[loadAniGamer] 失败:", reason);
    throw new Error(`动画疯榜单更新失败：${reason}`);
  }
}

/**
 * 模块 6：加载 FlixPatrol 全球流媒体榜
 */
async function loadFlixPatrol(params = {}) {
  const allowedCountries = ["world", "united-states", "taiwan", "hong-kong", "singapore", "south-korea", "japan"];
  const country = allowedCountries.includes(params.country) ? params.country : "united-states";
  const data = await Utils.fetch(`flixpatrol/${country}.json`);
  if (data === Utils.emptyTips || !data?.platforms) return data === Utils.emptyTips ? data : [];

  const chart = ["all", "movies", "tv", "overall", "kids_movies", "kids_tv"].includes(params.chart) ? params.chart : "all";
  const collect = platform => {
    const charts = platform?.charts || {};
    return chart === "all" ? [...(charts.movies || []), ...(charts.tv || [])] : (charts[chart] || []);
  };
  let list = [];
  if (params.platform === "all") {
    for (const platform of Object.values(data.platforms)) list.push(...collect(platform));
  } else {
    const platform = data.platforms[params.platform || "netflix"];
    if (!platform) return [];
    list = collect(platform);
  }

  const unique = [];
  const seen = new Set();
  for (const item of list) {
    const key = `${item.mediaType || "tv"}:${item.tmdbId || item.id || item.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  const pageItems = Utils.paginate(sortByRatingYear(filterByYear(unique, params.filter_year), params.sort_type), params.page, 40);
  const airingItems = pageItems.map(raw => {
    const mediaType = raw.mediaType === "movie" ? "movie" : "tv";
    if (mediaType !== "tv") return Utils.toVideoItem(raw);
    const tmdbId = Number(raw.tmdbId || raw.id);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) return null;
    const link = `tmdb:tv:${tmdbId}`;
    return { id: link, link, type: "url", title: raw.tmdbTitle || raw.title || "", mediaType: "tv",
      description: raw.description || "", genreTitle: "", releaseDate: raw.releaseDate || "",
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Number(raw.rating) : undefined };
  }).filter(Boolean);
  return TmdbInfo.apply(airingItems);
}

/**
 * 模块 8：FlixPatrol 排名版，把真实名次写进条目文字字段，供排名卡片读取。
 * 原「流媒體 TOP 10」入口保持不变。
 */
async function loadFlixPatrolRanked(params = {}) {
  try {
    const allowedCountries = ["world", "united-states", "taiwan", "hong-kong", "singapore", "south-korea", "japan"];
    const country = allowedCountries.includes(params.country) ? params.country : "united-states";
    const data = await Utils.fetch(`flixpatrol/${country}.json`);
    if (data === Utils.emptyTips) return data;
    if (!data?.platforms) throw new Error("FlixPatrol JSON 格式不正确");

    const allowedCharts = ["tv", "movies", "kids_tv", "kids_movies"];
    const chart = allowedCharts.includes(params.chart) ? params.chart : "tv";
    const platform = data.platforms[params.platform || "netflix"];
    if (!platform) return [];
    const list = sortByRatingYear(filterByYear((platform.charts?.[chart] || []).filter(item => Number(item.rank) > 0), params.filter_year), params.sort_type);
    if (!list.length) return [];

    const items = [];
    for (const raw of list.slice(0, 10)) {
      const tmdbId = Number(raw.tmdbId || raw.id);
      const mediaType = raw.mediaType === "movie" ? "movie" : "tv";
      if (!Number.isFinite(tmdbId) || tmdbId <= 0) continue;
      const link = `tmdb:${mediaType}:${tmdbId}`;
      items.push({
        id: link,
        link,
        type: "url",
        mediaType,
        title: raw.tmdbTitle || raw.title || "",
        posterPath: raw.posterPath || "",
        backdropPath: raw.backdropPath || "",
        releaseDate: raw.releaseDate || "",
        rating: raw.rating,
        description: String(raw.rank)
      });
    }
    // v2.2.9：经 TmdbInfo.apply 富集，列表页副标题按规则写（剧集补类型/首播行
    // 通道同 TOP10 行）；名次数字留在简介里不被集数首行覆盖丢失，首页 template-9
    // 名次取宿主 layout.index、原版样式不受影响。
    return TmdbInfo.apply(items);
  } catch (error) {
    console.error("[loadFlixPatrolRanked] 失败:", error.message || error);
    throw error;
  }
}

/**
 * 模块 9：爱优腾芒哔看点。爱优腾哔由 List 预抓并匹配，哔哩哔哩仅动漫国创，芒果现场抓取。
 * 原始条目先去重、合并标签，再筛选排序和分页，最后投影成卡片。
 */
function teaserTags(entry) {
  const tags = entry.tags || [];
  return Array.isArray(tags) ? tags : [];
}

const TEASER_LOW_AGE_TITLE = /(?:宝宝巴士|贝乐虎|儿歌|睡前故事|学龄前|亲子|早教|低幼|幼儿|启蒙|识字|红小豆|开心锤锤|叶罗丽|熊出没|喜羊羊|京剧猫|熊猫和小鼹鼠|不白吃|哆啦A梦|蜡笔小新|海绵宝宝|小猪佩奇|汪汪队|超级飞侠|巴啦啦小魔仙|大神探诸葛九九|诸葛九九|U探泰拉)/;
const TEASER_LIVE_ACTION_TITLE = /(?:大周第一婿|真假千金)/;
// 旧缓存没有 originCountry 时，先用已知非国产作品兜底；新抓取数据会走 TMDB 原产地字段。
const TEASER_NON_CN_TITLE = /(?:灌篮高手|鬼灭之刃|名侦探柯南|龙珠|奥特曼|神奇数字马戏团|海贼王|火影忍者|咒术回战|进击的巨人|间谍过家家|排球少年|黑子的篮球|数码宝贝|宝可梦|宠物小精灵)/;

function teaserIsLowAge(entry) {
  if (!entry) return false;
  const title = String(entry.displayTitle || entry.title || "");
  if (TEASER_LOW_AGE_TITLE.test(title)) return true;
  return teaserTags(entry).some(tag => /儿童|Kids|少儿/i.test(String(tag)));
}

function teaserTmdbIsAnime(entry) {
  const ids = entry && (entry.genreIds || entry.genre_ids) || [];
  return Array.isArray(ids) && ids.some(id => Number(id) === 16);
}

function teaserIsForeign(entry) {
  const regions = (entry && (entry.originCountry || entry.origin_country) || [])
    .map(code => String(code || "").trim()).filter(Boolean);
  if (regions.length && !regions.some(code => ["CN", "HK", "MO", "TW"].includes(code))) return true;
  return TEASER_NON_CN_TITLE.test(String(entry && (entry.displayTitle || entry.title) || ""));
}

function teaserMatches(entry, filter) {
  if (!filter || filter === "all") return true;
  const tags = teaserTags(entry);
  if (tags.includes(filter)) return true;
  return filter === entry.genre;
}

function teaserSort(list, sort) {
  const copy = list.slice();
  if (sort === "updated") {
    // 与豆瓣热榜「最近更新」同款：用 TMDB 的 lastUpdateDate（剧集为 last_air_date）。
    return copy.sort((a, b) => String(b.lastUpdateDate || b.releaseDate || "").localeCompare(String(a.lastUpdateDate || a.releaseDate || "")));
  }
  if (sort === "new") {
    return copy.sort((a, b) => String(b.releaseDate || "").localeCompare(String(a.releaseDate || "")));
  }
  if (sort === "rating") {
    return copy.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  }
  if (sort === "heat") {
    return copy.sort((a, b) => (Number(b.popularity) || 0) - (Number(a.popularity) || 0));
  }
  return copy;
}

async function loadQqTeaser(params = {}) {
  // 已导入的旧首页包仍绑定这个名称，使用同一个聚合入口。
  return loadQqTeaserMerged(params);
}

function teaserPriority(entry) {
  return (String(entry.teaser || "").trim() ? 5 : 0) + ({ qq: 4, iq: 3, bili: 2, yk: 1 }[entry.source] || 0);
}

function teaserDedupe(entries) {
  const seen = new Map();
  for (const entry of entries) {
    const id = Number(entry.tmdbId);
    if (!Number.isFinite(id) || id <= 0 || !(entry.posterPath || entry.backdropPath)) continue;
    const key = (entry.mediaType === "movie" ? "movie" : "tv") + "." + id;
    const current = seen.get(key);
    if (!current) { seen.set(key, entry); continue; }
    const primary = teaserPriority(entry) > teaserPriority(current) ? entry : current;
    const extra = primary === entry ? current : entry;
    const merged = Object.assign({}, primary);
    for (const field of Object.keys(extra)) {
      if (merged[field] == null || merged[field] === "" || (Array.isArray(merged[field]) && !merged[field].length)) merged[field] = extra[field];
    }
    merged.tags = Array.from(new Set(teaserTags(primary).concat(teaserTags(extra))));
    merged.alsoOn = Array.from(new Set((primary.alsoOn || []).concat(extra.alsoOn || [], [primary.source, extra.source]).filter(Boolean))).sort();
    merged.lastUpdateDate = [primary.lastUpdateDate || "", extra.lastUpdateDate || ""].sort().pop();
    seen.set(key, merged);
  }
  return Array.from(seen.values());
}

/* ---------------------------------------------------------------- 芒果TV 现场抓取
   芒果片库列表按地区返回不同内容，GitHub Actions 的海外 IP 看不到国内新剧，
   所以芒果不走 List 仓库，改在用户设备上现场抓（用户网络在国内，列表完整）。 */

var MG_API = "https://pianku.api.mgtv.com/rider/list/pcweb/v3";
var MG_CHANNELS = { tv: 2, movie: 3, variety: 1, anime: 50 };

function mgTitleClean(value) {
  return String(value || "")
    .replace(/普通话版?|国语版?|粤语版?|日语版?|中配版?|原声版?|未删减版?|修复版?|重映版?|英语版?|台配版?|港配版?/g, "")
    .replace(/第\s*[0-9一二三四五六七八九十百]+\s*[季期部篇]/g, "")
    .replace(/年番|完结季|完结篇|特别篇|加更篇|衍生篇|番外篇|总篇|精华篇|爽看版|精编版|加更版|会员版|悠享版|抢先版|完整版|导演剪辑版|速看版|高能版|纯享版|竖屏版|横屏版|特辑|大结局|升级版|重逢版/g, "")
    .replace(/[（(][^)）]*[)）]|\[[^\]]*\]|【[^】]*】/g, "")
    .replace(/[\s·・]*(?:更新|更新中)$/, "").replace(/[\s·・]+$/, "").trim();
}

async function mgFetchList(channelKey) {
  const channelId = MG_CHANNELS[channelKey];
  if (!channelId) return [];
  const res = await Widget.http.get(MG_API + "?allowedRC=1&platform=pcweb&channelId=" + channelId +
    "&pn=1&pc=30&hudong=1&_support=10000000&sort=c1", {
    headers: { "Referer": "https://www.mgtv.com/lib/" + channelId, "accept": "application/json" }
  });
  const body = res && res.data !== undefined ? res.data : res;
  if (typeof body === "string") { try { return JSON.parse(body).data.hitDocs || []; } catch (e) { return []; } }
  return (body && body.data && body.data.hitDocs) || [];
}

function mgPickTeaser(doc, channelKey) {
  const subtitle = String(doc.subtitle || "").trim();
  // 综艺/动漫的 subtitle 是原生短看点；电视剧/电影是演员名单，改截 story。
  if ((channelKey === "variety" || channelKey === "anime") && subtitle &&
      subtitle.indexOf(",") < 0 && subtitle.indexOf("，") < 0 && subtitle.length <= 20) {
    return subtitle;
  }
  const story = String(doc.story || "").trim();
  if (!story) return "";
  const clauses = story.split(/[，；。！？]/).map(s => s.trim()).filter(s => s.length >= 4);
  const full = clauses.filter(s => s.length <= 16);
  if (full.length) {
    let best = full.reduce((a, b) => b.length > a.length ? b : a);
    if (best.length < 10) {
      for (const part of clauses.slice(1)) {
        const joined = clauses[0] + "，" + part;
        if (joined.length <= 16) { best = joined; break; }
      }
    }
    return best + "。";
  }
  if (clauses.length) return clauses.reduce((a, b) => b.length < a.length ? b : a).slice(0, 15) + "…";
  return story.slice(0, 15) + "…";
}

async function mgMatch(entry, kind, requireChina = false) {
  const names = [mgTitleClean(entry.title)];
  for (const name of names) {
    try {
      const res = await Widget.tmdb.get("search/" + kind, { params: { query: name, language: "zh-CN", include_adult: "false" } });
      const year = String(entry.year || "");
      let best = null, bestScore = 0;
      for (const result of (res && res.results) || []) {
        if (!result || !result.id) continue;
        // 榜单只统计国产剧；黑沙这类重名会撞上海外剧（冰岛 Black Sands）。
        const regions = result.origin_country || [];
        if (requireChina && regions.length && !regions.some(r => ["CN", "HK", "MO", "TW"].includes(r))) continue;
        const titles = [result.name, result.title, result.original_name, result.original_title].filter(Boolean);
        let score = 0;
        for (const t of titles) {
          const a = name.replace(/[^\w\u4e00-\u9fa5]+/g, ""), b = t.replace(/[^\w\u4e00-\u9fa5]+/g, "");
          if (!a || !b) continue;
          const grams = s => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); if (s.length === 1) o.add(s); return o; };
          const ga = grams(a), gb = grams(b);
          let shared = 0; for (const g of ga) if (gb.has(g)) shared++;
          if (ga.size && gb.size) score = Math.max(score, shared / (ga.size + gb.size - shared));
        }
        const date = String(result.first_air_date || result.release_date || "");
        if (year && date.slice(0, 4) === year) score += 0.5;
        score += Math.min(0.2, (result.popularity || 0) / 5000);
        if (score > bestScore) { bestScore = score; best = result; }
      }
      if (!best || bestScore < 0.72) continue;
      let origin = Array.isArray(best.origin_country) ? best.origin_country : [];
      if (requireChina && !origin.length) {
        try {
          const detail = await Widget.tmdb.get(kind + "/" + best.id, { params: { language: "zh-CN" } });
          origin = Array.isArray(detail.origin_country) ? detail.origin_country : [];
        } catch (detailError) {
          console.warn("[mgLive] TMDB detail failed:", detailError.message || detailError);
        }
      }
      if (requireChina && origin.length && !origin.some(r => ["CN", "HK", "MO", "TW"].includes(r))) continue;
      const poster = best.poster_path || "", backdrop = best.backdrop_path || "";
      if (!poster && !backdrop) continue;
      return {
        tmdbId: best.id, mediaType: kind,
        posterPath: poster, backdropPath: backdrop,
        genreIds: Array.isArray(best.genre_ids) ? best.genre_ids : [],
        originCountry: origin,
        releaseDate: String(best.first_air_date || best.release_date || ""),
        lastUpdateDate: entry.lastUpdateDate || String(best.first_air_date || best.release_date || ""),
        rating: best.vote_average || 0,
        popularity: best.popularity || 0,
      };
    } catch (error) {
      console.warn("[mgLive] TMDB search failed:", error.message || error);
    }
  }
  return null;
}

async function mgLiveEntries(channelKey) {
  const docs = await mgFetchList(channelKey);
  const kind = channelKey === "movie" ? "movie" : "tv";
  const entries = [];
  for (const doc of docs) {
    const title = mgTitleClean(doc.title);
    const cid = "mg" + String(doc.clipId || "");
    if (!title || entries.some(e => e.cid === cid)) continue;
    if (channelKey === "anime" && teaserIsLowAge({ title })) continue;
    entries.push({
      source: "mgtv", cid,
      title,
      teaser: mgPickTeaser(doc, channelKey),
      year: String(doc.year || ""),
      episodeText: String(doc.updateInfo || ""),
      lastUpdateDate: String(doc.se_updateTime || "").slice(0, 10),
      tags: String(doc.kind || "").split(/[,，、/|]/).map(s => s.trim()).filter(Boolean),
    });
  }
  const out = [];
  for (const entry of entries) {
    const hit = await mgMatch(entry, kind, channelKey === "anime");
    if (!hit) continue;
    if (channelKey === "anime") {
      const ids = (hit.genreIds || []).map(Number);
      if (!teaserTmdbIsAnime(hit) || ids.includes(10762) || teaserIsLowAge(Object.assign({}, entry, hit))) continue;
    }
    out.push(Object.assign({}, entry, hit));
  }
  return out;
}

async function loadQqTeaserMerged(params = {}) {
  try {
    const data = await Utils.fetch("qq-teaser.json");
    const allowed = ["tv", "movie", "variety", "anime"];
    const channel = allowed.includes(params.channel) ? params.channel : "tv";
    const base = data === Utils.emptyTips ? [] : (data.channels || {})[channel] || [];
    let mg = [];
    try {
      mg = await mgLiveEntries(channel);
    } catch (error) {
      console.error("[mgLive] 失败:", error.message || error);
    }
    if (data === Utils.emptyTips && !mg.length) return data;
    let merged = teaserDedupe(base.concat(mg));
    if (channel === "anime") merged = merged.filter(entry => !teaserIsLowAge(entry)
      && !teaserIsForeign(entry)
      && !TEASER_LIVE_ACTION_TITLE.test(String(entry.displayTitle || entry.title || "")));
    const filter = params.tag && params.tag !== "all" ? String(params.tag) : "";
    const sort = ["heat", "updated", "new", "rating"].includes(params.sort) ? params.sort : "heat";
    let sorted = teaserSort(filterByYear(merged.filter(entry => teaserMatches(entry, filter)), params.filter_year), sort);
    // 国产综艺左拉补齐约40（2027-01-01）：原分页12条/页是左滑少的主因，
    // 改40条/页与其它行一致；源头去重后仍不足40时（qq-teaser 综艺有效
    // 约33条+芒果现场匹配），用 TMDB discover 国产综艺（真人秀/脱口秀）
    // 热门补尾去重，源榜单在前口径不变。带标签/年份筛选时不补。
    const pageNum = Math.max(1, parseInt(params.page, 10) || 1);
    if (channel === "variety" && !filter && (!params.filter_year || params.filter_year === "all") && pageNum === 1 && sorted.length < 40) {
      try {
        const seen = new Set(sorted.map(e => Number(e.tmdbId)));
        const extra = [];
        for (let pg = 1; pg <= 3 && sorted.length + extra.length < 40; pg++) {
          const d = await Widget.tmdb.get("discover/tv", { params: { language: "zh-CN", sort_by: "popularity.desc", page: pg, "vote_count.gte": 2, with_origin_country: "CN", with_genres: "10764|10767" } });
          for (const r of (d && d.results) || []) {
            if (!r || !r.id || seen.has(r.id) || !r.poster_path) continue;
            seen.add(r.id);
            extra.push({ source: "tmdb", tmdbId: r.id, mediaType: "tv",
              title: r.name || r.original_name || "", displayTitle: r.name || r.original_name || "",
              teaser: "", tags: (r.genre_ids || []).includes(10767) ? ["脱口秀"] : ["真人秀"],
              episodeText: "", releaseDate: r.first_air_date || "", lastUpdateDate: r.first_air_date || "",
              rating: r.vote_average || 0, popularity: r.popularity || 0,
              posterPath: r.poster_path, backdropPath: r.backdrop_path || "" });
            if (sorted.length + extra.length >= 40) break;
          }
        }
        sorted = [...sorted, ...extra];
      } catch (e) { /* 补齐失败保留源榜单 */ }
    }
    const teaserItems = Utils.paginate(sorted, pageNum, 40).map(entry => {
      const mediaType = entry.mediaType === "movie" ? "movie" : "tv";
      const tmdbId = Number(entry.tmdbId);
      const link = `tmdb:${mediaType}:${tmdbId}`;
      const episodeText = normalizeEpisodeText(entry.episodeText, mediaType);
      const premiere = /^\d{4}-\d{2}-\d{2}$/.test(entry.releaseDate || "") ? `首播：${entry.releaseDate}` : "";
      return {
        id: link, link, type: "url", mediaType, tmdbId,
        title: mgTitleClean(entry.displayTitle || entry.title),
        description: [episodeText, premiere, entry.teaser || ""].filter(Boolean).join("\n"),
        posterPath: entry.posterPath || "",
        backdropPath: entry.backdropPath || entry.posterPath || "",
        releaseDate: entry.releaseDate || "",
        rating: Number(entry.rating) > 0 ? Number(entry.rating) : undefined,
        genreTitle: teaserTags(entry).join(" / "),
        ...(episodeText ? { durationText: episodeText } : {})
      };
    });
    return TmdbInfo.apply(teaserItems);
  } catch (error) {
    console.error("[loadQqTeaserMerged] 失败:", error.message || error);
    throw error;
  }
}

// ---- v2.2.8：全球影剧类别（终极聚合 loadGenreRank 同口径：TMDB discover + 角标富集）----
// 类型映射与终极聚合 ADVANCED_GENRE_MAP 一致（movie/tv 双口径）；地区映射与 REGION_MAP 一致
const GENRE_RANK_GENRES = {
  all: { movie: "", tv: "" },
  scifi: { movie: "878", tv: "10765" },
  mystery: { movie: "9648", tv: "9648" },
  horror: { movie: "27", tv: "27" },
  crime: { movie: "80", tv: "80" },
  action: { movie: "28", tv: "10759" },
  comedy: { movie: "35", tv: "35" },
  romance: { movie: "10749", tv: "10749" },
  drama: { movie: "18", tv: "18" },
  fantasy: { movie: "14", tv: "10765" },
  animation: { movie: "16", tv: "16" },
  documentary: { movie: "99", tv: "99" },
  kids: { movie: "10751", tv: "10762" }
};
const GENRE_RANK_REGIONS = {
  all: "", cn: "CN", hk: "HK", tw: "TW", hktw: "HK|TW", jp: "JP", kr: "KR",
  jpkr: "JP|KR", th: "TH", sg: "SG", my: "MY", in: "IN",
  apac: "CN|HK|TW|JP|KR|TH|SG|MY|IN", us: "US", gb: "GB", de: "DE", se: "SE",
  western: "US|GB|CA|AU|FR|DE|ES|IT|NL|BE|CH|AT|IE|SE|NO|DK|FI|PT|GR",
  europe: "GB|DE|FR|IT|ES|SE|NO|DK|FI|NL|BE|CH|AT|IE", es: "ES", mx: "MX",
  latin: "ES|MX|AR|CO|CL|PE|VE"
};
// TMDB 类型 id → 中文名（discover 只给 genre_ids，角标副标题取 genreTitle 前两类）
const GENRE_RANK_NAMES = {
  28: "动作", 12: "冒险", 16: "动画", 35: "喜剧", 80: "犯罪", 99: "纪录片",
  18: "剧情", 10751: "家庭", 14: "奇幻", 36: "历史", 27: "恐怖", 10402: "音乐",
  9648: "悬疑", 10749: "爱情", 878: "科幻", 10770: "电视电影", 53: "惊悚",
  10752: "战争", 37: "西部", 10759: "动作冒险", 10762: "儿童", 10763: "新闻",
  10764: "真人秀", 10765: "科幻奇幻", 10766: "肥皂剧", 10767: "脱口秀", 10768: "战争政治"
};
function genreRankGenreText(ids) {
  const names = (Array.isArray(ids) ? ids : []).map(id => GENRE_RANK_NAMES[Math.floor(Number(id)) || 0]).filter(Boolean);
  return names.join(", ");
}
// 最新·电影窗口（Danf V2）：仅 movie+time+genre all+region all 启用
// （Danf「最新·电影」行绑定口径；用户在全球影剧类别手动选同组合亦进
// 窗口，同口径可接受）。过去 90 天 primary_release_date 窗口替代
// 「未来一个月上限」；vote_count.gte 放宽 10→1（新片票数天然低），
// 客户端再以 popularity 下限 + 必须有海报滤噪声。popularity 下限取 2：
// TMDB 热门新片多在两位数以上、独立/区域新片常见 2-10，<2 多为
// 无人问津的占位/节展条目；取保守低门槛保 40 条凑得满，单测可测。
var LATEST_MOVIE_MIN_POPULARITY = 2;
function __pfLatestMovieWindow(now) {
  const d = now ? new Date(now) : new Date();
  const fmt = x => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  const from = new Date(d); from.setDate(from.getDate() - 90);
  return { gte: fmt(from), lte: fmt(d) };
}
function __pfLatestMovieKeep(item, gte, lte) {
  if (!item || item.adult || !item.poster_path) return false;
  if (!((Number(item.popularity) || 0) >= LATEST_MOVIE_MIN_POPULARITY)) return false;
  const date = String(item.release_date || "");
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= gte && date <= lte;
}
async function fetchGenreRank(mediaType, genre, region, sortRule, page, filterYear, excludeGenres, opts) {
  const latestMovieWindow = !!(opts && opts.latestMovieWindow)
    && mediaType === "movie" && genre === "all" && region === "all" && sortRule === "time";
  const map = GENRE_RANK_GENRES[genre] || GENRE_RANK_GENRES.all;
  const genreId = map[mediaType] || "";
  const origin = GENRE_RANK_REGIONS[region] || "";
  const sortBy = sortRule === "rating" ? "vote_average.desc"
    : sortRule === "time" ? (mediaType === "movie" ? "primary_release_date.desc" : "first_air_date.desc")
    : "popularity.desc";
  const params = { language: "zh-CN", page, sort_by: sortBy, include_adult: false, include_video: false };
  if (genreId) params.with_genres = genreId;
  if (excludeGenres) params.without_genres = excludeGenres;
  if (origin) params.with_origin_country = origin;
  params["vote_count.gte"] = latestMovieWindow ? 1 : (sortRule === "rating" ? 200 : 10);
  let movieWindow = null;
  if (latestMovieWindow) {
    movieWindow = __pfLatestMovieWindow();
    params["primary_release_date.gte"] = movieWindow.gte;
    params["primary_release_date.lte"] = movieWindow.lte;
  } else if (sortRule === "time") {
    const d = new Date(); d.setMonth(d.getMonth() + 1);
    const max = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    if (mediaType === "movie") params["primary_release_date.lte"] = max;
    else params["first_air_date.lte"] = max;
  }
  if (!latestMovieWindow) applyDiscoverYear(params, mediaType, filterYear);
  const p0 = Math.max(1, parseInt(page, 10) || 1);
  let results;
  if (latestMovieWindow) {
    // 客户端过滤后双页可能不足 40：两页一批续拉、最多 6 页凑 40。
    // 每用户页独占 6 个 discover 页段（page2 从第 7 页起），不与
    // 上一页重复；代价是 page1 提前凑满时中间页段被跳过（分类页
    // 第 2 页更旧但不重复，首页只用 page1）。
    const startPage = (p0 - 1) * 6 + 1;
    const seenIds = new Set();
    const kept = [];
    for (let off = 0; off < 6 && kept.length < 40; off += 2) {
      const batch = await Promise.all([
        TmdbInfo.tmdbGet("discover/" + mediaType, { ...params, page: startPage + off }),
        TmdbInfo.tmdbGet("discover/" + mediaType, { ...params, page: startPage + off + 1 })
      ]);
      let rawCount = 0;
      for (const res of batch) {
        for (const item of (res && res.results) || []) {
          rawCount++;
          if (!item || !item.id || seenIds.has(item.id)) continue;
          seenIds.add(item.id);
          if (__pfLatestMovieKeep(item, movieWindow.gte, movieWindow.lte)) kept.push(item);
        }
      }
      if (!rawCount) break;
    }
    results = kept.slice(0, 40);
  } else {
    // TMDB discover 一页20条: 双页合并凑40 (首页行左拉约40, 2026-12-29)；
    // opts.candidatePages=2（合并入口地区过滤专用）拉四页 80 条候选回填，
    // 每用户页独占对应页段、翻页不重叠。
    const pageCount = Math.max(1, Math.min(2, parseInt(opts && opts.candidatePages, 10) || 1)) * 2;
    const startPage = (p0 - 1) * pageCount + 1;
    const pages = await Promise.all(Array.from({ length: pageCount }, (_, i) =>
      TmdbInfo.tmdbGet("discover/" + mediaType, { ...params, page: startPage + i })));
    results = pages.flatMap(res => (res && res.results) || []).filter((v,i,a)=>a.findIndex(x=>x&&v&&x.id===v.id)===i);
  }
  return results.map(item => {
    const date = item.release_date || item.first_air_date || "";
    const id = Math.floor(Number(item.id)) || 0;
    const vote = Number(item.vote_average) || 0;
    // 首页模板读日期只认简介里的「首播：YYYY-MM-DD」（url 条目 releaseDate 到不了
    // 首页组件，见 EXPERIENCE 13.21 根因）；剧集按豆瓣 airing builder 同口径在简介
    // 首行补首播行，电影不补（豆瓣 builder 只给剧集补）。TMDB 日期已零补齐，仍校验
    // 全日期才补，不编造。
    const premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    const desc = [premiere, item.overview || ""].filter(Boolean).join("\n");
    return {
      id: "tmdb:" + mediaType + ":" + id, link: "tmdb:" + mediaType + ":" + id,
      type: "url", mediaType, title: item.title || item.name || "",
      genreTitle: genreRankGenreText(item.genre_ids), releaseDate: date,
      description: desc,
      posterPath: item.poster_path || "", backdropPath: item.backdrop_path || "",
      rating: vote > 0 ? Math.round(vote * 10) / 10 : 0,
      _popularity: Number(item.popularity) || 0, _voteCount: Number(item.vote_count) || 0, _date: date || "1970-01-01"
    };
  }).filter(it => it.title && it.id !== "tmdb:" + mediaType + ":0");
}
async function loadGenreRank(params = {}) {
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const mediaType = params.sort_by || "all";
  const genre = params.genre || "all";
  const region = params.region || "all";
  const sortRule = params.order_rule || "popularity";
  // 最新·电影窗口：仅 movie+time+all+all 且未选年份筛选时启用；
  // params.latest_movie_window=false 可显式关闭（内部/调试开关，
  // 宿主不声明该参数）。tv time（最新海外剧）、rating（高分纪录片
  // 回退）、all 混合与其它 genre/region 组合一律不进窗口。
  const latestMovieWindow = mediaType === "movie" && genre === "all" && region === "all"
    && sortRule === "time" && (!params.filter_year || params.filter_year === "all")
    && params.latest_movie_window !== false && params.latest_movie_window !== "false";
  let items = [];
  try {
    if (mediaType === "all") {
      const [movies, tvs] = await Promise.all([
        fetchGenreRank("movie", genre, region, sortRule, page, params.filter_year, params.exclude_genres, { latestMovieWindow: false }),
        fetchGenreRank("tv", genre, region, sortRule, page, params.filter_year, params.exclude_genres, { latestMovieWindow: false })
      ]);
      items = movies.concat(tvs);
      items.sort((a, b) => sortRule === "time" ? (new Date(b._date) - new Date(a._date))
        : sortRule === "rating" ? ((b.rating || 0) - (a.rating || 0))
        : (b._popularity - a._popularity));
      // _returnCandidates（高分纪录片回退+地区过滤专用）：不封顶，
      // 交调用方过滤后切 40；普通调用保持封顶 40。
      if (!params._returnCandidates) items = items.slice(0, 40);
    } else if (mediaType === "movie" || mediaType === "tv") {
      items = await fetchGenreRank(mediaType, genre, region, sortRule, page, params.filter_year, params.exclude_genres, { latestMovieWindow, candidatePages: params._candidatePages });
    } else {
      items = [];
    }
  } catch (e) {
    if (page === 1) return Utils.emptyTips;
    return [];
  }
  if (!items.length) return page === 1 ? [{ id: "empty", type: "text", title: "未找到符合条件" }] : [];
  for (const it of items) {
    delete it._date;
    if (!params._exposeHeat) { delete it._popularity; delete it._voteCount; }
  }
  const enriched = await TmdbInfo.apply(items, { exposeAiring: !!params._exposeAiring, exposeOrigin: !!params._exposeOrigin, exposeHeat: !!params._exposeHeat });
  // 最新电影/剧集：discover 已按首播上映日降序，富集后仍按展示日期
  // 降序兜底（剧集最新季首播可能改写 releaseDate），无日期垫底。
  if (sortRule === "time") {
    return enriched.map((it, i) => [it, i]).sort((a, b) => {
      const da = /^\d{4}-\d{2}-\d{2}/.test(String(a[0].releaseDate || "")) ? String(a[0].releaseDate).slice(0, 10) : "";
      const db = /^\d{4}-\d{2}-\d{2}/.test(String(b[0].releaseDate || "")) ? String(b[0].releaseDate).slice(0, 10) : "";
      if (!da && !db) return a[1] - b[1];
      if (!da) return 1;
      if (!db) return -1;
      return db.localeCompare(da) || (a[1] - b[1]);
    }).map(pair => pair[0]);
  }
  return enriched;
}


// ---- v2.2.29：追新日历（用户 2027-01-01：日历的都放进分类，最新更新集数的放前面）----
// 口径：TMDB discover/tv air_date 窗口（近 N 天有新集播出，含今天），全品类
// （国产/欧美/日韩/动漫/综艺/纪录片都在内，不按地区类型过滤）；先按热度抓
// 2 页（40 条）作候选池，再分批（4 并发）取 detail 的最新一集播出日重排——今天有新集
// （分集日期累计 airCur 超过 last_episode_to_air 的 cur）按今天算，其余按
// last_episode_to_air.air_date；同日按热度。取前 40 经 TmdbInfo.apply 出角标。
const _calendarInflight = {};
async function loadCalendar(params = {}) {
  const _ck = String(params.days || "7") + ":" + String(params.page || 1);
  if (_calendarInflight[_ck]) return _calendarInflight[_ck];
  const _p = _loadCalendar(params).then(r => { delete _calendarInflight[_ck]; return r; }, e => { delete _calendarInflight[_ck]; throw e; });
  _calendarInflight[_ck] = _p;
  return _p;
}
async function _loadCalendar(params = {}) {
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const days = [3, 7, 14].includes(parseInt(params.days, 10)) ? parseInt(params.days, 10) : 7;
  const today = TmdbInfo.todayStr();
  const from = new Date(); from.setDate(from.getDate() - (days - 1));
  const p2 = n => String(n).padStart(2, "0");
  const gte = from.getFullYear() + "-" + p2(from.getMonth() + 1) + "-" + p2(from.getDate());
  let raw = [];
  try {
    const pages = await Promise.all([1, 2].map(i =>
      TmdbInfo.tmdbGet("discover/tv", { language: "zh-CN", sort_by: "popularity.desc",
        include_adult: false, "air_date.gte": gte, "air_date.lte": today, page: (page - 1) * 2 + i })
        .catch(() => null)));
    raw = pages.flatMap(r => (r && Array.isArray(r.results)) ? r.results : []);
  } catch (e) { raw = []; }
  const seen = new Set();
  const items = [];
  for (const item of raw) {
    const id = Math.floor(Number(item && item.id)) || 0;
    if (!id || seen.has(id) || !(item.name || item.title)) continue;
    seen.add(id);
    const date = item.first_air_date || "";
    const vote = Number(item.vote_average) || 0;
    const premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    items.push({
      id: "tmdb:tv:" + id, link: "tmdb:tv:" + id, type: "url", mediaType: "tv",
      title: item.name || item.title || "",
      genreTitle: genreRankGenreText(item.genre_ids), releaseDate: date,
      description: [premiere, item.overview || ""].filter(Boolean).join("\n"),
      posterPath: item.poster_path || "", backdropPath: item.backdrop_path || "",
      rating: vote > 0 ? Math.round(vote * 10) / 10 : 0,
      _tmdbId: id, _popularity: Number(item.popularity) || 0, _lastAir: ""
    });
  }
  if (!items.length) return page === 1 ? Utils.emptyTips : [];
  // 分批 4 并发取 detail（v2.2.30 降载：原 80 条 Promise.all 全量并发，
  // 叠加缓存冷启动触发宿主高负载暂停）；缓存命中 fetchOne 直接返回不发请求
  for (let _i = 0; _i < items.length; _i += 4) {
    await Promise.all(items.slice(_i, _i + 4).map(it => TmdbInfo.fetchOne(it._tmdbId).then(info => {
      // 今天播出的集不在 last_episode_to_air 里：airCur 超过 cur 即今天有新集
      it._lastAir = (typeof info.airCur === "number" && info.airCur > (info.cur || 0)) ? today : (info.lastAir || "");
      it._cur = Math.max(info.cur || 0, (typeof info.airCur === "number" && info.airCur > 0) ? info.airCur : 0);
    }).catch(() => {})));
  }
  items.sort((a, b) => (b._lastAir || "").localeCompare(a._lastAir || "") || (b._popularity - a._popularity));
  const top = items.slice(0, 40);
  for (const it of top) { delete it._tmdbId; delete it._popularity; delete it._lastAir; delete it._cur; }
  return TmdbInfo.apply(top);
}


// ===== Danf 合并去重入口 (v2.2.35): 最新日韩剧 / 热门综艺 / 热门动漫 =====
// 交错合并 (各源原序轮转) + 多键去重 (与影视榜单 v1.3.41 同法):
// TMDB id (含 yingshi-air:tv:123 / douban-airing:tv:123 / tmdb:tv:123 冒号形态、
// tv.123 点形态、裸数字 id) + 归一化标题, 任一键命中即判重。封顶40。
// 热门动漫跨模块实现选平台内合并: 国漫侧=骨朵动漫榜 (原「热门国漫」行口径,
// loadGuduo category=动漫, 含豆瓣动漫榜补齐), Bangumi侧=平台已有
// bangumi-hot.json 管道 (loadBangumi, 与影视榜单近期热门同源预匹配数据),
// 两侧都在本模块内, 不跨模块拉取; 影视榜单 Bangumi 入口保留不变。
function __pfMergeKeys(it) {
  if (!it) return [];
  var keys = [];
  var id = Math.floor(Number(it.tmdb_id || it.tmdbId || 0)) || 0;
  if (!id && it.type === "tmdb") id = Math.floor(Number(String(it.id || "").replace(/^(?:tv|movie)[.:]/, ""))) || 0;
  if (!id) { var m = String(it.link || it.url || it.id || "").match(/(?:tv|movie)[:.\/_-](\d+)/); if (m) id = Number(m[1]); }
  if (id) keys.push("tmdb:" + id);
  var t = String(it.title || "").replace(/[\s·・:：\-—_]/g, "").toLowerCase();
  if (t) keys.push("t:" + t);
  return keys;
}
function __pfMergeLists(lists, cap) {
  var seen = {}, out = [], idx = 0, more = true;
  while (more && out.length < cap) {
    more = false;
    for (var li = 0; li < lists.length; li++) {
      var arr = lists[li] || [];
      if (idx < arr.length) {
        more = true;
        var it = arr[idx];
        var ks = __pfMergeKeys(it);
        var dup = ks.some(function (k) { return seen[k]; });
        if (it && it.title && !dup) {
          ks.forEach(function (k) { seen[k] = 1; });
          out.push(it);
          if (out.length >= cap) break;
        }
      }
    }
    idx++;
  }
  return out;
}
// 热门合并 RRF（2027-01-03 用户定）：score=Σ 权重/(10+名次)，豆瓣侧60/TMDB侧40
// （多源按源权重配置，见各入口 opts.weights）；去重多键同交错版，重复条目
// 的各源名次都计分（多源共识奖励），保留首个出现的条目本体；同分按最佳
// 名次、再按首现顺序。单源筛选不走此函数，保持原序。
function __pfMergeRRF(lists, weights, cap) {
  var byKey = {}, entries = [];
  lists.forEach(function (arr, li) {
    var w = Number((weights || [])[li]) || 0;
    (arr || []).forEach(function (it, idx) {
      if (!it || !it.title) return;
      var ks = __pfMergeKeys(it);
      var e = null;
      ks.forEach(function (k) { if (!e && byKey[k]) e = byKey[k]; });
      if (!e) { e = { it: it, score: 0, best: idx + 1, ord: entries.length }; entries.push(e); }
      ks.forEach(function (k) { byKey[k] = e; });
      e.score += w / (10 + idx + 1);
      if (idx + 1 < e.best) e.best = idx + 1;
    });
  });
  entries.sort(function (a, b) { return (b.score - a.score) || (a.best - b.best) || (a.ord - b.ord); });
  return entries.slice(0, cap).map(function (e) { return e.it; });
}
// 热门国产/海外软排除真老剧（Danf V2）：TMDB 已完结（Ended/Canceled）
// 且最后一集播出超 180 天、且最新季首播为空或亦超 180 天才排除；
// 连载中、近期完结、新季刚开播、日期不可得（旧缓存无 lastAir）一律
// 保留——软排除只删确凿的经典老剧，不误杀。内部字段过滤后剥离。
function __pfDateAgeDays(dateStr) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ""));
  if (!m) return null;
  var t = TmdbInfo.todayStr().split("-");
  var today = Date.UTC(+t[0], +t[1] - 1, +t[2]);
  var rel = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return Math.round((today - rel) / 86400000);
}
function __pfIsStaleEnded(it) {
  if (!it || !it._ended) return false;
  var lastAge = __pfDateAgeDays(it._lastAir);
  if (lastAge === null || lastAge <= 180) return false;
  var premiereAge = __pfDateAgeDays(it._seasonPremiere);
  return premiereAge === null || premiereAge > 180;
}
function __pfStripInternal(list) {
  (list || []).forEach(function (it) {
    if (!it) return;
    delete it._ended; delete it._lastAir; delete it._seasonPremiere; delete it._origin;
    delete it._voteCount; delete it._popularity; delete it._updateDate;
  });
  return list;
}
// 分类页排序/筛选（Danf V2）：sort default 交错原序不变 / rating 评分
// 降序 / time_desc 时间倒序 / time_asc 时间正序 / heat 热度降序
// （_voteCount 主、_popularity 次，缺失按 0 垫底）；status 连载/完结
// 只认 _ended 布尔（null 未知两边都不进，电影不进状态筛选）；
// type 按 genreTitle 段匹配（段包含类型名，动作命中动作冒险、
// 科幻命中科幻奇幻）。时间字段：剧集 releaseDate（富集后为最新季
// 首播口径），动漫优先 _updateDate（骨朵/Bangumi 更新时间可得时）
// 否则 releaseDate。无日期条目时间排序垫底（正序亦垫底不冒充最旧）。
function __pfTypeMatch(it, type) {
  if (!type || type === "all") return true;
  var segs = String((it && it.genreTitle) || "").split(/[,，•·]|\s\/\s/).map(function (x) { return x.trim(); }).filter(Boolean);
  return segs.some(function (seg) { return seg === type || seg.indexOf(type) >= 0; });
}
function __pfStatusMatch(it, status) {
  if (!status || status === "all") return true;
  if (status === "ended") return !!it && it._ended === true;
  if (status === "airing") return !!it && it._ended === false;
  return true;
}
function __pfTimeOf(it) {
  var d = String((it && (it._updateDate || it.releaseDate)) || "");
  return /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : "";
}
function __pfSortMerged(list, sort) {
  if (!sort || sort === "default") return list;
  return (list || []).map(function (it, i) { return [it, i]; }).sort(function (a, b) {
    var x = a[0], y = b[0], c = 0;
    if (sort === "rating") c = (Number(y.rating) || 0) - (Number(x.rating) || 0);
    else if (sort === "heat") c = ((Number(y._voteCount) || 0) - (Number(x._voteCount) || 0))
      || ((Number(y._popularity) || 0) - (Number(x._popularity) || 0));
    else if (sort === "time_desc" || sort === "time_asc") {
      var dx = __pfTimeOf(x), dy = __pfTimeOf(y);
      if (!dx && !dy) c = 0;
      else if (!dx) c = 1;
      else if (!dy) c = -1;
      else c = sort === "time_desc" ? dy.localeCompare(dx) : dx.localeCompare(dy);
    }
    return c || (a[1] - b[1]);
  }).map(function (pair) { return pair[0]; });
}
// 最新合并行：多源合并去重后统一按首播/上映展示日期降序，不交错；
// 重复条目保留日期更新的一份（最新季口径），无完整日期垫底、同日保首现序。
function __pfMergeByDate(lists, cap) {
  var byKey = {}, entries = [];
  (lists || []).forEach(function (arr) {
    (arr || []).forEach(function (it) {
      if (!it || !it.title) return;
      var ks = __pfMergeKeys(it), e = null;
      ks.forEach(function (k) { if (!e && byKey[k]) e = byKey[k]; });
      if (!e) { e = { it: it, ord: entries.length }; entries.push(e); }
      else if (__pfTimeOf(it) > __pfTimeOf(e.it)) e.it = it;
      ks.forEach(function (k) { byKey[k] = e; });
    });
  });
  entries.sort(function (a, b) {
    var da = __pfTimeOf(a.it), db = __pfTimeOf(b.it);
    if (!da && !db) return a.ord - b.ord;
    if (!da) return 1;
    if (!db) return -1;
    return db.localeCompare(da) || (a.ord - b.ord);
  });
  return entries.slice(0, cap).map(function (e) { return e.it; });
}
function __pfReshapeOf(params, typeOptions) {
  params = params || {};
  var sort = ["default", "rating", "time_desc", "time_asc", "heat"].includes(String(params.sort || "default")) ? String(params.sort || "default") : "default";
  var status = ["all", "airing", "ended"].includes(String(params.status || "all")) ? String(params.status || "all") : "all";
  var type = (typeOptions || []).includes(String(params.type || "all")) ? String(params.type || "all") : "all";
  return { sort: sort, status: status, type: type, reshaping: sort !== "default" || status !== "all" || type !== "all" };
}
function __pfFilterStaleEnded(list) {
  // 不在此剥离 _ended：后续 status 筛选还要用，出口由 __pfMerged 统一剥离
  return (list || []).filter(function (it) { return !__pfIsStaleEnded(it); });
}
// 地区匹配：origin 为出品国家数组（多国合拍任一命中即算该地区，
// 可同时出现在多个地区筛选下）；other = origin 非空且不含排除集
// 任一国家；origin 不可得（空数组）时具体地区/other 均不命中，
// 只在「全部」出现——不把未知冒充「其他」。
function __pfRegionMatch(origin, region, otherExclude) {
  if (!region || region === "all") return true;
  var list = (Array.isArray(origin) ? origin : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
  if (!list.length) return false;
  if (region === "other") return !list.some(function (c) { return (otherExclude || []).includes(c); });
  if (region === "hktw") return list.includes("HK") || list.includes("TW");
  return list.includes(String(region).toUpperCase());
}
function __pfRegionOf(params, allowed) {
  var region = String((params && params.region) || "all");
  return allowed.includes(region) ? region : "all";
}
// opts.filterStaleEnded / opts.region+otherExclude：均在合并封顶 40
// 之前对各源候选过滤（候选加深由各入口按筛选状态决定），单源筛选
// 同样过滤后切 40；无过滤时单源保持原样返回（补充频道 48 条等）。
// opts.weights 可为数组（与 defs 同序）或函数 (lists, chosen) => 数组
// （过滤后按实际候选判定，如 IMDb 源为空时回退旧权重）；函数返回
// 必须与 chosen 同序对齐。出口一律剥离内部字段，禁止泄漏宿主。
async function __pfMerged(params, defs, opts) {
  params = params || {};
  opts = opts || {};
  var src = String(params.source || "all");
  var chosen = defs.filter(function (d) { return src === "all" || src === d[0]; });
  if (!chosen.length) chosen = defs;
  var lists = await Promise.all(chosen.map(function (d) {
    return Promise.resolve().then(d[1]).then(function (a) { return Array.isArray(a) ? a.filter(function (it) { return it && it.title && it.id !== "empty" && it.type !== "text"; }) : []; }).catch(function () { return []; });
  }));
  var filtering = false;
  if (opts.filterStaleEnded) { lists = lists.map(__pfFilterStaleEnded); filtering = true; }
  if (opts.region && opts.region !== "all") {
    lists = lists.map(function (list) {
      return list.filter(function (it) { return __pfRegionMatch(it._origin, opts.region, opts.otherExclude); });
    });
    filtering = true;
  }
  var weights = typeof opts.weights === "function" ? opts.weights(lists, chosen) : opts.weights;
  var reshaping = (opts.sort && opts.sort !== "default")
    || (opts.status && opts.status !== "all") || (opts.type && opts.type !== "all");
  if (reshaping) {
    // 排序/状态/类型作用于合并候选全量（各源候选合并去重后）再切 40，
    // 不只排当页；候选加深由各入口在 reshaping 时开启。
    var total = lists.reduce(function (n, l) { return n + l.length; }, 0);
    var pool = opts.mergeByDate ? __pfMergeByDate(lists, total)
      : src !== "all" ? (lists[0] || []) : (weights ? __pfMergeRRF(lists, weights, total) : __pfMergeLists(lists, total));
    pool = pool.filter(function (it) {
      return __pfStatusMatch(it, opts.status) && __pfTypeMatch(it, opts.type);
    });
    pool = __pfSortMerged(pool, opts.sort);
    return __pfStripInternal(pool.slice(0, 40));
  }
  if (opts.mergeByDate) return __pfStripInternal(__pfMergeByDate(lists, 40));
  lists.forEach(__pfStripInternal);
  if (src !== "all") {
    var single = lists[0] || [];
    return filtering ? single.slice(0, 40) : single;
  }
  return weights ? __pfMergeRRF(lists, weights, 40) : __pfMergeLists(lists, 40);
}
async function loadMergedLatestJpKr(params = {}) {
  var page = params.page || 1;
  return __pfMerged(params, [
    ["japanese", function () { return loadDouban({ channel: "tv_japanese", sort_type: "recent", page: page }); }],
    ["korean", function () { return loadDouban({ channel: "tv_korean", sort_type: "recent", page: page }); }]
  ], { mergeByDate: true });
}
// 热门综艺三源 RRF（2027-01-03 用户定）：豆瓣45/IMDb35/TMDB20、k=10
// （豆瓣国内27+国外18，沿原国内60/国外40比例拆分）。IMDb/TMDB 源由
// 管道预构建 data/hot-variety.json（IMDb advancedTitleSearch
// Reality-TV/Talk-Show/Game-Show 热度候选 + TMDB discover
// genre10764|10767 近1年播出候选，两源均已按 TMDB detail 最新季
// 首播近365天过滤，匹配/detail 增量缓存）；模块再做近365天守卫。
// 豆瓣源用 _noSupplement 纯热榜，避免 TMDB 补尾与 TMDB 源重复计分。
// 文件拉不到/两源全空时回退现行豆瓣国内60/国外40；单源筛选原序。
async function __pfHotShowItems(rawList, page) {
  var today = TmdbInfo.todayStr();
  var cutoffDate = new Date(today + "T00:00:00Z");
  cutoffDate.setUTCDate(cutoffDate.getUTCDate() - 365);
  var cutoff = cutoffDate.toISOString().slice(0, 10);
  var ordered = (Array.isArray(rawList) ? rawList : []).map(function (raw, i) { return [raw, i]; }).sort(function (a, b) {
    var ra = Number(a[0] && a[0].rank), rb = Number(b[0] && b[0].rank);
    if (!(ra > 0)) ra = Infinity;
    if (!(rb > 0)) rb = Infinity;
    return (ra - rb) || (a[1] - b[1]);
  });
  var seen = {}, items = [];
  ordered.forEach(function (pair) {
    var raw = pair[0];
    if (!raw || !raw.title || (raw.mediaType && raw.mediaType !== "tv")) return;
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    if (!id || seen[id]) return;
    var gids = (Array.isArray(raw.genreIds) ? raw.genreIds : []).map(function (g) { return Math.floor(Number(g)) || 0; });
    if (!gids.includes(10764) && !gids.includes(10767)) return;
    var latest = String(raw.latestSeasonDate || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(latest) || latest < cutoff || latest > today) return;
    seen[id] = 1;
    var date = String(raw.releaseDate || "");
    var vote = Number(raw.rating) || 0;
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    items.push({
      id: "tmdb:tv:" + id, link: "tmdb:tv:" + id,
      type: "url", mediaType: "tv", title: raw.title,
      genreTitle: raw.genreTitle || (gids.includes(10767) ? "脱口秀" : "真人秀"),
      releaseDate: date,
      description: [premiere, raw.description || raw.overview || ""].filter(Boolean).join("\n"),
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: vote > 0 ? Math.round(vote * 10) / 10 : 0,
      _origin: (Array.isArray(raw.origin) ? raw.origin : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean),
      _voteCount: Number(raw.voteCount) || 0,
      _popularity: Number(raw.popularity) || 0
    });
  });
  var p0 = Math.max(1, parseInt(page, 10) || 1);
  items = items.slice((p0 - 1) * 40, p0 * 40);
  if (!items.length) return [];
  return TmdbInfo.apply(items, { exposeAiring: true, exposeOrigin: true, exposeHeat: true });
}
async function loadMergedHotShows(params = {}) {
  var page = params.page || 1;
  var src = ["all", "domestic", "foreign", "imdb", "tmdb"].includes(String(params.source || "all")) ? String(params.source || "all") : "all";
  var region = __pfRegionOf(params, ["all", "cn", "us", "kr", "jp", "other"]);
  var reshape = __pfReshapeOf(params, ["真人秀","脱口秀","综艺","喜剧","音乐"]);
  var cand = (region !== "all" || reshape.reshaping) ? 2 : 1;
  var doubanOpts = { _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand, _noSupplement: true };
  var data = await Utils.fetch("hot-variety.json").catch(function () { return null; });
  var sources = (data && typeof data === "object" && !Array.isArray(data) && data.sources) || {};
  var hasImdb = Array.isArray(sources.imdb) && sources.imdb.length > 0;
  var hasTmdb = Array.isArray(sources.tmdb) && sources.tmdb.length > 0;
  if ((src === "imdb" && !hasImdb) || (src === "tmdb" && !hasTmdb)) return [];
  var weights = function (lists, chosen) {
    var table = (hasImdb || hasTmdb)
      ? { domestic: 27, foreign: 18, imdb: 35, tmdb: 20 }
      : { domestic: 60, foreign: 40, imdb: 0, tmdb: 0 };
    return chosen.map(function (d, i) {
      return (Array.isArray(lists[i]) && lists[i].length) ? (table[d[0]] || 0) : 0;
    });
  };
  return __pfMerged(Object.assign({}, params, { source: src }), [
    ["domestic", function () { return loadDouban(Object.assign({ channel: "show_domestic", sort_type: "default", page: page }, doubanOpts)); }],
    ["foreign", function () { return loadDouban(Object.assign({ channel: "show_foreign", sort_type: "default", page: page }, doubanOpts)); }],
    ["imdb", function () { return __pfHotShowItems(sources.imdb, page); }],
    ["tmdb", function () { return __pfHotShowItems(sources.tmdb, page); }]
  ], Object.assign({ region: region, otherExclude: ["CN", "US", "KR", "JP"], weights: weights }, reshape));
}
async function loadMergedHotAnime(params = {}) {
  var page = params.page || 1;
  // 地区即来源：国漫=骨朵动漫榜、日漫=Bangumi 热榜（两源条目无
  // origin 字段，靠来源映射实现 region，不逐条判定出品国家；
  // Bangumi 榜内若混有国产番剧会归入「日漫」，字段不可得）。
  // region 与 source 取交集，冲突（如 source=bangumi+region=cn）返空。
  var region = __pfRegionOf(params, ["all", "cn", "jp"]);
  var src = String(params.source || "all");
  var regionSrc = region === "cn" ? "guoman" : region === "jp" ? "bangumi" : "all";
  if (src !== "all" && regionSrc !== "all" && src !== regionSrc) return [];
  var effective = Object.assign({}, params, { source: src !== "all" ? src : regionSrc });
  var reshape = __pfReshapeOf(params, ["动作","冒险","喜剧","奇幻","科幻","悬疑","爱情","剧情"]);
  var cand = reshape.reshaping ? 2 : 1;
  var animeOpts = { _exposeAiring: true, _exposeHeat: true, _candidatePages: cand };
  return __pfMerged(effective, [
    ["guoman", function () { return loadGuduo(Object.assign({ category: "动漫", page: page }, animeOpts)); }],
    ["bangumi", function () { return loadBangumi(Object.assign({ page: page }, animeOpts)); }]
  ], Object.assign({ weights: [60, 40] }, reshape));
}

// 热门国产/海外剧排除纪录片/动漫/综艺（下方已有专行，2027-01-02 用户定）：
// TMDB 侧 without_genres=16动画,99纪录片,10764真人秀,10767脱口秀；
// 豆瓣侧条目类型在 genreTitle，按类型段过滤（综艺含真人秀/脱口秀/综艺）。
function __pfIsDocAnimeShow(it) {
  var segs = String((it && it.genreTitle) || "").split(/[,，•·]|\s\/\s/).map(function (s) { return s.trim(); });
  return segs.some(function (s) { return ["纪录片", "纪录", "动画", "真人秀", "脱口秀", "综艺"].includes(s); });
}
function __pfNoDocAnimeShow(list) { return (list || []).filter(function (it) { return !__pfIsDocAnimeShow(it); }); }
// 最新国内外剧集行（2027-01-03 用户定）：纳入纪录片与综艺，只排除动漫。
function __pfIsAnime(it) {
  var segs = String((it && it.genreTitle) || "").split(/[,，•·]|\s\/\s/).map(function (s) { return s.trim(); });
  return segs.includes("动画");
}
function __pfNoAnime(list) { return (list || []).filter(function (it) { return !__pfIsAnime(it); }); }

// 热门剧集 TMDB 侧换近期趋势（2027-01-02 用户拍板）：discover popularity 是全球
// 长尾热度、无时间窗口，漫长的季节/大秦帝国/欢乐颂等经典老剧长期压过新剧；
// 改 trending/tv/week（周趋势比日趋势稳）。trending 不能服务端按地区/类型过滤，
// 多拉几页客户端过滤：国产只留 CN 出品，海外排除 CN（含欧美/日韩不收窄）；
// 两行继续排除动画16/纪录片99/真人秀10764/脱口秀10767。trending 条目带
// genre_ids 与 origin_country；字段缺失的候选走 detail（fetchOne，有缓存）核
// origin/genres 再决定，不漏纪录片/动漫、也不误杀。全球榜 CN 密度低，国产侧
// 拉 10 页（200 条）凑数；海外侧 3 页（60 条）足够。条目形态与 discover 侧一致
// （url 型 + 首播行），经 TmdbInfo.apply 出角标/最新季副标题年月。
var __PF_TREND_EXCLUDE_GENRES = [16, 99, 10764, 10767];
function __pfTrendOriginOk(origin, regionGroup) {
  var list = (Array.isArray(origin) ? origin : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
  if (!list.length) return false;
  if (regionGroup === "hktw") return list.includes("HK") || list.includes("TW");
  if (regionGroup === "cn") return list.includes("CN");
  return !list.includes("CN"); // noncn
}
function __pfTrendClassify(item, wantCN, regionGroup) {
  var gids = Array.isArray(item.genre_ids) ? item.genre_ids.map(function (g) { return Math.floor(Number(g)) || 0; }) : [];
  if (gids.some(function (g) { return __PF_TREND_EXCLUDE_GENRES.includes(g); })) return "bad";
  var origin = (Array.isArray(item.origin_country) ? item.origin_country : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
  if (!gids.length || !origin.length) return "unknown";
  return __pfTrendOriginOk(origin, regionGroup || (wantCN ? "cn" : "noncn")) ? "good" : "bad";
}
// opts: { exposeAiring, exposeOrigin, regionGroup }——内部字段透传
// TmdbInfo.apply，合并入口过滤后剥离；regionGroup=hktw 时 trending
// 侧改收港台出品（热门国产剧地区筛选回填，默认 cn/noncn 不变）。
async function loadTmdbTrendingTV(wantCN, page, opts) {
  opts = opts || {};
  var regionGroup = opts.regionGroup || (wantCN ? "cn" : "noncn");
  var p0 = Math.max(1, parseInt(page, 10) || 1);
  var pages = wantCN ? 10 : 3;
  var start = (p0 - 1) * pages + 1;
  var reqs = [];
  for (var i = 0; i < pages; i++) {
    reqs.push(TmdbInfo.tmdbGet("trending/tv/week", { language: "zh-CN", page: start + i }).catch(function () { return null; }));
  }
  var resps = await Promise.all(reqs);
  var seen = {}, good = [], unknown = [], ord = 0;
  for (var r = 0; r < resps.length; r++) {
    var results = (resps[r] && Array.isArray(resps[r].results)) ? resps[r].results : [];
    for (var j = 0; j < results.length; j++) {
      var item = results[j];
      var id = Math.floor(Number(item && item.id)) || 0;
      if (!id || seen[id] || item.adult || !(item.name || item.title)) continue;
      seen[id] = 1; item.__ord = ord++;
      var cls = __pfTrendClassify(item, wantCN, regionGroup);
      if (cls === "good") good.push(item);
      else if (cls === "unknown") unknown.push(item);
    }
  }
  // 字段缺失候选：条数不够时按趋势原序逐批 detail 核对（4 并发、最多核 24 条）
  var need = wantCN ? 24 : 40;
  if (good.length < need && unknown.length) {
    var checkList = unknown.slice(0, 24);
    for (var k = 0; k < checkList.length && good.length < need; k += 4) {
      var batch = checkList.slice(k, k + 4);
      var infos = await Promise.all(batch.map(function (it) {
        return TmdbInfo.fetchOne(Math.floor(Number(it.id)) || 0).catch(function () { return null; });
      }));
      for (var b = 0; b < batch.length; b++) {
        var info = infos[b];
        if (!info) continue;
        var genres = Array.isArray(info.genres) ? info.genres : [];
        if (genres.some(function (g) { return __PF_TREND_EXCLUDE_GENRES.includes(g); })) continue;
        var origin2 = Array.isArray(info.origin) ? info.origin : [];
        if (!origin2.length) continue;
        if (__pfTrendOriginOk(origin2, regionGroup)) good.push(batch[b]);
      }
    }
  }
  good.sort(function (a, b) { return (a.__ord || 0) - (b.__ord || 0); });
  // 候选 60（Danf V2）：软排除老剧/地区过滤后由合并封顶或单源切 40 回填
  var items = good.slice(0, 60).map(function (item) {
    var date = item.first_air_date || "";
    var id = Math.floor(Number(item.id)) || 0;
    var vote = Number(item.vote_average) || 0;
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    return {
      id: "tmdb:tv:" + id, link: "tmdb:tv:" + id,
      type: "url", mediaType: "tv", title: item.name || item.title || "",
      genreTitle: genreRankGenreText(item.genre_ids), releaseDate: date,
      description: [premiere, item.overview || ""].filter(Boolean).join("\n"),
      posterPath: item.poster_path || "", backdropPath: item.backdrop_path || "",
      rating: vote > 0 ? Math.round(vote * 10) / 10 : 0,
      ...(opts.exposeOrigin ? { _origin: (Array.isArray(item.origin_country) ? item.origin_country : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean) } : {}),
      ...(opts.exposeHeat ? { _voteCount: Number(item.vote_count) || 0, _popularity: Number(item.popularity) || 0 } : {})
    };
  }).filter(function (it) { return it.title; });
  if (!items.length) return [];
  return TmdbInfo.apply(items, { exposeAiring: !!opts.exposeAiring, exposeOrigin: !!opts.exposeOrigin, exposeHeat: !!opts.exposeHeat });
}
// IMDb 热门剧源（管道预构建 data/imdb-popular.json，Utils.fetch
// raw 优先、jsDelivr 兜底，同其它管道文件）：schema
// { generated_at, tv: [], movies: [] }，tv 条目 { rank, imdbId, tmdbId,
// title, mediaType, releaseDate, posterPath, backdropPath, genreTitle,
// genreIds, origin, rating, voteCount }。按 rank 序取 tv，排除动画16/
// 纪录片99/真人秀10764/脱口秀10767 与出品含 CN（同 trending 海外
// 口径，合拍含 CN 亦排除）；无 tmdbId/标题跳过，同 id 去重保最佳名次。
// 候选段与豆瓣源同口径：40*cand 一段、page 取对应段（cand=2 为地区/
// 排序/单源筛选时加深回填），只富集当段。条目形态同 trending 源
// （url 型 + 首播行 + _origin/_voteCount/_popularity 预置），经
// TmdbInfo.apply 出角标/最新季副标题，detail 可得时覆盖 origin 与
// voteCount。文件拉不到（Utils.fetch 返 emptyTips）/tv 为空/过滤后
// 为空均返 []，合并权重由入口回退现行口径。
async function __pfLoadImdbPopularTV(page, cand) {
  var data = await Utils.fetch("imdb-popular.json").catch(function () { return null; });
  var rawList = (data && typeof data === "object" && !Array.isArray(data) && Array.isArray(data.tv)) ? data.tv : [];
  if (!rawList.length) return [];
  var ordered = rawList.slice(0, 50).map(function (raw, i) { return [raw, i]; }).sort(function (a, b) {
    var ra = Number(a[0] && a[0].rank), rb = Number(b[0] && b[0].rank);
    if (!(ra > 0)) ra = Infinity;
    if (!(rb > 0)) rb = Infinity;
    return (ra - rb) || (a[1] - b[1]);
  });
  var seen = {}, items = [];
  ordered.forEach(function (pair) {
    var raw = pair[0];
    if (!raw || !raw.title) return;
    if (raw.mediaType && raw.mediaType !== "tv") return;
    var id = Math.floor(Number(raw.tmdbId)) || 0;
    if (!id || seen[id]) return;
    var gids = (Array.isArray(raw.genreIds) ? raw.genreIds : (Array.isArray(raw.genre_ids) ? raw.genre_ids : []))
      .map(function (g) { return Math.floor(Number(g)) || 0; });
    if (gids.some(function (g) { return __PF_TREND_EXCLUDE_GENRES.includes(g); })) return;
    var originRaw = Array.isArray(raw.origin) ? raw.origin
      : (Array.isArray(raw.origin_country) ? raw.origin_country : (Array.isArray(raw.originCountry) ? raw.originCountry : []));
    var origin = originRaw.map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
    if (origin.includes("CN")) return;
    seen[id] = 1;
    var date = String(raw.releaseDate || "");
    var vote = Number(raw.rating) || 0;
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    items.push({
      id: "tmdb:tv:" + id, link: "tmdb:tv:" + id,
      type: "url", mediaType: "tv", title: raw.title,
      genreTitle: raw.genreTitle || genreRankGenreText(gids), releaseDate: date,
      description: premiere,
      posterPath: raw.posterPath || raw.poster_path || "",
      backdropPath: raw.backdropPath || raw.backdrop_path || "",
      rating: vote > 0 ? Math.round(vote * 10) / 10 : 0,
      _origin: origin,
      _voteCount: Number(raw.voteCount || raw.vote_count) || 0,
      _popularity: Number(raw.popularity) || 0
    });
  });
  var size = 40; // IMDb 源封顶40
  var p0 = Math.max(1, parseInt(page, 10) || 1);
  items = items.slice((p0 - 1) * size, p0 * size);
  if (!items.length) return [];
  return TmdbInfo.apply(items, { exposeAiring: true, exposeOrigin: true, exposeHeat: true });
}
// 豆瓣源 sort_type 一律 default（管道无 voteCount，heat 为空转重排）；
// 候选加深：地区筛选或单源筛选时豆瓣取两页段，合并（all+全部地区）
// 靠 TMDB trending 60 候选与多源交错回填封顶 40，不加深保首页速度。
async function loadMergedHotDomesticTV(params = {}) {
  var page = params.page || 1;
  var region = __pfRegionOf(params, ["all", "cn", "hktw"]);
  var reshape = __pfReshapeOf(params, ["剧情","喜剧","爱情","悬疑","犯罪","动作","科幻","奇幻","历史","战争","家庭","惊悚","恐怖","冒险"]);
  var cand = (region !== "all" || reshape.reshaping || String(params.source || "all") !== "all") ? 2 : 1;
  var out = await __pfMerged(params, [
    ["douban", function () { return loadDouban({ channel: "tv_domestic", sort_type: "default", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand }).then(__pfNoDocAnimeShow); }],
    ["tmdb", function () { return loadTmdbTrendingTV(true, page, { exposeAiring: true, exposeOrigin: true, exposeHeat: true, regionGroup: region === "hktw" ? "hktw" : "cn" }); }]
  ], Object.assign({ filterStaleEnded: true, region: region, weights: [60, 40] }, reshape));
  return __pfNoDocAnimeShow(out);
}
async function loadMergedHotOverseasTV(params = {}) {
  var page = params.page || 1;
  var region = __pfRegionOf(params, ["all", "us", "gb", "jp", "kr", "other"]);
  var reshape = __pfReshapeOf(params, ["剧情","喜剧","爱情","悬疑","犯罪","动作","科幻","奇幻","历史","战争","家庭","惊悚","恐怖","冒险"]);
  var cand = (region !== "all" || reshape.reshaping || String(params.source || "all") !== "all") ? 2 : 1;
  var doubanSrc = function (channel) {
    return function () { return loadDouban({ channel: channel, sort_type: "default", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand }).then(__pfNoDocAnimeShow); };
  };
  // RRF k=10（__pfMergeRRF）：豆瓣三频道合计45（欧美19/日剧11/韩剧15）
  // + IMDb35 + TMDB20；IMDb 候选为空（文件拉不到/为空/过滤后为空）时
  // 回退现行权重欧美25/日剧15/韩剧20/TMDB40。权重按 chosen 来源名
  // 对齐生成，单源筛选不走 RRF、保持原序。
  var weights = function (lists, chosen) {
    var imdbIdx = -1;
    chosen.forEach(function (d, i) { if (d[0] === "imdb") imdbIdx = i; });
    var hasImdb = imdbIdx >= 0 && Array.isArray(lists[imdbIdx]) && lists[imdbIdx].length > 0;
    var table = hasImdb
      ? { western: 19, japanese: 11, korean: 15, imdb: 35, tmdb: 20 }
      : { western: 25, japanese: 15, korean: 20, imdb: 0, tmdb: 40 };
    return chosen.map(function (d) { return table[d[0]] || 0; });
  };
  var out = await __pfMerged(params, [
    ["western", doubanSrc("tv_american")],
    ["japanese", doubanSrc("tv_japanese")],
    ["korean", doubanSrc("tv_korean")],
    ["imdb", function () { return __pfLoadImdbPopularTV(page, cand); }],
    ["tmdb", function () { return loadTmdbTrendingTV(false, page, { exposeAiring: true, exposeOrigin: true, exposeHeat: true }); }]
  ], Object.assign({ filterStaleEnded: true, region: region, otherExclude: ["US", "GB", "JP", "KR"], weights: weights }, reshape));
  return __pfNoDocAnimeShow(out);
}

// 热门纪录片三源 RRF（2027-01-03 用户定）：豆瓣45/IMDb35/TMDB20、k=10。
// IMDb/TMDB 源由管道预构建 data/hot-documentary.json（IMDb
// advancedTitleSearch Documentary TV 热度候选 + TMDB discover genre99
// 近1年播出候选，两源均已按 TMDB detail 最新季首播近365天过滤，
// 匹配/detail 增量缓存）；模块再做一次近365天守卫，防旧文件过期条目。
// 豆瓣源用 _noSupplement 纯热榜，避免旧 TMDB 补尾与 TMDB 源重复计分。
// 文件拉不到/两源全空且默认视图时回退现行 loadDouban 纪录片
// （豆瓣在前 + TMDB 补尾）；单源筛选保持各源原序。
async function __pfHotDocItems(rawList, page) {
  var today = TmdbInfo.todayStr();
  var cutoffDate = new Date(today + "T00:00:00Z");
  cutoffDate.setUTCDate(cutoffDate.getUTCDate() - 365);
  var cutoff = cutoffDate.toISOString().slice(0, 10);
  var ordered = (Array.isArray(rawList) ? rawList : []).map(function (raw, i) { return [raw, i]; }).sort(function (a, b) {
    var ra = Number(a[0] && a[0].rank), rb = Number(b[0] && b[0].rank);
    if (!(ra > 0)) ra = Infinity;
    if (!(rb > 0)) rb = Infinity;
    return (ra - rb) || (a[1] - b[1]);
  });
  var seen = {}, items = [];
  ordered.forEach(function (pair) {
    var raw = pair[0];
    if (!raw || !raw.title || (raw.mediaType && raw.mediaType !== "tv")) return;
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    if (!id || seen[id]) return;
    var gids = (Array.isArray(raw.genreIds) ? raw.genreIds : []).map(function (g) { return Math.floor(Number(g)) || 0; });
    if (!gids.includes(99)) return;
    var latest = String(raw.latestSeasonDate || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(latest) || latest < cutoff || latest > today) return;
    seen[id] = 1;
    var date = String(raw.releaseDate || "");
    var vote = Number(raw.rating) || 0;
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    items.push({
      id: "tmdb:tv:" + id, link: "tmdb:tv:" + id,
      type: "url", mediaType: "tv", title: raw.title,
      genreTitle: raw.genreTitle || "纪录片", releaseDate: date,
      description: [premiere, raw.description || raw.overview || ""].filter(Boolean).join("\n"),
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: vote > 0 ? Math.round(vote * 10) / 10 : 0,
      _origin: (Array.isArray(raw.origin) ? raw.origin : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean),
      _voteCount: Number(raw.voteCount) || 0,
      _popularity: Number(raw.popularity) || 0
    });
  });
  var p0 = Math.max(1, parseInt(page, 10) || 1);
  items = items.slice((p0 - 1) * 40, p0 * 40);
  if (!items.length) return [];
  return TmdbInfo.apply(items, { exposeAiring: true, exposeOrigin: true, exposeHeat: true });
}
async function loadMergedHotDocumentary(params = {}) {
  var page = params.page || 1;
  var src = ["all", "douban", "imdb", "tmdb"].includes(String(params.source || "all")) ? String(params.source || "all") : "all";
  var region = __pfRegionOf(params, ["all", "cn", "us", "gb", "other"]);
  var reshape = __pfReshapeOf(params, ["历史", "传记", "自然", "社会", "音乐", "体育", "犯罪", "剧情"]);
  var data = await Utils.fetch("hot-documentary.json").catch(function () { return null; });
  var sources = (data && typeof data === "object" && !Array.isArray(data) && data.sources) || {};
  var hasImdb = Array.isArray(sources.imdb) && sources.imdb.length > 0;
  var hasTmdb = Array.isArray(sources.tmdb) && sources.tmdb.length > 0;
  if (!hasImdb && !hasTmdb) {
    if (src === "imdb" || src === "tmdb") return [];
    if (src === "all" && region === "all" && !reshape.reshaping) {
      return loadDouban({ channel: "tv_documentary", sort_type: "default", page: page });
    }
  }
  var cand = (region !== "all" || reshape.reshaping || src !== "all") ? 2 : 1;
  var weights = function (lists, chosen) {
    var table = { douban: 45, imdb: 35, tmdb: 20 };
    return chosen.map(function (d, i) {
      return (Array.isArray(lists[i]) && lists[i].length) ? (table[d[0]] || 0) : 0;
    });
  };
  return __pfMerged(Object.assign({}, params, { source: src }), [
    ["douban", function () { return loadDouban({ channel: "tv_documentary", sort_type: "default", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand, _noSupplement: true }); }],
    ["imdb", function () { return __pfHotDocItems(sources.imdb, page); }],
    ["tmdb", function () { return __pfHotDocItems(sources.tmdb, page); }]
  ], Object.assign({ region: region, otherExclude: ["CN", "US", "GB"], weights: weights }, reshape));
}
// 最新国产/海外剧集行纳入纪录片与综艺、只排除动漫（2027-01-03 用户定）：
// 热门/高分口径不变。纪录片频道国内外混排，按富集 origin 分流：
// 国产行只收 CN（地区选港台时收 HK/TW），海外行只收非 CN；
// origin 不可得的纪录片两行都不收，不把未知冒充国产/海外。
// 综艺频道本身分国内/国外，直接归入对应行。合并统一日期降序。
async function loadMergedLatestDomestic(params = {}) {
  var page = params.page || 1;
  var region = __pfRegionOf(params, ["all", "cn", "hktw"]);
  var reshape = __pfReshapeOf(params, ["剧情","喜剧","爱情","悬疑","犯罪","动作","科幻","奇幻","历史","战争","家庭","惊悚","恐怖","冒险","纪录片","真人秀","脱口秀","综艺"]);
  var cand = (region !== "all" || reshape.reshaping) ? 2 : 1;
  var docAllowed = region === "hktw" ? ["HK", "TW"] : ["CN"];
  var out = await __pfMerged(params, [
    ["domestic", function () { return loadDouban({ channel: "tv_domestic", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand }).then(__pfNoAnime); }],
    ["shows", function () { return loadDouban({ channel: "show_domestic", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand, _noSupplement: true }).then(__pfNoAnime); }],
    ["documentary", function () {
      return loadDouban({ channel: "tv_documentary", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand, _noSupplement: true })
        .then(function (list) {
          return __pfNoAnime(list).filter(function (it) {
            var origin = (Array.isArray(it._origin) ? it._origin : []).map(function (c) { return String(c || "").toUpperCase(); });
            return origin.some(function (c) { return docAllowed.includes(c); });
          });
        });
    }]
  ], Object.assign({ region: region, mergeByDate: true }, reshape));
  return __pfNoAnime(out);
}
async function loadMergedLatestOverseas(params = {}) {
  var page = params.page || 1;
  var region = __pfRegionOf(params, ["all", "us", "gb", "jp", "kr", "other"]);
  var reshape = __pfReshapeOf(params, ["剧情","喜剧","爱情","悬疑","犯罪","动作","科幻","奇幻","历史","战争","家庭","惊悚","恐怖","冒险","纪录片","真人秀","脱口秀","综艺"]);
  var cand = (region !== "all" || reshape.reshaping) ? 2 : 1;
  var out = await __pfMerged(params, [
    // 欧美源扩到 western 国家组（原仅 US）；只排除动画16，纪录片99/
    // 真人秀10764/脱口秀10767 放行（最新行纳入纪录片与综艺）。
    // 日剧改 recent（首播日序，与韩剧同口径，原 updated 不稳）。
    ["western", function () { return loadGenreRank({ sort_by: "tv", genre: "all", region: "western", order_rule: "time", exclude_genres: "16", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand }); }],
    ["japanese", function () { return loadDouban({ channel: "tv_japanese", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand }).then(__pfNoAnime); }],
    ["korean", function () { return loadDouban({ channel: "tv_korean", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand }).then(__pfNoAnime); }],
    ["shows", function () { return loadDouban({ channel: "show_foreign", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand, _noSupplement: true }).then(__pfNoAnime); }],
    ["documentary", function () {
      return loadDouban({ channel: "tv_documentary", sort_type: "recent", page: page, _exposeAiring: true, _exposeOrigin: true, _exposeHeat: true, _candidatePages: cand, _noSupplement: true })
        .then(function (list) {
          return __pfNoAnime(list).filter(function (it) {
            var origin = (Array.isArray(it._origin) ? it._origin : []).map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
            return origin.length > 0 && !origin.includes("CN");
          });
        });
    }]
  ], Object.assign({ region: region, otherExclude: ["US", "GB", "JP", "KR"], mergeByDate: true }, reshape));
  return __pfNoAnime(out);
}

// 高分·纪录片合并入口（Danf V2）：管道预构建 data/top-documentary.json
// （raw 优先、jsDelivr 兜底，Utils.fetch 同其它管道文件），schema
// { generated_at, total, counts, sources: { tmdb: [], douban: [], imdb: [] }, items: [] }，
// item 轻量字段 { tmdbId, id, title, mediaType, releaseDate, genreTitle,
// rating, posterPath, backdropPath, description, origin }。
// all 用管道合并序 items（缺失时本地交错合并两源），单源用 sources；
// 地区过滤在全量上做完再按页切 40，只富集当页（movie 条目
// TmdbInfo.apply 只写副标题不发请求，tv 条目补角标）。
// 文件拉不到/全空时回退现行口径 loadGenreRank documentary+rating
// （sort_by all 影剧混合）；回退+地区过滤时取未封顶候选过滤切 40，
// 其中电影条目无 origin（apply 不查电影 detail）按未知处理、只在
// 「全部」出现，剧集靠富集 origin 判定。
async function loadMergedTopDocumentary(params = {}) {
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var src = ["all", "tmdb", "douban", "imdb"].includes(String(params.source || "all")) ? String(params.source || "all") : "all";
  var region = __pfRegionOf(params, ["all", "cn", "us", "gb", "other"]);
  var reshape = __pfReshapeOf(params, ["历史","传记","自然","社会","音乐","体育","犯罪","剧情"]);
  var data = await Utils.fetch("top-documentary.json");
  var sources = (data && typeof data === "object" && !Array.isArray(data) && data.sources) || {};
  var tmdbList = Array.isArray(sources.tmdb) ? sources.tmdb : [];
  var imdbList = Array.isArray(sources.imdb) ? sources.imdb : [];
  var doubanList = Array.isArray(sources.douban) ? sources.douban : [];
  var mergedList = (data && Array.isArray(data.items)) ? data.items : [];
  if (!mergedList.length && !tmdbList.length && !doubanList.length && !imdbList.length) {
    var needPool = region !== "all" || reshape.reshaping;
    var fallback = await loadGenreRank({ sort_by: "all", genre: "documentary", region: "all", order_rule: "rating", page: page, _exposeAiring: needPool, _exposeOrigin: needPool, _exposeHeat: needPool, _returnCandidates: needPool });
    if (!needPool) return fallback;
    if (fallback.length === 1 && fallback[0] && fallback[0].type === "text") return fallback;
    var pool = fallback.filter(function (it) {
      return __pfRegionMatch(it && it._origin, region, ["CN", "US", "GB"])
        && __pfStatusMatch(it, reshape.status) && __pfTypeMatch(it, reshape.type);
    });
    return __pfStripInternal(__pfSortMerged(pool, reshape.sort).slice(0, 40));
  }
  var rawList = src === "tmdb" ? tmdbList : src === "douban" ? doubanList : src === "imdb" ? imdbList
    : (mergedList.length ? mergedList : __pfMergeLists([tmdbList, doubanList, imdbList], tmdbList.length + doubanList.length + imdbList.length));
  var seen = new Set();
  var valid = [];
  for (var i = 0; i < rawList.length; i++) {
    var raw = rawList[i];
    if (!raw || !raw.title) continue;
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    var mediaType = raw.mediaType === "movie" ? "movie" : raw.mediaType === "tv" ? "tv" : "";
    if (!id || !mediaType) continue;
    var key = mediaType + "." + id;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!__pfRegionMatch(raw.origin || raw.origin_country, region, ["CN", "US", "GB"])) continue;
    valid.push(raw);
  }
  var mapItem = function (raw) {
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    var mediaType = raw.mediaType;
    var date = String(raw.releaseDate || "");
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    var desc = String(raw.description || "");
    if (premiere && !/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(desc)) desc = [premiere, desc].filter(Boolean).join("\n");
    // 管道可带 ended/status/voteCount/popularity 时预置内部字段；
    // 缺失时 tv 条目靠富集补，movie 条目状态未知、热度按管道值/0。
    var ended = typeof raw.ended === "boolean" ? raw.ended
      : /^(Ended|Canceled|完结)$/i.test(String(raw.status || "")) ? true
      : /^(Returning Series|In Production|连载)$/i.test(String(raw.status || "")) ? false : null;
    return {
      id: "tmdb:" + mediaType + ":" + id, link: "tmdb:" + mediaType + ":" + id,
      type: "url", mediaType: mediaType, title: raw.title,
      genreTitle: raw.genreTitle || "纪录片", releaseDate: date,
      description: desc,
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Math.round(Number(raw.rating) * 10) / 10 : 0,
      _ended: ended, _lastAir: "", _seasonPremiere: "",
      _voteCount: Number(raw.voteCount || raw.vote_count) || 0,
      _popularity: Number(raw.popularity) || 0
    };
  };
  // 排序/筛选作用于全量再分页：rating/time/type 只需管道字段，
  // 全量过滤排序后切当页、只富集当页；status/heat 需 tv detail
  // （ended/vote_count），管道未带时全量富集后再过滤排序切页
  // （仅用户在分类页选 status/heat 时发生，默认首页只富集当页）。
  if (reshape.status !== "all" || reshape.sort === "heat") {
    var allItems = await TmdbInfo.apply(valid.map(mapItem), { exposeAiring: true, exposeHeat: true });
    // apply 预置 _ended=null 会覆盖管道 ended 预置：富集后 tv 为布尔、
    // movie 为 null，管道 movie ended 亦不进状态筛选（电影无连载/完结）
    var filtered = allItems.filter(function (it) {
      return __pfStatusMatch(it, reshape.status) && __pfTypeMatch(it, reshape.type);
    });
    return __pfStripInternal(__pfSortMerged(filtered, reshape.sort).slice((page - 1) * 40, page * 40));
  }
  var rawPool = valid.filter(function (raw) {
    return __pfTypeMatch({ genreTitle: raw.genreTitle || "纪录片" }, reshape.type);
  });
  var sortedRaw = __pfSortMerged(rawPool.map(function (raw) {
    return { raw: raw, rating: Number(raw.rating) || 0, releaseDate: String(raw.releaseDate || "") };
  }), reshape.sort).map(function (x) { return x.raw; });
  var pageItems = sortedRaw.slice((page - 1) * 40, page * 40).map(mapItem);
  var enriched = await TmdbInfo.apply(pageItems, { exposeAiring: true, exposeHeat: true });
  return __pfStripInternal(enriched);
}

// 高分·少儿合并入口（2027-01-03 用户定）：管道预构建 data/top-kids.json，
// CSM 年龄门 6+ 过滤，豆瓣25/CSM35/IMDb25/TMDB15 RRF k=10，
// 科普+10%/英文+5% 公式加成均在管道合并序 items 内完成；
// all 用 items，单源用 sources 原序；地区/类型/排序全量过滤再分页，
// 只富集当页。文件拉不到/全空回退 TMDB discover 儿童 genre10762
// 高分（单源回退，source=douban/csm/imdb 时返空不冒充）。
async function loadMergedTopKids(params = {}) {
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var src = ["all", "douban", "csm", "imdb", "tmdb"].includes(String(params.source || "all")) ? String(params.source || "all") : "all";
  var region = __pfRegionOf(params, ["all", "cn", "us", "gb", "other"]);
  var reshape = __pfReshapeOf(params, ["儿童", "动画", "家庭", "喜剧", "冒险", "剧情"]);
  var data = await Utils.fetch("top-kids.json").catch(function () { return null; });
  var sources = (data && typeof data === "object" && !Array.isArray(data) && data.sources) || {};
  var mergedList = (data && Array.isArray(data.items)) ? data.items : [];
  var srcList = src !== "all" && Array.isArray(sources[src]) ? sources[src] : [];
  if (!mergedList.length && !srcList.length) {
    if (src === "douban" || src === "csm" || src === "imdb") return [];
    var needPool = region !== "all" || reshape.reshaping;
    var fallback = await loadGenreRank({ sort_by: "tv", genre: "kids", region: "all", order_rule: "rating", page: page, _exposeAiring: needPool, _exposeOrigin: needPool, _exposeHeat: needPool, _returnCandidates: needPool }).catch(function () { return []; });
    if (!needPool) return fallback;
    if (fallback.length === 1 && fallback[0] && fallback[0].type === "text") return fallback;
    var pool = fallback.filter(function (it) {
      return __pfRegionMatch(it && it._origin, region, ["CN", "US", "GB"])
        && __pfStatusMatch(it, reshape.status) && __pfTypeMatch(it, reshape.type);
    });
    return __pfStripInternal(__pfSortMerged(pool, reshape.sort).slice(0, 40));
  }
  var rawList = src !== "all" ? srcList : mergedList;
  var seen = new Set(), valid = [];
  for (var i = 0; i < rawList.length; i++) {
    var raw = rawList[i];
    if (!raw || !raw.title) continue;
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (!__pfRegionMatch(raw.origin || raw.origin_country, region, ["CN", "US", "GB"])) continue;
    valid.push(raw);
  }
  var mapItem = function (raw) {
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    var date = String(raw.releaseDate || "");
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    var desc = String(raw.description || "");
    if (premiere && !/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(desc)) desc = [premiere, desc].filter(Boolean).join("\n");
    var ended = typeof raw.ended === "boolean" ? raw.ended : null;
    return {
      id: "tmdb:tv:" + id, link: "tmdb:tv:" + id,
      type: "url", mediaType: "tv", title: raw.title,
      genreTitle: raw.genreTitle || "儿童", releaseDate: date,
      description: desc,
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Math.round(Number(raw.rating) * 10) / 10 : 0,
      _ended: ended, _lastAir: "", _seasonPremiere: "",
      _voteCount: Number(raw.voteCount || raw.vote_count) || 0,
      _popularity: Number(raw.popularity) || 0
    };
  };
  if (reshape.status !== "all" || reshape.sort === "heat") {
    var allItems = await TmdbInfo.apply(valid.map(mapItem), { exposeAiring: true, exposeHeat: true });
    var filtered = allItems.filter(function (it) {
      return __pfStatusMatch(it, reshape.status) && __pfTypeMatch(it, reshape.type);
    });
    return __pfStripInternal(__pfSortMerged(filtered, reshape.sort).slice((page - 1) * 40, page * 40));
  }
  var rawPool = valid.filter(function (raw) {
    return __pfTypeMatch({ genreTitle: raw.genreTitle || "儿童" }, reshape.type);
  });
  var sortedRaw = __pfSortMerged(rawPool.map(function (raw) {
    return { raw: raw, rating: Number(raw.rating) || 0, releaseDate: String(raw.releaseDate || "") };
  }), reshape.sort).map(function (x) { return x.raw; });
  var pageItems = sortedRaw.slice((page - 1) * 40, page * 40).map(mapItem);
  var enriched = await TmdbInfo.apply(pageItems, { exposeAiring: true, exposeHeat: true });
  return __pfStripInternal(enriched);
}

// 最新·动漫合并入口（Danf V2）：管道预构建 data/anime-latest.json
// （raw 优先、jsDelivr 兜底，Utils.fetch 同其它管道文件），schema 与
// 高分纪录片同款 { generated_at, total, counts,
// sources: { bangumi: [], tmdb: [], douban: [] }, items: [] }，
// item 轻量字段 { tmdbId, id, title, mediaType, releaseDate,
// genreTitle, rating, posterPath, backdropPath, description, origin,
// episodeText?, ended/status?, voteCount/popularity? }。
// all 用管道合并序 items（缺失时本地交错合并三源），单源用 sources
// （sources 缺失时按 items 的 source/sources 标签过滤，单源为空返空
// 不冒充）；地区/状态过滤与排序在全量上做完再按页切 40，只富集当页
// （首页=page1），主页副标题年月日由 fulldate 模板渲染、列表页年月。地区口径：国漫=出品含 CN
// 或管道标签国漫/国产/中国，日漫=出品含 JP 或标签日漫/日本，
// 剧场版=movie 或标签剧场（国漫/日漫剧场版可同时命中两筛，同
// __pfRegionMatch 多国合拍口径）；origin 与标签皆不可得只进「全部」。
// 状态：管道 ended/status 可得时全量预过滤只富集当页，剧场版 movie
// 视为完结；tv 状态不可得或 heat 无管道热度值时才全量富集后
// 过滤/排序切页（仅分类页选状态/热度时发生，同高分纪录片）。
// 文件拉不到/全空回退 TMDB discover 动画（tv+movie，genre 16，
// 时间倒序；地区 cn/jp 服务端 origin 过滤，剧场版只取 movie）；
// 回退只有 TMDB 一源，source=bangumi/douban 时返空+说明不冒充。
function __pfAnimeEndedOf(raw) {
  if (!raw) return null;
  if (typeof raw.ended === "boolean") return raw.ended;
  var s = String(raw.status || "");
  if (/^(Ended|Canceled|完结|已完结)$/i.test(s)) return true;
  if (/^(Returning Series|In Production|连载|更新中)$/i.test(s)) return false;
  if (raw.mediaType === "movie") return true;
  return null;
}
function __pfAnimeRegionMatch(raw, region) {
  if (!region || region === "all") return true;
  if (!raw) return false;
  var tag = String(raw.region || raw.category || raw.animeType || raw.kind || "");
  var originRaw = Array.isArray(raw.origin) ? raw.origin : (Array.isArray(raw.origin_country) ? raw.origin_country : []);
  var origin = originRaw.map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean);
  if (region === "theater") return raw.mediaType === "movie" || /剧场/.test(tag);
  if (region === "cn") return origin.includes("CN") || tag === "cn" || /国漫|国产|中国/.test(tag);
  if (region === "jp") return origin.includes("JP") || tag === "jp" || /日漫|日本/.test(tag);
  return true;
}
function __pfAnimeSourceMatch(raw, src) {
  var tags = [];
  if (raw && typeof raw.source === "string") tags.push(raw.source);
  if (raw && Array.isArray(raw.sources)) tags = tags.concat(raw.sources);
  return tags.some(function (t) {
    var v = String(t || "").toLowerCase();
    return v === src || (src === "douban" && v === "豆瓣");
  });
}
async function __pfLatestAnimeFallback(page, region, src, status, sort) {
  if (src === "bangumi" || src === "douban") {
    return page === 1 ? [{ id: "empty", type: "text", title: "最新·动漫数据暂不可用", description: "管道文件拉取失败，该来源暂无回退数据" }] : [];
  }
  var mediaTypes = region === "theater" ? ["movie"] : ["tv", "movie"];
  var fetchRegion = region === "cn" ? "cn" : region === "jp" ? "jp" : "all";
  var sortRule = sort === "heat" ? "popularity" : "time";
  var lists = await Promise.all(mediaTypes.map(function (mt) {
    return fetchGenreRank(mt, "animation", fetchRegion, sortRule, page, "all", "", {}).catch(function () { return []; });
  }));
  var seen = new Set(), pool = [];
  lists.forEach(function (list) {
    (list || []).forEach(function (it) {
      if (!it || !it.title || seen.has(it.id)) return;
      seen.add(it.id);
      delete it._date;
      pool.push(it);
    });
  });
  if (!pool.length) return page === 1 ? Utils.emptyTips : [];
  var applyOpts = { exposeAiring: true, exposeOrigin: true, exposeHeat: true };
  if (status !== "all") {
    var enriched = await TmdbInfo.apply(pool, applyOpts);
    enriched.forEach(function (it) { if (it.mediaType === "movie") it._ended = true; });
    var filtered = enriched.filter(function (it) { return __pfStatusMatch(it, status); });
    return __pfStripInternal(__pfSortMerged(filtered, sort).slice(0, 40));
  }
  var pageItems = __pfSortMerged(pool, sort).slice(0, 40);
  return __pfStripInternal(await TmdbInfo.apply(pageItems, applyOpts));
}
async function loadMergedLatestAnime(params = {}) {
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var region = __pfRegionOf(params, ["all", "cn", "jp", "theater"]);
  var src = ["all", "bangumi", "tmdb", "douban"].includes(String(params.source || "all")) ? String(params.source || "all") : "all";
  var status = ["all", "airing", "ended"].includes(String(params.status || "all")) ? String(params.status || "all") : "all";
  var sort = ["time_desc", "time_asc", "rating", "heat"].includes(String(params.sort || "time_desc")) ? String(params.sort || "time_desc") : "time_desc";
  var data = await Utils.fetch("anime-latest.json");
  var sources = (data && typeof data === "object" && !Array.isArray(data) && data.sources) || {};
  var bangumiList = Array.isArray(sources.bangumi) ? sources.bangumi : [];
  var tmdbList = Array.isArray(sources.tmdb) ? sources.tmdb : [];
  var doubanList = Array.isArray(sources.douban) ? sources.douban : [];
  var mergedList = (data && Array.isArray(data.items)) ? data.items : [];
  if (!mergedList.length && !bangumiList.length && !tmdbList.length && !doubanList.length) {
    return __pfLatestAnimeFallback(page, region, src, status, sort);
  }
  var rawList;
  if (src === "all") {
    rawList = mergedList.length ? mergedList
      : __pfMergeLists([bangumiList, tmdbList, doubanList], bangumiList.length + tmdbList.length + doubanList.length);
  } else if (Array.isArray(sources[src])) {
    rawList = sources[src];
  } else {
    rawList = mergedList.filter(function (raw) { return __pfAnimeSourceMatch(raw, src); });
  }
  var seen = new Set(), valid = [];
  for (var i = 0; i < rawList.length; i++) {
    var raw = rawList[i];
    if (!raw || !raw.title) continue;
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    var mediaType = raw.mediaType === "movie" ? "movie" : raw.mediaType === "tv" ? "tv" : "";
    if (!id || !mediaType) continue;
    var key = mediaType + "." + id;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!__pfAnimeRegionMatch(raw, region)) continue;
    valid.push(raw);
  }
  var mapItem = function (raw) {
    var id = Math.floor(Number(raw.tmdbId || raw.id)) || 0;
    var date = String(raw.releaseDate || raw.updateDate || raw.lastUpdateDate || "");
    var premiere = /^\d{4}-\d{2}-\d{2}$/.test(date) ? "首播：" + date : "";
    var desc = String(raw.description || "");
    if (premiere && !/首播[:：]\s*\d{4}-\d{1,2}-\d{1,2}/.test(desc)) desc = [premiere, desc].filter(Boolean).join("\n");
    var originRaw = Array.isArray(raw.origin) ? raw.origin : (Array.isArray(raw.origin_country) ? raw.origin_country : []);
    return {
      id: "tmdb:" + raw.mediaType + ":" + id, link: "tmdb:" + raw.mediaType + ":" + id,
      type: "url", mediaType: raw.mediaType, title: raw.title,
      genreTitle: raw.genreTitle || "动画", releaseDate: date,
      description: desc,
      posterPath: raw.posterPath || "", backdropPath: raw.backdropPath || "",
      rating: Number(raw.rating) > 0 ? Math.round(Number(raw.rating) * 10) / 10 : 0,
      ...(raw.doubanRating ? { doubanRating: raw.doubanRating } : {}),
      ...(raw.episodeText ? { durationText: raw.episodeText } : {}),
      _ended: __pfAnimeEndedOf(raw), _lastAir: "", _seasonPremiere: "",
      _origin: originRaw.map(function (c) { return String(c || "").toUpperCase(); }).filter(Boolean),
      _voteCount: Number(raw.voteCount || raw.vote_count) || 0,
      _popularity: Number(raw.popularity) || 0
    };
  };
  var applyOpts = { exposeAiring: true, exposeOrigin: true, exposeHeat: true };
  var statusKnown = valid.every(function (raw) { return __pfAnimeEndedOf(raw) !== null; });
  var heatKnown = valid.some(function (raw) { return (Number(raw.voteCount || raw.vote_count) || 0) > 0 || (Number(raw.popularity) || 0) > 0; });
  if ((status !== "all" && !statusKnown) || (sort === "heat" && !heatKnown)) {
    var presetEnded = {};
    valid.forEach(function (raw) { presetEnded[raw.mediaType + "." + (Math.floor(Number(raw.tmdbId || raw.id)) || 0)] = __pfAnimeEndedOf(raw); });
    var allItems = await TmdbInfo.apply(valid.map(mapItem), applyOpts);
    allItems.forEach(function (it) {
      // apply 预置 _ended=null 覆盖管道预置：富集失败/movie 时恢复
      // 管道状态，movie 恒完结（剧场版进「完结」筛选）。
      var preset = presetEnded[it.mediaType + "." + String(it.id).split(":").pop()];
      if (it._ended === null && preset !== null && preset !== undefined) it._ended = preset;
      if (it.mediaType === "movie") it._ended = true;
    });
    var filtered = allItems.filter(function (it) { return __pfStatusMatch(it, status); });
    return __pfStripInternal(__pfSortMerged(filtered, sort).slice((page - 1) * 40, page * 40));
  }
  var pool = status === "all" ? valid : valid.filter(function (raw) {
    return __pfStatusMatch({ _ended: __pfAnimeEndedOf(raw) }, status);
  });
  var sortedRaw = __pfSortMerged(pool.map(function (raw) {
    return {
      raw: raw, rating: Number(raw.rating) || 0,
      releaseDate: String(raw.releaseDate || raw.updateDate || raw.lastUpdateDate || ""),
      _voteCount: Number(raw.voteCount || raw.vote_count) || 0,
      _popularity: Number(raw.popularity) || 0
    };
  }), sort).map(function (x) { return x.raw; });
  var pageItems = sortedRaw.slice((page - 1) * 40, page * 40).map(mapItem);
  var enriched = await TmdbInfo.apply(pageItems, applyOpts);
  return __pfStripInternal(enriched);
}

// 无播放资源的信息模块：显式声明 stream 入口恒返 []，
// 宿主详情页调用得空即不列为播放资源（否则 url 条目来源模块被列「按需解析」假资源）。
async function loadResource() { return []; }
