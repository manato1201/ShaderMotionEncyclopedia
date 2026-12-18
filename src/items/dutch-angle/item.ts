/* 傾けた画面(ダッチアングル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dutch-angle",
  cat: "motion-camera",
  kind: "motion",
  order: 70,
  title: "傾けた画面(ダッチアングル)",
  aka: ["Dutch Angle", "傾斜ショット", "カメラのロール"],
  summary: "カメラの位置と見る点は変えず、視線の軸まわりにカメラを傾けて水平線を斜めにする。柱の垂直や梁の水平が画面の縁とずれることで、不安や勢い、酔いのような感覚が生まれる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["tense", "bold"],
  compare: { off: "水平", on: "カメラを傾ける" },
  values: [
    "ロール ±18°",
    "周期 6s · sin",
    "カメラ (0, 1.8, 7)",
    "見る点 (0, 1.2, 0)",
    "FOV 42°",
  ],
  related: ["dolly-zoom"]
};
export default meta;
