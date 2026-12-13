/* 金属度・粗さマップ(質感の分布図) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "metalness-roughness-map",
  cat: "surface",
  kind: "shader",
  order: 1010,
  title: "金属度・粗さマップ(質感の分布図)",
  aka: ["Metalness Roughness Map", "PBRマップ", "ORM"],
  summary: "金属度と粗さを場所ごとに変える分布図を読み、同じ板の上で金属の区画と非金属の区画、磨かれた面と荒れた面を切り替える。本来は色ではなく質感の地図として使うが、このデモでは金属らしさが読めるようアルベドも灰色から差し色へ変えている。",
  loop: 8,
  uses: ["game", "product", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "全体が金属度0.5・粗さ0.45", on: "分布図で区画ごとに変える" },
  values: ["区画 4×4", "金属度 0→1(横)", "粗さ 0.10→0.85(縦)", "比較off 金属度0.5・粗さ0.45"],
  related: ["clearcoat-layer", "roughness-variation", "dielectric-f0"],
};
export default meta;
