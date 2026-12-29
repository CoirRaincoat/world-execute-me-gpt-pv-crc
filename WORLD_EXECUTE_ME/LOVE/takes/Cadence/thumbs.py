"""Extract the player's stills from the approved shot and the assembled demo."""
from pathlib import Path
from subprocess import run

from imageio_ffmpeg import get_ffmpeg_exe


HERE = Path(__file__).resolve().parent
OUTPUT = HERE / "studies" / "player"
FPS = 60


def extract(source, frame, name, width):
    # Seek inside the preceding interval so accurate seek keeps the requested PTS.
    run([
        get_ffmpeg_exe(), "-nostdin", "-loglevel", "error", "-xerror", "-y",
        "-ss", f"{(frame - 0.25) / FPS:.8f}", "-i", str(source),
        "-map", "0:v:0", "-frames:v", "1", "-vf", f"scale={width}:-2:flags=lanczos",
        "-q:v", "2", "-update", "1", str(OUTPUT / f"{name}.jpg"),
    ], check=True)
    print(f"{name}.jpg  {source.name}  F{frame}")


if __name__ == "__main__":
    full = HERE / "LOVE-Cadence.mp4"
    if not full.is_file():
        full = HERE / "LOVE-Transit.mp4"
    OUTPUT.mkdir(parents=True, exist_ok=True)
    extract(HERE.parent / "Transit" / "Transit-shot.mp4", 213, "cover", 1920)
    for name, frame in (
        ("power", 25), ("sample", 406), ("attention", 611),
        ("instrumental", 925), ("sea", 1450),
    ):
        extract(full, frame, name, 640)
