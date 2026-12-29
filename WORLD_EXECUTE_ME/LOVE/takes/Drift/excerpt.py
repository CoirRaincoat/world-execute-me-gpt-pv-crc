"""The existing Suspension excerpt is the entire source, including both handles."""
from pathlib import Path
from fractions import Fraction
import json

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / 'Suspension' / 'Suspension-shot.mp4'
SHOT = OUT = HERE / 'Drift-shot.mp4'
SHOT_START, SHOT_END = 810, 1180
FRAMES = SHOT_END - SHOT_START
CUTS = [ 904, 934, 990, 1045, 1075, 1105, 1126]
FPS, TICKS = 60, 256
TB = Fraction(1, FPS * TICKS)
DURATION = Fraction(FRAMES, FPS)

def segments():
    cache = HERE / 'cache'
    assert json.loads((cache / 'cuts.json').read_text()) == CUTS
    for start, end in zip(CUTS, CUTS[1:]):
        yield start, end, cache / f'{start}.mp4'
