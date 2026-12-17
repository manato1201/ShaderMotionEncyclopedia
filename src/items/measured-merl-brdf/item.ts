/* 実測BRDFデータベース — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "measured-merl-brdf",
  cat: "lighting",
  kind: "shader",
  order: 2220,
  title: "実測BRDFデータベース",
  aka: ["Measured BRDF (MERL)"],
  summary: "実測データには解析式にない山や後方散乱が含まれ、材質固有の反射を再現できる。デモでは球の艶に不規則な山が現れる様子として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "解析式の整った艶", on: "実測由来の不規則な艶" },
  values: ["loop 6s", "count 32 · freq 12", "cycles 1 / loop · amp 0.3", "#fbbf24 → #f472b6 → #312e81"],
};
export default meta;
