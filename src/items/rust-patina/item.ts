/* 錆 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rust-patina",
  cat: "shader-surface",
  kind: "shader",
  order: 290,
  title: "錆",
  aka: ["Rust", "Patina", "腐食"],
  summary: "鋼板の上にノイズの斑で茶色い錆を広げ、リベットの下へ垂れ筋を伸ばす。錆の部分だけ光沢を落とすと、雨ざらしの鉄板の質感になる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["calm", "explanatory"],
  compare: { off: "きれいな鋼板", on: "斑と垂れ筋の錆" },
  values: ["loop 6s", "錆の広がり rust 0.65", "垂れ筋 streak 0.7", "鋼 #8d939b → 錆 #8a4a26 / #5d2f18", "錆は光沢なし"],
  related: ["metalness-roughness-map", "dissolve", "posterize"]
};
export default meta;
