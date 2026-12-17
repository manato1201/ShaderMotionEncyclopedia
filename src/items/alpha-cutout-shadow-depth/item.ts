/* アルファ切り抜きの影深度 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "alpha-cutout-shadow-depth",
  cat: "lighting",
  kind: "shader",
  order: 2480,
  title: "アルファ切り抜きの影深度",
  aka: ["Alpha-Tested Shadow Depth"],
  summary: "板ポリゴンの葉は影地図でも切り抜かないと四角い影になるため、深度描画時にテクスチャのアルファで捨てる。デモでは穴の開いた影の模様として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "四角い板の影", on: "穴の開いた葉の影" },
  values: ["loop 8s", "count 62 · freq 9", "cycles 3 / loop · amp 0.24", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;
