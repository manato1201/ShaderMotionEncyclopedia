/* 渦巻きワイプ(半径と角度の混合) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spiral-wipe",
  cat: "motion-ui",
  kind: "motion",
  order: 450,
  title: "渦巻きワイプ(半径と角度の混合)",
  aka: ["Spiral Wipe", "渦ワイプ", "らせん出現"],
  summary: "中心からの距離と角度を混ぜた値を出現の順番にし、渦を描く境界が外へ広がりながら形を開く。巻き数を変えると、境界の腕のねじれ方が変わる(腕の本数は変わらない)。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "brisk"],
  compare: { off: "透明度で一様に出す", on: "渦の境界で開く" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "巻き 1.5", "半径 0.62 · 角度 0.38", "edge 0.12 · glow 1.2"],
  related: ["radial-wipe-mask", "zoom-reveal-mask", "line-draw-reveal"]
};
export default meta;
