/* ゲルストナー波の重ね合わせと急峻さ配分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gerstner-wave-displacement",
  cat: "deform",
  kind: "shader",
  order: 2290,
  title: "ゲルストナー波の重ね合わせと急峻さ配分",
  aka: ["Summed Gerstner Waves"],
  summary: "方向と波長の違うゲルストナー波を重ね、各波の急峻さ係数・波数・振幅の積の合計が1を超えないよう配分して海面を作る。デモでは大きなうねりの上に小さな波頭が重なり、自己交差せずに尖る様子として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "一方向だけの波", on: "重なって尖る波頭の海面" },
  values: ["loop 5s", "count 73 · freq 6", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
