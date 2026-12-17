/* ホワイトノイズ(平坦な周波数分布) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "white-noise-flat-spectrum",
  cat: "procedural",
  kind: "shader",
  order: 2080,
  title: "ホワイトノイズ(平坦な周波数分布)",
  aka: ["White Noise"],
  summary: "隣と無相関なため最もざらつきが強く、ぼかすと急速に平均へ寄る。デモでは画素ごとに独立なざらつきとして見せ、滑らかな面との対比で原理が読めるようにする。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "滑らかな面", on: "画素ごとに独立なざらつき" },
  values: ["loop 6s", "count 65 · freq 10", "cycles 4 / loop · amp 0.44", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
