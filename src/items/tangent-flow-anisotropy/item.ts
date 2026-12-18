/* 接線方向の異方性(円盤の筋に沿う光) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tangent-flow-anisotropy",
  cat: "shader-light",
  kind: "shader",
  order: 640,
  title: "接線方向の異方性(円盤の筋に沿う光)",
  aka: ["Anisotropic Highlight", "Tangent Flow", "ヘアライン"],
  summary: "表面の筋の向き(接線)を決め、ハイライトをその向きに引き伸ばす。円盤の同心円の筋に沿って、光が輪のように伸びて見える。",
  loop: 8,
  uses: ["product", "game", "film"],
  impressions: ["calm", "immersive"],
  compare: { off: "等方性の丸いハイライト", on: "接線に沿って伸ばす" },
  values: ["anisotropy 0.85", "shininess 90", "接線 = 同心円の向き"],
  related: ["aniso-highlight", "metalness-roughness-map", "cubemap-reflection"]
};
export default meta;
