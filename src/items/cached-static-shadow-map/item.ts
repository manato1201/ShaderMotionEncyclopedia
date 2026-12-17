/* 静的影地図のキャッシュ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cached-static-shadow-map",
  cat: "lighting",
  kind: "shader",
  order: 2440,
  title: "静的影地図のキャッシュ",
  aka: ["Cached Static Shadow Maps"],
  summary: "変わらない影は描き直さず、動く遮蔽物だけを更新して合成すれば大きな影地図でも安く保てる。デモでは固定された下地の上に動く影だけが重なる様子として見せる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "毎フレーム全部描き直す", on: "静止分は保持し動く分だけ更新" },
  values: ["loop 10s", "count 34 · freq 3", "cycles 3 / loop · amp 0.36", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;
