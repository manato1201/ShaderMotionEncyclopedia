/* 弾んで止まる(反発係数) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bounce-decay",
  cat: "motion-physics",
  kind: "motion",
  order: 20,
  title: "弾んで止まる(反発係数)",
  aka: ["Bounce", "反発係数", "Coefficient of Restitution", "減衰するバウンド"],
  summary: "落とした球が弾むたびに、跳ね返る速さを反発係数 e 倍にする。頂点の高さは e² 倍、空中の時間は e 倍ずつ縮み、弾みは有限の時間で止まる。区間を時間から求める閉じた式なので、物理演算なしで決まった動きになる。",
  loop: 5,
  uses: ["game", "ui", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "同じ高さで弾み続ける", on: "反発で弾みが小さくなる" },
  values: [
    "e 0.62 · h0 1.6 · g 9.8",
    "頂点 h0 · e^(2n)",
    "空中 2 · t0 · e^n",
    "止まるまで t0 · (1 + 2e/(1−e)) ≈ 2.44s",
  ],
  related: ["squash-stretch", "spring-settle", "domino-chain", "shatter-burst"]
};
export default meta;
