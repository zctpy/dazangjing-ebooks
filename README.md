# 一念共学 · 大藏经网页电子书库 V1.0

**Buddhist Canon E-Library · One Mind Lab**

保存智慧，重塑智慧，传播智慧，践行智慧。  
Preserve wisdom. Reimagine wisdom. Share wisdom. Live wisdom.

[在线书架](https://zctpy.github.io/dazangjing-ebooks/) · [《金刚经》](https://zctpy.github.io/dazangjing-ebooks/books/001-diamond-sutra/) · [《乾隆大藏经》原站](https://zctpy.github.io/qianlong-dazangjing/)

这个独立项目专注佛学经典的精品出版。目前上线一部：001《金刚经》，按三十二分阅读鸠摩罗什译本，配对应漫画及英文学习试译。英文是共学文本，漫画和阅读提示是现代演绎，均非经文原典。原站和资料原件未改动。

## 阅读和部署
- 在线打开书库，可切换中英文界面，按书名、古今字形、编号、分部和形式搜索。
- 下载《金刚经》HTML 后直接用浏览器打开，无需服务器。阅读进度保存在当前浏览器，不跨设备同步；隐私模式可能不保存。
- 本地预览全站：在根目录运行 `python3 -m http.server 8000`，打开 `http://localhost:8000/`。主页须经 HTTP 读取目录，单本离线 HTML 可双击。
- GitHub Pages 选择 `main` 分支和 `/ (root)`。无需 npm、数据库或付费 API。可用同一站点目录部署 Cloudflare Pages，不要求两个项目共用仓库。
- 详见[增刊手册与测试说明](docs/发布手册.md)。
