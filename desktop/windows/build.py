# SPDX-FileCopyrightText: 2026 ceniLuis1790
# SPDX-License-Identifier: MIT

"""Rebuild Desktop on Linux x86-64. No administrator access, npm, or code signing."""
import argparse
import hashlib
import json
from pathlib import Path
import platform
import re
import shutil
import stat
import struct
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
VERSION = "0.1.0-preview.1"
NUMERIC = "0.1.0.1"
BASE = "EmpireAbat-Core-Desktop-" + VERSION + "-win-x64"
NODE = "node-v24.24.0-win-x64"
NODE_ZIP = "97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc"
NODE_EXE = "48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e"
NODE_LICENSE = "64baf6633cdbe45fcb8c0cabcb9c278b325b1ff1f828b51481d4e4e2b4c8c7c6"
INPUTS = (
    "desktop/library.js", "desktop/server.js", "desktop/start.js", "desktop/storage.js",
    "desktop/ui/index.html", "desktop/ui/study.js", "desktop/ui/study.css",
    "desktop/example/lesson.json", "src/files.js", "src/server.js", "examples/site/Буквы-Ӏ.json",
)
EPOCH = "946684800"
GCC = "x86_64-w64-mingw32-gcc-posix"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def trusted_file(path):
    require(path.is_file() and path.resolve() == path and path.stat().st_nlink == 1, "Unsafe input " + str(path))
    return path


def source(relative):
    data = trusted_file(ROOT / relative).read_bytes()
    require(b"\x00" not in data and b"\r" not in data and data.decode("utf-8"), "Expected UTF-8 " + relative)
    return data


def fetch(url, cache, name, digest, offline):
    target = cache / name
    if not target.exists():
        require(not offline, "Missing offline input " + name)
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            part = Path(tmp) / "download"
            subprocess.run(["/usr/bin/curl", "-q", "--proto", "=https", "--fail", "--silent", "--show-error",
                            "--retry", "3", "--max-time", "300", "--output", part, url], check=True)
            require(sha(part) == digest, "Unexpected download " + name)
            part.replace(target)
    require(sha(trusted_file(target)) == digest, "Incorrect SHA-256 for " + name)
    return target


def toolchain(args, work):
    prefix = work / "tools"
    entries = json.loads(source("desktop/windows/toolchain.json"))
    for entry in entries:
        name, file = entry["name"], entry["file"]
        require(re.fullmatch(r"[a-z0-9-]+", name) and
                re.fullmatch(r"pool/main/[a-z0-9+.-]+/[a-z0-9+.-]+/[a-zA-Z0-9_+.~-]+\.deb", file)
                and ".." not in file, "Unexpected package path")
        deb = fetch("https://deb.debian.org/debian/" + file, args.cache, name + ".deb", entry["sha256"], args.offline)
        subprocess.run(["/usr/bin/dpkg-deb", "--extract", deb, prefix], check=True)
    return prefix / "usr"


def runtime(args, stage):
    archive = fetch("https://nodejs.org/dist/v24.24.0/" + NODE + ".zip", args.cache, NODE + ".zip",
                    NODE_ZIP, args.offline)
    with zipfile.ZipFile(archive) as z:
        for item, name, digest in (("node.exe", "runtime/node.exe", NODE_EXE), ("LICENSE", "notices/Node.txt", NODE_LICENSE)):
            dest = stage / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            with z.open(NODE + "/" + item) as origin, dest.open("xb") as out:
                shutil.copyfileobj(origin, out)
            require(sha(dest) == digest, "Incorrect runtime member " + item)


def icon(path):
    # The two tilted lesson cards and four-point star from the original Desktop UI.
    def pixel(x, y):
        dx, dy = x - 24, y - 20
        a, b = 0.985 * dx + 0.174 * dy, 0.985 * dy - 0.174 * dx
        if abs(a) < 9 and abs(b) < 9 and abs(a) * abs(b) + abs(a) + abs(b) < 10:
            return (255, 255, 236)
        if max(0, abs(a) - 8)**2 + max(0, abs(b) - 12)**2 <= 16:
            return (17, 100, 82)
        dx, dy = x - 16, y - 25
        a, b = 0.985 * dx - 0.174 * dy, 0.985 * dy + 0.174 * dx
        if max(0, abs(a) - 8.5)**2 + max(0, abs(b) - 12)**2 <= 16:
            return (252, 184, 68)
        return None

    images = []
    for size in (16, 24, 32, 48, 64, 128):
        mask = bytearray(((size + 31) // 32) * 4 * size)
        pixels = bytearray()
        for row in range(size):
            for x in range(size):
                colors = [pixel((x + i / 3) * 44 / size - 2, (size - row - j / 3) * 44 / size)
                          for i in (.5, 1.5, 2.5) for j in (.5, 1.5, 2.5)]
                opaque = [c for c in colors if c]
                if not opaque:
                    mask[row * (len(mask) // size) + x // 8] |= 128 >> (x % 8)
                for k in (2, 1, 0):
                    pixels.append(sum(c[k] for c in opaque) // max(1, len(opaque)))
                pixels.append(len(opaque) * 255 // 9)
        header = struct.pack("<IiiHHIIiiII", 40, size, size * 2, 1, 32, 0, len(pixels), 0, 0, 0, 0)
        images.append((size, header + pixels + mask))
    data = bytearray(struct.pack("<HHH", 0, 1, len(images)))
    offset = 6 + len(images) * 16
    for size, body in images:
        data.extend(struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(body), offset))
        offset += len(body)
    path.write_bytes(data + b"".join(body for _, body in images))


def compile_launcher(work, tools, env, stage):
    # Only the verified compiler suite and system tools are on the child PATH.
    binaries = tools / "bin"
    for name in ("launcher.c", "launcher.rc", "launcher.manifest", "setup.nsi"):
        (work / name).write_bytes(source("desktop/windows/" + name))
    require('version="' + NUMERIC + '"' in (work / "launcher.manifest").read_text(), "Update manifest version")
    (work / "version.h").write_text('#define EA_VERSION ' + NUMERIC.replace(".", ",") +
                                    '\n#define EA_LABEL "' + VERSION + '"\n', encoding="ascii")
    icon(work / "brand.ico")
    subprocess.run([binaries / "x86_64-w64-mingw32-windres", "--preprocessor=" + GCC, "--preprocessor-arg=-E",
                    "--preprocessor-arg=-xc", "--preprocessor-arg=-DRC_INVOKED", "-O", "coff",
                    "launcher.rc", "resource.o"], cwd=work, env=env, check=True)
    flags = ["-std=c17", "-municode", "-mwindows", "-O2", "-Wall", "-Wextra", "-Werror",
             "-fstack-protector-strong", "-static", "-s",
             "-Wl,--no-insert-timestamp,--dynamicbase,--high-entropy-va,--nxcompat,--disable-auto-import"]
    subprocess.run([binaries / GCC, *flags, "launcher.c", "resource.o", "-lshell32", "-o", "payload/EmpireAbat.exe"],
                   cwd=work, env=env, check=True)
    objdump = subprocess.check_output([binaries / "x86_64-w64-mingw32-objdump", "-p", stage / "EmpireAbat.exe"],
                                      env=env, text=True)
    libs = {x.lower() for x in re.findall(r"DLL Name: (\S+)", objdump)}
    require(libs == {"advapi32.dll", "kernel32.dll", "msvcrt.dll", "shell32.dll", "user32.dll"},
            "Unexpected launcher imports")
    for flag in ("DYNAMIC_BASE", "HIGH_ENTROPY_VA", "NX_COMPAT"):
        require(flag in objdump, "Missing PE protection " + flag)


def checksums(files):
    return "".join(sha(path) + "  " + name + "\n" for name, path in sorted(files.items()))


def files_in(folder):
    return {p.relative_to(folder).as_posix(): trusted_file(p) for p in folder.rglob("*") if not p.is_dir()}


def build_stage(work, tools, env, args):
    stage = work / "payload"
    stage.mkdir()
    runtime(args, stage)
    for name in INPUTS:
        path = stage / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(source(name))
    for target, name in (("LICENSE", "LICENSE"), ("AUTHORS.md", "AUTHORS.md"),
                         ("START.txt", "desktop/windows/START.txt"),
                         ("notices/Components.txt", "desktop/windows/Components.txt")):
        (stage / target).write_bytes(source(name))
    for package, target in (("nsis", "NSIS"), ("mingw-w64-common", "MinGW-w64"),
                            ("gcc-mingw-w64-base", "GCC-runtime")):
        path = trusted_file(tools / "share/doc" / package / "copyright")
        shutil.copyfile(path, stage / "notices" / (target + ".txt"))
    meta = {"name": "empireabat-core-desktop", "private": True, "version": VERSION, "type": "commonjs"}
    (stage / "package.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="ascii")
    compile_launcher(work, tools, env, stage)
    (stage / "FILES.sha256").write_text(checksums(files_in(stage)), encoding="utf-8")
    return files_in(stage)


def script_inputs(work, files):
    additions, removals, directories = [], [], set()
    for name in sorted(files):
        rel = name.replace("/", "\\")
        path = rel.rpartition("\\")[0]
        suffix = "\\" + path if path else ""
        additions.append('SetOutPath "$INSTDIR' + suffix + '"')
        additions.append('File "payload/' + name + '"')
        removals.append('Delete "$INSTDIR\\' + rel + '"')
        directories.update(str(d).replace("/", "\\") for d in Path(name).parents if str(d) != ".")
    for folder in sorted(directories, key=lambda x: (-x.count("\\"), x)):
        removals.append('RMDir "$INSTDIR\\' + folder + '"')
    for target, lines in (("install-files", additions), ("delete-files", removals)):
        (work / (target + ".nsh")).write_text("\n".join(lines) + "\n", encoding="utf-8")


def verify_exe(exe, tools, env, work, files):
    with exe.open("rb") as stream:
        require(stream.read(2) == b"MZ", "Missing executable")
        stream.seek(60)
        stream.seek(int.from_bytes(stream.read(4), "little"))
        require(stream.read(6) == b"PE\x00\x00\x64\x86", "Expected an x64 executable")
    with tempfile.TemporaryDirectory(dir=work) as extracted:
        subprocess.run([tools / "lib/7zip/7z", "x", "-y", "-bd", "-bso0", "-o" + extracted, exe],
                       env=env, check=True)
        unpacked = files_in(Path(extracted))
        for name, path in files.items():
            require(name in unpacked and sha(path) == sha(unpacked.pop(name)), "Wrong installer member " + name)
        for extra in unpacked:
            require(extra == "Uninstall.exe" or extra.startswith("$PLUGINSDIR/"), "Unexpected member " + extra)


def build(args, work):
    tools = toolchain(args, work)
    env = {"PATH": str(tools / "bin") + ":/usr/bin:/bin", "NSISDIR": str(tools / "share/nsis"),
           "LC_ALL": "C.UTF-8", "TZ": "UTC", "SOURCE_DATE_EPOCH": EPOCH, "HOME": str(work), "TMPDIR": str(work)}
    files = build_stage(work, tools, env, args)
    script_inputs(work, files)
    outputs = {}
    for kind in ("Setup", "Portable"):
        target = BASE + "-" + kind + ".exe"
        args_nsis = [tools / "bin/makensis", "-V2", "-WX", "-INPUTCHARSET", "UTF8", "-DVERSION=" + VERSION,
                     "-DNUMERIC=" + NUMERIC, "-DOUTPUT=" + target]
        if kind == "Portable":
            args_nsis.append("-DPORTABLE")
        subprocess.run([*args_nsis, "setup.nsi"], cwd=work, env=env, check=True)
        verify_exe(work / target, tools, env, work, files)
        outputs[target] = work / target
    name = BASE + "-Portable.zip"
    outputs[name] = work / name
    with zipfile.ZipFile(work / name, "x") as z:
        for member, path in sorted(files.items()):
            info = zipfile.ZipInfo(BASE + "/" + member, date_time=(2000, 1, 1, 0, 0, 0))
            info.external_attr = (stat.S_IFREG | (0o755 if member.endswith(".exe") else 0o644)) << 16
            z.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(work / name) as z:
        require(z.testzip() is None and len(z.namelist()) == len(files), "Portable ZIP failed verification")
        for member, path in files.items():
            require(hashlib.sha256(z.read(BASE + "/" + member)).hexdigest() == sha(path), "ZIP mismatch")
    print("Verified", len(files), "application files in each of the three x64 builds")
    result = checksums(outputs)
    (work / "SHA256SUMS").write_text(result, encoding="ascii")
    outputs["SHA256SUMS"] = work / "SHA256SUMS"
    for filename, path in outputs.items():
        path.replace(args.output / filename)
    print(result, end="")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, required=True, help="Cache for checksum-pinned downloads")
    parser.add_argument("--output", type=Path, required=True, help="New or empty destination")
    parser.add_argument("--offline", action="store_true", help="Require all cached inputs")
    args = parser.parse_args()
    require(platform.system() == "Linux" and platform.machine() == "x86_64", "Use Linux x86-64")
    for name in ("cache", "output"):
        folder = getattr(args, name).absolute()
        folder.mkdir(parents=True, exist_ok=True)
        require(folder.resolve() == folder, "Choose a directory without symlinks")
        setattr(args, name, folder)
    require(":" not in str(args.output), "Choose a directory without a PATH separator")
    require(not any(args.output.iterdir()), "Choose an empty output directory")
    with tempfile.TemporaryDirectory(prefix="desktop-", dir=args.output) as tmp:
        build(args, Path(tmp))


if __name__ == "__main__":
    main()
