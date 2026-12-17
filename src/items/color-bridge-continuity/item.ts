/* 中間色を経由する色の連続性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "color-bridge-continuity",
  cat: "reveal",
  kind: "shader",
  order: 2190,
  title: "中間色を経由する色の連続性",
  aka: ["Color Bridge Continuity"],
  summary: "色同士を直線で混ぜると中間で灰色に寄って濁ることがある。経由する中間色を選ぶと、鮮やかさを保ったまま色の読みが移る。デモでは中間色を経由して移る色の帯と、直線で混ざる色の帯として見せる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "中間で濁る色の変化", on: "鮮やかさを保つ色の変化" },
  values: ["loop 8s", "count 12 · freq 15", "cycles 3 / loop · amp 0.51", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
