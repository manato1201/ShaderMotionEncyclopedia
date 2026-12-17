/* アナモルフィックフレアの横筋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anamorphic-flare-streak",
  cat: "screen",
  kind: "shader",
  order: 2110,
  title: "アナモルフィックフレアの横筋",
  aka: ["Anamorphic Flare Streak"],
  summary: "アナモルフィックレンズでは強い光が横一文字の筋になって伸びる。デモでは縞模様の板として、一方向へだけ伸びる筋の考え方をなぞらえる。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "光源が点のまま", on: "水平の筋が画面を横切る" },
  values: ["loop 4s", "count 66 · freq 14", "cycles 3 / loop · amp 0.48", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
