# C1　副歌的两次送出

范围限于 V10 第 1772–2108 帧。只改副歌开头的头颈、两次送出动作与本段光点，保留原片的镜头、音轨位置、两个抵达拍、头饰和正侧面衔接。对照文件使用同一乐句。V10 不写回。

这次想让人先看见她收住一次光，试着从指尖弹出。第一次的光仍留在原来那一侧。第二次她让另一只手松开，压低重心，带动胸肩和近手把光送得更远，停在原地等它抵达。前接耳坠，后接三层玻璃侧转，第二次结束后交还 V10 初始的出画状态。

技术试验以手腕轨迹反求两节手臂位置，将指尖的实际落点和发光位置绑定。远手、胸背、头颈、耳坠采用不同的动作时序。星云改用软晕和少量色块，不留颗粒群。

## 看片

- [同拍对照](compare.mp4)　上为 V10，下为本段动作试验。以 60 fps 导出。使用同一条工程原音，末尾用短淡出收束截取的乐句。
- [高清试片](C1.mp4)　[手机试片](phone.mp4)
- 本段局部第 178–189 帧，深色剪影收住光再松指。第 259–276 帧，白衣先承接，再前送。动作计算中光点中心和近手食指分别重合 12 帧和 18 帧。数值只说明接触时长，不代表动作已经自然。
- 盲审首轮可识别两次动作差异。针对侧脸僵直和双手重叠，复剪以颈后为支点错开下巴与耳坠摆动，降低远手，扩大两手的负空间。首尾帧与 V10 绘制结果对照，前两帧单通道最大差 2/255，后两帧相同。
- C2 侧转、C3 收手和其余段落都未改。此试验仍是侧面矢量动作，无三维转身模型。

## 在本机重画

使用工程已有的 Node、@napi-rs/canvas 和 FFmpeg。于 Video_Making 目录执行。

```powershell
$env:NODE_PATH = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$ff = & '.\.venv\Scripts\python.exe' -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"
node '.\WORLD_EXECUTE_ME\LOVE\takes\C1\render.cjs' $ff
```

[gesture.cjs](gesture.cjs) 负责关节轨迹和颈部运动，[light.cjs](light.cjs) 负责简化的星云光点。[stage.cjs](stage.cjs) 从 V10 生成本目录内的临时绘制模块。请在以上源文件改动，stage 子目录在下次渲染时会重新生成。
