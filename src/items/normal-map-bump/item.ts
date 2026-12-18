/* 法線マップ(平らな壁の凹凸) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "normal-map-bump",
  cat: "shader-surface",
  kind: "shader",
  order: 220,
  title: "法線マップ(平らな壁の凹凸)",
  aka: [
    "Normal Map"
  ],
  summary: "形そのものは平らなまま、陰影の計算に使う法線だけを模様に沿って傾ける。レンガ壁が凹凸に見える様子と、同じ壁がのっぺり平らな状態を、揺れるランプの光で比べる。",
  loop: 6,
  uses: [
    "game",
    "product",
    "diagram"
  ],
  impressions: [
    "explanatory",
    "calm"
  ],
  compare: { off: "同じ壁がのっぺり平ら", on: "平らな壁がレンガの凹凸に見える" },
  values: ["loop 6s", "レンガ 48 個", "normalScale 1.00 / 0.00", "壁の厚み 0.18m"],
  related: [
    "blinn-phong-specular",
    "triplanar-mapping",
    "matcap-lookup"
  ],
};
export default meta;
