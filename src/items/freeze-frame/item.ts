/* フリーズフレーム — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "freeze-frame",
  cat: "motion-special",
  kind: "motion",
  order: 50,
  title: "フリーズフレーム",
  aka: ["Freeze Frame", "静止画", "止め絵"],
  summary: "動きの途中で時間を止め、決定的な瞬間の姿勢をそのまま見せ続ける演出。止めている間にカメラだけを動かすと、立体感のある止め絵になる。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["bold", "explanatory"],
  compare: { off: "止まらずに跳び越える", on: "頂点で時間が止まる" },
  values: ["loop 6s", "凍結 2.0s(頂点)", "凍結中はカメラが寄る", "動作の進み p が一定", "解除後に落下を再開"],
  related: ["hit-stop-freeze-impact", "slow-motion-time-scale", "time-remapping-curve"]
};
export default meta;
