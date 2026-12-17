/* 圧縮方向からの皺生成 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "compression-wrinkle-generation",
  cat: "deform",
  kind: "shader",
  order: 2130,
  title: "圧縮方向からの皺生成",
  aka: ["Compression Wrinkles"],
  summary: "表面の圧縮が強い方向を求め、それと直交する向きに皺の隆起を生成して法線や変位へ反映する。デモでは関節の内側で圧縮が強まるほど、圧縮方向に直交する皺が浮かぶ様子として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "皺のない表面", on: "圧縮と直交して生じる皺" },
  values: ["loop 4s", "count 41 · freq 4", "cycles 4 / loop · amp 0.53", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
