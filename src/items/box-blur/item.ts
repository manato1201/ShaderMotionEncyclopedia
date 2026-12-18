/* ボックスぼかし(均等な平均) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "box-blur",
  cat: "shader-post",
  kind: "shader",
  order: 60,
  title: "ボックスぼかし(均等な平均)",
  aka: ["Box Blur", "均等ぼかし", "移動平均"],
  summary: "画素の周りの四角い範囲を、重みの差なくそのまま平均する。作りは単純で速いが、範囲の形が残るため、強い光の周りでは四角いにじみが見えることがある。",
  loop: 6,
  uses: ["game", "ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "ぼかしなし", on: "9×9 を均等に平均" },
  values: ["radius 4 px", "読む点 9×9", "重みは均等", "絵 320 × 200"],
  related: ["gaussian-blur", "sharpen-unsharp", "tilt-shift-blur"]
};
export default meta;
