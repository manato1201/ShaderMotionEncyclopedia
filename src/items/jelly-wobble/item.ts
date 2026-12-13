/* ゼリーの揺れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jelly-wobble",
  cat: "deform",
  kind: "shader",
  order: 1060,
  title: "ゼリーの揺れ",
  aka: ["Jelly Wobble", "ぷるぷる", "ゼリー"],
  summary: "球を縦に潰すと横へ膨らみ、伸ばすと細くなる体積保存の変形を、速い正弦で繰り返す。赤道の膨らみを足すと、ゼリーやプリンのような柔らかい塊が震える感じになる。",
  loop: 6,
  uses: ["game", "ui", "film"],
  impressions: ["soft", "brisk"],
  compare: { off: "形はそのまま上下に弾む", on: "潰れて膨らむ震え" },
  values: ["縦 1 − 0.32a · 横 (1 + 0.21a) × 膨らみ", "a = sin(4πt/6)・3s で 1 往復", "赤道の膨らみ 最大 18%", "球 半径 0.85"],
  related: ["breathing-scale", "squash-stretch", "balloon-pinch"],
};
export default meta;
