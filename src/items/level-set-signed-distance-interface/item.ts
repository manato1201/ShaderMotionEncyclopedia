/* レベルセット符号付き距離界面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "level-set-signed-distance-interface",
  cat: "flow",
  kind: "shader",
  order: 2170,
  title: "レベルセット符号付き距離界面",
  aka: ["Level Set Interface"],
  summary: "レベルセット法は界面を距離場のゼロの面として表し、場を移流することで合体や分裂を自然に扱う。デモでは波打つ面として界面が移り変わる様子を見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "明示的な面では合体が扱いにくい", on: "距離場なら合体と分裂が自然に起きる" },
  values: ["loop 5s", "count 39 · freq 9", "cycles 1 / loop · amp 0.495", "#3a0ca3 → #4361ee → #4cc9f0"],
};
export default meta;
