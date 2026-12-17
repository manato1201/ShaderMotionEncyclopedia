/* 分布の再写像(累積分布による整形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "noise-distribution-remap-cdf",
  cat: "procedural",
  kind: "shader",
  order: 2150,
  title: "分布の再写像(累積分布による整形)",
  aka: ["Histogram / CDF Remapping"],
  summary: "模様の配置はそのままで、明るい部分と暗い部分の割合だけが変わる。デモでは望む形へ整えた値の分布として見せ、偏った値の分布との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "偏った値の分布", on: "望む形へ整えた値の分布" },
  values: ["loop 10s", "count 34 · freq 3", "cycles 3 / loop · amp 0.27", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;
