/* 頂点アニメーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vertex-animation-texture",
  cat: "shader-procedural",
  kind: "shader",
  order: 700,
  title: "頂点アニメーション",
  aka: ["Vertex Animation Texture", "VAT", "頂点アニメーションテクスチャ"],
  summary:
    "頂点の動きをあらかじめテクスチャに焼き込み、頂点シェーダーがそれを読んで形を動かす技法。旗の波打ちのような変形を、骨も物理演算もなしに、テクスチャ 1 枚と頂点の読み取りだけで再生できる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "焼き込みを使わない平らな旗", on: "テクスチャから再生する波打つ旗" },
  values: [
    "loop 4s",
    "焼き込み 375 頂点 × 32 フレーム",
    "テクスチャ RGBA float 375×32",
    "フレーム間を補間して再生",
    "波の振幅 最大 0.22 m(先端)",
  ],
  related: ["vertex-wave-flag", "cloth-wave-sheet"],
};
export default meta;
