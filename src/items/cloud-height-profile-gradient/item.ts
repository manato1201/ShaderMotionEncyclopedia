/* 雲の高度プロファイル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloud-height-profile-gradient",
  cat: "volumetrics",
  kind: "shader",
  order: 2150,
  title: "雲の高度プロファイル",
  aka: ["Height Profile Gradient"],
  summary: "積雲は雲底が平らで上部が盛り上がるため、高度に対する密度の許容範囲をプロファイルとして掛けて形を整える。デモでは高度に対する許容範囲の変化を、曲線状に並ぶ粒の列に置き換えて見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "上下対称な塊になる", on: "底が平らで頂が盛り上がる" },
  values: ["loop 6s", "count 46 · freq 12", "cycles 2 / loop · amp 0.54", "#5f0f40 → #fb8b24 → #ffe8d6"],
};
export default meta;
