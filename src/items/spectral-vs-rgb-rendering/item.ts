/* 分光レンダリングとRGB — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spectral-vs-rgb-rendering",
  cat: "colorscience",
  kind: "shader",
  order: 2250,
  title: "分光レンダリングとRGB",
  aka: ["Spectral vs RGB Rendering"],
  summary: "プリズムの分光や照明との相互作用が波長ごとに積み上がる。デモでは点群の集まりとして、波長ごとの寄与の積み重ねをなぞらえる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "三成分だけで色を決める", on: "波長ごとの寄与を積み上げる" },
  values: ["loop 10s", "count 84 · freq 5", "cycles 1 / loop · amp 0.45", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;
