/* アルファ・トゥ・カバレッジ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "alpha-to-coverage",
  cat: "sampling",
  kind: "shader",
  order: 2050,
  title: "アルファ・トゥ・カバレッジ",
  aka: ["Alpha to Coverage"],
  summary: "葉のような切り抜き素材で、半端なアルファを画素内の一部のサンプルだけが覆う状態として描く。デモでは点群の一部が担う割合として、透け具合が決まる考え方をなぞらえる。",
  loop: 10,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "閾値で硬く切り抜かれる縁", on: "被覆割合で柔らかく透ける縁" },
  values: ["loop 10s", "count 68 · freq 10", "cycles 1 / loop · amp 0.46", "#5f0f40 → #fb8b24 → #e36414"],
};
export default meta;
