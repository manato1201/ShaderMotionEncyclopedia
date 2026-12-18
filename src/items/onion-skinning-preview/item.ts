/* オニオンスキン(前後コマの重ね表示) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "onion-skinning-preview",
  cat: "motion-character",
  kind: "motion",
  order: 220,
  title: "オニオンスキン(前後コマの重ね表示)",
  aka: ["Onion Skinning"],
  summary: "アニメーション制作で前後のコマを薄く重ねて表示すると、現在描いているコマの動きのつながりや間隔を確認できる。作画支援の基本機能。",
  loop: 10,
  uses: ["film", "ui"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "現在のコマだけが見える", on: "前後のコマを重ねて確認できる" },
  values: ["loop 10s", "前後 ±7 コマ", "24fps"],
};
export default meta;
