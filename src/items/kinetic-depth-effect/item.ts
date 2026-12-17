/* 運動による立体知覚(回転する影) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kinetic-depth-effect",
  cat: "depth",
  kind: "motion",
  order: 2100,
  title: "運動による立体知覚(回転する影)",
  aka: ["Kinetic Depth Effect"],
  summary: "静止した影は平らな形にしか見えないが、回転に伴う点の速度分布から奥行きの配置が復元される。点だけの表示でも立体として読めることが知られている。デモでは回転する点の集まりが立体として読める様子として見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "静止した平らな点の集まり", on: "動きで立体になる点の集まり" },
  values: ["loop 10s", "count 12 · freq 16", "cycles 2 / loop · amp 0.555", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
