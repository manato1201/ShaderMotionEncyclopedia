// verify:data — データの検証。
// 1) 先に失敗フィクスチャ(scripts/fixtures/bad-items.ts)を検証し、各項目が狙ったエラーで落ちることを確かめる。
// 2) 本物のデータ(src/data/index.ts)を検証する。必須 4 種の検証用ファイルの実在とコードの一致も見る。
// TS と ?raw の読み込みは Vite の ssrLoadModule に任せる(追加の依存なし)。
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const onlyFixture = process.argv.includes("--fixture-only");

const server = await createServer({
  root,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});

let failed = false;
try {
  const { validateItems } = await server.ssrLoadModule("/src/data/validate.ts");

  // ---- 1) 失敗フィクスチャ ----
  const { FIXTURE } = await server.ssrLoadModule("/scripts/fixtures/bad-items.ts");
  const fxIssues = validateItems(FIXTURE.map((f) => f.item));
  let fxOk = true;
  for (const f of FIXTURE) {
    const hit = fxIssues.some((i) => i.id === f.item.id && i.code === f.expect);
    if (!hit) {
      fxOk = false;
      console.error(`  ✗ フィクスチャ ${f.item.id}: ${f.expect} で落ちなかった`);
    }
  }
  if (fxOk) console.log(`fixture: ${FIXTURE.length} 件すべて狙ったエラーで失敗した(検証は効いている)`);
  else { failed = true; console.error("fixture: 検証が効いていない項目がある"); }

  // ---- 2) 本物のデータ ----
  if (!onlyFixture) {
    const { ITEMS } = await server.ssrLoadModule("/src/data/index.ts");
    const ev = {
      read(p) {
        const abs = resolve(root, p);
        return existsSync(abs) ? readFileSync(abs, "utf8") : null;
      },
    };
    const issues = validateItems(ITEMS, ev);
    if (issues.length) {
      failed = true;
      for (const i of issues) console.error(`  ✗ ${i.id} [${i.code}] ${i.message}`);
      console.error(`data: ${ITEMS.length} 件中 ${issues.length} 件の問題`);
    } else {
      const shader = ITEMS.filter((i) => i.kind === "shader").length;
      console.log(`data: ${ITEMS.length} 件 OK(シェーダー ${shader}・モーション ${ITEMS.length - shader})。必須 4 種の検証用ファイルとコードの一致も OK`);
    }
    if (ITEMS.length === 0) { failed = true; console.error("data: 項目が 0 件"); }
  }
} catch (e) {
  failed = true;
  console.error(e);
} finally {
  await server.close();
}
process.exit(failed ? 1 : 0);
