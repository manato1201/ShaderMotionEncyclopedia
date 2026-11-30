// verify:data — データの検証。
// 1) 先に失敗フィクスチャ(scripts/fixtures/bad-items.ts)を検証し、各項目が狙ったエラーで落ちることを確かめる。
// 2) 本物のデータ(src/items/<id>/item.ts + notes.ts)を全件まとめて検証する。
//    1 項目のフォルダのファイル・必須 4 種のコードのファイル・Houdini の build.py の実在も見る。
//    src/items/ のフォルダのうち item.ts がない(=登録されない)ものも知らせる。
// --only=a,b : 指定した id の問題だけを出す(id の重複・関連先の有無は全件を見て判断する)。
// TS の読み込みは Vite の ssrLoadModule に任せる(追加の依存なし)。
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { onlyIds } from "./lib/args.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const onlyFixture = process.argv.includes("--fixture-only");
const only = onlyIds();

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
    const { ITEMS, ITEM_DIRS, loadItem } = await server.ssrLoadModule("/src/data/index.ts");
    const items = [];
    const issues = [];
    for (const m of ITEMS) {
      try { items.push(await loadItem(m.id)); }
      catch (e) { issues.push({ id: m.id, code: "notes-missing", message: String(e.message ?? e) }); }
    }
    const ev = {
      read(p) {
        const abs = resolve(root, p);
        return existsSync(abs) ? readFileSync(abs, "utf8") : null;
      },
      dirOf: (id) => ITEM_DIRS[id],
    };
    issues.push(...validateItems(items, ev));
    // item.ts のないフォルダ(登録されない)
    const itemsDir = resolve(root, "src/items");
    for (const d of existsSync(itemsDir) ? readdirSync(itemsDir) : []) {
      if (!statSync(resolve(itemsDir, d)).isDirectory()) continue;
      if (!existsSync(resolve(itemsDir, d, "item.ts"))) issues.push({ id: d, code: "item-missing", message: `src/items/${d}/item.ts がない(登録されない)` });
    }
    if (only) {
      const unknown = [...only].filter((id) => !ITEMS.some((m) => m.id === id));
      for (const id of unknown) issues.push({ id, code: "only-unknown", message: `--only の ${id} は登録されていない(src/items/${id}/item.ts を確かめる)` });
    }
    const shown = only ? issues.filter((i) => only.has(i.id)) : issues;
    const target = only ? ITEMS.filter((m) => only.has(m.id)) : ITEMS;
    if (shown.length) {
      failed = true;
      for (const i of shown) console.error(`  ✗ ${i.id} [${i.code}] ${i.message}`);
      console.error(`data: ${target.length} 件中 ${shown.length} 件の問題`);
    } else {
      const shader = target.filter((i) => i.kind === "shader").length;
      console.log(
        `data: ${target.length} 件 OK(シェーダー ${shader}・モーション ${target.length - shader}${only ? `・全 ${ITEMS.length} 件のうち --only の分` : ""})。` +
          "1 項目のフォルダ・必須 4 種のコードのファイルもそろっている",
      );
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
