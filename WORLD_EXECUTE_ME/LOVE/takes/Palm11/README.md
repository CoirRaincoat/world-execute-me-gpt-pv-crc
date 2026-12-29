# 托光 · 11

[无字幕合并版](LOVE-Palm11-extended.mp4)　[续段](LOVE-Palm11-next.mp4)　[指尖托光](LOVE-Palm11.mp4)　[项目播放器](../../index.html)

已并入无字幕 Demo。合并版共 8021 帧，02:13.68。续段从总时间轴的第 5191 帧开始，共 2830 帧，00:47.17。两版均在 1920 × 1080、60 fps 下保留原速音轨。[旧播放器](../../index-palm09.html)和[上一版合并片](../Palm09/LOVE-Palm09-extended.mp4)保留供同拍比较。

以下镜头时间相对 13.17 秒短片。沿用[已确认的背影立绘](../../studies/DragonCel/P-ink-v1.png)和原手势，未重画人物。[立绘生成记录](../../studies/DragonCel/P-ink-v1-prompt.json)随原稿保存。[上一版试片](../Palm10/LOVE-Palm10.mp4) · [同拍对照，左 10 右 11](studies/compare.jpg)

## 镜头

- 4.18–5.76 秒。只读位的心形和挂链共用锚点。从耳坠一路退到背影，不切侧脸，不用发束遮挡。特写里的链节和切面用矢量线补清晰度，退远时回到立绘原有的线条。
- 5.76–6.78 秒。红光经过掌上，照出短暂的反光，在左侧从底部写出 I。字母的落笔坐标来自当帧的光点。
- 6.78–9.33 秒。人物倾角固定，沿一个方向缓慢拉远。星轨转过前景，远处日轮转入日食，指缘短暂挡住光核。光从掌心传到地平线。8.82–9.33 秒，机位和人物停住，轨道与写入继续。
- 9.33 秒以后。数值回滚，斜线牵引镜头进入裂隙。10.683 秒起到片尾直接复用上一稿的 149 帧报错画面。

## 审片记录

独立理解和美术初看确认了心坠、离掌、绕行、接触和拒写的因果。两位都指出最初的字形和光点之间有空隙，缩小后接触像悬停。修改[起笔](studies/link.jpg)和[指缘反光](studies/contact.jpg)后，两位均复核了新编码抽帧。另对两版运动作相邻帧差分与画面复查。主要依据为[成片解码抽帧](studies/proof.jpg)、原速单独核听与数值检查，未实时同步联看。静止手势由镜头和局部照明支撑，没有新增肢体动画。

[解码与同步](verification.json) · [逐帧和原声对照](comparison.json) · [固定姿态与接触校验](pose-verification.json)

## 合并记录

合并版保留 Palm09 开头 7476 帧，续段保留开头 2285 帧。两版从同一关键帧开始接入短片第 245 帧到第 789 帧，含已确认的 ASCII 报错和结尾光标。视频与 AAC 音频均未重编码。已核验画面包、音轨、接缝与播放器跳转。[合并版校验](verification-extended.json) · [续段校验](verification-next.json)

## 在本目录重建

```powershell
$py = (Resolve-Path '../../../../.venv/Scripts/python.exe').Path
$ff = & $py -c "import imageio_ffmpeg as m; print(m.get_ffmpeg_exe())"
$env:PV_WORKERS = '6'
node checkpose.cjs | Set-Content -Encoding utf8 pose-verification.json
node render.cjs $ff batch
& $py -B assemble.py
& $py -B compare_cut.py
& $py -B proof.py
& $py -B extend.py
node verify-player.cjs
```
