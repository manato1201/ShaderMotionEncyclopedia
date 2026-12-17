/* HLG伝達関数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hlg-hdr-transfer",
  cat: "colorscience",
  kind: "shader",
  order: 2170,
  title: "HLG伝達関数",
  aka: ["Hybrid Log-Gamma (HLG)"],
  summary: "絶対輝度を持たないため表示環境に応じて明るさを適応できる。デモでは曲線に並ぶ粒として、二つの曲線の継ぎ目をなぞらえる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "一つの曲線で広域を担う", on: "ガンマ部と対数部がつながる" },
  values: ["loop 5s", "count 28 · freq 9", "cycles 1 / loop · amp 0.495", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;
