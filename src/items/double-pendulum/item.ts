/* 二重振り子(関節がもう一つある) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "double-pendulum",
  cat: "physics",
  kind: "motion",
  order: 1020,
  title: "二重振り子(関節がもう一つある)",
  aka: ["Double Pendulum", "二重振り子", "カオス振り子"],
  summary: "振り子の先にもう一つの振り子を継ぐと、先端の動きは二つの振動の重ね合わせになり、単振り子にはないうねりが生まれる。ここでは二つのモード風のコサインを重ねた閉じた式で表す。",
  loop: 6,
  uses: ["film", "diagram", "game"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "関節を固定する(単振り子)", on: "関節が自由に振れる" },
  values: ["腕 0.85 + 0.85", "モード 5回 / 12回 (6s)", "周波数比 約2.4", "θ1 = 0.50cosω1t + 0.28cosω2t"],
  related: ["rope-swing", "chain-swing-links", "pendulum-wave"],
};
export default meta;
