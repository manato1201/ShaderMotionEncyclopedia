/* 測地ボクセルによるスキンウェイト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "geodesic-voxel-binding-weights",
  cat: "deform",
  kind: "shader",
  order: 2030,
  title: "測地ボクセルによるスキンウェイト",
  aka: ["Geodesic Voxel Binding"],
  summary: "立体内部をボクセル化し、内部を通る測地距離でボーンの影響を割り当て、近いだけの別部位へ影響が漏れるのを防ぐ。デモでは腕と胴が近い場所でも、影響の色が部位ごとに分かれて漏れない様子として見せる。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "直線距離で漏れる影響", on: "内部距離で分かれた影響" },
  values: ["loop 4s", "count 51 · freq 8", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;
