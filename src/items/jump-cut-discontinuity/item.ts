/* ジャンプカット（同じ構図で時間を跳ばす） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jump-cut-discontinuity",
  cat: "motion-camera",
  kind: "motion",
  order: 160,
  title: "ジャンプカット（同じ構図で時間を跳ばす）",
  aka: ["Jump Cut"],
  summary: "同じ画の中で姿勢だけが跳ぶと、時間の経過と落ち着かなさが伝わる。待っている人物が少しずつ姿勢を変える様子を、連続ではなく跳びで見せる編集の技法。",
  loop: 4,
  uses: ["film"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "姿勢が滑らかに移る", on: "同じ構図で姿勢が跳ぶ" },
  values: ["1 ループ 4s · カット 8 回", "1 カットで約 20 分経過", "時計の針も跳ぶ"],
};
export default meta;
