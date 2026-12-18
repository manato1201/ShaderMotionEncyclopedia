/* ドリーズーム(被写体はそのまま、背景だけが迫る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dolly-zoom",
  cat: "motion-camera",
  kind: "motion",
  order: 60,
  title: "ドリーズーム(被写体はそのまま、背景だけが迫る)",
  aka: ["Dolly Zoom", "めまいショット", "ズームとドリーの同時操作"],
  summary: "カメラを下げながら画角を狭める(または寄りながら広げる)。被写体の位置で画面に写る高さを一定に保つように距離を決めるので、人物の大きさは変わらず、背景の遠近感だけが伸び縮みする。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["tense", "immersive"],
  compare: { off: "ズームだけ(距離は固定)", on: "ドリーズーム" },
  values: [
    "FOV 58° → 16°",
    "距離 d = H / (2·tan(FOV/2))",
    "H 2.3(被写体の位置の高さ)",
    "寄る 2.4s · 戻る 2.4s",
    "ease smoothstep",
  ],
  related: ["rack-focus", "crane-reveal", "handheld-shake", "parallax-layers"]
};
export default meta;
