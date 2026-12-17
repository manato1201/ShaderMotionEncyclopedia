/* トクスビグの鏡面アンチエイリアス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "toksvig-specular-aa",
  cat: "lighting",
  kind: "shader",
  order: 2190,
  title: "トクスビグの鏡面アンチエイリアス",
  aka: ["Toksvig Specular Antialiasing"],
  summary: "細かい法線のばらつきは実質的な粗さとして働くため、縮小時に粗さへ繰り込むとちらつきが消える。デモでは板の艶が遠ざかっても安定する様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "ちらつく細かい艶", on: "安定した柔らかい艶" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
