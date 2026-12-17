/* プローブ格子の三線形補間 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "probe-volume-trilinear",
  cat: "lighting",
  kind: "shader",
  order: 2590,
  title: "プローブ格子の三線形補間",
  aka: ["Irradiance Probe Volume"],
  summary: "場所によって環境光が変わる室内では、プローブを格子に置いて補間すれば移動に合わせて明るさが移る。デモでは格子の各点の色が混ざって面の明るさになる様子として見せる。",
  loop: 8,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "場所によらない環境光", on: "位置で混ざる環境光" },
  values: ["loop 8s", "count 25 · freq 6", "cycles 1 / loop · amp 0.18", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;
