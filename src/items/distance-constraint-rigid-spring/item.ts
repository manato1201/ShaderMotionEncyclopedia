/* 距離拘束(剛体とばね) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "distance-constraint-rigid-spring",
  cat: "constraints",
  kind: "motion",
  order: 2110,
  title: "距離拘束(剛体とばね)",
  aka: ["Distance Constraint"],
  summary: "ロープの長さや関節間の距離を保つことで、伸び縮みしない構造が作れる。デモでは二点が離れても距離が保たれる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "距離が自由に変わる", on: "距離が一定に保たれる" },
  values: ["loop 4s", "count 82 · freq 13", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
