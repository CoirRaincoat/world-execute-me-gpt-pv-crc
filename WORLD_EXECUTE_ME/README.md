# 晚一圈的你　/　ONE TURN BEHIND

Mili《world.execute(me);》整曲 PV 概念提案。解压后直接打开 `index.html`，保留旁边的 `preview.mp4` 和 `frames` 文件夹。提案可离线浏览，参考链接需要联网。

- 页面顶端展示 **30 秒无声动态分镜**。六幅画面可点击跳转。视频为 1920 × 1080，30 fps，共 900 帧。
- 下方九段表格是 **约 3 分 32 秒的整曲规划**。仅供排镜，时间尚未针对目标录音校准。纸面投影和沿轴穿越长廊等镜头仍在规划中。
- `src/plotter.js` 按时间计算样片画面。`pair` 负责应答与赴约，`rose` 负责花纹合舞，`reveal` 负责侧转。样片用二维画布投影各层玻璃盘。正式制作时可将各层轨迹移到三维场景。
- `src/render.cjs` 输出高码率样片和六张关键帧。分享包中已附轻量播放版，未包含音乐、歌词、第三方代码库或高码率母版。

## 重新渲染样片

浏览提案无需安装依赖。修改动画后重新导出时，需要 Node.js、@napi-rs/canvas 和带 libx264 的 FFmpeg。以下命令在本目录运行，使用 Node.js 24 与 Windows 的 Georgia、Consolas 字体测试。第二条命令会重写母版和关键帧，第三条命令会重写网页播放版。

```sh
npm install --no-save @napi-rs/canvas@0.1.100
node src/render.cjs
ffmpeg -y -i one-turn-behind.mp4 -an -c:v libx264 -crf 21 -preset slow -threads 10 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart preview.mp4
```

若 FFmpeg 不在 PATH 中，可给 `node src/render.cjs` 追加可执行文件的完整路径，并在最后一条命令中用完整路径调用 FFmpeg。
