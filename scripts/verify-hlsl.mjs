// verify:hlsl — shaders/*.hlsl を Windows SDK の dxc でコンパイルする。
// 各ファイルの `// @verify <プロファイル> <入口の関数>` の行ごとに 1 回コンパイルする(例: `// @verify ps_6_0 PSMain`)。
// 先にわざと壊した HLSL を 1 つコンパイルし、失敗を検出できることを確かめる。
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { onlyIds } from "./lib/args.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DXC =
  process.env.DXC_PATH ??
  "C:/Program Files (x86)/Windows Kits/10/bin/10.0.22621.0/x64/dxc.exe";
if (!existsSync(DXC)) {
  console.error(`dxc が見つからない: ${DXC}(DXC_PATH で指定できる)`);
  process.exit(1);
}
const out = resolve(root, ".verify/hlsl");
mkdirSync(out, { recursive: true });

// dxc(10.0.22621)は BOM のない UTF-8 の日本語コメントを読めない(error 0x80070459)。
// 載せるファイルは BOM なしのまま、検証用の写しに BOM を付けてコンパイルする。
function withBom(file) {
  const body = readFileSync(file);
  const hasBom = body[0] === 0xef && body[1] === 0xbb && body[2] === 0xbf;
  const copy = resolve(out, `${file.replace(/[^\w.-]+/g, "_").slice(-60)}`);
  writeFileSync(copy, hasBom ? body : Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), body]));
  return copy;
}

function compile(src, profile, entry) {
  const file = withBom(src);
  const r = spawnSync(
    DXC,
    [
      "-nologo",
      "-T",
      profile,
      "-E",
      entry,
      "-WX",
      "-Fo",
      resolve(out, `${entry}.${profile}.cso`),
      file,
    ],
    { encoding: "utf8" },
  );
  return {
    ok: r.status === 0,
    log: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim(),
  };
}

// 0) 検出の仕組み
const canary = resolve(out, "canary.hlsl");
writeFileSync(
  canary,
  "float4 PSMain() : SV_Target { return float4(1, 1, 1, 1) }\n",
);
const c = compile(canary, "ps_6_0", "PSMain");
if (c.ok) {
  console.error("canary: 壊した HLSL が通ってしまった(検証が効いていない)");
  process.exit(1);
}
console.log("canary: 壊した HLSL は失敗した(検証は効いている)");

const dir = resolve(root, "shaders");
// --only=a,b: 指定した id の shaders/<id>.hlsl だけをコンパイルする
const only = onlyIds();
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".hlsl"))
  .filter((f) => !only || only.has(f.replace(/.hlsl$/, "")))
  .sort();
const missingOnly = only ? [...only].filter((id) => !files.includes(`${id}.hlsl`)) : [];
for (const id of missingOnly) console.error(`  ✗ shaders/${id}.hlsl がない`);
let failed = missingOnly.length,
  count = 0;
for (const f of files) {
  const path = resolve(dir, f);
  const src = readFileSync(path, "utf8");
  const targets = [
    ...src.matchAll(/^\s*\/\/\s*@verify\s+(\w+)\s+(\w+)\s*$/gm),
  ].map((m) => ({ profile: m[1], entry: m[2] }));
  if (!targets.length) {
    console.error(`  ✗ ${f}: // @verify の行がない`);
    failed++;
    continue;
  }
  for (const t of targets) {
    count++;
    const r = compile(path, t.profile, t.entry);
    if (r.ok) console.log(`${f}: ${t.entry} (${t.profile}) OK`);
    else {
      failed++;
      console.error(`  ✗ ${f}: ${t.entry} (${t.profile})\n${r.log}`);
    }
  }
}
if (failed || !count) {
  console.error(`verify:hlsl 失敗 ${failed} 件`);
  process.exit(1);
}
console.log(
  `verify:hlsl OK(${files.length} ファイル・${count} 回のコンパイル、警告もエラー扱い)`,
);
