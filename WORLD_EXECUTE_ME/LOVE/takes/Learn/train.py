"""Train a tiny word-level causal attention model and export the measured shots.

Run python train.py with NumPy. The only output file is the sibling trace.json.

steps[i] is measured after i updates. Each batch has 21 four-word sentences.
The input contains BOS and the first three words, aligned to all four targets.
The camera follows the last prediction of sentence 0. Its p, rank, loss and
error are target probability, one-based rank, -log(p) and the logit gradient
for that token only. trainLoss and grad use all 84 positions. weights is Wv
before the next AdamW update. delta adds to it to make the next step's Wv.
For the final frame no update is applied. Array values are rounded to ten
decimal places for display, while model.parameters retains full precision.

heads stores the actual attention maps. attention is their mean for display.
The caller supplies the prompt one word at a time. Greedy decoding selects
the final continuation. This single example illustrates the mechanism.
"""

import json
from pathlib import Path

import numpy as np


CORPUS = (
    "I still miss you",
    "I still love you",
    "I still hear you",
    "I still see you",
    "I can see you",
    "I can find you",
    "I can help you",
    "I often miss home",
    "I often call home",
    "I often visit home",
    "We still hear you",
    "We still miss you",
    "We still love you",
    "We can hear you",
    "We can see you",
    "We can help you",
    "We often miss home",
    "We often call home",
    "We often visit home",
    "We sometimes hear rain",
    "We sometimes see rain",
)
PROMPT = "I can hear"
BOS = "<bos>"
VOCAB = list(dict.fromkeys([BOS, *" ".join(CORPUS).split()]))
INDEX = {word: i for i, word in enumerate(VOCAB)}
DATA = np.array([[INDEX[t] for t in [BOS, *s.split()]] for s in CORPUS])
X, Y = DATA[:, :-1], DATA[:, 1:]
TEST = np.array([[INDEX[t] for t in [BOS, *PROMPT.split()]]])
T, D, HEADS, FF = X.shape[1], 8, 2, 16
DH = D // HEADS
# Picked from a seed sweep for a visible home/you reversal in this demonstration.
SEED, STEPS, LR, DECAY = 1876, 50, 0.015, 0.01
RMS_EPS = 1e-6
ROPE_BASE = 10_000.0


def initialize(seed):
    rng = np.random.default_rng(seed)
    sizes = {"E": (len(VOCAB), D), "Wq": (D, D), "Wk": (D, D), "Wv": (D, D),
             "Wo": (D, D), "Wgate": (D, FF), "Wup": (D, FF),
             "Wdown": (FF, D), "Wout": (D, len(VOCAB))}
    w = {k: rng.standard_normal(shape) / np.sqrt(D if k == "E" else shape[0])
         for k, shape in sizes.items()}
    w.update({k: np.ones(D) for k in ("rms1", "rms2", "rms3")})
    return w


def softmax(x):
    exp = np.exp(x - x.max(axis=-1, keepdims=True))
    return exp / exp.sum(axis=-1, keepdims=True)


def rms(x):
    return np.sqrt((x * x).mean(axis=-1, keepdims=True) + RMS_EPS)


def rms_backward(x, scale, grad):
    denom = rms(x)
    xhat, scaled = x / denom, grad * scale
    dx = (scaled - xhat * (scaled * xhat).mean(axis=-1, keepdims=True)) / denom
    return dx, (grad * xhat).sum(axis=(0, 1))


def split(x):
    return x.reshape(*x.shape[:2], HEADS, DH).swapaxes(1, 2)


def merge(x):
    return x.swapaxes(1, 2).reshape(x.shape[0], x.shape[2], D)


def rotate(x, offset=0, inverse=False):
    freq = ROPE_BASE ** (-np.arange(0, DH, 2) / DH)
    angle = np.outer(np.arange(offset, offset + x.shape[2]), freq)
    c, s = np.cos(angle), np.sin(-angle if inverse else angle)
    u, v = x[..., ::2], x[..., 1::2]
    return np.stack((u * c - v * s, u * s + v * c), axis=-1).reshape(x.shape)


def forward(w, ids, cache=None):
    x = w["E"][ids]
    xn = x / rms(x) * w["rms1"]
    q0, k0, v = (split(xn @ w[n]) for n in ("Wq", "Wk", "Wv"))
    offset = 0 if cache is None else cache[0].shape[2]
    q, k = rotate(q0, offset), rotate(k0, offset)
    if cache is not None:
        k, v = np.concatenate([cache[0], k], axis=2), np.concatenate([cache[1], v], axis=2)
    scores = q @ k.swapaxes(-1, -2) / np.sqrt(DH)
    future = np.triu(np.ones(scores.shape[-2:], dtype=bool), k=1 + offset)
    a = softmax(np.where(future, -np.inf, scores))
    context = merge(a @ v)
    y = x + context @ w["Wo"]
    yn = y / rms(y) * w["rms2"]
    gate, up = yn @ w["Wgate"], yn @ w["Wup"]
    sigmoid = 1 / (1 + np.exp(-gate))
    swiglu = gate * sigmoid * up
    z = y + swiglu @ w["Wdown"]
    h = z / rms(z) * w["rms3"]
    logits = h @ w["Wout"]
    return dict(embedding=x, norm1=xn, qRaw=merge(q0), kRaw=merge(k0),
                q=merge(q), k=merge(k), v=merge(v), attention=a.mean(axis=1),
                heads=a, context=context, residual1=y, norm2=yn, gate=gate, up=up,
                swiglu=swiglu, residual2=z, hidden=h, logits=logits, probs=softmax(logits))


def objective(w, gradients=True):
    f = forward(w, X)
    p = f["probs"]
    correct = np.take_along_axis(p, Y[..., None], axis=-1)
    loss = -np.log(correct).mean()
    if not gradients:
        return loss
    g = {}

    def back_linear(name, inputs, derivatives):
        g[name] = (inputs.swapaxes(-1, -2) @ derivatives).sum(axis=0)
        return derivatives @ w[name].T

    dlogits = p.copy()
    np.put_along_axis(dlogits, Y[..., None], correct - 1, axis=-1)
    dh = back_linear("Wout", f["hidden"], dlogits / Y.size)
    dz, g["rms3"] = rms_backward(f["residual2"], w["rms3"], dh)
    dswi = back_linear("Wdown", f["swiglu"], dz)
    gate = f["gate"]
    sig = 1 / (1 + np.exp(-gate))
    dgate = dswi * f["up"] * sig * (1 + gate * (1 - sig))
    dup = dswi * gate * sig
    dyn = (back_linear("Wgate", f["norm2"], dgate)
           + back_linear("Wup", f["norm2"], dup))
    dy, g["rms2"] = rms_backward(f["residual1"], w["rms2"], dyn)
    dy += dz
    dc = split(back_linear("Wo", f["context"], dy))
    q, k, v = (split(f[n]) for n in ("q", "k", "v"))
    a = f["heads"]
    dv = a.swapaxes(-1, -2) @ dc
    da = dc @ v.swapaxes(-1, -2)
    ds = a * (da - (da * a).sum(axis=-1, keepdims=True)) / np.sqrt(DH)
    dq = rotate(ds @ k, inverse=True)
    dk = rotate(ds.swapaxes(-1, -2) @ q, inverse=True)
    dxn = (back_linear("Wq", f["norm1"], merge(dq))
           + back_linear("Wk", f["norm1"], merge(dk))
           + back_linear("Wv", f["norm1"], merge(dv)))
    dx, g["rms1"] = rms_backward(f["embedding"], w["rms1"], dxn)
    g["E"] = np.zeros_like(w["E"])
    np.add.at(g["E"], X, dx + dy)
    return loss, f, g


def train(seed=SEED, steps=STEPS, lr=LR):
    w = initialize(seed)
    first = {n: np.zeros_like(t) for n, t in w.items()}
    second = {n: np.zeros_like(t) for n, t in w.items()}
    for i in range(steps + 1):
        loss, f, g = objective(w)
        delta = {n: np.zeros_like(t) for n, t in w.items()}
        if i < steps:
            for n in w:
                first[n] = 0.9 * first[n] + 0.1 * g[n]
                second[n] = 0.999 * second[n] + 0.001 * g[n] ** 2
                m = first[n] / (1 - 0.9 ** (i + 1))
                v = second[n] / (1 - 0.999 ** (i + 1))
                decay = DECAY if w[n].ndim == 2 else 0
                delta[n] = -lr * (m / (np.sqrt(v) + 1e-8) + decay * w[n])
        yield i, w, loss, f, g, delta
        w = {n: t + delta[n] for n, t in w.items()}


def check_gradients(w):
    """Check every element against the two-sided numerical derivative."""
    _, _, g = objective(w)
    epsilon = 1e-5
    errors = {}
    for name, tensor in w.items():
        numeric = np.empty_like(tensor)
        for pos in np.ndindex(tensor.shape):
            original = tensor[pos]
            tensor[pos] = original + epsilon
            pos_loss = objective(w, False)
            tensor[pos] = original - epsilon
            neg_loss = objective(w, False)
            tensor[pos] = original
            numeric[pos] = (pos_loss - neg_loss) / (2 * epsilon)
        np.testing.assert_allclose(numeric, g[name], rtol=1e-5, atol=1e-8)
        errors[name] = float(np.max(np.abs(numeric - g[name])))
    return errors


def snapshot(f):
    p = f["probs"][0, -1]
    order = np.argsort(-p)
    frame = {n: t[0].round(10).tolist() for n, t in f.items() if n != "probs"}
    frame.update(guess=VOCAB[order[0]],
                 candidates=[dict(word=VOCAB[j], p=float(p[j])) for j in order])
    return frame


def infer(w):
    """Ingest one input at a time. Compare cached outputs to full causal passes."""
    cache = None
    prefixes = []
    for t in range(1, TEST.shape[1] + 1):
        row = forward(w, TEST[:, t - 1:t], cache)
        cache = split(row["k"]), split(row["v"])
        full = forward(w, TEST[:, :t])
        for n in full:
            ref = full[n] if n in ("k", "v") else full[n][..., -1:, :]
            np.testing.assert_allclose(row[n], ref, atol=1e-12, rtol=1e-12)
        state = snapshot(full)
        state.update(tokens=[VOCAB[i] for i in TEST[0, :t]], cacheLength=t,
                     p=state["candidates"][0]["p"])
        prefixes.append(state)
    return dict(prefixes[-1], prefixes=prefixes)


def export():
    assert not any(s.startswith(PROMPT + " ") for s in CORPUS)
    target = int(Y[0, -1])
    frames = []
    for i, w, loss, f, g, delta in train():
        p = f["probs"][0, -1]
        frame = snapshot(f)
        frame.update(step=i, trainLoss=float(loss), loss=float(-np.log(p[target])),
                     p=float(p[target]), rank=1 + int((p > p[target]).sum()),
                     correct=frame["guess"] == VOCAB[target],
                     E=w["E"].round(10).tolist(),
                     weights=w["Wv"].round(10).tolist(), grad=g["Wv"].round(10).tolist(),
                     delta=delta["Wv"].round(10).tolist(),
                     error=(p - np.eye(len(VOCAB))[target]).round(10).tolist())
        frames.append(frame)
    inference = infer(w)
    for t in range(1, T):
        partial = forward(w, X[:, :t])
        np.testing.assert_allclose(partial["probs"], f["probs"][:, :t], atol=1e-12)
    result = dict(vocab=VOCAB, tokens=[VOCAB[j] for j in X[0]], target=VOCAB[target],
                  steps=frames, inference=inference, corpus=CORPUS,
                  model=dict(dim=D, heads=HEADS, headDim=DH, ffDim=FF, context=T,
                             parameterCount=sum(t.size for t in w.values()),
                             ropeBase=ROPE_BASE, rmsEps=RMS_EPS, activation="SwiGLU",
                             seed=SEED, optimizer="AdamW", lr=LR, weightDecay=DECAY,
                             weightName="Wv", parameters={n: t.tolist() for n, t in w.items()}),
                  gradientMaxAbsError=check_gradients(initialize(SEED)))
    Path(__file__).with_name("trace.json").write_text(
        json.dumps(result, allow_nan=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("max gradient error", max(result["gradientMaxAbsError"].values()))
    for frame in frames:
        print(frame["step"], frame["guess"], frame["rank"], round(frame["p"], 5),
              round(frame["trainLoss"], 5))
    print(PROMPT, inference["guess"], inference["p"])


if __name__ == "__main__":
    export()
