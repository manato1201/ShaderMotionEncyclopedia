/* 重なりで奥行きを伝える(手前の物が奥の物を隠す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "occlusion-overlap",
  cat: "depth",
  kind: "motion",
  order: 100,
  title: "重なりで奥行きを伝える(手前の物が奥の物を隠す)",
  aka: ["Occlusion", "オクルージョン", "重なり"],
  summary: "奥行きの違う物を視線の方向に寄せて並べ、手前の物が奥の物の一部を隠すようにする。隠れた部分と、のぞく部分の境目が前後関係をそのまま示すので、遠近感の弱い絵でも奥行きが読める。",
  loop: 6,
  uses: ["film", "game", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "並べただけ", on: "手前の物が奥の物を隠す" },
  values: [
    "箱 5 つ · 幅 0.9",
    "奥行き間隔 0.8(z 1.6 → -1.6)",
    "off 横間隔 1.2",
    "on 横ずれ 0.18 ずつ",
    "高さ 1.2 → 2.4(奥ほど高い)",
    "カメラ横揺れ ±0.55 · sin 6s 周期",
    "FOV 42°",
  ],
  related: ["parallax-layers", "contact-shadow-cue"],
};
export default meta;
