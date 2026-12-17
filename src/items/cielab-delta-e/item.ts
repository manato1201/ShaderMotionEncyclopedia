/* 色差ΔEの測り方 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cielab-delta-e",
  cat: "colorscience",
  kind: "shader",
  order: 2060,
  title: "色差ΔEの測り方",
  aka: ["CIELAB Delta E"],
  summary: "RGB成分差が同じでも、色の位置によって見えの差は大きく変わる。デモでは棒の列の高さの違いとして、色差の大小をなぞらえる。",
  loop: 4,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "成分差だけで同程度に見える", on: "知覚座標の距離で差が分かれる" },
  values: ["loop 4s", "count 47 · freq 4", "cycles 2 / loop · amp 0.405", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
