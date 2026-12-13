# WORDCRAFT · 词匠

三十单元主题式六级（CET-6）词汇课。把 3300+ 词条锻进 30 个主题单元，每单元四篇课文（新闻报道 / 科普特稿 / 经典叙事 / 原创歌词）+ 词族图谱 + 间隔复习角 + 十题自测。

**核心交互：正文中加粗的朱红单词即目标词，点击立刻弹出汉语释义（含音标、词性、发音）。**

线上地址：<https://kinghihido.github.io/english-daily/craft/>（「英语学习」合并站的子应用；原 wordcraft 仓库已跳转至此）

全站统一深色（ink & ember）阅读主题。

## 页面

- `index.html` — 首页：30 单元总览、学习进度、学习方法
- `unit-01.html … unit-30.html` — 各单元：课文 / 词族 / 复习角 / 词汇总表 / 自测
- `glossary.html` — 全部 3178 独立词条：搜索、按单元筛选、遮盖中文自测

## 结构

- `assets/` — 样式与脚本（`style.css` / `app.js` / `home.js` / `unit.js` / `glossary.js`）+ 插图 `assets/img/*.webp`
- `data/` — `unit-NN.json`（每单元结构化内容）、`summary.json`（总览）、`dict.json`（全局词典）

纯静态站，无构建步骤；进度保存在浏览器 localStorage。隶属于 [集大成总站](https://kinghihido.github.io/jidacheng/)。