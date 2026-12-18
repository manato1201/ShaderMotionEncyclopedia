/* 正面から現れるディゾルブ(面の向き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "facing-ratio-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 90,
  title: "正面から現れるディゾルブ(面の向き)",
  aka: ["Facing Ratio Reveal"],
  summary: "視線に正対する面から先に現れる出現。同じ青銅の胸像を3体並べ、実体・輪郭が溶ける途中・正面だけが残る段階を見比べる。形の正面が先に読め、輪郭側が後から付いてくる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "全体が一様に薄く現れる", on: "正面から輪郭へ現れる" },
  values: ["loop 6s", "胸像3体(位相ずらし)", "境目は発光"],
};
export default meta;
