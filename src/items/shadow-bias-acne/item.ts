/* 影のバイアスとアクネ(縞の除去) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-bias-acne",
  cat: "lighting",
  kind: "shader",
  order: 1120,
  title: "影のバイアスとアクネ(縞の除去)",
  aka: ["Shadow Bias", "シャドウアクネ", "ピーターパン現象"],
  summary: "影マップの深度比較に小さな下駄を履かせ、自分自身を影と誤判定する縞(アクネ)を消す。デモは床を左右に分け、右半分だけバイアスを入れて縞の有無を並べる。このデモは影マップではなくテクセル中心の深度を式で再現し、バイアスは固定値で面の傾きには応じない。",
  loop: 8,
  uses: ["game", "diagram", "film"],
  impressions: ["explanatory", "tense"],
  compare: { off: "バイアスなし(全面に縞)", on: "右半分だけバイアス 0.18" },
  values: ["bias 0.18(右半分だけ)", "テクセル 0.10(ワールド単位)", "光 仰角 18°(浅い角度)", "球 x=-0.95±0.45 / 8s"],
  related: ["shadow-pcf-soft", "contact-shadow-cue", "sun-arc-shadow"],
};
export default meta;
