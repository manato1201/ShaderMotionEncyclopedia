/* 三次元ドロネー四面体分割(空球条件) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "delaunay-empty-circumcircle",
  cat: "geometryproc",
  kind: "shader",
  order: 2200,
  title: "三次元ドロネー四面体分割(空球条件)",
  aka: ["3D Delaunay Tetrahedralization"],
  summary: "どの四面体の外接球の内部にも他の点が入らないよう点群を四面体へ分割するが、薄い四面体が残ることはある。デモでは立体内部の点群が四面体の集まりへ分かれ、外接球が空になる配置へ落ち着く様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "細長い四面体を含む分割", on: "外接球が空の四面体分割" },
  values: ["loop 10s", "count 69 · freq 8", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
