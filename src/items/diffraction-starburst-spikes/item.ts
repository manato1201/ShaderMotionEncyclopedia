/* 回折による光条(スターバースト) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diffraction-starburst-spikes",
  cat: "screen",
  kind: "shader",
  order: 2140,
  title: "回折による光条(スターバースト)",
  aka: ["Diffraction Starburst"],
  summary: "絞り込むほど光源から棘状の光が放射し、その本数は羽根の枚数で決まり、奇数枚ではその倍になる。デモでは放射状に開く要素として、等間隔の棘をなぞらえる。",
  loop: 8,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "光源が丸く滲むだけ", on: "等間隔の光の棘が伸びる" },
  values: ["loop 8s", "count 25 · freq 3", "cycles 2 / loop · amp 0.29", "#ff6b35 → #004e89 → #f7c548"],
};
export default meta;
