/* 法線マップ(凹凸の見せかけ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  "id": "normal-map-bump",
  "cat": "surface",
  "kind": "shader",
  "order": 100,
  "title": "法線マップ(凹凸の見せかけ)",
  "aka": [
    "Normal Map",
    "バンプマッピング"
  ],
  "summary": "形そのものは平らなまま、陰影の計算に使う法線だけを模様に沿って傾ける。光の当たり方が場所ごとに変わり、凹凸があるように見える。",
  "loop": 6,
  "uses": [
    "game",
    "product",
    "diagram"
  ],
  "impressions": [
    "explanatory",
    "calm"
  ],
  "compare": {
    "off": "平らな面",
    "on": "法線を揺らして凹凸に見せる"
  },
  "values": [
    "模様 6周期×6周期",
    "強さ 1.0",
    "揺れ ±0.45 rad / 6s"
  ],
  "related": [
    "blinn-phong-specular",
    "triplanar-mapping",
    "matcap-lookup"
  ]
};
export default meta;
