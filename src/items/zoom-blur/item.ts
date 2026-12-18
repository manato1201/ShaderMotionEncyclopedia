/* ズームブラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "zoom-blur",
  cat: "shader-post",
  kind: "shader",
  order: 520,
  title: "ズームブラー",
  aka: ["Zoom Blur", "放射状ブラー", "ズーム流し"],
  summary:
    "露光中にズームした写真のように、絵が中心から放射状に伸びてぼける。各画素から中心へ向かう線分上の点を平均すると、中心はシャープなまま周囲だけが流れる突進感のある絵になる。",
  loop: 4,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "ぼかしなし", on: "放射状に伸びるズームブラー" },
  values: [
    "loop 4s · 脈打ち 2 周期",
    "strength 最大 0.32",
    "読む点 24",
    "絵 480 × 300",
  ],
  related: ["radial-blur", "box-blur", "motion-blur-trails"],
};
export default meta;
