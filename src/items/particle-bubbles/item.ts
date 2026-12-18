/* 泡の粒子(揺れながら浮かび上がる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-bubbles",
  cat: "shader-weather",
  kind: "shader",
  order: 200,
  title: "泡の粒子(揺れながら浮かび上がる)",
  aka: ["Particle Bubbles", "泡", "浮上する泡"],
  summary: "水中の泡は浮力で上がりながら、左右に小刻みに揺れて少しずつ大きくなる。縁だけが明るい半透明の球として描くと、中身のない泡の質感になる。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["soft", "dreamy", "calm"],
  compare: { off: "不透明な球が上がる", on: "縁の光る半透明の泡" },
  values: ["泡 260 · 寿命 4s(8s で 2 周)", "浮上 2.3m / 4s · 半径 0.025〜0.13m", "揺れ 3 周 / 寿命 · 振幅 0.015〜0.065m", "差し色 teal #3fd8c7"],
  related: ["particle-snowfall", "particle-fountain", "water-ripple-rings", "swarm-orbit-particles"]
};
export default meta;
