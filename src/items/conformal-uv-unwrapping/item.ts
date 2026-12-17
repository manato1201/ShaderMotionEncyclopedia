/* 等角UV展開(LSCM) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "conformal-uv-unwrapping",
  cat: "geometryproc",
  kind: "shader",
  order: 2150,
  title: "等角UV展開(LSCM)",
  aka: ["Least Squares Conformal Maps"],
  summary: "角度の歪みを最小にする最小二乗問題を解き、局所的な形の角度を保ちながら平面へ展開する。デモでは市松模様の小さな正方形の形が保たれたまま、その大きさが場所で変わる様子として見せる。",
  loop: 10,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "角度の崩れた展開", on: "角度を保った展開" },
  values: ["loop 10s", "count 34 · freq 3", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;
