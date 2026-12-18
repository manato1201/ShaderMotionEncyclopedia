/* 落ち葉の粒子(ひらひらと舞い落ちる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-leaves",
  cat: "shader-weather",
  kind: "shader",
  order: 220,
  title: "落ち葉の粒子(ひらひらと舞い落ちる)",
  aka: ["Particle Leaves", "落ち葉", "舞い落ちる葉"],
  summary: "薄い葉は空気を受けて向きを変えながら落ちるため、回転と横揺れが連動した舞いになる。薄い板を 2 軸で回しながら落とすと、面が光を受けて明滅する落ち葉になる。",
  loop: 8,
  uses: ["film", "game", "ui"],
  impressions: ["calm", "soft", "dreamy"],
  compare: { off: "水平のまま落ちる板", on: "回りながら舞い落ちる葉" },
  values: ["葉 240 · 寿命 4s(8s で 2 周)", "落下 2.4m / 4s · 横揺れ 0.35m", "回転 2 周 / 寿命 · 葉 0.11 × 0.07m", "差し色 amber #ffb056"],
  related: ["particle-snowfall", "particle-rain", "wind-streaks", "flock-boids"]
};
export default meta;
