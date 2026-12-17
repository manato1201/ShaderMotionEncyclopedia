/* オープンスィンプレックスノイズ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "open-simplex-noise",
  cat: "procedural",
  kind: "shader",
  order: 2220,
  title: "オープンスィンプレックスノイズ",
  aka: ["OpenSimplex Noise"],
  summary: "軸に沿った方向性が弱く、等方的なうねりが得られる。デモでは等方的なうねりとして見せ、軸方向の癖のあるうねりとの対比で原理が読めるようにする。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "軸方向の癖のあるうねり", on: "等方的なうねり" },
  values: ["loop 5s", "count 83 · freq 10", "cycles 2 / loop · amp 0.56", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
