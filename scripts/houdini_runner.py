# verify:houdini の本体(hython で 1 回だけ起動し、houdini/<id>/build.py を順に実行する)。
# 各 build.py は run(here) を持ち、組んで cook して確かめ、失敗なら例外を投げる。
import os
import runpy
import sys
import traceback

import hou

root = sys.argv[1]
only = set(sys.argv[2].split(",")) if len(sys.argv) > 2 and sys.argv[2] else None
dirs = sorted(d for d in os.listdir(root) if os.path.isfile(os.path.join(root, d, "build.py")))
failed = 0
if only is not None:
    missing = sorted(only - set(dirs))
    for d in missing:
        print(f"  x {d}: houdini/{d}/build.py がない")
    failed += len(missing)
    dirs = [d for d in dirs if d in only]

# 検出の仕組み: わざと壊した VEX が cook で失敗すること
hou.hipFile.clear(suppress_save_prompt=True)
geo = hou.node("/obj").createNode("geo", "canary")
w = geo.createNode("attribwrangle")
w.setInput(0, geo.createNode("box"))
w.parm("snippet").set("f@x = 1.0 +;")
try:
    w.cook(force=True)
    broken_detected = bool(w.errors())
except hou.OperationFailed:
    broken_detected = True
if broken_detected:
    print("canary: 壊した VEX は cook で失敗した(検証は効いている)")
else:
    print("canary: 壊した VEX が通ってしまった")
    failed += 1

print(f"Houdini {hou.applicationVersionString()}")
for d in dirs:
    hou.hipFile.clear(suppress_save_prompt=True)
    path = os.path.join(root, d, "build.py")
    try:
        mod = runpy.run_path(path, run_name="houdini_build")
        lines = mod["run"](os.path.join(root, d))
        print(f"{d}: OK " + " / ".join(lines))
    except Exception:
        failed += 1
        print(f"  x {d}: FAILED")
        traceback.print_exc(limit=3)

print("RESULT", "FAIL" if failed else "OK", len(dirs))
sys.exit(1 if failed else 0)
