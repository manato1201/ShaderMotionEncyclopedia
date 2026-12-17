/* 等角サンプリングによる体積光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "equiangular-volume-light-sampling",
  cat: "volumetrics",
  kind: "shader",
  order: 2260,
  title: "等角サンプリングによる体積光",
  aka: ["Equiangular Sampling"],
  summary: "等角サンプリングは光源を見込む角度を均等に分けて標本位置を決め、逆二乗で明るい近傍へ標本を集中させる。デモでは光源近くに標本が密に並ぶ様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "等間隔では光源近傍を外す", on: "角度均等で近傍に標本が集まる" },
  values: ["loop 8s", "count 34 · freq 3", "cycles 1 / loop · amp 0.225", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
