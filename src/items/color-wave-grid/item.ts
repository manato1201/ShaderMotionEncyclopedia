/* 色の波(発光が掃いていく) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "color-wave-grid",
  cat: "array",
  kind: "motion",
  order: 1120,
  title: "色の波(発光が掃いていく)",
  aka: ["Color Wave Grid", "色の時間差"],
  summary: "格子のタイルの色と発光を、左から右へ少し斜めに遅らせて変える。形はほぼ動かないのに、光の帯が掃いていくので、色だけでも順番と方向が伝えられる。",
  loop: 6,
  uses: ["ui", "game", "film"],
  impressions: ["calm", "dreamy"],
  compare: { off: "全部いっせいに光る", on: "左から右へ遅らせて光らせる" },
  values: ["9×7 = 63 枚 · 間隔 0.42", "遅れ = (列 / 8 × 0.75 + 行 / 6 × 0.25) × 2.4s", "開始 0.4s · 山の幅 1.3s", "浮き上がり 0.12"],
  related: ["scale-wave-grid", "grid-wave-delay", "radial-ripple"],
};
export default meta;
