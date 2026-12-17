/* HSLとHSVの立体 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hsl-hsv-geometry",
  cat: "colorscience",
  kind: "shader",
  order: 2040,
  title: "HSLとHSVの立体",
  aka: ["HSL vs HSV Geometry"],
  summary: "同じ彩度と明るさの指定でも、二つの空間では白や黒への近づき方が違う。デモでは色相環を回る要素の並びとして、両空間の色の巡りを模式的に見せる。",
  loop: 8,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "一つの円柱として混同する", on: "二つの立体の断面が分かれる" },
  values: ["loop 8s", "count 33 · freq 12", "cycles 4 / loop · amp 0.315", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
