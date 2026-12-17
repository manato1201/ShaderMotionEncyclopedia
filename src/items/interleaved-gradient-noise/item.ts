/* インターリーブド勾配ノイズ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "interleaved-gradient-noise",
  cat: "procedural",
  kind: "shader",
  order: 2130,
  title: "インターリーブド勾配ノイズ",
  aka: ["Interleaved Gradient Noise"],
  summary: "テクスチャなしで計算でき、ディザや標本回転の種として使える散らばりが得られる。デモでは式で作る散らばりのよい閾値として見せ、偏った閾値の散らばりとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "偏った閾値の散らばり", on: "式で作る散らばりのよい閾値" },
  values: ["loop 6s", "count 20 · freq 7", "cycles 1 / loop · amp 0.45", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
