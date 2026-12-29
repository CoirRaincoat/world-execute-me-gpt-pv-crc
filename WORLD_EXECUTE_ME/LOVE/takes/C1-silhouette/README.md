# 副歌 · 隔着一线

V10 独立试剪。主改副歌前 337 帧。原来两处伸手和光线触指全部撤掉，三层投影与第四层回望也不再绘制那套手臂和躯干。其余段落保留 V10。

观众先看到光从耳坠出发，以为它可以抵达远处的蓝光。让摆锤与水面先后改变光经过的路线。光在正面重合，摄影机侧转，三次落点实际处于不同的玻璃层。信号回到耳坠，月弧消失，角色仍在第四层玻璃里面。

人物沿用 V10 的原始无表情侧影，整幅等比绘制。前接心形耳坠，后接三层投影。动作留给光的折返、耳坠的摆动和镜头停顿。第一次从月下出发，第二次让耳坠摆过最低点，第三次让光在水面反弹。

## 查看文件

- [副歌整段](LOVE-silhouette.mp4) 和 [手机预览](LOVE-silhouette-mobile.mp4) 共 886 帧，60 fps。
- [单看开头](LOVE-silhouette-C1.mp4) 共 337 帧，60 fps。
- [上下同拍对照](compare.mp4) 上方是 V10 原副歌，下方是本次剪辑。两版共用同一份带声音轨。
- [十二格分镜](sheet.jpg) 从本次副歌视频抽取。

## 制作记录

沿用项目原音与拍位。V10 的侧脸按等比缩放绘制。日食镜头里耳坠先晃过最低点，光带着摆动惯性离开，坠子里的落日成为下一镜。三幅画面绕各自的落点展开，三层的实质距离在玻璃侧转中显现。结尾的光沿发饰回到耳坠。

首轮独立抽帧检查发现摆到最右的耳坠短暂出框，三幅并排时投影透视压窄了脸。复剪给摆锤保留边距，并让各层绕竖轴转向镜头，保持三个红光落点与玻璃上的位置一致。角色相关绘制只引用 V10 的 dragon.cjs，不依赖手臂与躯干动作模块。

## 本机重画

从 Video_Making 目录执行，结果只写入本试剪目录。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$ff = & '.\.venv\Scripts\python.exe' -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node '.\WORLD_EXECUTE_ME\LOVE\takes\C1-silhouette\render.cjs' $ff all
```
