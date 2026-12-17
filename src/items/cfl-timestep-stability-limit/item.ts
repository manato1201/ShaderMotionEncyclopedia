/* CFL条件による時間刻み制限 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cfl-timestep-stability-limit",
  cat: "flow",
  kind: "shader",
  order: 2290,
  title: "CFL条件による時間刻み制限",
  aka: ["CFL Condition"],
  summary: "CFL条件は最大速度に時間刻みを掛けた移動距離と格子幅の比であるCFL数が上限を超えないよう制限し、情報が格子を飛び越える不安定を防ぐ。デモでは刻みを大きくしたときに計算が破綻する様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "刻みが大きく計算が発散する", on: "条件を守ると安定に進む" },
  values: ["loop 8s", "count 34 · freq 3", "cycles 1 / loop · amp 0.225", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
