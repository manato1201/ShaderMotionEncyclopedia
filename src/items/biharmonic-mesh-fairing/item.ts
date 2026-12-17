/* 双調和フェアリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "biharmonic-mesh-fairing",
  cat: "geometryproc",
  kind: "shader",
  order: 2260,
  title: "双調和フェアリング",
  aka: ["Biharmonic Fairing"],
  summary: "ラプラシアン(平均曲率に比例する量)の二乗積分を最小化する四階のエネルギーを解き、境界条件を保ちながら滑らかに整える。デモではでこぼこした面が、境界を固定したまま滑らかな曲面へ張り替わる様子として見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "でこぼこした面", on: "境界を保って整った面" },
  values: ["loop 4s", "count 31 · freq 14", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
