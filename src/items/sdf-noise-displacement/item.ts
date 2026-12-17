/* 距離場へのノイズ変位 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-noise-displacement",
  cat: "sdf",
  kind: "shader",
  order: 2230,
  title: "距離場へのノイズ変位",
  aka: ["SDF Noise Displacement"],
  summary: "ノイズの振幅分だけ表面が前後し、細かい周波数ほど鋭い凹凸になる。デモでは球の表面の模様として、滑らかな球が岩状になる考え方をなぞらえる。",
  loop: 8,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "滑らかな表面のまま", on: "ノイズで表面が波打つ" },
  values: ["loop 8s", "count 77 · freq 16", "cycles 4 / loop · amp 0.405", "#14213d → #fca311 → #e5e5e5"],
};
export default meta;
