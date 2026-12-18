/* 待機中の呼吸(アイドル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "idle-breathing",
  cat: "motion-character",
  kind: "motion",
  order: 160,
  title: "待機中の呼吸(アイドル)",
  aka: ["Idle Breathing", "呼吸", "待機モーション"],
  summary: "何もしていない間も、胸が膨らんで肩が少し上がる呼吸を繰り返す小さな動き。完全に止まった人形との違いは、この微動があるかどうかで決まる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["calm", "soft"],
  compare: { off: "完全に止まっている", on: "呼吸で胸と肩が動く" },
  values: ["呼吸 4s で 1 回", "胸の膨らみ 横 1.06 倍", "肩の上下 0.025", "吸う 1.6s · 吐く 2.4s"],
  related: ["walk-cycle-bob", "hold-pose-timing", "head-turn-tracking", "secondary-motion"]
};
export default meta;
