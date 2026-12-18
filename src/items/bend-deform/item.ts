/* 曲げの変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bend-deform",
  cat: "shader-procedural",
  kind: "shader",
  order: 10,
  title: "曲げの変形",
  aka: ["Bend Deformer", "ベンド", "曲げる"],
  summary: "頂点シェーダーで、高さごとに回転角を増やしながら塔を円弧に沿って曲げる。根元は立ったまま頂上ほど大きく倒れるので、柱や木、腕のような細長い形をしならせる動きに使える。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["soft", "bold"],
  compare: { off: "塔全体を傾けるだけ", on: "高さに比例して円弧に曲がる" },
  values: ["曲率 k = 0.42 · sin(2πt/6)", "頂上の回転角 最大 53°", "x' = R − (R−x)cos(ky)", "塔 0.7 × 2.2 · 高さ 64 分割"],
  related: ["twist-deform", "shear-deform", "taper-deform"]
};
export default meta;
