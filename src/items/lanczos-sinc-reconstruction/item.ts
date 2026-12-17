/* ランチョス(sinc)再構成 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lanczos-sinc-reconstruction",
  cat: "sampling",
  kind: "shader",
  order: 2210,
  title: "ランチョス(sinc)再構成",
  aka: ["Lanczos Reconstruction"],
  summary: "標本から元の波形を復元する理想の核を有限範囲で近似すると、細部がよく残る。デモでは曲線の粒から滑らかな波が復元される様子として見せる。",
  loop: 4,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "粗い標本のまま段差が見える", on: "波形が滑らかに復元される" },
  values: ["loop 4s", "count 36 · freq 12", "cycles 1 / loop · amp 0.38", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
