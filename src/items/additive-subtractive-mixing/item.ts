/* 加法混色と減法混色 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "additive-subtractive-mixing",
  cat: "colorscience",
  kind: "shader",
  order: 2260,
  title: "加法混色と減法混色",
  aka: ["Additive vs Subtractive Mixing"],
  summary: "光の三原色と色材の三原色では、中間色と到達点が異なる。デモでは点の格子の板として、二つの混色の重なりの違いをなぞらえる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "混色は一種類だと思う", on: "光は白へ、色材は黒へ向かう" },
  values: ["loop 4s", "count 91 · freq 8", "cycles 2 / loop · amp 0.495", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
