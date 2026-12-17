/* 距離場による衝突の押し戻し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-collision-pushout",
  cat: "sdf",
  kind: "shader",
  order: 2270,
  title: "距離場による衝突の押し戻し",
  aka: ["SDF Collision Pushout"],
  summary: "深くめり込むほど押し戻し量が大きく、向きは勾配が与える。デモでは群れの要素の動きとして、粒が形の内側から表面へ押し出される考え方をなぞらえる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "形ごとに衝突判定を書く", on: "距離と勾配で押し戻す" },
  values: ["loop 6s", "count 105 · freq 14", "cycles 4 / loop · amp 0.18", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
