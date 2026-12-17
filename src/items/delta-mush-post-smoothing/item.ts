/* デルタマッシュ(変形後平滑化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "delta-mush-post-smoothing",
  cat: "deform",
  kind: "shader",
  order: 2110,
  title: "デルタマッシュ(変形後平滑化)",
  aka: ["Delta Mush"],
  summary: "変形前メッシュの平滑化との差分を局所座標で記録し、変形後の平滑化結果へ向きを合わせて差分を戻して、潰れやざらつきを均す。デモでは関節の崩れた表面が、元の細部を残したまま滑らかに整う様子として見せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "崩れた変形結果", on: "均された変形結果" },
  values: ["loop 8s", "count 27 · freq 16", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;
