/* フロクセル体積グリッド — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "froxel-volume-grid",
  cat: "volumetrics",
  kind: "shader",
  order: 2100,
  title: "フロクセル体積グリッド",
  aka: ["Froxel Grid"],
  summary: "フロクセルは視錐台を横・縦・深度の格子に分割し、各セルで体積光を計算して画面へ補間することで計算量を抑える。デモでは深度方向に積まれたセルの列として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "全画素で体積計算を行う", on: "格子で計算し補間で広げる" },
  values: ["loop 6s", "count 100 · freq 11", "cycles 1 / loop · amp 0.315", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
