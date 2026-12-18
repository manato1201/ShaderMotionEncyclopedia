/* マンデルブロ集合 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mandelbrot-set",
  cat: "shader-procedural",
  kind: "shader",
  order: 280,
  title: "マンデルブロ集合",
  aka: ["Mandelbrot Set", "フラクタル", "複素平面"],
  summary:
    "複素平面の各点で z²+c を繰り返し、発散までの回数で色を付ける。境界へズームするほど同じ渦巻き構造が現れ続ける、フラクタルの代表的な絵になる。",
  loop: 10,
  uses: ["diagram", "ui", "film"],
  impressions: ["dreamy", "immersive", "explanatory"],
  compare: { off: "全体像で静止", on: "境界へズームし続ける" },
  values: [
    "loop 10s",
    "反復 最大 120 回",
    "ズーム 最大 ×180",
    "中心 (−0.7436, 0.1318)",
    "滑らか着色 log 補正",
  ],
};
export default meta;
