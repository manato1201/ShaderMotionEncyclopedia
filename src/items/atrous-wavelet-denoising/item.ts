/* ア・トロウスウェーブレット除去 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "atrous-wavelet-denoising",
  cat: "screen",
  kind: "shader",
  order: 2270,
  title: "ア・トロウスウェーブレット除去",
  aka: ["A-Trous Wavelet Denoising"],
  summary: "タップの間隔を広げながら繰り返すと、少ない参照で大きな範囲を平滑化できる。デモでは点の格子の板として、段階ごとに均されていく考え方をなぞらえる。",
  loop: 5,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "ノイズが粒状に残る", on: "段階的に均されて滑らかになる" },
  values: ["loop 5s", "count 34 · freq 3", "cycles 3 / loop · amp 0.4", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
