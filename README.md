# 函数异变 · GRAPH BREAK

把高中数学函数做成六场弹幕战。斜率一变，激光就转向。到了第四关，一颗子弹会在七轮翻倍后变成 128 颗。你能把每关唯一的一次冲刺留到最后吗？

**[▶ 在线游玩](https://bingchen13.dev/graph-break/)**　·　**[下载离线包](https://github.com/wt7439216/graph-break/archive/refs/heads/main.zip)**

离线玩时，解压后双击 `index.html` 即可。只想保留游戏本体，可以在 [index.html 文件页](https://github.com/wt7439216/graph-break/blob/main/index.html) 点击右上方的 **Download raw file**。

![函数异变主界面，六位机械首领环绕坐标场](docs/home.jpg)

## 第一次玩

战机会自动瞄准和开火。你只需要保护机身中央的白点，机翼可以擦过弹幕。虚线预告攻击方向，留意实心光弹和亮起的激光。每关有 3 点生命、1 次冲刺，撑到倒计时归零即可过关。

| 操作 | 键盘 | 鼠标或触屏 |
| --- | --- | --- |
| 开始闯关 | Enter | 点击「开始闯关」 |
| 移动 | WASD 或方向键 | 按住战场拖动 |
| 冲刺 | 空格 | 点击右下角「冲刺」 |
| 单关练习 | 主菜单按 1–6 | 点击「选关练习」 |
| 查看无伤路线 | 主菜单按 V | 点击「无伤演示」 |
| 暂停、重试 | Esc、R | 在暂停菜单中选择 |
| 声音、全屏 | M、F | 主菜单右下角 |

冲刺时有 0.55 秒免伤。停下后按冲刺会沿上一次移动的方向前进。建议触屏设备横屏游玩。游戏含快速移动、闪光和爆炸效果。

## 六关的数学规则

| 首领 | 函数 | 攻击 |
| --- | --- | --- |
| 01 斜切者 | $y=kx+b$ | 改变斜率和截距，发射多束平行激光 |
| 02 弧光猎手 | $y=ax^2+c$ | 二次项系数变号，弹道开口随之翻转 |
| 03 潮汐咏者 | $y=A\sin(\omega x+\varphi)$ | 角频率翻倍，波峰间距减半 |
| 04 裂变星核 | $N=2^n$ | 每轮发射量翻倍，从 1 颗增加到 128 颗 |
| 05 双曲之眼 | $y=k/x$ | 双曲线逼近两条坐标轴，在原点留出空隙 |
| 06 终焉星环 | $y=A\sin(x^2+\varphi)$ | 两侧波形越来越密，最后叠加倍增弹环 |

| 裂变星核 | 终焉星环 |
| --- | --- |
| ![指数函数的弹环](docs/exponential.jpg) | ![复合函数的第一阶段](docs/composite.jpg) |

## 修改和构建

`index.html` 内含全部脚本、字体、配乐与音效，不依赖服务器。允许本地存储时，浏览器会在本机记录通关与无伤成绩。游戏没有联网请求。

修改 `src/` 或 `assets/` 后，在项目根目录用 Node.js 18 或更高版本执行以下命令。无需安装第三方依赖。

```sh
node plan.js
node build.js
node build.js --check
```

- `src/world.js` 计算曲线、发射时刻和碰撞。坐标原点是逻辑像素 (800, 450)，每单位 110 像素。
- `src/boss.js` 和 `src/paint.js` 用 Canvas 2D 绘制六位首领、场景与特效。
- `src/game.html` 和 `src/game.js` 处理页面、菜单、输入、声音和进度。
- `plan.js` 按每秒 240 次采样检查预设路线，验证通过后生成 `src/replay.js` 与 `work/plan/verification.json`。不改弹道或路线时可跳过。
- `build.js` 生成单文件游戏。加 `--check` 可核对源码与成品是否一致。

## 制作与素材

游戏使用 AI 辅助编程和设计。角色与弹幕由代码绘制，原创电子配乐与音效由 Sound 生成。标题字体采用 [得意黑 Smiley Sans](https://github.com/atelier-anchor/smiley-sans)，随附 [SIL Open Font License 1.1](assets/fonts/OFL.txt)。
