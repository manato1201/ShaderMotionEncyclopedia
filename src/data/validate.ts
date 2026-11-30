/* データの検証(verify:data から使う。ブラウザでは読み込まない)。
   エラーには code を付け、失敗フィクスチャが「狙った理由で」落ちることを確かめられるようにする。 */
import { CATEGORY_BY_ID } from "./categories";
import { ITEM_FILES, methodFile } from "./files";
import type { Item } from "./types";
import { IMPRESSIONS, OPTIONAL_METHODS, REQUIRED_METHODS, USES } from "./vocab";

export type Issue = { id: string; code: string; message: string };

/** ファイルの裏付け(1 項目のフォルダと、必須 4 種の検証に使うファイルが実在するか)を調べるための口 */
export type Evidence = {
  read(path: string): string | null;
  /** id → 項目のフォルダ名(src/items/<フォルダ>/) */
  dirOf(id: string): string | undefined;
};

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function nonEmpty(s: unknown): s is string {
  return typeof s === "string" && s.trim().length > 0;
}

export function validateItems(items: readonly Item[], ev?: Evidence): Issue[] {
  const issues: Issue[] = [];
  const add = (id: string, code: string, message: string) => issues.push({ id, code, message });
  const ids = new Set<string>();
  const orders = new Set<string>();

  for (const raw of items) {
    const it = raw as Partial<Item> & { id?: unknown };
    const id = typeof it.id === "string" ? it.id : "(id なし)";

    // id
    if (!nonEmpty(it.id) || !ID_RE.test(it.id)) add(id, "id-format", "id は小文字英数字とハイフン");
    else if (ids.has(it.id)) add(id, "id-duplicate", "id が重複している");
    else ids.add(it.id);

    // 分類と種類
    const cat = it.cat ? CATEGORY_BY_ID.get(it.cat) : undefined;
    if (!cat) add(id, "cat-unknown", `分類 ${String(it.cat)} は語彙にない`);
    if (it.kind !== "shader" && it.kind !== "motion") add(id, "kind-unknown", `種類 ${String(it.kind)} は語彙にない`);
    else if (cat && cat.kind !== it.kind) add(id, "kind-mismatch", `分類 ${cat.id} は ${cat.kind} の分類`);
    if (typeof it.order !== "number" || !Number.isInteger(it.order)) add(id, "order", "order は整数");
    else {
      const key = `${String(it.cat)}:${it.order}`;
      if (orders.has(key)) add(id, "order-duplicate", "同じ分類で order が重複している");
      orders.add(key);
    }

    // 文章
    for (const f of ["title", "summary", "lookFor", "caution"] as const) {
      if (!nonEmpty(it[f])) add(id, "text-missing", `${f} が空`);
    }
    if (nonEmpty(it.summary) && it.summary.length < 30) add(id, "text-short", "summary が短すぎる(30 字以上)");
    if (it.aka !== undefined && (!Array.isArray(it.aka) || !it.aka.every(nonEmpty))) add(id, "aka", "aka は空でない文字列の配列");

    // ループ
    if (typeof it.loop !== "number" || !Number.isFinite(it.loop) || it.loop <= 0 || it.loop > 60) {
      add(id, "loop", "loop は 0 より大きく 60 以下の秒数");
    }

    // 語彙
    if (!Array.isArray(it.uses) || it.uses.length === 0) add(id, "uses-empty", "用途が空");
    else {
      for (const u of it.uses) if (!(u in USES)) add(id, "uses-unknown", `用途 ${String(u)} は語彙にない`);
      if (new Set(it.uses).size !== it.uses.length) add(id, "uses-duplicate", "用途が重複している");
    }
    if (!Array.isArray(it.impressions) || it.impressions.length === 0) add(id, "impressions-empty", "印象が空");
    else {
      for (const u of it.impressions) if (!(u in IMPRESSIONS)) add(id, "impressions-unknown", `印象 ${String(u)} は語彙にない`);
      if (new Set(it.impressions).size !== it.impressions.length) add(id, "impressions-duplicate", "印象が重複している");
    }

    // 比較・数値・コツ
    if (!it.compare || !nonEmpty(it.compare.off) || !nonEmpty(it.compare.on)) add(id, "compare", "compare の off/on が空");
    if (!Array.isArray(it.values) || it.values.length === 0 || !it.values.every(nonEmpty)) add(id, "values", "数値チップが空");
    if (!Array.isArray(it.tips) || it.tips.length < 2 || !it.tips.every(nonEmpty)) add(id, "tips", "真似するときのポイントは 2 つ以上");

    // 作り方
    const m = it.methods as Item["methods"] | undefined;
    if (!m) add(id, "methods-missing", "methods がない");
    else {
      for (const k of REQUIRED_METHODS) {
        const mm = m[k];
        if (!mm) { add(id, "method-required", `必須の作り方 ${k} がない`); continue; }
        if (mm.code !== undefined) add(id, "method-code-inline", `必須の作り方 ${k} の code は書かない(決まった場所のファイルを載せる)`);
        if (mm.verified !== true) add(id, "method-unverified", `必須の作り方 ${k} が verified: true でない`);
      }
      for (const k of OPTIONAL_METHODS) {
        const mm = m[k];
        if (!mm) continue;
        if (typeof mm.verified !== "boolean") add(id, "method-verified-flag", `${k} の verified が真偽値でない`);
        if (!nonEmpty(mm.code) && !(Array.isArray(mm.steps) && mm.steps.length > 0)) add(id, "method-empty", `${k} にコードも手順もない`);
      }
      const hl = m.houdini?.lang;
      if (m.houdini && hl !== "vex" && hl !== "python") {
        add(id, "houdini-lang", "houdini の lang は vex か python(snippet.vex / snippet.py のどちらを載せるか)");
      }
      // 裏付けのファイル: 1 項目のフォルダと、必須 4 種のコードの実在
      if (ev && nonEmpty(it.id)) {
        const dir = ev.dirOf(it.id);
        if (dir !== undefined && dir !== it.id) add(id, "dir-mismatch", `フォルダ src/items/${dir}/ と id が違う(フォルダ名 = id にする)`);
        for (const file of ITEM_FILES) {
          if (ev.read(`src/items/${it.id}/${file}`) === null) add(id, "evidence-missing", `src/items/${it.id}/${file} がない`);
        }
        for (const k of REQUIRED_METHODS) {
          const p = methodFile({ id: it.id, methods: m }, k);
          if (ev.read(p) === null) add(id, "evidence-missing", `${k} のコードのファイル ${p} がない`);
        }
        if (ev.read(`houdini/${it.id}/build.py`) === null) add(id, "evidence-missing", `houdini/${it.id}/build.py がない`);
      }
    }

    // 関連と出典
    if (it.refs !== undefined) {
      if (!Array.isArray(it.refs)) add(id, "refs", "refs は配列");
      else for (const r of it.refs) {
        if (!r || !nonEmpty(r.title) || !nonEmpty(r.url) || !/^https:\/\//.test(r.url)) add(id, "refs", "refs は題名と https の URL");
      }
    }
  }

  // 関連先の存在(全件を見てから)
  for (const it of items) {
    for (const r of it.related ?? []) {
      if (r === it.id) add(it.id, "related-self", "関連に自分自身がある");
      else if (!ids.has(r)) add(it.id, "related-missing", `関連先 ${r} がない`);
    }
  }
  return issues;
}
