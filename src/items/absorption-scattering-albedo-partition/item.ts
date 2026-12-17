/* 吸収と散乱のアルベド配分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "absorption-scattering-albedo-partition",
  cat: "volumetrics",
  kind: "shader",
  order: 2030,
  title: "吸収と散乱のアルベド配分",
  aka: ["Single-Scattering Albedo"],
  summary: "同じ消散でも吸収が多ければ暗く、散乱が多ければ明るく見えるため、その比を単一散乱アルベドとして分けて扱う。デモでは同じ濃さで明るさだけが変わる塊として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "消散だけでは明暗が決まらない", on: "配分比で明るさが変わる" },
  values: ["loop 4s", "count 51 · freq 4", "cycles 2 / loop · amp 0.405", "#2b2d42 → #8d99ae → #edf2f4"],
};
export default meta;
