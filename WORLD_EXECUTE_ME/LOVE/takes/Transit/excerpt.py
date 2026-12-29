"""All frame ranges use the absolute 60 fps project clock, end exclusive."""
from pathlib import Path
from fractions import Fraction
import json

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / 'Parallax' / 'Parallax-shot.mp4'
SHOT = HERE / 'Transit-shot.mp4'
SHOT_START, SHOT_END = 810, 1357
FRAMES = SHOT_END - SHOT_START
CUTS = [904, 934, 990, 1045]
FPS, TICKS = 60, 256
TB = Fraction(1, FPS * TICKS)
DURATION = Fraction(FRAMES, FPS)
RATE = 44100
SAMPLES = RATE // FPS
MOV_OPTIONS = {'movflags': '+faststart', 'movie_timescale': str(RATE)}

def segments():
    cache = HERE / 'cache'
    assert json.loads((cache / 'cuts.json').read_text()) == CUTS
    for start, end in zip(CUTS, CUTS[1:]):
        yield start, end, cache / f'{start}.mp4'
