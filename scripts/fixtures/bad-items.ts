/* verify:data の失敗フィクスチャ。各項目は expect のエラー code で落ちなければならない。
   検証が「本当に効いている」ことを毎回先に確かめるために使う(壊れた検証が全件 OK を出すのを防ぐ)。 */
import type { Item } from "../../src/data/types";

const ok = (over: Partial<Item> & { id: string }): Item => ({
  cat: "shader-sf",
  kind: "shader",
  order: 100,
  title: "見本",
  summary: "検証用の見本。三十字を超える長さの説明文をここに置いておく。これで足りる。",
  loop: 4,
  uses: ["game"],
  impressions: ["calm"],
  compare: { off: "なし", on: "あり" },
  values: ["t 4s"],
  lookFor: "見るところ",
  caution: "注意",
  tips: ["一つ目", "二つ目"],
  methods: {
    three: { verified: true },
    glsl: { verified: true },
    hlsl: { verified: true },
    houdini: { lang: "vex", verified: true },
  },
  ...over,
});

export const FIXTURE: { item: Item; expect: string }[] = [
  { expect: "id-format", item: ok({ id: "Bad_ID", order: 1 }) },
  { expect: "id-duplicate", item: ok({ id: "dup-a", order: 2 }) },
  { expect: "id-duplicate", item: ok({ id: "dup-a", order: 3 }) },
  { expect: "cat-unknown", item: ok({ id: "cat-x", order: 4, cat: "nope" as Item["cat"] }) },
  { expect: "kind-mismatch", item: ok({ id: "kind-x", order: 5, kind: "motion" }) },
  { expect: "uses-unknown", item: ok({ id: "uses-x", order: 6, uses: ["web" as Item["uses"][number]] }) },
  { expect: "impressions-empty", item: ok({ id: "imp-x", order: 7, impressions: [] }) },
  { expect: "loop", item: ok({ id: "loop-x", order: 8, loop: 0 }) },
  { expect: "tips", item: ok({ id: "tips-x", order: 9, tips: ["一つだけ"] }) },
  { expect: "method-required", item: ok({ id: "meth-x", order: 10, methods: {
    three: { verified: true }, glsl: { verified: true }, hlsl: { verified: true },
  } as unknown as Item["methods"] }) },
  { expect: "method-unverified", item: ok({ id: "unver-x", order: 11, methods: {
    three: { verified: true }, glsl: { verified: true },
    hlsl: { verified: false }, houdini: { lang: "vex", verified: true },
  } }) },
  { expect: "related-missing", item: ok({ id: "rel-x", order: 12, related: ["no-such-item"] }) },
  { expect: "text-missing", item: ok({ id: "text-x", order: 13, caution: "  " }) },
  { expect: "order-duplicate", item: ok({ id: "order-x", order: 1 }) },
  { expect: "method-code-inline", item: ok({ id: "inline-x", order: 15, methods: {
    three: { code: "貼ったコード", verified: true }, glsl: { verified: true },
    hlsl: { verified: true }, houdini: { lang: "vex", verified: true },
  } }) },
  { expect: "houdini-lang", item: ok({ id: "hlang-x", order: 16, methods: {
    three: { verified: true }, glsl: { verified: true },
    hlsl: { verified: true }, houdini: { lang: "glsl", verified: true },
  } }) },
  { expect: "compare", item: ok({ id: "cmp-x", order: 14, compare: { off: "", on: "あり" } }) },
];
