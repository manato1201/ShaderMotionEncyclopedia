/* エアリー円盤の回折限界 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "airy-disk-diffraction",
  cat: "optics",
  kind: "shader",
  order: 2100,
  title: "エアリー円盤の回折限界",
  aka: ["Airy Disk"],
  summary: "点光源もレンズを通ると回折で円盤と環になり、二つの点が近すぎると分けられなくなる。デモでは点の像に同心環が現れる様子として見せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "鋭い点の像", on: "環を持つ円盤の像" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
