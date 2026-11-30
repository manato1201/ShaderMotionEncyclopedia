// verify:houdini — houdini/<id>/build.py を hython(Houdini 22.0)で実行し、ノードを組んで cook して確かめる。
// hython の起動は重いので 1 回だけ起動し、scripts/houdini_runner.py が全項目を順に回す。
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { onlyIds } from "./lib/args.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const HYTHON = process.env.HYTHON_PATH ?? "C:/Program Files/Side Effects Software/Houdini 22.0.506/bin/hython.exe";
if (!existsSync(HYTHON)) {
  console.error(`hython が見つからない: ${HYTHON}(HYTHON_PATH で指定できる)`);
  process.exit(1);
}
// --only=a,b: 指定した id の houdini/<id>/build.py だけを実行する
const only = onlyIds();
const r = spawnSync(HYTHON, [resolve(root, "scripts/houdini_runner.py"), resolve(root, "houdini"), ...(only ? [[...only].join(",")] : [])], {
  encoding: "utf8",
  env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" },
  timeout: 600000,
});
const log = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
console.log(log);
if (r.status !== 0 || !/RESULT OK/.test(log)) {
  console.error("verify:houdini 失敗");
  process.exit(1);
}
console.log("verify:houdini OK");
