/* ねじれた塔(ドメインのねじり) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-twist-domain",
  cat: "shader-procedural",
  kind: "shader",
  order: 490,
  title: "ねじれた塔(ドメインのねじり)",
  aka: ["SDF Twist Domain"],
  summary: "座標を高さごとに回すと、まっすぐな塔が螺旋にねじれる。メッシュを直接ねじるのと違い、窓や稜の細部が潰れずに回っていく。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "まっすぐな塔", on: "階ごとに回って螺旋になる" },
  values: ["loop 5s", "twist 165deg", "floors 26"],
};
export default meta;
