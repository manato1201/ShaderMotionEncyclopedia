/* ズームとドリーの違い — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "zoom-vs-dolly",
  cat: "motion-camera",
  kind: "motion",
  order: 410,
  title: "ズームとドリーの違い",
  aka: ["Zoom vs Dolly", "画角と距離", "寄り方の比較"],
  summary: "被写体が同じ倍率で大きくなるように揃えて、画角を狭めるズームと、カメラ自体が近づくドリーを比べる。ズームでは前後の物の大きさの比が変わらず、ドリーでは手前が速く、奥が遅く大きくなる。",
  loop: 6,
  uses: ["film", "game", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "ズーム(距離は固定)", on: "ドリー(画角は固定)" },
  values: [
    "被写体の倍率 ×1.70(両方共通)",
    "FOV 46° → 28.0°(ズーム)",
    "距離 3.53 → 2.08(ドリー)",
    "手前の柱 ×1.70 / ×2.35",
    "奥の柱 ×1.70 / ×1.24",
    "寄る 2.4s · 戻る 2.4s",
  ],
  related: ["dolly-zoom", "parallax-layers", "truck-slide", "arc-motion"]
};
export default meta;
