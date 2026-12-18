/* ワイヤーフレーム表示 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wireframe-overlay",
  cat: "shader-procedural",
  kind: "shader",
  order: 1350,
  title: "ワイヤーフレーム表示",
  aka: ["Wireframe", "三角形の辺", "重心座標"],
  summary: "三角形の重心座標を画素ごとに読み、辺に近い所だけ線として描いて、陰影の上に重ねる。モデルの分割の細かさや流れが、形を保ったまま確認できる。",
  loop: 8,
  uses: ["diagram", "game", "product"],
  impressions: ["explanatory", "tense"],
  compare: { off: "陰影だけの結び目", on: "三角形の辺を重ねる" },
  values: ["重心座標で辺を判定", "線幅は fwidth で一定", "結び目 120 × 20 分割", "amount 1.0"],
  related: ["retopology-quad-edge-flow", "split-vertex-hard-edges", "edge-outline"],
};
export default meta;
