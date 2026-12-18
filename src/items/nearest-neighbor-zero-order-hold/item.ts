/* ピクセル化（最近傍で拡大する） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "nearest-neighbor-zero-order-hold",
  cat: "shader-post",
  kind: "shader",
  order: 330,
  title: "ピクセル化（最近傍で拡大する）",
  aka: ["Nearest Neighbor Interpolation"],
  summary: "小さいドット絵を混ぜずに拡大すると、一つ一つのピクセルが四角いブロックとして残る。レトロゲームの見た目や、モザイクの表現に使う。",
  loop: 10,
  uses: ["game", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "混ざって輪郭がぼやける", on: "ピクセルが四角く残る" },
  values: ["原画 28×28 ピクセル", "拡大 6-11 倍で往復", "画面 3.4×3.4m"],
};
export default meta;
