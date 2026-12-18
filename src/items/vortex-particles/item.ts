/* 渦の粒子(回りながら吸い上がる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vortex-particles",
  cat: "motion-physics",
  kind: "motion",
  order: 410,
  title: "渦の粒子(回りながら吸い上がる)",
  aka: ["Vortex Particles", "渦", "竜巻の粒子"],
  summary: "渦では、粒が中心のまわりを回りながら内側へ寄り、上へ吸い上がっていく。回転角を年齢に比例させ、半径を年齢で絞ると、漏斗状の渦の柱になる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["bold", "immersive", "tense"],
  compare: { off: "回らずに上がる柱", on: "回りながら絞られる渦" },
  values: ["粒 1500 · 寿命 3s(6s で 2 周)", "回転 2.2 周 / 寿命 · 半径 0.86〜1.38 → 0.14〜0.22m", "上昇 2.3m / 3s", "差し色 teal #3fd8c7"],
  related: ["curl-particles", "swarm-orbit-particles", "particle-fountain", "magnetic-field-lines"]
};
export default meta;
