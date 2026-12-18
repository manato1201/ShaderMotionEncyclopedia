/* クリッピング平面で断面を見せて現れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "clip-plane-reveal",
  cat: "shader-sf",
  kind: "shader",
  order: 30,
  title: "クリッピング平面で断面を見せて現れる",
  aka: ["Clip Plane Reveal", "断面出現", "平面クリップ"],
  summary: "斜めの平面より先の画素を捨て、平面を物体の奥から手前へ進める。切り口から見える裏面を光る断面として塗ると、中身の詰まった形が切り開かれながら現れる。",
  loop: 6,
  uses: ["product", "diagram", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "透明度で一様に出す", on: "平面で切って断面を見せる" },
  values: ["現れる 2.5s · 戻る 1.6s / 6s", "平面の角度 25°", "edge 0.08 · glow 4", "断面は裏面を光らせる"],
  related: ["plane-wipe", "slice-reveal", "height-grow", "dissolve"]
};
export default meta;
