/* 差集合で彫り込む — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "csg-subtraction",
  cat: "sdf",
  kind: "shader",
  order: 2070,
  title: "差集合で彫り込む",
  aka: ["CSG Subtraction"],
  summary: "彫られた内壁にも距離場が定義され、影や法線がそのまま計算できる。デモでは部品が組み上がる様子として、塊から形を彫る考え方をなぞらえる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "見た目だけ穴を開ける", on: "内壁まで距離場で定義する" },
  values: ["loop 5s", "count 54 · freq 7", "cycles 3 / loop · amp 0.45", "#6d597a → #b56576 → #eaac8b"],
};
export default meta;
