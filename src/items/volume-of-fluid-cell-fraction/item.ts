/* VOFセル体積率 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "volume-of-fluid-cell-fraction",
  cat: "flow",
  kind: "shader",
  order: 2180,
  title: "VOFセル体積率",
  aka: ["Volume of Fluid"],
  summary: "VOF法はセルごとの液体の体積率を移流し、割合の勾配から界面の向きを再構成する。デモではセルの濃淡が液面の位置を表す様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "割合を持たず体積が増減する", on: "体積率の合計が保存する" },
  values: ["loop 6s", "count 46 · freq 12", "cycles 2 / loop · amp 0.54", "#5f0f40 → #fb8b24 → #ffe8d6"],
};
export default meta;
