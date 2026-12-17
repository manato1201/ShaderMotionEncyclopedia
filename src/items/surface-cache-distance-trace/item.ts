/* サーフェスキャッシュと距離場追跡 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "surface-cache-distance-trace",
  cat: "lighting",
  kind: "shader",
  order: 2820,
  title: "サーフェスキャッシュと距離場追跡",
  aka: ["Surface Cache with Distance Field Tracing"],
  summary: "面の色と明るさをキャッシュし、距離場で遮蔽を辿れば、大きなシーンでも色移りと遮蔽を両立しやすい。デモでは近くの面の色が遮蔽を避けて届く様子として見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "近くの面からの光なし", on: "キャッシュから届く色移り" },
  values: ["loop 5s", "count 26 · freq 9", "cycles 4 / loop · amp 0.19", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;
