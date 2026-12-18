/* チルトシフト(ミニチュア風ぼかし) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tilt-shift-blur",
  cat: "shader-post",
  kind: "shader",
  order: 460,
  title: "チルトシフト(ミニチュア風ぼかし)",
  aka: ["Tilt Shift", "ミニチュア風", "帯ぼかし"],
  summary: "画面の横一帯だけをくっきり残し、その上下を離れるほど強くぼかす。実物でも模型を近づいて撮ったように見え、街や風景が小さな模型のように感じられる。",
  loop: 6,
  uses: ["film", "ui", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "全体がくっきり", on: "中央の帯だけくっきり" },
  values: ["focusY 0.50", "band 0.16", "blur 8 px", "絵 320 × 200"],
  related: ["gaussian-blur", "box-blur", "rack-focus"]
};
export default meta;
