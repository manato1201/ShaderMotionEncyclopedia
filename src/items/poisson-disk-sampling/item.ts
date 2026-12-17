/* ポアソンディスク標本化(最小距離の棄却) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "poisson-disk-sampling",
  cat: "procedural",
  kind: "shader",
  order: 2060,
  title: "ポアソンディスク標本化(最小距離の棄却)",
  aka: ["Poisson-Disk Sampling"],
  summary: "点同士が近づきすぎず格子状にもならない一方、最大化しないため空白が残ることもある散らばりになる。デモでは最小距離を守る散らばりとして見せ、近接と空白のある散らばりとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "近接と空白のある散らばり", on: "最小距離を守る散らばり" },
  values: ["loop 4s", "count 51 · freq 14", "cycles 2 / loop · amp 0.16", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
