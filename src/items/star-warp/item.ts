/* 星のワープ(放射状に流れる星) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "star-warp",
  cat: "shader-sf",
  kind: "shader",
  order: 300,
  title: "星のワープ(放射状に流れる星)",
  aka: ["Star Warp", "スターフィールド", "ワープ"],
  summary: "板の上に 72 個の星を置き、それぞれを中心から外へ加速しながら流す。星は点ではなく、速度に比例した長さの筋として描くので、前に進んでいる感じが出る。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["immersive", "brisk", "dreamy"],
  compare: { off: "止まった星", on: "中心から放射状に伸びる" },
  values: [
    "星 72 個",
    "半径 0.04 → 1.85 · pow 1.6 で加速",
    "2 周 / 6s(fract で循環)",
    "筋の長さ = 速度 × 露出 0.18s",
    "star size 0.011 · glow 2.2",
  ],
  related: ["dissolve", "bloom-threshold", "vignette"]
};
export default meta;
