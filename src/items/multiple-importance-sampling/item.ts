/* 多重重点サンプリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "multiple-importance-sampling",
  cat: "lighting",
  kind: "shader",
  order: 2850,
  title: "多重重点サンプリング",
  aka: ["Multiple Importance Sampling"],
  summary: "小さい光源と鋭い反射のどちらが効く場面でも、両方の分布を重み付けして混ぜれば粒立ちを抑えられる。デモでは二種類の点の集まりが重みで均される様子として見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一つの分布だけで引く", on: "二つの分布を重みで合成" },
  values: ["loop 10s", "count 47 · freq 10", "cycles 3 / loop · amp 0.4", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;
