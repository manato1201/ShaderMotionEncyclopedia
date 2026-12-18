/* ポーズ・トゥ・ポーズ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "pose-to-pose",
  cat: "motion-basic",
  kind: "motion",
  order: 190,
  title: "ポーズ・トゥ・ポーズ",
  aka: ["Pose to Pose", "キーポーズ", "原画"],
  summary: "構え・しゃがみ・伸び上がり・空中・着地といった要のポーズ(キーポーズ)を先に決め、その間を補間する作り方。ポーズで少し止めてから素早く移ると、動作の意図と緩急が読み取れる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "等速で補間して漂う", on: "キーポーズで止めて緩急をつける" },
  values: ["loop 6s", "キーポーズ 6つ", "空中 +0.85", "着地で縦に 0.88 へ潰れる"],
  related: ["hold-pose-timing", "anticipation-cue-reveal", "follow-through"],
};
export default meta;
