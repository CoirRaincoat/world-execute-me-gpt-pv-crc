"""Export per-edge contributions for the final position of sentence zero.

Run with NumPy installed. Learn's optimizer yields the full-precision weights
before each update. Only the two contribution matrices are saved, with rows
indexed by source and columns by destination. Step zero is the initial model.
"""

import importlib.util
import json
import sys
from pathlib import Path

import numpy as np


HERE = Path(__file__).resolve().parent
LEARN = HERE.parent / "Learn"
LAST_STEP = 10


def load_train():
    spec = importlib.util.spec_from_file_location("learn_train", LEARN / "train.py")
    model = importlib.util.module_from_spec(spec)
    # Keep the reference take completely read-only, including its bytecode.
    previous = sys.dont_write_bytecode
    try:
        sys.dont_write_bytecode = True
        spec.loader.exec_module(model)
    finally:
        sys.dont_write_bytecode = previous
    return model


def verify(records, trace):
    if len(records) != LAST_STEP + 1:
        raise ValueError("Expected one frame for each step from 0 to 10")
    errors = np.zeros(2)
    for i, item in enumerate(records):
        ref = trace["steps"][i]
        down, out = np.asarray(item["down"]), np.asarray(item["out"])
        if ref["step"] != i or down.shape != (16, 8) or out.shape != (8, 18):
            raise ValueError(f"Invalid step or network shape at step {i}")
        for k, (value, expected, n) in enumerate((
            (np.asarray(ref["residual1"][-1]) + down.sum(axis=0), ref["residual2"][-1], 16),
            (out.sum(axis=0), ref["logits"][-1], 8),
        )):
            # Each exported term is rounded to eight places. The reference
            # residuals and logits themselves are rounded to ten places.
            np.testing.assert_allclose(value, expected, rtol=0, atol=n * 5e-9 + 1e-10,
                                       err_msg=f"step {i}, layer {k}")
            errors[k] = max(errors[k], np.max(np.abs(value - expected)))
    return errors


def main():
    trace = json.loads((LEARN / "trace.json").read_text(encoding="utf-8"))
    model = load_train()
    if trace["vocab"] != model.VOCAB or trace["tokens"] != [model.VOCAB[t] for t in model.X[0]]:
        raise ValueError("Source token order differs from the reference take")
    records = []
    for i, weights, _, state, _, _ in model.train(steps=LAST_STEP):
        ref = trace["steps"][i]
        record = {}
        for key, src, matrix in (("down", "swiglu", "Wdown"), ("out", "hidden", "Wout")):
            x = state[src][0, -1]
            np.testing.assert_allclose(x, ref[src][-1], rtol=0, atol=5.1e-11)
            record[key] = (x[:, None] * weights[matrix]).round(8).tolist()
        records.append(record)
    payload = json.dumps(records, allow_nan=False, separators=(",", ":")) + "\n"
    down, out = verify(json.loads(payload), trace)
    (HERE / "edges.json").write_text(payload, encoding="utf-8")
    print(f"{len(records)} steps, max absolute error residual2={down:.3g}, logits={out:.3g}")


if __name__ == "__main__":
    main()
