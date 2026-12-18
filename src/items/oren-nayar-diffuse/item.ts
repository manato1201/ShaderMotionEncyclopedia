/* 粗い面の拡散(オーレン・ネイヤー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "oren-nayar-diffuse",
  cat: "shader-light",
  kind: "shader",
  order: 410,
  title: "粗い面の拡散(オーレン・ネイヤー)",
  aka: ["Oren-Nayar", "粘土の陰影", "粗面拡散"],
  summary: "粘土や布のような粗い面では、微小面同士の遮蔽と相互反射で明暗の境目付近がランバートより明るく残る。粗さ σ でその持ち上がりを調整し、視線の向きにも依存する陰影になる。",
  loop: 8,
  uses: ["film", "product", "game"],
  impressions: ["soft", "calm"],
  compare: { off: "ランバート拡散", on: "オーレン・ネイヤー(σ = 0.60)" },
  values: ["σ 0.60 rad", "A 0.74 · B 0.36", "term = clamp(N·L·(A + B·max(cosφ,0)·sinα·tanβ), 0, 1.4)", "揺れ ±20° / 8s"],
  related: ["lambert-diffuse", "wrap-lighting", "minnaert-limb-darkening"]
};
export default meta;
