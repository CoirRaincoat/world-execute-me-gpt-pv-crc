"""All frame ranges are absolute and end-exclusive on the Iris timeline."""
from pathlib import Path
from fractions import Fraction
import json

HERE = Path(__file__).resolve().parent
WEAVE = HERE.parent / 'Weave' / 'Weave-shot.mp4'
IRIS = HERE.parent / 'Iris' / 'Iris-focus.mp4'
BASE = HERE / 'Weave-extended.mp4'
SHOT = OUT = HERE / 'Parallax-shot.mp4'
SHOT_START, JOIN, SHOT_END = 810, 1180, 1357
FRAMES = SHOT_END - SHOT_START
CUTS = [904, 934, 990, 1045, 1075, 1105, 1126, 1180, 1240, 1300]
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
