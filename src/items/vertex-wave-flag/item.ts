/* 頂点の波(旗のはためき) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vertex-wave-flag",
  cat: "shader-procedural",
  kind: "shader",
  order: 720,
  title: "頂点の波(旗のはためき)",
  aka: ["Vertex Wave", "Flag Wave", "頂点アニメーション", "布のはためき"],
  summary: "頂点シェーダーで板の点を前後に動かし、旗竿からの距離に比例して波の位相を遅らせる。振れ幅も竿から離れるほど大きくすると、根元は留まったまま波が先端へ伝わり、布がはためいて見える。",
  loop: 4,
  uses: ["game", "film", "ui"],
  impressions: ["brisk", "soft"],
  compare: { off: "止まった板", on: "根元から伝わる波" },
  values: ["振れ幅 0.2 · u^1.3", "波の数 1.4 · 2 周 / 4s", "はためき 0.015", "旗 1.9 × 1.05 · 72 × 40 分割"],
  related: ["wind-sway", "twist-deform", "radial-ripple"]
};
export default meta;
