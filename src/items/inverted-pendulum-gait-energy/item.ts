/* 倒立振子としての歩行 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "inverted-pendulum-gait-energy",
  cat: "body",
  kind: "motion",
  order: 2070,
  title: "倒立振子としての歩行",
  aka: ["Inverted Pendulum Gait"],
  summary: "歩行では体は支点の上を弧を描いて乗り越える。デモでは曲線の波を、支点の上を乗り越える弧になぞらえた模式として見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["bold", "explanatory"],
  compare: { off: "体が水平に滑って進む", on: "支点の上を弧を描いて進む" },
  values: ["loop 5s", "count 16 · freq 15", "cycles 3 / loop · amp 0.54", "#90caf9 → #1565c0 → #ffcc80"],
};
export default meta;
