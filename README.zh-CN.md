<h1 align="center">Summerline　夏野原</h1>

<p align="center"><em>下一班车还没来，风已经过了两趟。</em></p>

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?play"><strong>在线放映</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/Rockiez/Summerline/releases/latest">下载作品</a> &nbsp;·&nbsp;
  <a href="README.md">English</a>
</p>

<p align="center">
<a href="https://rockiez.github.io/Summerline/?play">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="gallery/summerline.jpg">
    <img src="gallery/preview.webp" alt="草坡上的红邮筒、站牌旁的空长椅、横担上的电线，和土路尽头的云。" width="100%">
  </picture>
</a>
</p>

**《夏野原》** 是一幅在浏览器里实时绘制的夏日风景。沿着同一条土路，摆了六台固定的相机。可以让它们依次放映，也可以挑一处，想待多久就待多久。

[第三镜](https://rockiez.github.io/Summerline/?shot=3) 里，电杆上贴着一张画着湖的旅行海报。把目光往右挪一点。一根深色的草穗低下头，后面那层浅色的草刚好抬起来。两层草之间的距离，只有这时候看得清。

## 沿着土路，六个机位

点一张画面，就能停在那个机位。拖动环视，滚轮或双指捏合可以凑近看。

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?shot=1"><img src="gallery/01-meadow.webp" width="49%" alt="草坡上有一只红邮筒，土路拐弯后消失在草里"></a>
  <a href="https://rockiez.github.io/Summerline/?shot=2"><img src="gallery/02-bench.webp" width="49%" alt="草丛间一把被太阳晒浅了颜色的长椅"></a>
  <br>
  <sub><a href="https://rockiez.github.io/Summerline/?shot=1">01 &nbsp; 转弯处</a> &nbsp; · &nbsp; <a href="https://rockiez.github.io/Summerline/?shot=2">02 &nbsp; 空着的长椅</a></sub>
</p>

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?shot=3"><img src="gallery/03-wind.webp" width="49%" alt="路镜旁，深色草穗斜穿过浅黄的草浪"></a>
  <a href="https://rockiez.github.io/Summerline/?shot=4"><img src="gallery/04-wires.webp" width="49%" alt="山坡上方，电缆在瓷绝缘子旁弯成一道弧线"></a>
  <br>
  <sub><a href="https://rockiez.github.io/Summerline/?shot=3">03 &nbsp; 第二阵风</a> &nbsp; · &nbsp; <a href="https://rockiez.github.io/Summerline/?shot=4">04 &nbsp; 两杆之间</a></sub>
</p>

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?shot=5"><img src="gallery/05-cloud.webp" width="49%" alt="两道车辙通向远处层层堆起的积云"></a>
  <a href="https://rockiez.github.io/Summerline/?shot=6"><img src="gallery/06-lamp.webp" width="49%" alt="亮着的路灯和几根电线划过蓝天"></a>
  <br>
  <sub><a href="https://rockiez.github.io/Summerline/?shot=5">05 &nbsp; 回去的路</a> &nbsp; · &nbsp; <a href="https://rockiez.github.io/Summerline/?shot=6">06 &nbsp; 抬头</a></sub>
</p>

按 <kbd>空格</kbd> 停止切镜，风还会继续吹。再按 <kbd>P</kbd>，草也会停下来。用 <kbd>1</kbd> 到 <kbd>6</kbd> 切换机位，<kbd>R</kbd> 回到草坡，<kbd>F</kbd> 全屏。手机上轻触画面即可唤出控制条。

## 风与颜料

<a href="gallery/Summerline.gpl"><img src="gallery/palette.svg" width="100%" alt="七笔颜色，依次取自天空、云影、土路、向阳的草、橄榄绿的草叶、长椅旁的阴影和红邮筒"></a>

这张[七色色板](gallery/Summerline.gpl)取自画面。最右边的红来自邮筒盖上的一小片阳光，旁边的墨绿来自长椅脚边的草。

近处的长叶是一条条[弯曲的窄带](src/field.js)。根扎在土里，[一阵风](src/summer.mat)沿着坡面走过，先带动叶尖。远一点，草叶合成橄榄绿和麦秆黄的短笔触。到了山脊，只剩几道横着的色块。

[积云](src/sky.js)用暖白和蓝灰一层层堆起来。[电线](src/lines.js)是细小的管状网格，转动视角时，能看见亮边沿着弯折处移动。整个场景由 Google Filament 通过 WebGL 2 实时渲染。

[保存单文件离线版](https://github.com/Rockiez/Summerline/releases/latest/download/Summerline.html) · [下载 1080p 无声短片](https://github.com/Rockiez/Summerline/releases/latest/download/Summerline.mp4) · [本地运行与构建](STUDIO.md)

---

这是一份以 [Galad 的草地渲染演示](https://x.com/im_galad/status/2137999904370802897) 为视觉参考的习作。形状、配色和运动节奏根据画面观察重建。这里的预览全部来自本项目的浏览器实录。

[代码与文档 · MIT](LICENSE) · [致谢与第三方许可](CREDITS.md)
