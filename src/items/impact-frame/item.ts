/* インパクトフレーム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "impact-frame",
  cat: "motion-special",
  kind: "motion",
  order: 70,
  title: "インパクトフレーム",
  aka: ["Impact Frame", "衝撃の静止画", "ヒットストップ演出"],
  summary:
    "打撃が当たった瞬間だけ絵を止め、色を反転させて放射線と破片を重ねる。数フレームの静止が衝撃の重さとして読める、アニメや格闘ゲームの演出になる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "止まらずに殴り抜ける", on: "当たった瞬間に反転して止まる" },
  values: [
    "loop 6s",
    "静止 0.55s",
    "反転 白背景・黒い放射線 28 本",
    "破片 26 個",
    "衝撃波リング 半径→1.6",
  ],
};
export default meta;
