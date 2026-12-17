/* リボンスパイン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ribbon-spine-twist-bend",
  cat: "constraints",
  kind: "motion",
  order: 2230,
  title: "リボンスパイン",
  aka: ["Ribbon Spine"],
  summary: "体をひねっても背骨の各節が少しずつ回るため、硬い折れ目ができずしなやかに見える。デモでは帯に沿って連なりが曲がる様子として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "背骨が一箇所で折れる", on: "帯に沿って滑らかに曲がる" },
  values: ["loop 10s", "count 36 · freq 3", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
