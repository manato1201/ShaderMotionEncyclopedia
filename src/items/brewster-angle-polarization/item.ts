/* ブリュースター角の偏光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "brewster-angle-polarization",
  cat: "optics",
  kind: "shader",
  order: 2030,
  title: "ブリュースター角の偏光",
  aka: ["Brewster Angle"],
  summary: "ブリュースター角ではp偏光の反射率が零になり、反射光は一方向の偏光だけになる。デモでは板の反射が偏光の向きで消える様子として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "消せない反射", on: "偏光で消える反射" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
