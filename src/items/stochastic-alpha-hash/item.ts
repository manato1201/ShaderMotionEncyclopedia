/* 葉むらの透け感(確率的アルファ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stochastic-alpha-hash",
  cat: "shader-surface",
  kind: "shader",
  order: 340,
  title: "葉むらの透け感(確率的アルファ)",
  aka: ["Stochastic Alpha", "Hashed Alpha", "スクリーンドア"],
  summary: "葉のカードをハッシュ値で確率的に間引くと、半透明の重なり順を気にしなくても、木漏れ日のように向こう側が透けて見える。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["calm", "immersive"],
  compare: { off: "全ての葉が不透明で壁になる", on: "確率で間引いて向こうが透ける" },
  values: ["loop 8s", "葉 620枚", "残す割合 58%"],
  related: ["alpha-test-cutout", "ordered-dither", "dissolve"]
};
export default meta;
