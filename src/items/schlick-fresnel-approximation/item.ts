/* シュリックのフレネル近似 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "schlick-fresnel-approximation",
  cat: "lighting",
  kind: "shader",
  order: 2070,
  title: "シュリックのフレネル近似",
  aka: ["Schlick Fresnel Approximation"],
  summary: "正面では低い反射率が、かすめる角度では急に1へ近づく曲線を5乗の補間で安く表す。デモでは球の縁に向かって反射が強まる勾配として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "角度によらない反射率", on: "かすめ角で跳ね上がる反射率" },
  values: ["loop 8s", "count 80 · freq 7", "cycles 2 / loop · amp 0.4", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
