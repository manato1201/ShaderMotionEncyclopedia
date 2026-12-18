/* 影の縞(アクネ)を消すバイアス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-bias-acne",
  cat: "shader-light",
  kind: "shader",
  order: 560,
  title: "影の縞(アクネ)を消すバイアス",
  aka: ["Shadow Bias", "シャドウアクネ", "ピーターパン現象"],
  summary: "影マップの深度比較に小さな下駄を履かせ、自分自身を影と誤判定する縞(シャドウアクネ)を消す。上げ過ぎると影が物から離れて浮く。",
  loop: 8,
  uses: ["game", "diagram", "film"],
  impressions: ["explanatory", "tense"],
  compare: { off: "屋根全体にバイアスなしで縞が出る", on: "左の縞と右の消えた面を1枚の屋根で比べる" },
  values: ["loop 8s", "バイアス0.18", "屋根の斜面と球"],
  related: ["shadow-pcf-soft", "contact-shadow-cue", "sun-arc-shadow"]
};
export default meta;
