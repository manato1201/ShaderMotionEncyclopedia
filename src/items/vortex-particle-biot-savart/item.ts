/* 渦粒子のビオ・サバール誘起速度 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vortex-particle-biot-savart",
  cat: "flow",
  kind: "shader",
  order: 2150,
  title: "渦粒子のビオ・サバール誘起速度",
  aka: ["Vortex Particles / Biot-Savart"],
  summary: "渦粒子法は流れを渦度の塊の集合として表し、各塊が周囲に作る回転速度を合計して全体の流れを得る。デモでは渦の塊同士が互いを運んで回る様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "渦同士が影響し合わない", on: "互いの誘起速度で運ばれ合う" },
  values: ["loop 10s", "count 25 · freq 3", "cycles 3 / loop · amp 0.405", "#1d3557 → #457b9d → #f1faee"],
};
export default meta;
