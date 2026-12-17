/* モアレ計測(微小変位の拡大) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "moire-grid-interference",
  cat: "array",
  kind: "motion",
  order: 2250,
  title: "モアレ計測(微小変位の拡大)",
  aka: ["Moire Metrology"],
  summary: "二つの格子の差の周波数が低い縞として現れるため、小さな角度差や変位が大きな模様の移動に拡大される。デモでは格子をわずかに回すと大きな縞がゆっくり動く様子として見せる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["calm", "explanatory"],
  compare: { off: "変形が小さくて読めない", on: "縞の移動で変形が読める" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
