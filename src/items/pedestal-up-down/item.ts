/* ペデスタル(真上に上げ下げ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pedestal-up-down",
  cat: "motion-camera",
  kind: "motion",
  order: 230,
  title: "ペデスタル(真上に上げ下げ)",
  aka: ["Pedestal", "垂直移動"],
  summary: "カメラを前後させず、真上・真下へだけ動かす。前後の距離が変わらないので大きさはほぼ保たれ(この例では約 8% 小さくなり)、背景の横線との位置関係だけが上下にずれる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "クレーン(弧を描いて寄る)", on: "ペデスタル(真上に移動)" },
  values: ["高さ 0.65 → 3.1", "前後 z 4.6 一定", "off z 4.6 → 3.4", "FOV 40°"],
  related: ["crane-reveal", "low-angle-hero", "high-angle-overview", "gimbal-orbit-tilt"]
};
export default meta;
