# LOVE · TRACE

观众以为只要缩短距离就能把心跳送到。她先在坐标中寻找对方，尝试用电和时间连接两个端点，再把同一颗心送入三个模拟世界。镜头转到侧面，屏幕上的重合露出深度差。只要间距还在，她就会再次运行模拟。

V10 的前两卷连接 Coast 副歌。保留两个 strange 的停顿和尾音后的惯性，代码沿着点、弦、接点、时间刻度和镜面移动。每卷沿用 886 帧、60 fps 的原拍位。

## 看片

- [完整小样](LOVE-Trace.mp4)　[手机预览](LOVE-Trace-mobile.mp4)　[16 格分镜图](storyboard.jpg)
- [上下同拍对比](compare.mp4) 上方 A 是 V10 前两卷加 Coast 副歌，下方 B 是这次的代码动效版。两幅共用同一条原音。
- [单独看副歌](LOVE-Trace-chorus.mp4)　[副歌手机预览](LOVE-Trace-chorus-mobile.mp4)　[末句加一拍剪辑余量](LOVE-Trace-carry.mp4)

## 演出

| 片内时间 | 画面里的代码 |
| --- | --- |
| 0.00–14.77 秒 | `me.find(you)` 进入点阵，沿圆周变成轨道。切线预测下一点，误差在采样后更新。每次折半，几何标记留在原处，拉近仍能看见 `gap > 0`。 |
| 14.77–29.53 秒 | 指令接通开关并改变供能方式。时间索引随历盘换格，`me` 和 `you` 在两个年代分开，接着进入同一条 `heart = join(me, you)`。 |
| 29.53–44.30 秒 | 三次发送分别走弧线、摆锤与反射路径。正面投影相同，侧转才看见 Z 轴不同，最后两点分别位于 474 与 522。两次退镜写出循环条件，模拟语句沿水面退向消失点，直到镜头越过原出点。 |

画面里的短句是用于叙事的伪代码，数字和位置由绘制程序按对应镜头的状态算出。片内行号用于标记语句，不对应工程源码的行号。三个分卷分别由不同智能体制作，统一使用 [type.cjs](type.cjs) 的字体、分色、行号和光标。可修改 [a.cjs](a.cjs)、[b.cjs](b.cjs)、[c.cjs](c.cjs) 调整动效。

## 复核

独立审片智能体先看导出片，再分段核听原音。初版过发饰特写时换回旧花结，已在本目录的 [gallery.cjs](gallery.cjs) 修正离屏画布的发饰。复查第 2522–2523 帧及后续退镜，六结保持一致。落日代码加深了局部反差，水面循环字也已放大。三行循环按顺序打出，完整同屏约三分之一秒，随后由水面再现调用。原声与画面分别检查。

## 重画

使用项目原有依赖，在 Video_Making 目录执行。输出只写入当前试剪目录。需要保留 LOVE 工程中的 V10、C1-silhouette、Coast 及原有素材。预览抽帧示例的帧号是各卷从零开始的局部帧号。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$ff = & '.\.venv\Scripts\python.exe' -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node '.\WORLD_EXECUTE_ME\LOVE\takes\Trace\stage.cjs' c 105,308,420,604,750,858 review 480 3
node '.\WORLD_EXECUTE_ME\LOVE\takes\Trace\render.cjs' $ff all
```
