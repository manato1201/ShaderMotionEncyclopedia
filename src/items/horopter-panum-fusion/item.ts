/* ホロプターとパヌム融合域 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "horopter-panum-fusion",
  cat: "depth",
  kind: "motion",
  order: 2030,
  title: "ホロプターとパヌム融合域",
  aka: ["Horopter and Panum Fusion Area"],
  summary: "注視点を通る曲面上の点は左右で対応する位置に映り、その周囲の一定範囲ではずれがあっても一つの像に融合する。この範囲の外では複視になる。デモでは対応点の曲面と、その周囲の融合できる帯として見せる。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "融合の範囲を考えない配置", on: "融合域の中で立体になる配置" },
  values: ["loop 6s", "count 42 · freq 9", "cycles 3 / loop · amp 0.24", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
