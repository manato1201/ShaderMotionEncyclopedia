/* ガウスぼかし — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gaussian-blur",
  cat: "shader-post",
  kind: "shader",
  order: 190,
  title: "ガウスぼかし",
  aka: ["Gaussian Blur", "ぼかし", "ブラー"],
  summary: "画素の周りを、中心に近いほど重く遠いほど軽い釣鐘型の重みで平均する。重みがなめらかに減るので、ぼけても輪郭の形が残らず、光がにじんだように見える。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["soft", "calm"],
  compare: { off: "ぼかしなし", on: "釣鐘型の重みで平均" },
  values: ["step 2.0 px", "σ 約 2.4 px", "読む点 5×5", "絵 320 × 200"],
  related: ["box-blur", "sharpen-unsharp", "tilt-shift-blur", "radial-blur"]
};
export default meta;
