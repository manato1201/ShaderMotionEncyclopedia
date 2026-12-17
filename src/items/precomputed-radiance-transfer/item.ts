/* 事前計算放射伝達(PRT) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "precomputed-radiance-transfer",
  cat: "lighting",
  kind: "shader",
  order: 2720,
  title: "事前計算放射伝達(PRT)",
  aka: ["Precomputed Radiance Transfer"],
  summary: "形状が固定なら光の伝わり方を事前に係数化でき、照明が変わっても内積だけで陰影を更新できる。デモでは照明の向きが変わっても窪みの暗さが保たれる球として見せる。",
  loop: 5,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "照明ごとに再計算", on: "係数の内積で陰影" },
  values: ["loop 5s", "count 36 · freq 15", "cycles 2 / loop · amp 0.29", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
