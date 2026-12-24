# Felix Yu · Little Kitchen Team（中英双语互动食谱本）

纯静态离线/云端可用的个人厨房食谱网站，零后端依赖，可直接部署至 **Vercel** / **GitHub Pages** / **Cloudflare Pages**。

## 目录结构
```text
├── index.html                 # 首页（3D 视差横幅、实时厨师时钟、搜索筛选、国旗徽章）
├── recipes.js                 # 食谱目录数据源
├── kitchen-fx.js              # 点击空白处弹出厨房工具特效
├── kitchen-tools.js           # 喵大厨随身工具箱（多任务闹钟/单位换算/烤盘容积换算/防息屏/打印分享）
├── assets/                    # 已压缩优化的 WebP 公共素材与 Favicon / OG 封面
└── recipes/
    ├── focaccia/              # 意大利蒜香迷迭香佛卡夏面包
    ├── fruitcake/             # 英国酒香杂果牛油蛋糕（低糖/无酒精可选）
    ├── panettone/             # 意大利圣诞潘娜托尼面包（简易/进阶 Biga）
    └── madeleine/             # 法国经典玛德莲贝壳蛋糕（香橙/蜂蜜柠檬）
```

## 快速部署到 Vercel
1. 将本仓库推送到 GitHub。
2. 在 Vercel 点击 **Add New Project** → 导入仓库 → Framework Preset 选 **Other** → 直接点 **Deploy** 即可！

> 开放共享声明：本站食谱整理与工具无版权限制，欢迎自由分享与修改；视频版权归原 YouTube 创作者所有。
