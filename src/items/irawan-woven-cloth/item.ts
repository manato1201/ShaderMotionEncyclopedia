/* イラワンの織物BRDF — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "irawan-woven-cloth",
  cat: "lighting",
  kind: "shader",
  order: 2150,
  title: "イラワンの織物BRDF",
  aka: ["Irawan-Marschner Woven Cloth"],
  summary: "織物では糸の円柱が格子状に並ぶため、反射が糸方向に伸びた筋として現れる。デモでは板の上に格子状の光の筋として見せる。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "一様な布の艶", on: "織り目に沿う光の筋" },
  values: ["loop 8s", "count 80 · freq 7", "cycles 2 / loop · amp 0.4", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
