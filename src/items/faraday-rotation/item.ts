/* ファラデー回転 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "faraday-rotation",
  cat: "optics",
  kind: "shader",
  order: 2060,
  title: "ファラデー回転",
  aka: ["Faraday Rotation"],
  summary: "磁場中の物質を通る光は偏光面が回り、往復しても回転が打ち消されない非相反な性質を持つ。デモでは検光子を通した板の明るさが磁場で変わる様子として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "偏光面が回らない", on: "磁場で偏光面が回る" },
  values: ["loop 6s", "count 32 · freq 12", "cycles 1 / loop · amp 0.3", "#fca5a5 → #fde68a → #14532d"],
};
export default meta;
