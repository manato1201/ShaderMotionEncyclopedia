/* アナモルフィックフレアの横筋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anamorphic-flare-streak",
  cat: "shader-light",
  kind: "shader",
  order: 30,
  title: "アナモルフィックフレアの横筋",
  aka: ["Anamorphic Flare Streak"],
  summary: "アナモルフィックレンズでは強い光が横一文字の青い筋になって伸びる。夜の街で街灯と車のヘッドライトから水平の筋が画面を横切る。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "光源が丸くにじむだけ", on: "水平の青い筋が画面を横切る" },
  values: ["loop 4s", "streak up to 26x", "street lamps 3"],
};
export default meta;
