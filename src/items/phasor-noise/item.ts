/* フェイザーノイズ(位相の核で縞を作る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phasor-noise",
  cat: "procedural",
  kind: "shader",
  order: 2020,
  title: "フェイザーノイズ(位相の核で縞を作る)",
  aka: ["Phasor Noise"],
  summary: "縞そのものではなく縞の位相を先に合成するため、途切れにくい縞模様が得られる。デモでは位相の連続した縞として見せ、縞が途中で切れる模様との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "縞が途中で切れる模様", on: "位相の連続した縞" },
  values: ["loop 5s", "count 23 · freq 8", "cycles 2 / loop · amp 0.52", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
