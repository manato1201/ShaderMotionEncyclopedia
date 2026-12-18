/* 川の流れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "river-flow",
  cat: "shader-weather",
  kind: "shader",
  order: 310,
  title: "川の流れ",
  aka: ["River Flow", "川", "流水"],
  summary: "川面の板に、流れ方向へ伸ばしたノイズの筋を時間で流し、岸際と岩の周りだけ泡を白くする。筋が下流へ絶えず運ばれるので、止まった水面ではなく流れる川に見える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["calm", "immersive"],
  compare: { off: "流れない水面", on: "下流へ筋と泡が流れる" },
  values: ["loop 6s", "流れ 6 周期/loop", "筋の伸び x:y = 1:4", "泡 foam 0.75", "深い #14586e → 浅い #3fa7a0"],
  related: ["waterfall-sheet", "water-ripple-rings", "flow-map"]
};
export default meta;
