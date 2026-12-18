/* 姿勢で止める(ホールド) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hold-pose-timing",
  cat: "motion-basic",
  kind: "motion",
  order: 120,
  title: "姿勢で止める(ホールド)",
  aka: ["Hold", "止め", "タイミング"],
  summary: "素早く姿勢を変えて、しばらく止めて見せてから次へ移る時間の配り方。動き続けるより、止まっている時間がある方が姿勢や意図が読み取りやすくなる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "止まらずに流れ続ける", on: "姿勢で止めて見せる" },
  values: ["4 姿勢 · 移動 0.5s", "止める 1.0s / 姿勢", "腕の角度 −50° → 55°", "移動 : 止め = 1 : 2"],
  related: ["steps-stop-motion", "overlapping-action", "idle-breathing", "walk-cycle-bob"]
};
export default meta;
