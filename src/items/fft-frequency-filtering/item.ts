/* 周波数領域フィルタ(FFT) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fft-frequency-filtering",
  cat: "screen",
  kind: "shader",
  order: 2260,
  title: "周波数領域フィルタ(FFT)",
  aka: ["Frequency Domain Filtering"],
  summary: "周期的な縞ノイズは周波数空間では対になった山になるので、そこだけ消して戻せる。デモでは縞模様の板として、特定の周期だけが消える考え方をなぞらえる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "周期ノイズが全体に乗る", on: "特定周期だけが消える" },
  values: ["loop 4s", "count 21 · freq 11", "cycles 2 / loop · amp 0.33", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
