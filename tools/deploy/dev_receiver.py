"""HTTPS deployment receiver for the dev site. Run one sync worker behind a buffering proxy."""
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile
from zipfile import BadZipFile, ZipFile

import jwt

ROOT = Path(os.environ["LCYZ_PREVIEW_ROOT"])
ISSUER = "https://token.actions.githubusercontent.com"
ENDPOINT = "https://lcyz.jiahaomax.com/__deploy/dev"
REPO = "XuehaiWang/Liaochengyizhong3D"
REF = "refs/heads/dev"
KEYS = jwt.PyJWKClient(ISSUER + "/.well-known/jwks", timeout=10)
LIMIT = 128 * 1024 * 1024
CURRENT = ROOT / "current"
PREVIOUS = ROOT / "previous"


def authorize(header, digest):
    if not header.startswith("Bearer ") or not re.fullmatch("[0-9a-f]{64}", digest):
        raise PermissionError
    token = header[7:]
    key = KEYS.get_signing_key_from_jwt(token)
    claims = jwt.decode(token, key.key, algorithms=["RS256"], issuer=ISSUER,
                        audience=ENDPOINT + "/" + digest,
                        options={"require": ["exp", "iat", "nbf", "sub", "jti"]})
    expected = {
        "repository": REPO, "repository_id": "1516689862", "repository_owner_id": "127278954",
        "ref": REF, "event_name": "push", "runner_environment": "github-hosted",
        "workflow_ref": f"{REPO}/.github/workflows/check.yml@{REF}",
    }
    sha = claims.get("sha", "")
    if (not re.fullmatch("[0-9a-f]{40}", sha) or claims.get("workflow_sha") != sha
            or any(str(claims.get(k)) != v for k, v in expected.items())):
        raise PermissionError
    return {"commit": sha, "run": int(claims["run_number"]), "id": int(claims["run_id"]),
            "sha256": digest}


def unpack(archive, out):
    # Only create ordinary static files. Never apply modes or links from an uploaded ZIP.
    total = 0
    with ZipFile(archive) as bundle:
        if len(bundle.infolist()) > 4096:
            raise ValueError("Too many files")
        for entry in bundle.infolist():
            name = entry.filename
            total += entry.file_size
            target = out / name
            if (total > LIMIT or entry.is_dir() or name == "version.json"
                    or any(not part or part.startswith(".") for part in name.split("/"))
                    or "\\" in name or ":" in name or len(name) > 240
                    or target.suffix not in {".js", ".css", ".html", ".json", ".bin", ".glb",
                                             ".wasm", ".txt", ".png", ".jpg", ".webp", ".svg", ".ico"}):
                raise ValueError("Invalid website entry")
            target.parent.mkdir(parents=True, exist_ok=True)
            data = bundle.read(entry)
            old = CURRENT / name
            if old.is_file() and old.read_bytes() == data:
                # Preserve ETag and Last-Modified when a new build reuses this file.
                os.link(old, target)
            else:
                with target.open("xb") as f:
                    f.write(data)
    if not (out / "index.html").stat().st_size:
        raise ValueError("Missing entry point")
    for model in (out / "assets").glob("*/*.glb"):
        manifest = json.loads(model.with_name("manifest.json").read_bytes())
        sha = hashlib.sha256(model.read_bytes()).hexdigest()
        if manifest.get("localArtwork") or manifest["sha256"] != sha:
            raise ValueError("Invalid model")
        if "brotli" in manifest:
            compressed = manifest["brotli"]
            blob = model.with_name(f"{model.stem}.{sha[:16]}.br.bin")
            if compressed["file"] != blob.name or compressed["bytes"] != blob.stat().st_size:
                raise ValueError("Missing compressed model")


def point(link, directory):
    temp = ROOT / (link.name + ".next")
    temp.unlink(missing_ok=True)
    temp.symlink_to(directory, target_is_directory=True)
    temp.replace(link)


def publish(archive, meta):
    if CURRENT.is_symlink():
        active = json.loads((CURRENT / "version.json").read_bytes())
        if active == meta:
            return "200 OK"
        if active["id"] >= meta["id"]:
            return "409 Conflict"
    # Staging and all releases live on the same filesystem. The public path is a symlink.
    with tempfile.TemporaryDirectory(dir=ROOT, prefix=".stage-") as stage:
        ready = Path(stage) / "site"
        ready.mkdir()
        unpack(archive, ready)
        (ready / "version.json").write_text(json.dumps(meta) + "\n", encoding="utf8")
        name = "build-" + str(meta["id"])
        ready.rename(ROOT / name)
    if CURRENT.is_symlink():
        point(PREVIOUS, os.readlink(CURRENT))
    point(CURRENT, name)
    keep = {os.readlink(p) for p in (CURRENT, PREVIOUS) if p.is_symlink()}
    for path in ROOT.glob("build-*"):
        if path.name not in keep and re.fullmatch(r"build-[0-9]+", path.name) and not path.is_symlink():
            shutil.rmtree(path)
    print("Published", meta["commit"], meta["id"], flush=True)
    return "201 Created"


def receive(environ):
    if environ["REQUEST_METHOD"] != "PUT" or environ["PATH_INFO"] != "/__deploy/dev":
        return "404 Not Found"
    length = int(environ.get("CONTENT_LENGTH") or 0)
    if not 0 < length <= LIMIT:
        return "413 Content Too Large"
    digest = environ.get("HTTP_X_CONTENT_SHA256", "")
    meta = authorize(environ.get("HTTP_AUTHORIZATION", ""), digest)
    with tempfile.TemporaryFile() as archive:
        hasher = hashlib.sha256()
        while length:
            block = environ["wsgi.input"].read(min(length, 1024 * 1024))
            if not block:
                return "400 Bad Request"
            length -= len(block)
            hasher.update(block)
            archive.write(block)
        if not hmac.compare_digest(hasher.hexdigest(), digest):
            return "400 Bad Request"
        return publish(archive, meta)


def application(environ, start_response):
    try:
        status = receive(environ)
    except (PermissionError, jwt.PyJWTError) as exc:
        print("Authorization rejected:", type(exc).__name__, file=sys.stderr)
        status = "403 Forbidden"
    except (BadZipFile, ValueError, KeyError, FileExistsError, FileNotFoundError) as exc:
        print("Bundle rejected:", type(exc).__name__, file=sys.stderr)
        status = "400 Bad Request"
    start_response(status, [("Content-Type", "text/plain"), ("Cache-Control", "no-store")])
    return [(status + "\n").encode()]
