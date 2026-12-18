/* 毒霧 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "poison-fog",
  cat: "shader-vfx",
  kind: "shader",
  order: 160,
  title: "毒霧",
  aka: ["Poison Fog", "毒の霧", "瘴気"],
  summary:
    "毒の沼から緑の霧が立ちのぼり、泡立つ毒液と胞子が不気味に光る。渦巻く沼の水面に、fbm の半透明な霧の層を何枚も重ねると、近づくと危険だと分かる毒霧になる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "dreamy"],
  compare: { off: "霧のない沼", on: "立ちのぼる毒霧" },
  values: [
    "loop 6s",
    "霧の層 5 枚 · density 0.85",
    "泡 3 周期/loop",
    "胞子 140 · 沼の渦 1 周/loop",
  ],
  related: ["smoke-rise", "depth-fog", "particle-bubbles"],
};
export default meta;
