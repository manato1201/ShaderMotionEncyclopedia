// verify:ux — 本物の画面をヘッドレス Chrome で開いて、Review Focus 1〜4 と見た目を確かめる。
//  RF1: WebGL が使えない Chrome で詳細を開くと、静止画+説明が出てページが壊れない
//  RF2: 並べる表示で舞台裏をドラッグしても、同じ t の撮影の窓の絵は同じ
//  RF3: ラボを最小/最大にしても数値が NaN にならず、リセットで初期値に戻る
//  RF4: 詳細を 12 回開閉しても、WebGL の資源とビューアが残らない(数が増え続けない)
//  見た目: 390 / 1200 / 1900px × ダーク / ライト、動きを減らす設定 のスクリーンショット
// 使い方: node scripts/verify-ux.mjs [--url http://localhost:5181] [--out <dir>]
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { argValue, launch, root, startServer } from "./lib/browser.mjs";

const out = resolve(argValue("--out") ?? resolve(root, ".verify/ux"));
mkdirSync(out, { recursive: true });
const fails = [];
const ok = (m) => console.log(`  ✓ ${m}`);
const fail = (m) => { fails.push(m); console.error(`  ✗ ${m}`); };
const shot = async (page, name, opts = {}) => {
  const p = resolve(out, `${name}.png`);
  await page.screenshot({ path: p, ...opts });
  return p;
};
const noHScroll = (page) => page.evaluate(() => {
  const d = document.documentElement;
  const dlg = document.querySelector("dialog[open]");
  const frame = dlg?.querySelector(".detail-frame");
  return { page: d.scrollWidth <= window.innerWidth + 1, dialog: !frame || frame.scrollWidth <= frame.clientWidth + 1, w: d.scrollWidth, iw: window.innerWidth };
});

// GL の資源を、生きているコンテキストごとに数える(失われたコンテキストの分は数えない)
const GL_TRACK = () => {
  const P = WebGL2RenderingContext.prototype;
  const live = new Map();
  window.__gl = { live, contexts: new Set() };
  const wrap = (create, del) => {
    const c = P[create], d = P[del];
    P[create] = function (...a) { const x = c.apply(this, a); live.set(x, this); window.__gl.contexts.add(this); return x; };
    P[del] = function (x) { live.delete(x); return d.call(this, x); };
  };
  wrap("createTexture", "deleteTexture");
  wrap("createBuffer", "deleteBuffer");
  wrap("createFramebuffer", "deleteFramebuffer");
  window.__glLive = () => {
    let n = 0, ctx = 0;
    for (const c of window.__gl.contexts) if (!c.isContextLost()) ctx++;
    for (const c of live.values()) if (!c.isContextLost()) n++;
    return { objects: n, contexts: ctx };
  };
};

const server = await startServer(argValue("--url"));
const base = server.url;
console.log(`対象: ${base}`);
const browser = await launch(["--js-flags=--expose-gc"]);
try {
  /* ---------- 見た目: スキン × 幅 × テーマ ---------- */
  console.log("見た目(390 / 1200 / 1900 × ダーク / ライト)");
  const WIDTHS = argValue("--widths") ? argValue("--widths").split(",").map(Number) : [390, 1200, 1900];
  {
    for (const theme of ["dark", "light"]) {
      for (const w of WIDTHS) {
        const h = w === 390 ? 844 : w === 1200 ? 860 : 1060;
        const tag = `${w}-${theme}`;
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
        await ctx.addInitScript((t) => { try { localStorage.setItem("sme.theme", t); } catch { /* 無視 */ } }, theme);
        const page = await ctx.newPage();
        const errs = [];
        page.on("pageerror", (e) => errs.push(String(e)));
        await page.goto(`${base}/#/`);
        await page.waitForSelector(".hero");
        await page.waitForTimeout(1500);
        await shot(page, `home-${tag}`);
        let hs = await noHScroll(page);
        if (!hs.page) fail(`home ${tag}: 横スクロールがある (${hs.w} > ${hs.iw})`);
        await page.goto(`${base}/#/all`);
        await page.waitForSelector(".card");
        await page.waitForTimeout(400);
        await shot(page, `list-${tag}`);
        hs = await noHScroll(page);
        if (!hs.page) fail(`list ${tag}: 横スクロールがある`);
        await page.goto(`${base}/#/item/dolly-zoom`);
        await page.waitForSelector(".viewer-canvas");
        await page.waitForTimeout(1300);
        await shot(page, `detail-${tag}`);
        hs = await noHScroll(page);
        if (!hs.page || !hs.dialog) fail(`detail ${tag}: 横スクロールがある ${JSON.stringify(hs)}`);
        const wires = await page.$$eval(".detail .wires path", (p) => p.length);
        if (wires < 2) fail(`detail ${tag}: ノードのワイヤーが描かれていない (${wires})`);
        const gizmo = await page.$$eval(".detail .pane-gizmo line", (l) => l.filter((x) => x.getAttribute("x2") !== null).length);
        if (gizmo < 3) fail(`detail ${tag}: 軸のギズモが描かれていない`);
        if (w !== 390) {
          // 並べる+左右比較+ラボを開いた状態
          await page.keyboard.press("c"); // on → 左右で比較
          await page.click("button[aria-pressed][data-value=side]");
          await page.keyboard.press("l");
          await page.waitForTimeout(1000);
          await shot(page, `detail-side-split-lab-${tag}`);
          hs = await noHScroll(page);
          if (!hs.page || !hs.dialog) fail(`detail(並べる) ${tag}: 横スクロールがある`);
          await page.evaluate(() => { const i = document.querySelector(".d-info"); if (i) i.scrollTop = i.scrollHeight * 0.45; });
          await page.waitForTimeout(300);
          await shot(page, `detail-methods-${tag}`);
        } else {
          await page.evaluate(() => document.querySelector(".d-info")?.scrollIntoView());
          await page.waitForTimeout(250);
          await shot(page, `detail-info-${tag}`);
        }
        for (const e of errs) fail(`${tag}: 例外 ${e}`);
        await ctx.close();
      }
    }
  }
  ok("スクリーンショットを撮った");

  /* ---------- 動きを減らす設定 ---------- */
  console.log("動きを減らす設定");
  {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 860 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(`${base}/#/`);
    await page.waitForSelector(".hero");
    await page.waitForTimeout(800);
    const heroCanvas = await page.$(".hero .viewer-canvas");
    const heroPoster = await page.$(".hero .hero-poster");
    if (!heroCanvas && heroPoster) ok(`ホームの主役デモは静止画(3D を動かさない)`);
    else fail(`動きを減らす設定でホームの主役デモが静止画でない`);
    // 文字の打ち出し・ワイヤーの流れなどの CSS の動きが止まっているか
    const anim = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    if (anim === 0) ok(`CSS の動きは止まっている`);
    else fail(`動きを減らす設定で CSS の動きが ${anim} 個動いている`);
    await shot(page, "reduced-home-1200");
    await page.goto(`${base}/#/item/pendulum-wave`);
    await page.waitForSelector(".viewer-canvas");
    await page.waitForTimeout(400);
    const t1 = await page.textContent(".player-time");
    await page.waitForTimeout(1200);
    const t2 = await page.textContent(".player-time");
    const pressed = await page.getAttribute(".btn--play", "aria-pressed");
    if (t1 === t2 && pressed === "false") ok(`詳細は自動再生しない(代表コマ ${t1?.trim()} で止まっている)`);
    else fail(`動きを減らす設定で自動再生している (${t1} → ${t2})`);
    await shot(page, "reduced-detail-1200");
    await ctx.close();
  }

  /* ---------- RF2: 舞台裏のドラッグと撮影の絵 ---------- */
  console.log("RF2 舞台裏のドラッグ");
  {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(`${base}/#/item/dolly-zoom`);
    await page.waitForSelector(".viewer-canvas");
    await page.click("button[data-value=side]");
    await page.waitForTimeout(500);
    const shotPane = await page.$(".pane--shot");
    const backPane = await page.$(".pane--backstage");
    const sb = await shotPane.boundingBox();
    const bb = await backPane.boundingBox();
    // 再生中にドラッグ → 止めて同じ t へ → 撮影の窓を撮る、を 2 回
    const grabAt = async (dx) => {
      await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
      await page.mouse.down();
      for (let i = 1; i <= 8; i++) await page.mouse.move(bb.x + bb.width / 2 + (dx * i) / 8, bb.y + bb.height / 2 + i * 3);
      await page.mouse.up();
      await page.waitForTimeout(600); // 減衰が止まるまで
      const seek = await page.$(".seek");
      await seek.evaluate((el) => { el.value = "2.2"; el.dispatchEvent(new Event("input", { bubbles: true })); });
      await page.waitForTimeout(400);
      return page.screenshot({ clip: { x: sb.x + 4, y: sb.y + 40, width: sb.width - 8, height: sb.height - 80 } });
    };
    const playing = await page.getAttribute(".btn--play", "aria-pressed");
    if (playing !== "true") await page.click(".btn--play");
    const a = await grabAt(160);
    const backA = await page.screenshot({ clip: { x: bb.x + 4, y: bb.y + 40, width: bb.width - 8, height: bb.height - 80 } });
    await page.click(".btn--play"); // 再び再生してからドラッグ
    const b = await grabAt(-260);
    const backB = await page.screenshot({ clip: { x: bb.x + 4, y: bb.y + 40, width: bb.width - 8, height: bb.height - 80 } });
    if (Buffer.compare(a, b) === 0) ok("同じ t の撮影の窓は、舞台裏をドラッグしても同じ絵(PNG が一致)");
    else fail("舞台裏をドラッグすると、同じ t の撮影の窓の絵が変わる");
    if (Buffer.compare(backA, backB) !== 0) ok("舞台裏の窓はドラッグで変わっている(確かめになっている)");
    else fail("舞台裏の窓がドラッグで変わらない");
    await shot(page, "rf2-side-1600");
    await ctx.close();
  }

  /* ---------- RF3: ラボの最小/最大とリセット ---------- */
  console.log("RF3 ラボの端の値");
  {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    await page.goto(`${base}/#/item/dissolve`);
    await page.waitForSelector(".viewer-canvas");
    await page.keyboard.press("l");
    await page.waitForSelector(".lab:not([hidden])");
    const setAll = (which) => page.$$eval(".lab-range", (els, w) => {
      for (const el of els) { el.value = w === "min" ? el.min : el.max; el.dispatchEvent(new Event("input", { bubbles: true })); }
    }, which);
    for (const which of ["min", "max"]) {
      await setAll(which);
      await page.waitForTimeout(500);
      const outs = await page.$$eval(".lab-value", (els) => els.map((e) => e.textContent ?? ""));
      if (outs.some((s) => /NaN|Infinity|undefined/.test(s))) fail(`ラボ ${which}: 数値の表示が壊れている ${outs.join(",")}`);
      else ok(`ラボ ${which}: 数値の表示は正常(${outs.length} 項目)`);
      await shot(page, `rf3-lab-${which}`, { clip: await (await page.$(".d-viewport")).boundingBox() });
    }
    await page.click(".lab-actions button:has-text('リセット')");
    await page.waitForTimeout(300);
    const back = await page.$$eval(".lab-row", (rows) => rows.filter((r) => r.classList.contains("is-changed")).length);
    if (back === 0) ok("リセットで全項目が初期値に戻った");
    else fail(`リセット後も ${back} 項目が初期値でない`);
    // ダブルクリックで 1 項目だけ初期値へ
    const first = await page.$(".lab-range");
    await first.evaluate((el) => { el.value = el.max; el.dispatchEvent(new Event("input", { bubbles: true })); });
    await first.dblclick();
    const changed = await page.$$eval(".lab-row.is-changed", (r) => r.length);
    if (changed === 0) ok("ダブルクリックで初期値に戻った");
    else fail("ダブルクリックで初期値に戻らない");
    await ctx.close();
  }

  /* ---------- RF4: 詳細の開閉で資源が残らない ---------- */
  console.log("RF4 詳細の開閉と解放");
  {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    await ctx.addInitScript(GL_TRACK);
    const page = await ctx.newPage();
    const warnings = [];
    page.on("console", (m) => { if (/too many active webgl contexts|context lost/i.test(m.text())) warnings.push(m.text()); });
    await page.goto(`${base}/#/all`);
    await page.waitForSelector(".card");
    await page.waitForFunction(() => !!window.__sme);
    const heap = () => page.evaluate(() => { window.gc?.(); return performance.memory?.usedJSHeapSize ?? 0; });
    const ids = ["dissolve", "fresnel-rim", "dolly-zoom", "pendulum-wave"];
    let h0 = 0;
    for (let i = 0; i < 12; i++) {
      await page.evaluate((id) => { location.hash = `#/item/${id}`; }, ids[i % 4]);
      await page.waitForSelector(".viewer-canvas");
      await page.waitForTimeout(350);
      if (i === 1) { await page.click("button[data-value=side]"); await page.waitForTimeout(200); }
      await page.keyboard.press("Escape");
      await page.waitForSelector("dialog[open]", { state: "detached" }).catch(() => {});
      await page.waitForFunction(() => !document.querySelector("dialog.detail[open]"));
      await page.waitForTimeout(150);
      if (i === 3) h0 = await heap();
    }
    const stats = await page.evaluate(() => window.__sme.stats);
    const gl = await page.evaluate(() => window.__glLive());
    const h1 = await heap();
    if (stats.live === 0) ok(`開いているビューア 0(作った数 ${stats.created})`);
    else fail(`閉じた後もビューアが ${stats.live} 個残っている`);
    if (stats.lastDispose?.geometries === 0) ok("最後の破棄の時点でジオメトリ 0");
    else fail(`破棄の後にジオメトリが残った ${JSON.stringify(stats.lastDispose)}`);
    if (gl.contexts === 0 && gl.objects === 0) ok("生きている WebGL コンテキスト 0・その資源 0");
    else fail(`閉じた後も WebGL が残っている ${JSON.stringify(gl)}`);
    if (!warnings.length) ok("「WebGL のコンテキストが多すぎる」警告なし");
    else fail(`警告: ${warnings[0]}`);
    const growth = (h1 - h0) / 1048576;
    if (h0 && growth < 8) ok(`JS ヒープの増加 ${growth.toFixed(2)} MB(4 回目と 12 回目の比較)`);
    else if (h0) fail(`JS ヒープが ${growth.toFixed(1)} MB 増えた`);
    await ctx.close();
  }
} finally {
  await browser.close();
}

/* ---------- RF1: WebGL なし ---------- */
console.log("RF1 WebGL が使えない環境");
{
  const b2 = await launch(["--disable-3d-apis", "--disable-webgl", "--disable-webgl2"]);
  try {
    const page = await b2.newPage({ viewport: { width: 1200, height: 860 } });
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(`${base}/#/`);
    await page.waitForSelector(".hero");
    await page.waitForTimeout(500);
    if (await page.$(".hero .hero-poster")) ok("ホームの主役デモは静止画に切り替わった");
    else fail("WebGL なしでホームの主役デモが静止画にならない");
    await page.goto(`${base}/#/item/dissolve`);
    await page.waitForSelector(".fallback");
    const msg = await page.textContent(".fallback-msg");
    const title = await page.textContent("#d-title");
    const tabs = await page.$$eval(".tab", (t) => t.length);
    if (msg?.includes("WebGL") && title && tabs >= 4) ok(`静止画と説明が出て、作り方のタブ ${tabs} 個も読める`);
    else fail("WebGL なしで静止画・説明が出ない");
    await shot(page, "rf1-no-webgl-detail");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    const t2 = await page.textContent("#d-title");
    if (t2 && t2 !== title) ok("前後の項目へ移れる");
    else fail("WebGL なしで前後の項目へ移れない");
    for (const e of errs) fail(`WebGL なしで例外: ${e}`);
    if (!errs.length) ok("例外 0");
  } finally {
    await b2.close();
  }
}
await server.close();
console.log(`スクリーンショット: ${out}`);
if (fails.length) {
  console.error(`verify:ux 失敗 ${fails.length} 件`);
  process.exit(1);
}
console.log("verify:ux OK");
