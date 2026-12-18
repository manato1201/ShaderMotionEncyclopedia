/* ステップ関数のマスク — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "step-mask",
  cat: "shader-procedural",
  kind: "shader",
  order: 590,
  title: "ステップ関数のマスク",
  aka: ["Step Mask", "step関数", "段差マスク"],
  summary: "連続した値を段々に切り分けるステップ関数で、地形の高さを等高線のような帯に分ける。なめらかな斜面が段々の棚田や地図の色分けに見えるようになる。",
  loop: 6,
  uses: ["game", "diagram", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "なめらかな高さの色", on: "段々に分かれた帯" },
  values: ["loop 6s", "段数 steps 5", "step(edge, x) が芯", "帯の境に線 edge 0.6", "水際から雪の山頂まで"],
  related: ["posterize", "dissolve", "height-fade-in"]
};
export default meta;
