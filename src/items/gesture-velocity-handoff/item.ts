/* ジェスチャ速度の受け渡し — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gesture-velocity-handoff",
  cat: "uimotion",
  kind: "motion",
  order: 2050,
  title: "ジェスチャ速度の受け渡し",
  aka: ["Gesture Velocity Handoff"],
  summary: "速く弾けば速く、ゆっくり離せばゆっくり進むため、動きが自分の操作の続きに感じられる。デモでは曲線の波を速度の受け渡しの模式として見せ、初速の違いは考え方として示す。",
  loop: 10,
  uses: ["ui", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "離すと決まった速度で始まる", on: "離した速度が初速になる" },
  values: ["loop 10s", "count 40 · freq 7", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
