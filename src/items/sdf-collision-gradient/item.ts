/* SDF衝突の半径オフセット — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-collision-gradient",
  cat: "physics",
  kind: "motion",
  order: 2130,
  title: "SDF衝突の半径オフセット",
  aka: ["SDF Collision with Radius Offset"],
  summary: "距離場を半径の分だけ膨らませた等値面が接触面になり、中心がその内側へ入った分だけ勾配方向へ戻せばよい。デモでは距離の等高線の中で物体が表面へ押し戻される様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "形状ごとに判定を書く", on: "距離場で押し戻す" },
  values: ["loop 8s", "count 56 · freq 7", "cycles 3 / loop · amp 0.3", "#3a0ca3 → #7209b7 → #4cc9f0"],
};
export default meta;
