/* リサージュの群れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lissajous-swarm",
  cat: "array",
  kind: "motion",
  order: 30,
  title: "リサージュの群れ",
  aka: ["Lissajous Swarm", "閉じた式の群れ", "周波数比の軌道"],
  summary: "x・y・z を別々の周波数の sin で動かし、周波数の組と位相を 1 匹ごとに変える。シミュレーションを使わずに、群れが交差しながら飛び交う動きが閉じた式だけで決まり、ループの秒数でぴったり元に戻る。",
  loop: 12,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "dreamy"],
  compare: { off: "同じ軌道を時間差で追う", on: "周波数比をずらした群れ" },
  values: ["24 匹 · 12s で元に戻る", "f ∈ {1,2,3} × {2,3,4} × {1,2}", "振れ幅 0.9 / 0.5 / 2.4", "シード 11"],
  related: ["phyllotaxis-growth", "pendulum-wave", "radial-ripple"],
};
export default meta;
