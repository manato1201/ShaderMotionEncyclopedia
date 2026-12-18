/* 選択範囲の破線(マーチングアンツ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "marching-ants-selection",
  cat: "shader-post",
  kind: "shader",
  order: 1320,
  title: "選択範囲の破線(マーチングアンツ)",
  aka: ["Marching Ants", "選択枠", "破線アニメーション"],
  summary: "画像編集の選択範囲を表す白黒の破線が、枠の周りを蟻の行列のように流れる。破線の位相を時刻でずらすだけで、静止画でも「選択中」だと分かる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "写真のまま", on: "破線の選択枠が流れる" },
  values: ["破線の細かさ 14", "流れ 6s で 4 周期", "枠の外は 38% 暗く", "取っ手 8 か所"],
  related: ["edge-outline", "sobel-edge-detect", "sdf-mask-signed-distance"],
};
export default meta;
