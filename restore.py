"""Restore the LOVE archive from a private GitHub release. Requires Python 3.10+."""

import argparse
import hashlib
import json
import mmap
import os
from pathlib import Path, PureWindowsPath
import re
import struct
import subprocess
import sys
import tempfile
import zlib
from contextlib import ExitStack

ROOT = Path(__file__).resolve().parent
REPO = "CoirRaincoat/world-execute-me-love"
TAG = "love-palm11-d5"
RECORD = struct.Struct("<HII")
BLOCK = 1024 * 1024


def safe_path(root, name):
    """Reject traversal, Windows drive/stream names and redirected directories."""
    parts = name.replace("\\", "/").split("/")
    if any(p in ("", ".", "..") or p.endswith((" ", ".")) or ":" in p
           or PureWindowsPath(p).is_reserved() for p in parts):
        raise ValueError(f"Unsafe archive path: {name!r}")
    path = root.joinpath(*parts)
    if path.resolve() != path or path.is_symlink():
        raise ValueError(f"Redirected archive path: {path}")
    return path


def check(path, info):
    if not path.is_file() or path.stat().st_size != info["size"]:
        raise ValueError(f"Missing file or wrong size: {path}")
    digest = hashlib.sha256()
    with path.open("rb") as src:
        while chunk := src.read(BLOCK):
            digest.update(chunk)
    if digest.hexdigest() != info["sha256"].lower():
        raise ValueError(f"SHA-256 mismatch: {path}")


def publish(temp, target):
    # Both operations fail if another process has created the target.
    if os.name == "nt":
        os.rename(temp, target)
    else:
        os.link(temp, target)


def get_asset(info, cache, offline):
    name = info["name"]
    if not re.fullmatch(r"[\w.-]+", name):
        raise ValueError(f"Unsafe release asset name: {name!r}")
    target = safe_path(cache, name)
    if target.exists() or offline:
        check(target, info)
    else:
        print(f"Downloading {name}", flush=True)
        cache.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=cache) as folder:
            subprocess.run(["gh", "release", "download", TAG, "--repo", REPO,
                            "--pattern", name, "--dir", folder], check=True)
            temp = safe_path(Path(folder).resolve(), name)
            check(temp, info)
            publish(temp, target)
    return target


def records(info, index, assets):
    start, count = info["start"], info["count"]
    end = start + count
    if start < 0 or count < 0 or end * RECORD.size > len(index):
        raise ValueError(f"Bad index range: {info['path']}")
    total = 0
    for asset, offset, length in RECORD.iter_unpack(index[start * RECORD.size:end * RECORD.size]):
        total += length
        if asset >= len(assets) or offset + length > assets[asset]["size"] or total > info["size"]:
            raise ValueError(f"Invalid archive record: {info['path']}")
        yield asset, offset, length
    if total != info["size"]:
        raise ValueError(f"Bad reconstructed size: {info['path']}")


def restore(target, info, index, assets, get_data):
    target.parent.mkdir(parents=True, exist_ok=True)
    out = tempfile.NamedTemporaryFile(dir=target.parent, delete=False)
    temp = Path(out.name)
    try:
        digest = hashlib.sha256()
        with out:
            def write(chunk):
                out.write(chunk)
                digest.update(chunk)

            if "start" in info:
                for asset, offset, length in records(info, index, assets):
                    if length:
                        data = get_data(asset)
                        end = offset + length
                        for pos in range(offset, end, BLOCK):
                            write(data[pos:min(pos + BLOCK, end)])
            else:
                # A separate --dest receives a copy of files supplied by Git.
                with safe_path(ROOT, info["path"]).open("rb") as src:
                    while chunk := src.read(BLOCK):
                        write(chunk)
        if temp.stat().st_size != info["size"] or digest.hexdigest() != info["sha256"].lower():
            raise ValueError(f"Reconstruction failed verification: {target}")
        publish(temp, target)
    finally:
        temp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__ + " Default: restore the six standalone MP4 files.")
    parser.add_argument("--assets", type=Path, default=ROOT / ".restore-cache",
                        help="release asset cache (default: .restore-cache beside this script)")
    parser.add_argument("--dest", type=Path, default=ROOT, help="destination root (default: repository)")
    parser.add_argument("--offline", action="store_true", help="use cached assets only")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--all", action="store_true", help="restore the complete archive")
    mode.add_argument("--verify-only", action="store_true", help="check every destination file without writing or downloading")
    mode.add_argument("--path", action="append", help="restore a repository-relative path prefix (repeatable)")
    args = parser.parse_args()
    dest, cache = args.dest.resolve(), args.assets.resolve()
    manifest = json.loads((ROOT / "archive.json").read_text(encoding="utf-8-sig"))
    if (manifest["repo"], manifest["tag"]) != (REPO, TAG):
        raise ValueError("Unexpected release repository or tag")
    assets = manifest["assets"]
    if not args.verify_only:
        index = memoryview(zlib.decompress((ROOT / "archive.idx").read_bytes()))
        if len(index) % RECORD.size:
            raise ValueError("Truncated archive index")
    prefixes = tuple(p.replace("\\", "/").removeprefix("./") for p in args.path or [])
    pending, errors = [], []
    checked = 0
    for info in manifest["files"]:
        name = info["path"].replace("\\", "/")
        if prefixes:
            if not name.startswith(prefixes):
                continue
        elif not (args.all or args.verify_only):
            if "start" not in info or info.get("count") != 1 or not name.lower().endswith(".mp4"):
                continue
            (asset, offset, length), = records(info, index, assets)
            if (assets[asset]["name"] != name.split("/")[-1]
                    or offset != 0 or length != assets[asset]["size"]):
                continue
        target = safe_path(dest, name)
        if args.verify_only or target.exists() or ("start" not in info and dest == ROOT):
            try:
                check(target, info)
                checked += 1
            except (ValueError, OSError) as exc:
                errors.append(str(exc))
        else:
            pending.append((target, info))
    if errors:
        for message in errors[:20]:
            print(message, file=sys.stderr)
        raise ValueError(f"{len(errors)} failed, {checked} verified. No files changed.")
    if not checked and not pending:
        raise ValueError("No matching files")
    with ExitStack() as stack:
        buffers = {}

        def get_data(asset):
            if asset not in buffers:
                path = get_asset(assets[asset], cache, args.offline)
                src = stack.enter_context(path.open("rb"))
                buffers[asset] = stack.enter_context(mmap.mmap(src.fileno(), 0, access=mmap.ACCESS_READ))
            return buffers[asset]

        for target, info in pending:
            restore(target, info, index, assets, get_data)
    print(f"Verified {checked} existing files. Restored and verified {len(pending)} files.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, IndexError, TypeError, zlib.error,
            subprocess.CalledProcessError) as error:
        sys.exit(f"Error: {error}")
