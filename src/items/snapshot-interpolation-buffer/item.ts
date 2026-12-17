/* スナップショット補間バッファ(遅延と滑らかさの交換) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "snapshot-interpolation-buffer",
  cat: "interpolation",
  kind: "motion",
  order: 2400,
  title: "スナップショット補間バッファ(遅延と滑らかさの交換)",
  aka: ["Snapshot Interpolation Buffer"],
  summary: "表示を少し遅らせると前後の状態がそろい、到着のばらつきがあっても動きは滑らかにつながる。デモでは遅れて滑らかに追う要素の並びとして見せる。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "到着のたびに跳ぶ表示", on: "遅らせて滑らかにつなぐ" },
  values: ["loop 4s", "count 86 · freq 7", "cycles 3 / loop · amp 0.3", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
