/* 周回する粒の群れ(殻状の軌道) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "swarm-orbit-particles",
  cat: "motion-physics",
  kind: "motion",
  order: 380,
  title: "周回する粒の群れ(殻状の軌道)",
  aka: ["Swarm Orbit Particles", "周回粒子", "軌道の群れ"],
  summary: "中心のまわりを回る粒は、半径ごとに速さを変えると渦の層になって見える。傾いた楕円軌道を重ね、内側ほど速く回すと、原子や銀河のような回転の構造が読める。",
  loop: 12,
  uses: ["ui", "film", "diagram"],
  impressions: ["dreamy", "immersive", "explanatory"],
  compare: { off: "止まった殻状の分布", on: "内側ほど速く回る軌道" },
  values: ["粒 900 · 半径 0.45〜1.2m", "角速度 内側 1.05 · 外側 0.52 rad/s(12s で 2 周 / 1 周)", "軌道の傾き ±0.6 rad · 粒の半径 0.014〜0.026m", "差し色 violet #9a8cff"],
  related: ["flock-boids", "vortex-particles", "magnetic-field-lines", "curl-particles"]
};
export default meta;
