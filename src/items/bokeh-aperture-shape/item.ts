/* ボケの絞り形状 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bokeh-aperture-shape",
  cat: "screen",
  kind: "shader",
  order: 2030,
  title: "ボケの絞り形状",
  aka: ["Bokeh Aperture Shape"],
  summary: "レンズの絞りの形がそのままぼけた光点の形になるため、核の輪郭が画の個性になる。デモでは点の格子の板で光点が広がる様子として、核の形の考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "形の無い滑らかなぼけ", on: "絞りの形をした光点の像" },
  values: ["loop 6s", "count 42 · freq 13", "cycles 3 / loop · amp 0.32", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
