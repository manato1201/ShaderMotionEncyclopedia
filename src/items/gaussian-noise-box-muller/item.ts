/* ガウスノイズ(ボックス・ミュラー変換) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gaussian-noise-box-muller",
  cat: "procedural",
  kind: "shader",
  order: 2140,
  title: "ガウスノイズ(ボックス・ミュラー変換)",
  aka: ["Gaussian Noise / Box-Muller"],
  summary: "平均の近くに値が集まり、極端な値はまれになる分布が得られる。デモでは平均近くに集まる値として見せ、一様に散る値との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一様に散る値", on: "平均近くに集まる値" },
  values: ["loop 8s", "count 27 · freq 12", "cycles 2 / loop · amp 0.36", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
