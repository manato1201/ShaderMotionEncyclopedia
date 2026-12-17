/* sRGB伝達関数の区分関数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "srgb-piecewise-transfer",
  cat: "colorscience",
  kind: "shader",
  order: 2020,
  title: "sRGB伝達関数の区分関数",
  aka: ["sRGB Piecewise Transfer Function"],
  summary: "単純なガンマ近似と違い、暗部では直線区間が傾きの発散を避ける。デモでは曲線に並ぶ粒として、伝達曲線の形をなぞらえる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "冪関数だけでは黒付近で傾きが際限なく大きくなる", on: "直線部で黒付近の傾きが有限に保たれる" },
  values: ["loop 5s", "count 19 · freq 6", "cycles 2 / loop · amp 0.225", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
