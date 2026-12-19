# My Space — 个人网站 + 博客

## 打开网站
双击 `start.command`（或在终端运行 `python3 -m http.server 8000`），浏览器访问 http://localhost:8000

> 必须通过本地服务器打开，直接双击 index.html 读不到文章。

## 改个人信息
编辑 `config.js`：名字、简介、头像、链接、技能、"正在做"。

## 写博客
1. 在 `posts/` 新建 `xxx.md`，开头写：
   ```
   ---
   title: 标题
   date: 2026-12-19
   tags: [标签1, 标签2]
   summary: 一句话摘要
   cover: 封面图地址（可选）
   draft: true   # 可选，写上则不显示
   ---
   ```
2. 把文件名加进 `posts/list.json`
3. 刷新页面

也可以用网站的写作页（不在导航栏里，直接访问 http://localhost:8000/#/write）：实时预览 → 下载 .md → 放进 posts/。

## 上线
整个文件夹直接上传到 GitHub Pages / Netlify / Vercel / Cloudflare Pages 即可，无需构建。
