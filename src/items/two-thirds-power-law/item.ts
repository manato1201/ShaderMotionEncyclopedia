/* 曲率と速度の2/3乗法則 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "two-thirds-power-law",
  cat: "body",
  kind: "motion",
  order: 2210,
  title: "曲率と速度の2/3乗法則",
  aka: ["Two-Thirds Power Law"],
  summary: "急なカーブでは自然に速度が落ち、緩やかな部分では速くなる。デモでは曲線上の粒の並びとして、曲がり具合と進みの速さの関係の模式を見せる。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "曲線を等速で進む", on: "急な曲がりで減速する" },
  values: ["loop 4s", "count 12 · freq 4", "cycles 1 / loop · amp 0.54", "#b388ff → #651fff → #84ffff"],
};
export default meta;
