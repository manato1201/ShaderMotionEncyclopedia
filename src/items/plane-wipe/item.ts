/* 平面で切るワイプ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "plane-wipe",
  cat: "motion-ui",
  kind: "motion",
  order: 310,
  title: "平面で切るワイプ",
  aka: ["Plane Wipe", "Clip Plane Reveal", "断面で出す", "スライス出現"],
  summary: "ワールドの位置と斜めの平面との符号つき距離を出し、平面の先の画素を捨てる。平面の位置を時間で進めると、並んだ物が手前から順に、切り口を光らせながら組み上がるように現れる。",
  loop: 6,
  uses: ["product", "film", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "透明度で一様に出す", on: "斜めの平面で切って現れる" },
  values: ["dist = dot(P, n) − d", "傾き 30° · 振り −14°", "帯の幅 0.12 · 明るさ 4", "現れる 2.5s · 戻る 1.6s / 6s"],
  related: ["dissolve", "height-grow", "hologram-scan"]
};
export default meta;
