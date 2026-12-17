/* マルチフラクタルノイズ(振幅が場所で変わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "multifractal-heterogeneous-noise",
  cat: "procedural",
  kind: "shader",
  order: 2240,
  title: "マルチフラクタルノイズ(振幅が場所で変わる)",
  aka: ["Heterogeneous Multifractal Noise"],
  summary: "平坦な所は滑らかなまま、盛り上がった所だけが荒れる地形らしい場になる。デモでは場所ごとに粗さの違う場として見せ、一様な粗さの場との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "一様な粗さの場", on: "場所ごとに粗さの違う場" },
  values: ["loop 8s", "count 17 · freq 6", "cycles 4 / loop · amp 0.38", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
