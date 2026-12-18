/* 形にめり込まない粒子の押し戻し(SDF 衝突) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-collision-pushout",
  cat: "motion-physics",
  kind: "motion",
  order: 300,
  title: "形にめり込まない粒子の押し戻し(SDF 衝突)",
  aka: ["SDF Collision Pushout"],
  summary: "符号付き距離場があれば、深くめり込むほど大きく、勾配の向きへ押し戻せる。デモは粒子の流れがトーラスの彫像へぶつかり、表面を滑って避ける様子を見せる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "押し戻しなし・通り抜ける", on: "距離と勾配で表面へ押し戻す" },
  values: ["loop 6s", "粒子 260 個", "押し戻し = 粒半径 - 距離"],
};
export default meta;
