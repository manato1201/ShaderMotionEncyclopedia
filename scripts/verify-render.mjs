// verify:render — 全デモをヘッドレス Chrome で実際に描いて確かめる。
//  0) わざと壊したシェーダーが検出されること(検出の仕組みが効いている)
//  1) 各デモ: 例外 0・シェーダーのエラー 0・代表コマの画素の分散が閾値以上(真っ黒/真っ白でない)
//     カメラ視点(on・off)・並べる+左右比較・ラボの最小/最大+uniform の最小/最大
//  2) 決定性: 同じ t は同じ絵。舞台裏を回しても撮影の絵は変わらない
//  3) モーション項目の GLSL(デモでは使わない分)を最小の舞台で描き、時間で絵が変わること
//  --posters: 代表コマを public/posters/<id>.webp に書き出す。--posters-only: 書き出しだけ
//  --only=a,b: 指定した id だけを描く・書き出す(項目は src/items/<id>/ から自動で拾う)
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { argValue, launch, onlyIds, root, startServer } from "./lib/browser.mjs";

const wantPosters = process.argv.includes("--posters") || process.argv.includes("--posters-only");
const postersOnly = process.argv.includes("--posters-only");
const only = onlyIds();
const verbose = process.argv.includes("--verbose");

const MIN_STD = 6; // 輝度の標準偏差(0..255)
// Three.js(r187)の WebGLRenderer が初期化で作る空のテクスチャ 4 枚・作業用のフレームバッファ 3 つと、
// 環境マップを焼くときの 1 バッファ。どれもコンテキストを捨てる(forceContextLoss)ときに一緒に消える。
// 項目や回数で増えないことを見る(増えたら破棄の漏れ)
const GL_BASE = { textures: 4, buffers: 1, framebuffers: 3 };
const fails = [];
const fail = (id, msg) => { fails.push(`${id}: ${msg}`); console.error(`  ✗ ${id}: ${msg}`); };

// dark=true: 点滅・閃光のように、消えている瞬間が暗く平らなのが正しい項目(@harness allow=dark)。真っ白・エラーの検査は残す
function checkFrame(id, label, f, dark = false) {
  if (!dark && f.std < MIN_STD) fail(id, `${label} t=${f.t.toFixed(2)} の分散が小さい(std ${f.std.toFixed(2)})`);
  if (!dark && f.mean < 3) fail(id, `${label} t=${f.t.toFixed(2)} が真っ黒(mean ${f.mean.toFixed(1)})`);
  if (f.mean > 248 || f.white > 0.6) fail(id, `${label} t=${f.t.toFixed(2)} が真っ白に近い(mean ${f.mean.toFixed(1)}, white ${(f.white * 100).toFixed(0)}%)`);
  if (!dark && f.black > 0.97) fail(id, `${label} t=${f.t.toFixed(2)} がほぼ黒(black ${(f.black * 100).toFixed(0)}%)`);
}
function checkErrors(id, label, r) {
  for (const e of r.shaderErrors ?? []) fail(id, `${label} シェーダーのエラー: ${e.slice(0, 300)}`);
  for (const e of r.errors ?? []) fail(id, `${label} ${e.slice(0, 300)}`);
}

const server = await startServer(argValue("--url"));
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  await page.goto(`${server.url}/verify.html`);
  await page.waitForFunction(() => document.title === "verify ready", null, { timeout: 60000 });
  const info = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return { renderer: gl && ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl ? "webgl2" : "なし" };
  });
  console.log(`WebGL: ${info.renderer}`);
  const meta = await page.evaluate(() => ({ ids: window.__verify.ids, items: window.__verify.items }));
  const items = meta.items.filter((i) => !only || only.has(i.id));
  if (only) {
    for (const id of only) if (!meta.items.some((i) => i.id === id)) fail(id, "--only の id が登録されていない(src/items/<id>/item.ts を確かめる)");
    console.log(`--only: ${items.map((i) => i.id).join(", ") || "(なし)"}`);
  }

  if (!postersOnly) {
    // 0) 検出の仕組み
    const c = await page.evaluate(() => window.__verify.canary());
    if (c.detected) console.log(`canary: 壊したシェーダーを検出した(${c.message.split("\n")[0]})`);
    else fail("canary", "壊したシェーダーが検出されない(検証が効いていない)");

    for (const it of items) {
      if (!meta.ids.includes(it.id)) { fail(it.id, "デモがない"); continue; }
      const runs = [
        { label: "camera/on", o: { times: [0, "still", it.loop * 0.5], view: "camera", compare: "on" } },
        { label: "camera/off", o: { view: "camera", compare: "off" } },
        { label: "side/split", o: { view: "side", compare: "split", width: 1100 } },
        { label: "lab-min", o: { lab: "min", uniforms: "min" } },
        { label: "lab-max", o: { lab: "max", uniforms: "max" } },
      ];
      let frames = 0;
      for (const run of runs) {
        const r = await page.evaluate(
          ([id, o]) => window.__verify.renderDemo(id, o),
          [it.id, run.o],
        );
        checkErrors(it.id, run.label, r);
        for (const f of r.frames) {
          checkFrame(it.id, run.label, f);
          frames++;
          if (verbose) console.log(`  ${run.label} t=${f.t.toFixed(2)} mean ${f.mean.toFixed(1)} std ${f.std.toFixed(1)} black ${(f.black * 100).toFixed(1)}% white ${(f.white * 100).toFixed(1)}%`);
        }
        // 破棄の後に残る GL の資源は、WebGLRenderer が最初に作る分(コンテキストごと捨てる)だけのはず
        const left = r.glLeft;
        if (left.textures > GL_BASE.textures || left.buffers > GL_BASE.buffers || left.framebuffers > GL_BASE.framebuffers) {
          fail(it.id, `${run.label} 破棄の後に GL の資源が残った ${JSON.stringify(left)}(許容 ${JSON.stringify(GL_BASE)})`);
        }
        if (r.dispose && r.dispose.geometries !== 0) fail(it.id, `${run.label} 破棄の後にジオメトリが残った ${r.dispose.geometries}`);
        if (verbose) console.log(`  ${run.label} GL left ${JSON.stringify(left)} info ${JSON.stringify(r.dispose)}`);
        if (r.live !== 0) fail(it.id, `${run.label} ビューアが ${r.live} 個残っている`);
      }
      const d = await page.evaluate((id) => window.__verify.determinism(id), it.id);
      if (!d.sameT) fail(it.id, `同じ t で絵が一致しない(決定的でない) ${JSON.stringify(d.detail.same)}`);
      if (!d.timeMatters) fail(it.id, "t を変えても絵が変わらない(動いていない)");
      if (!d.backstageIndependent) fail(it.id, `舞台裏を回すと撮影の絵が変わる ${JSON.stringify(d.detail.shot)}`);
      if (!d.backstageMoved) fail(it.id, "舞台裏を回しても舞台裏の絵が変わらない(確かめになっていない)");
      if (verbose) console.log(`  determinism ${JSON.stringify(d.detail)}`);
      let extra = "";
      if (it.kind === "motion") {
        const h = await page.evaluate((id) => window.__verify.harness(id), it.id);
        checkErrors(it.id, "glsl-harness", h);
        for (const f of h.frames) checkFrame(it.id, "glsl-harness", f, h.spec.allow === "dark");
        const pair = (a, b) => Math.abs(h.frames[a].mean - h.frames[b].mean) + Math.abs(h.frames[a].std - h.frames[b].std) + (h.frames[a].hash !== h.frames[b].hash ? 1 : 0);
        const diff = Math.max(pair(0, 1), pair(0, 2), pair(1, 2));
        if (diff === 0) fail(it.id, "GLSL のハーネスで時間を進めても絵が変わらない");
        extra = ` · GLSL ハーネス ${h.frames.length} コマ`;
      }
      if (!fails.some((f) => f.startsWith(`${it.id}:`))) console.log(`${it.id}: OK(${frames} コマ・決定性・舞台裏の独立${extra})`);
    }
    for (const e of pageErrors) fail("page", e);
  }

  if (wantPosters) {
    const dir = resolve(root, "public/posters");
    mkdirSync(dir, { recursive: true });
    for (const it of items) {
      const url = await page.evaluate((id) => window.__verify.poster(id), it.id);
      const b64 = url.split(",")[1];
      writeFileSync(resolve(dir, `${it.id}.webp`), Buffer.from(b64, "base64"));
      console.log(`poster: public/posters/${it.id}.webp`);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
if (fails.length) {
  console.error(`verify:render 失敗 ${fails.length} 件`);
  process.exit(1);
}
console.log(postersOnly ? "posters: OK" : "verify:render OK");
