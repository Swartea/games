# 试玩厅

已经截稿、可以公开试玩的四款游戏合集：火鸡逃跑（No Thyme to Roast）、物理沙盒（Ochre Capstan）、格斗《Galehorn》、潮芯洲（Brinewick）。

## 如何打开

在本目录启动一个本地静态服务器，再用桌面浏览器打开首页。物理沙盒和格斗使用 ES 模块，不能直接用 `file://` 打开。

```bash
python3 -m http.server 4173
```

然后访问 <http://127.0.0.1:4173/>。也可以用 `npx serve`。

## 目录

| 页面 | 路径 |
| --- | --- |
| 首页 | `index.html` |
| 火鸡逃跑 | `games/no-thyme-to-roast/index.html` |
| 物理沙盒 | `games/ochre-capstan/index.html` |
| Galehorn | `games/galehorn/index.html` |
| 潮芯洲 | `games/brinewick/index.html` |

各游戏目录内附有原来的 MIT LICENSE。封面截图在 `covers/` 下。
