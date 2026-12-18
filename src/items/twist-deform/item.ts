/* ねじれの変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "twist-deform",
  cat: "shader-procedural",
  kind: "shader",
  order: 650,
  title: "ねじれの変形",
  aka: ["Twist Deformer", "ねじり", "頂点のねじれ"],
  summary: "頂点シェーダーで、高さに比例した角度だけ頂点を縦の軸まわりに回す。法線は同じだけ回したうえで、高さで角度が変わる分の傾きを足すと、強くねじっても陰影が形に合う。",
  loop: 6,
  uses: ["ui", "film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "まっすぐのまま回る", on: "高さに比例してねじる" },
  values: ["angle = k·y(k = 最大角 ÷ 高さ)", "最大 135°(0.75π)", "sin で往復 / 6s", "塔ごとに 0.25s 遅らせる"],
  related: ["vertex-wave-flag", "wind-sway", "height-grow"]
};
export default meta;
