/* UV島単位の時間差出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uv-island-stagger-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2100,
  title: "UV島単位の時間差出現",
  aka: ["UV Island Stagger Reveal"],
  summary: "島の境界はもともと継ぎ目として存在するので、そこで出現を分けても新たな切れ目が見えにくい。部品ごとに現れることで組み立ての順序も伝えられる。デモでは部品ごとに順に現れる立体の表面として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "継ぎ目を跨いで切れる出現", on: "部品単位で現れる出現" },
  values: ["loop 10s", "count 12 · freq 16", "cycles 2 / loop · amp 0.555", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
