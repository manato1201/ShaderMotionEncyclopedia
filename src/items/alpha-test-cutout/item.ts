/* アルファテストの切り抜き(葉の板) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "alpha-test-cutout",
  cat: "shader-surface",
  kind: "shader",
  order: 30,
  title: "アルファテストの切り抜き(葉の板)",
  aka: ["Alpha Test", "Cutout", "切り抜き"],
  summary: "透明度の値がしきい値を下回る画素を捨て、板一枚から葉のような輪郭を切り抜く。半透明の重なり順を気にせず、深度を書いたまま形を作れる。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["calm", "explanatory"],
  compare: { off: "半透明で重ねる(板の縁が見える)", on: "しきい値で切り抜く" },
  values: ["cutoff 0.5", "葉の格子 3×4", "両面描画・深度書き込みあり"],
  related: ["stochastic-alpha-hash", "dissolve", "albedo-tint-mask"]
};
export default meta;
