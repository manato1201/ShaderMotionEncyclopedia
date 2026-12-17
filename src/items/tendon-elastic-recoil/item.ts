/* 腱の弾性エネルギーと反跳 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tendon-elastic-recoil",
  cat: "body",
  kind: "motion",
  order: 2260,
  title: "腱の弾性エネルギーと反跳",
  aka: ["Elastic Energy Storage"],
  summary: "体はばねのように、沈み込みで蓄えた力を跳ね返りに使う。デモでは曲線のうねりとして、圧縮の後に反跳する模式を見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "沈み込みのエネルギーが失われる", on: "蓄えたエネルギーが戻る" },
  values: ["loop 4s", "count 48 · freq 14", "cycles 2 / loop · amp 0.42", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
