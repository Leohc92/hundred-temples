# 百寺行记 · One Hundred Temples

一个个人游记博客，目标是记录我走过的世界 100 座寺庙——时间、地点、照片、视频，与当时的心。

纯静态、零构建、无框架依赖：不需要 Node，不需要任何编译步骤，推送到 GitHub 即可发布。

## 本地预览

不能直接双击 index.html 打开（浏览器不允许网页读取本地文件），在项目目录运行：

```bash
python3 -m http.server 8000
```

然后访问 http://localhost:8000

## 目录结构

```
hundred-temples/
├── index.html              # 首页（进度、文章列表）
├── wishlist.html           # 下一程（待访寺庙）
├── post.html               # 文章页（根据 ?slug= 加载对应文章）
├── about.html              # 关于页
├── assets/
│   ├── css/style.css       # 全站样式（宣纸 / 墨 / 朱砂风格）
│   ├── js/config.js        # ★ 站点配置：站名、标语、署名都在这改
│   ├── js/main.js          # 页面逻辑
│   └── vendor/marked.min.js# Markdown 渲染库（本地内置，不依赖 CDN）
├── content/
│   ├── posts.js            # ★ 文章索引（每篇文章的元数据）
│   ├── wishlist.js         # 待访寺庙和资料链接
│   └── posts/*.md          # 文章正文（Markdown）
└── media/<slug>/           # 每篇文章的图片、视频
```

带 ★ 的是你日常最常碰到的两个文件。

## 如何写一篇新游记（三步）

以「2026-08-15-borobudur」为例：

1. **放媒体**：新建 `media/2026-08-15-borobudur/` 文件夹，把照片（视频）放进去；
2. **写正文**：新建 `content/posts/2026-08-15-borobudur.md`，用 Markdown 写。
   引用图片：`![说明](media/2026-08-15-borobudur/01.jpg)`
   （注意：路径从项目根目录写起，不要加 `../`）
3. **登记**：打开 `content/posts.js`，在数组最上面照抄一条记录，填好标题、日期、国家、城市、摘要和寺庙的经纬度（`lat` / `lng`，十进制度）。

slug（文件名）建议用 `日期-寺名拼音` 的格式，别用空格和中文。

保存后刷新浏览器即可看到，首页的进度（x / 100）和国家计数会自动更新。

## 如何把寺庙加入「下一程」

在 `content/wishlist.js` 的数组里加入一条记录。填写 `temple`（寺名）和 `url`（维基百科或介绍页地址），也可以填写 `country`、`city` 和 `source`（链接来源）。保存后刷新「下一程」。

## 生成同风格的封面插画

`tools/make_cover.py` 可以生成带渐变天空、远山、建筑剪影和题字的 SVG 封面：

```bash
python3 tools/make_cover.py --title 佛光寺 --subtitle "山西 · 五台山" \
    --palette snow --shape gate --out media/2026-08-20-foguang-si/cover.svg
```

- `--palette` 配色：`mist` 青雾 / `dusk` 落日金 / `twilight` 蓝夜·金剪影 / `clay` 朱墙红 / `snow` 素雪 / `ink` 水墨宣纸
- `--shape` 剪影：`pagoda` 石塔 / `prang` 泰式尖塔 / `pavilion` 三层楼阁 / `gate` 山门 / `none` 纯山水
- `--note` 右下角小字，可不填；`python3 tools/make_cover.py --list` 查看全部选项

生成后把路径填进 `content/posts.js` 对应记录的 `cover` 字段即可。想调颜色或新增建筑剪影，直接编辑 `tools/make_cover.py` 顶部的 `PALETTES` 配色表和剪影函数，都是纯文本。封面也随时可以直接换成你的照片（`cover` 填照片路径就行）。

## 图片与视频建议

- GitHub 仓库建议总体不超过 1GB，单张照片压缩到 300KB 以内（推荐 [Squoosh](https://squoosh.app)）；
- 短视频（10MB 以内）可直接放 `media/`，正文用 `<video>` 标签。
- 大视频建议传 B 站 / YouTube，正文用 `<iframe>` 嵌入。

## 修改站点信息

站名、英文副题、标语、目标数（100）、页脚署名，都在 `assets/js/config.js` 里改，全站自动生效。

## 部署到 Cloudflare Workers

线上地址为 [hundred-temples.chenyu-wu.workers.dev](https://hundred-temples.chenyu-wu.workers.dev/)。

Workers Static Assets 直接分发仓库中的静态网页。`.assetsignore` 限定上传范围，新增根目录页面时记得加入该文件。

首次部署使用 Cloudflare 控制台上传静态文件。通过控制台更新时，将四个根目录 HTML 文件及 `assets/`、`content/`、`media/` 打包到 ZIP 根目录，再从此 Worker 的 **新部署** 入口上传。

也可以在项目目录用 Wrangler 发布。初次使用 Wrangler 时，在浏览器完成 Cloudflare 授权。

```bash
npx wrangler@4 login
npx wrangler@4 deploy
```

发布成功后，打开 `workers.dev` 地址检查首页与文章。使用 Wrangler 手动更新时，重新运行 `npx wrangler@4 deploy`。

也可以在 Cloudflare 的 **Workers & Pages** 中把 Worker 连接到此 GitHub 仓库。生产分支设为 `main`，构建命令留空，部署命令设为 `npx wrangler@4 deploy`。连接完成后，推送到 `main` 会自动部署。

如果已有托管在 Cloudflare 的域名，可以在 Worker 的 **Settings → Domains & Routes** 里添加 **Custom Domain**。

## 发布到 roambrook.com

将改动提交到 `main` 后，运行 `git push origin main`。Cloudflare Workers 会从
`Leohc92/hundred-temples` 拉取该提交，执行 `npx wrangler deploy`，更新
[roambrook.com](https://roambrook.com/) 和 [www.roambrook.com](https://www.roambrook.com/)。
其他分支不会触发生产部署。

在 Cloudflare 的 **Workers 和 Pages → hundred-temples → 部署** 中可核对提交和构建日志。
静态文件目录由 `wrangler.jsonc` 指定，`.assetsignore` 控制上传范围。

## 部署到 GitHub Pages

1. 在 GitHub 新建一个空仓库，比如 `hundred-temples`；
   （如果想要 `https://你的用户名.github.io/` 这样的根地址，就把仓库命名为 `你的用户名.github.io`）
2. 在本项目目录执行：

   ```bash
   git init
   git add -A
   git commit -m "百寺行记，出发"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```

3. 打开仓库页面 → **Settings** → **Pages** → Source 选 *Deploy from a branch* → 分支 `main`、目录 `/(root)` → Save；
4. 等一两分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

以后每次 `git push`，网站自动更新，不需要任何额外操作。

## 技术说明

- 纯 HTML + CSS + 原生 JavaScript；
- 文章用 Markdown 书写，由本地内置的 [marked](https://github.com/markedjs/marked) 在浏览器里渲染；
- 无数据库、无后端、无构建链，GitHub Pages 原生可直接托管。
