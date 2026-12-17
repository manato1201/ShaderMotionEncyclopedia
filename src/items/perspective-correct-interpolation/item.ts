/* 透視補正補間(奥行きの歪みを消す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "perspective-correct-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2270,
  title: "透視補正補間(奥行きの歪みを消す)",
  aka: ["Perspective-Correct Interpolation"],
  summary: "画面上の直線補間は奥行きで歪むため、逆数で重み付けしてから戻すと模様が面に張り付く。デモでは奥へ行っても模様の間隔が泳がない板として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "斜めの面で模様が曲がる", on: "模様が面に張り付く" },
  values: ["loop 5s", "count 52 · freq 3", "cycles 3 / loop · amp 0.34", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
