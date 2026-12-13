/* ビローノイズ(丸い雲のうねり) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "billow-noise",
  cat: "procedural",
  kind: "shader",
  order: 1040,
  title: "ビローノイズ(丸い雲のうねり)",
  aka: ["Billow Noise", "雲ノイズ"],
  summary: "ノイズの絶対値を 1 から引いて重ねると、ノイズが 0 を横切る所に明るい稜線が網目状に走る。符号を折り返すだけで、同じノイズからまったく違う質感が作れる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "ふつうの fBm", on: "1 − |ノイズ| を重ねる" },
  values: ["4 オクターブ", "v = 1 − |ノイズ|", "scale 2.0", "8s ループ"],
  related: ["fbm-terrain-height", "simplex-noise", "turbulence-marble"],
};
export default meta;
