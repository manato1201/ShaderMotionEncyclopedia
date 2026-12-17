/* Oklabの知覚均等補間 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "oklab-perceptual-distance",
  cat: "colorscience",
  kind: "shader",
  order: 2050,
  title: "Oklabの知覚均等補間",
  aka: ["Oklab Perceptual Interpolation"],
  summary: "RGB直線補間では中間で明度が落ちたり色相が寄ったりする。デモでは曲線に並ぶ粒として、二色間を進む経路の違いをなぞらえる。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "RGB補間で中間が濁る", on: "Oklab補間で明度が滑らか" },
  values: ["loop 10s", "count 40 · freq 15", "cycles 1 / loop · amp 0.36", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;
