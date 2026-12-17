/* ブラウンノイズ(乱歩の積分) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "brown-noise-integrated-walk",
  cat: "procedural",
  kind: "shader",
  order: 2100,
  title: "ブラウンノイズ(乱歩の積分)",
  aka: ["Brown Noise / Random Walk"],
  summary: "値がゆっくり漂い、細かいざらつきはほとんど残らない。デモではゆっくり漂う滑らかな曲線として見せ、細かくざらつく曲線との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "細かくざらつく曲線", on: "ゆっくり漂う滑らかな曲線" },
  values: ["loop 10s", "count 79 · freq 6", "cycles 2 / loop · amp 0.26", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
