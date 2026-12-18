/* 布の波打つシート — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloth-wave-sheet",
  cat: "shader-surface",
  kind: "shader",
  order: 60,
  title: "布の波打つシート",
  aka: ["Cloth Wave", "布の変形", "カーテン"],
  summary: "吊るした布の頂点を、上辺からの距離に比例する重みで前後に波打たせる変形。留めた上辺は動かず裾ほど大きく揺れるので、カーテンや垂れ幕が風を受ける感じが作れる。",
  loop: 5,
  uses: ["film", "game", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "板のまま前後に揺れる", on: "裾ほど大きく波打つ布" },
  values: ["z = sin(3.2x − 4πt/5 + 1.8y) · 0.22 · w", "w は上辺 0・裾 1 の重み", "布 2.2 × 1.5 · 72 × 48 分割", "細かい波 0.03 を重ねる"],
  related: ["vertex-wave-flag", "sine-ripple-vertex", "wind-sway"]
};
export default meta;
