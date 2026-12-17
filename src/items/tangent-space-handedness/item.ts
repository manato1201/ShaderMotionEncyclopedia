/* 接線空間の向きと手性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tangent-space-handedness",
  cat: "geometryproc",
  kind: "shader",
  order: 2130,
  title: "接線空間の向きと手性",
  aka: ["Tangent Space Handedness"],
  summary: "法線と接線から従法線を外積で求め、UVの反転による手性の符号を接線のw成分に保存する。デモではUVを反転した面で凹凸の明暗が逆転し、手性の符号で直る様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "手性を無視した凹凸", on: "符号で補正された凹凸" },
  values: ["loop 6s", "count 20 · freq 15", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
