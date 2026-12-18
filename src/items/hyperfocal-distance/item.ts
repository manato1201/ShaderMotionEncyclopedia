/* 過焦点距離(近景から遠景までピント) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hyperfocal-distance",
  cat: "motion-camera",
  kind: "motion",
  order: 140,
  title: "過焦点距離(近景から遠景までピント)",
  aka: ["Hyperfocal Distance", "被写界深度"],
  summary: "風景撮影では、過焦点距離にピントを合わせると手前の花から遠くの山まで鮮明に写る。近景・中景・遠景のある風景で、onでは全体が鮮明になり、offではピント位置に応じて手前か奥のどちらかがぼける。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "手前か奥のどちらかがぼける", on: "近景から遠景まで鮮明" },
  values: ["loop 5s", "24mm · F8 · 過焦点 2.4m", "被写界深度 約1.2m〜∞（許容錯乱円 0.03mm）"],
};
export default meta;
