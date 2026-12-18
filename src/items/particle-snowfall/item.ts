/* 雪の粒子(揺れながらゆっくり落ちる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-snowfall",
  cat: "shader-weather",
  kind: "shader",
  order: 240,
  title: "雪の粒子(揺れながらゆっくり落ちる)",
  aka: ["Particle Snowfall", "雪", "舞う雪"],
  summary: "雪片は軽いため、まっすぐ落ちずに左右へ揺れながらゆっくり降りてくる。落下に横の正弦波を重ね、粒ごとに位相をずらすと、風に舞う雪の層になる。",
  loop: 8,
  uses: ["film", "game", "ui"],
  impressions: ["calm", "dreamy", "soft"],
  compare: { off: "まっすぐ落ちる粒", on: "揺れながら落ちる粒" },
  values: ["粒 1200 · 寿命 4s(8s で 2 周)", "落下 2.7m / 4s · 揺れ幅 0.09〜0.27m", "揺れ 2 周 / 寿命 · 粒の半径 0.016〜0.036m", "色 bone #e4dfd6"],
  related: ["particle-rain", "particle-leaves", "particle-bubbles", "wind-streaks"]
};
export default meta;
