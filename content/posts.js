/* ─────────────────────────────────────────────
   文章索引 —— 新增一篇游记（三步，详见 README.md）：
     1. 图片 / 视频放进  media/<slug>/
     2. 正文写到        content/posts/<slug>.md
     3. 在下面数组最前面加一条记录

   slug 即文件名（不含 .md），建议格式：日期-寺名拼音
   lat / lng 是寺庙的纬度和经度（十进制度）
   coverThumb 可选，指定首页使用的小尺寸封面
   ───────────────────────────────────────────── */
window.POSTS = [
  {
    slug: "2026-12-06-longhua-si",
    temple: "龙华寺",
    title: "龙华寺，吃碗面再看看猫",
    date: "2026-12-06",
    country: "中国",
    city: "上海",
    lat: 31.1759, lng: 121.4473,
    cover: "media/2026-12-06-longhua-si/gate.webp",
    coverThumb: "media/2026-12-06-longhua-si/gate-768.webp",
    excerpt: "看完上马，午前到了龙华寺。抬头拍下牌楼上的「龍華」，低头拍一碗素面。二十分钟里的最后一张照片，留给了树根旁挤在一起的两只猫。",
    tags: ["素面", "寺里的猫"]
  },
  {
    slug: "2026-06-18-wutai-shan",
    temple: "五台山",
    title: "五台山，三天走过五座台顶",
    date: "2026-06-18",
    country: "中国",
    city: "忻州",
    lat: 39.0466, lng: 113.65995,
    cover: "media/2026-06-18-wutai-shan/ridge.webp",
    coverThumb: "media/2026-06-18-wutai-shan/ridge-768.webp",
    excerpt: "从东台望海寺走到北台，三天走完五座台顶。前几张照片都是雾和湿石板，到中台一带，云底下终于露出整面绿坡。",
    tags: ["朝台", "山路"]
  },
  {
    slug: "2026-03-15-putuo-shan",
    temple: "普陀山",
    title: "普陀山，从两座寺门走到海边",
    date: "2026-03-15",
    country: "中国",
    city: "舟山",
    lat: 29.98692, lng: 122.38251,
    cover: "media/2026-03-15-putuo-shan/puji.webp",
    coverThumb: "media/2026-03-15-putuo-shan/puji-768.webp",
    excerpt: "中午拍下普济禅寺檐下的红灯笼，下午到了佛顶山上的慧济禅寺。当天的最后一站，是海边的南海观音。",
    tags: ["佛顶山", "观音"]
  },
  {
    slug: "2025-12-04-wat-chedi-luang",
    temple: "柴迪隆寺",
    title: "柴迪隆寺，塔阶上的一排灯",
    date: "2025-12-04",
    country: "泰国",
    city: "清迈",
    lat: 18.7871, lng: 98.9870,
    cover: "media/2025-12-04-wat-chedi-luang/moonlit-courtyard.webp",
    coverThumb: "media/2025-12-04-wat-chedi-luang/moonlit-courtyard-768.webp",
    excerpt: "夜里八点，清迈的柴迪隆寺还亮着灯。殿里的人朝着金佛坐在花砖上，殿外的老砖塔只在高处亮出一小方红色的佛龛。",
    tags: ["古塔", "夜游"]
  },
  {
    slug: "2025-10-04-badachu",
    temple: "八大处",
    title: "八大处，沿石阶走到灵光寺",
    date: "2025-10-04",
    country: "中国",
    city: "北京",
    lat: 39.95571, lng: 116.17748,
    cover: "media/2025-10-04-badachu/lingguang.webp",
    coverThumb: "media/2025-10-04-badachu/lingguang-768.webp",
    excerpt: "十月里，北京西山的树还绿着。沿石阶往上，隔着人群看见红墙绿瓦，走近才拍清门口写着「灵光寺」。",
    tags: ["北京西山", "灵光寺"]
  },
  {
    slug: "2025-10-03-miaoying-si",
    temple: "妙应寺白塔",
    title: "妙应寺白塔，从两道屋檐之间抬头",
    date: "2025-10-03",
    country: "中国",
    city: "北京",
    lat: 39.92344, lng: 116.35711,
    cover: "media/2025-10-03-miaoying-si/eaves.webp",
    coverThumb: "media/2025-10-03-miaoying-si/eaves-768.webp",
    excerpt: "红墙背后，两道屋檐在照片里留出一道窄缝。顺着那一点天光抬头，刚好能看见白塔和顶上的铜色华盖。",
    tags: ["白塔", "旧城"]
  },
  {
    slug: "2025-05-19-yonghe-gong",
    temple: "雍和宫",
    title: "雍和宫，黄瓦下的香烟",
    date: "2025-05-19",
    country: "中国",
    city: "北京",
    lat: 39.94637, lng: 116.41096,
    cover: "media/2025-05-19-yonghe-gong/incense.webp",
    coverThumb: "media/2025-05-19-yonghe-gong/incense-768.webp",
    excerpt: "殿前的烟掠过红柱，黄瓦在烟上面晒得发亮。第二张照片把镜头抬高了一点，拍到柱顶一层叠一层的彩绘。",
    tags: ["香火", "彩绘"]
  },
  {
    slug: "2025-05-02-senso-ji",
    temple: "浅草寺",
    title: "浅草寺，第五十六签是「末小吉」",
    date: "2025-05-02",
    country: "日本",
    city: "东京",
    lat: 35.7143, lng: 139.7965,
    cover: "media/2025-05-02-senso-ji/pagoda.webp",
    coverThumb: "media/2025-05-02-senso-ji/pagoda-768.webp",
    excerpt: "在东京浅草寺，我给一张签纸点了收藏。木签上是五十六，纸上是「末小吉」。同一个上午拍下的，还有手水舍的木勺和灰云里的五重塔。",
    tags: ["御神签", "五重塔"]
  },
  {
    slug: "2024-11-24-huilong-si",
    temple: "会龙寺",
    title: "会龙寺，红灯笼和池里的鱼",
    date: "2024-11-24",
    country: "中国",
    city: "上海",
    lat: 31.09365, lng: 121.72338,
    cover: "media/2024-11-24-huilong-si/hall.webp",
    coverThumb: "media/2024-11-24-huilong-si/hall-768.webp",
    excerpt: "在浦东会龙寺，三千佛殿的檐下挂着红灯笼，转到院子里，灯笼又排满头顶。最后一张照片向下拍，池里也是一点一点的红。",
    tags: ["浦东", "红灯笼"]
  }
];
