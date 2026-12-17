/* 面の向きによる出現(正対から斜めへ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "facing-ratio-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2080,
  title: "面の向きによる出現(正対から斜めへ)",
  aka: ["Facing Ratio Reveal"],
  summary: "正対面が先に出ると形の正面が先に読め、斜面が先に出ると輪郭側から形が立ち上がる。視点が動くと順序の見え方も変わるため、回転と組み合わせると効果が強まる。デモでは球の正面から広がる出現と、縁側から広がる出現として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "向きによらず一様な球", on: "向きの順に現れる球" },
  values: ["loop 6s", "count 36 · freq 10", "cycles 4 / loop · amp 0.465", "#06d6a0 → #118ab2 → #073b4c"],
};
export default meta;
