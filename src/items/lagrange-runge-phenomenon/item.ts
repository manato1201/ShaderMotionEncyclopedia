/* ラグランジュ補間とルンゲ現象 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lagrange-runge-phenomenon",
  cat: "interpolation",
  kind: "motion",
  order: 2100,
  title: "ラグランジュ補間とルンゲ現象",
  aka: ["Lagrange Interpolation and Runge Phenomenon"],
  summary: "点を増やすほど次数が上がる一括補間では、等間隔点の端付近で大きな振動が出ることがある。デモでは中央は穏やかでも両端で暴れる曲線として見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "点を増やすほど正確になる想定", on: "端で振動が暴れる曲線" },
  values: ["loop 10s", "count 79 · freq 4", "cycles 2 / loop · amp 0.25", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
