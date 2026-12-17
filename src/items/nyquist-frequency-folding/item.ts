/* ナイキスト周波数と折り返し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "nyquist-frequency-folding",
  cat: "sampling",
  kind: "shader",
  order: 2010,
  title: "ナイキスト周波数と折り返し",
  aka: ["Nyquist Folding"],
  summary: "細かすぎる縞を粗い格子で拾うと、存在しない太い縞や逆向きの波として現れる。デモでは移動する縞模様の板として、見かけの周期が化ける折り返しをなぞらえる。",
  loop: 4,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "元の細かい縞そのまま", on: "偽の太い縞が現れる" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
