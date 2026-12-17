/* ウィルソン法の迷路生成(ループ消去) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wilson-loop-erased-maze",
  cat: "procedural",
  kind: "shader",
  order: 2540,
  title: "ウィルソン法の迷路生成(ループ消去)",
  aka: ["Wilson's Algorithm / Loop-Erased Random Walk"],
  summary: "偏りのない迷路が育ち、行き止まりの分布に癖が少ない。デモでは偏りなく育つ迷路として見せ、壁だけの格子との対比で原理が読めるようにする。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "壁だけの格子", on: "偏りなく育つ迷路" },
  values: ["loop 6s", "count 33 · freq 14", "cycles 4 / loop · amp 0.16", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
