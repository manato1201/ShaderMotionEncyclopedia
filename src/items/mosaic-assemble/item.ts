/* モザイクの小片が集まって形になる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mosaic-assemble",
  cat: "reveal",
  kind: "shader",
  order: 1100,
  title: "モザイクの小片が集まって形になる",
  aka: ["Mosaic Assemble", "小片の集合", "タイル出現"],
  summary: "形を立体的な格子の小片に分け、小片ごとの乱数の順番で現れさせる。現れたばかりの小片の縁を光らせると、タイルが貼られていくように形が組み上がる。",
  loop: 6,
  uses: ["product", "film", "game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "透明度で一様に出す", on: "小片を乱数の順に貼る" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "小片の分割 9", "順番は小片のハッシュ", "edge 0.08 · glow 4"],
  related: ["checker-wipe", "particle-assemble", "edge-glow-dissolve"],
};
export default meta;
