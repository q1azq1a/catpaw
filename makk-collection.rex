{
  "description": "makk-评分集数 首页包依赖的补丁模块合集（平台剧场+终极聚合角标补丁版），另含影视榜单修复版，一次装齐/更新。Makka 原版与 Rex 官方模块已另行安装，不在此合集内。",
  "icon": "",
  "logo": "",
  "name": "makk-collection",
  "title": "𝙈𝙖𝙠𝙠𝙖𝙋𝙖𝙠𝙠𝙖 + 评分/集数 · 依赖模块",
  "widgets": [
    {
      "author": "MakkaPakka518（补丁版）",
      "description": "平台剧场角标补丁版：豆瓣热榜补 TMDB 总集数/评分，当前集数三源取大（豆瓣/TMDB播出日期/动漫共和国），含英/西语/台/欧美动画派生频道，爱优腾芒哔看点恢复集数，剧场行可开播出角标；新增「全球影剧类别」入口（TMDB discover，欧美/英国/西语/美漫/台剧行指回该入口），TOP10/纪录片/国漫/巴哈姆特行可开播出角标；基于上游 2.3.3，新增「新剧即将上线」入口（上线日期角标）；v2.2.9 补 TOP10/骨朵/巴哈姆特首页副标题通道（类型/首播行回填），芒果与排名版 TOP10 列表页副标题富集（REXENC 加密版）",
      "icon": "",
      "id": "rex.platform.patched",
      "requiredVersion": "0.0.1",
      "title": "平台剧场（角标补丁版）",
      "url": "https://raw.githubusercontent.com/q1azq1a/catpaw/main/rex.platform-patched.js?v=229",
      "version": "2.2.9"
    },
    {
      "author": "MakkaPakka518（补丁版）",
      "description": "终极聚合角标补丁版，基于上游 1.4.0：7 个入口原样保留，按 TMDB 补总集数/当前集数/评分，剧集右上角集数药丸、左下角评分药丸，列表副标题剧集「年月 当前/总集」或「年月 总集全」、电影「年月 ★评分」（REXENC 加密版）",
      "icon": "",
      "id": "rex.ultime.patched",
      "requiredVersion": "0.0.1",
      "title": "终极聚合（角标补丁版）",
      "url": "https://raw.githubusercontent.com/q1azq1a/catpaw/main/rex.ultime-patched.js?v=141",
      "version": "1.4.1"
    },
    {
      "author": "阿米诺斯（修复版）",
      "description": "聚合豆瓣、TMDB、IMDB和Bangumi的影视动画榜单（修复版：IMDb Top250 改用官方数据集+TMDB匹配恢复，列表页副标题：剧集年月·当前/总集或总集全、电影年月·★评分，剧集集数默认恒显（TMDB分集日期口径，URL角标形态且剥离TMDB身份字段防宿主覆盖），Bangumi 列表改 bangumi.tv，豆瓣 Top250 封面/年份修复）（REXENC 加密版）",
      "icon": "",
      "id": "rex.yingshi.patched",
      "requiredVersion": "0.0.2",
      "title": "影视榜单（修复版）",
      "url": "https://raw.githubusercontent.com/q1azq1a/catpaw/main/rex.yingshi-patched.js?v=1314",
      "version": "1.3.14"
    }
  ]
}
