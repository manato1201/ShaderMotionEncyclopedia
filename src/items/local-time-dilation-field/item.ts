/* 中心だけ時間が遅い(時間膨張) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "local-time-dilation-field",
  cat: "motion-special",
  kind: "motion",
  order: 80,
  title: "中心だけ時間が遅い(時間膨張)",
  aka: ["Local Time Dilation Field"],
  summary: "光る球体の内側を通るボールと時計だけがゆっくり進み、外側は通常の速さのまま進む。場所ごとに時間の倍率を変える特殊演出。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["dreamy", "tense"],
  compare: { off: "どこでも同じ速さで進む", on: "球体の中だけ時間が遅い" },
  values: ["loop 6s", "中心の速度比 ×0.16", "球体半径 1.28"],
};
export default meta;
