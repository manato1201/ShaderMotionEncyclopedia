/* 粗さのムラ(指紋と汚れのつや消し) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "roughness-variation",
  cat: "shader-surface",
  kind: "shader",
  order: 280,
  title: "粗さのムラ(指紋と汚れのつや消し)",
  aka: ["Roughness Variation", "Smudge", "汚れマップ"],
  summary: "粗さにノイズのムラを入れ、磨かれた面の中に指紋や汚れのようなつやの消えた斑を作る(模様は指紋の筋ではなくfbmノイズの斑)。色は変えなくても、ハイライトの形が崩れて使用感が出る。",
  loop: 8,
  uses: ["product", "game", "film"],
  impressions: ["calm", "immersive"],
  compare: { off: "粗さ0.35で一様", on: "ノイズで粗さにムラを入れる" },
  values: ["roughness 0.35 + ムラ最大0.50(上限0.85)", "ムラの scale 3", "色は変えない · metalness 0.65"],
  related: ["metalness-roughness-map", "detail-normal-blend", "clearcoat-layer"]
};
export default meta;
