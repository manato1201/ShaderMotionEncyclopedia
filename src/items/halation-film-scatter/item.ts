/* ハレーション(明部の赤い暈) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "halation-film-scatter",
  cat: "shader-post",
  kind: "shader",
  order: 220,
  title: "ハレーション(明部の赤い暈)",
  aka: ["Halation"],
  summary: "フィルム撮影では強い光が乳剤の裏で反射して戻り、明部の周りに赤橙色の暈が広がる。デモは夜の街灯で、暈のあるフィルムの絵と素の明部を比べる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "白い光だけ・暈なし", on: "明部の周りに赤橙の暈" },
  values: ["loop 6s", "暈の半径 約 1.55 m", "赤橙の加算スプライト"],
};
export default meta;
