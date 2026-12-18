/* 窓の霜 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "frost-window",
  cat: "shader-weather",
  kind: "shader",
  order: 110,
  title: "窓の霜",
  aka: ["Frost on Window", "霜の結晶", "窓霜"],
  summary: "窓ガラスの縁から中央へ、枝分かれする霜の結晶が白く広がる表現。縁からの距離にノイズで揺らぎを加えたマスクで霜の到達範囲を決め、ボロノイの境界線を結晶の枝として重ねると、寒い朝の窓になる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["calm", "dreamy"],
  compare: { off: "澄んだガラス越しの夜空", on: "縁から広がる白い霜の結晶" },
  values: ["loop 8s", "霜の到達 0.35〜0.62(呼吸)", "結晶の枝 voronoi 14×9", "月と星は霜の下で沈む"],
  related: ["snow-on-top", "particle-snowfall"],
};
export default meta;
