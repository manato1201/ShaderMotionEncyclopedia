/* フォトニック結晶の構造色 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "photonic-crystal-bandgap",
  cat: "optics",
  kind: "shader",
  order: 2210,
  title: "フォトニック結晶の構造色",
  aka: ["Photonic Crystal Bandgap"],
  summary: "屈折率の周期構造は特定の波長を通さず反射するため、見る角度で色が変わる構造色になる。デモでは板の色が角度で移る様子として見せる。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "色素で決まる色", on: "角度で移る構造色" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
