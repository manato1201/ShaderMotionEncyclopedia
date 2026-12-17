/* ヘニエイ・グリーンスタイン位相関数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "henyey-greenstein-phase-function",
  cat: "volumetrics",
  kind: "shader",
  order: 2050,
  title: "ヘニエイ・グリーンスタイン位相関数",
  aka: ["Henyey-Greenstein Phase Function"],
  summary: "ヘニエイ・グリーンスタイン関数は散乱角に対する明るさの分布を一つのパラメータで表し、正なら前方へ強く散る。デモでは光源方向を見たときの明るさの偏りとして見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "等方散乱で角度差がない", on: "パラメータで前方へ偏る" },
  values: ["loop 6s", "count 65 · freq 10", "cycles 4 / loop · amp 0.495", "#5f0f40 → #fb8b24 → #ffe8d6"],
};
export default meta;
