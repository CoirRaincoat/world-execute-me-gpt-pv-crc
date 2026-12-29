# world.execute(me);　·　LOVE

![LOVE 片头](WORLD_EXECUTE_ME/LOVE/takes/Legato/studies/player/cover.jpg)

一个 AI 想把自己从程序里抹掉。写入被拒绝之后，留下的那一位数字穿过彩窗，最终成为 `world.execute(me);` 的参数。

**[观看或下载原片](https://github.com/CoirRaincoat/world-execute-me-love/releases/tag/love-palm11-d5)**　·　[制作约束](WORLD_EXECUTE_ME/LOVE/AGENTS.md)　·　[制作建议](WORLD_EXECUTE_ME/LOVE/制作建议.md)　·　[复盘](WORLD_EXECUTE_ME/LOVE/本轮制作复盘.md)

| 版本 | 进度 | 直达 MP4 |
| --- | --- | --- |
| [Palm11](WORLD_EXECUTE_ME/LOVE/takes/Palm11/README.md) | 当前无字幕主片，133.68 秒，1080p60 | [主片](https://github.com/CoirRaincoat/world-execute-me-love/releases/download/love-palm11-d5/LOVE-Palm11-extended.mp4) · [续段](https://github.com/CoirRaincoat/world-execute-me-love/releases/download/love-palm11-d5/LOVE-Palm11-next.mp4) · [指尖托光](https://github.com/CoirRaincoat/world-execute-me-love/releases/download/love-palm11-d5/LOVE-Palm11.mp4) |
| [D5《追光》](WORLD_EXECUTE_ME/LOVE/takes/Clerestory/shot.md) | 教堂段试片，17.2 秒，含两秒衔接，未并入 Palm11 | [D5](https://github.com/CoirRaincoat/world-execute-me-love/releases/download/love-palm11-d5/LOVE-Clerestory.mp4) · [D4 对照](https://github.com/CoirRaincoat/world-execute-me-love/releases/download/love-palm11-d5/LOVE-Lumen.mp4) |
| [《晚一圈的你》](WORLD_EXECUTE_ME/film/README.md) | 早期独立整曲作品 | [整曲](https://github.com/CoirRaincoat/world-execute-me-love/releases/download/love-palm11-d5/World_Execute_Me.mp4) |

## 在本地打开

仅观看时，登录有权限的 GitHub 账号，点上表链接即可。下载工程时，在有 Git、Python 3.10+、已登录 GitHub CLI 的环境运行以下命令。

```powershell
gh repo clone CoirRaincoat/world-execute-me-love
cd world-execute-me-love
python restore.py
```

默认恢复六支独立视频。用浏览器打开 [主片播放器](WORLD_EXECUTE_ME/LOVE/index.html) 或 [D4 与 D5 同拍对照](WORLD_EXECUTE_ME/LOVE/takes/Clerestory/compare.html)。查看历史分镜、使用旧版链接或重建工程时，先还原全部文件。

```powershell
python restore.py --all
python restore.py --verify-only
```

- 全量还原共 7,020 个工程文件，约 25 GiB。包括原画、时间轴、原始音轨、源代码、各版视频、审片材料和剪辑分段。另需约 7.5 GiB 的下载缓存空间，建议预留 35 GiB。
- 还原脚本使用 Python 标准库，按需下载到 `.restore-cache`，按 SHA-256 校验。文件已存在且与归档一致时跳过，内容不同则停止。已有修改时可用 `--dest ../love-restored` 还原到其他目录。
- 已手动下载所有附件时，运行 `python restore.py --offline --assets "附件目录" --all`。可用 `--path WORLD_EXECUTE_ME/LOVE/takes/Clerestory/` 只取指定路径。单独还原目录不会自动补齐跨版本渲染依赖。
- Git 保存源码、原画、制作记录和播放器所需图片。私有 Release 提供六支独立 MP4 和 48 个媒体分卷。重复的视频帧和音频包只保存一次。请将 [清单](archive.json)、`archive.idx`、[还原脚本](restore.py) 与同一版本的附件配合使用。分卷无需单独解压。
- 归档排除 Python 字节码、编译目标文件和编码日志。八份记录中的个人 Windows 用户目录已替换为 `USER`。本机虚拟环境、工具链和工程外参考片未打包。

## 制作环境

原工程使用 Windows、Node.js 24 和 Python 3.12。原画及生成记录在 [DragonCel](WORLD_EXECUTE_ME/LOVE/studies/DragonCel)，基础绘制逻辑在 [LOVE/src](WORLD_EXECUTE_ME/LOVE/src)，各镜头的实现与复现步骤在 [takes](WORLD_EXECUTE_ME/LOVE/takes)。保留相邻版本和 `film/assets` 的相对位置。播放成片无需安装绘制依赖。

在全量还原后的仓库根目录可按原环境准备依赖，再参照相应镜头的制作记录执行。个别审片脚本还会使用本地 Edge、Windows 字体或原机器的工具路径。

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-render.txt
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100 pngjs@7.0.0 playwright@1.62.1
```

仅供本私有工程创作与存档。音乐及第三方素材的权利归各自权利人所有。
