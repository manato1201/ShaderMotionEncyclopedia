/* ソフトパーティクル(深度フェード) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "soft-particle-depth-fade",
  cat: "shader-vfx",
  kind: "shader",
  order: 1140,
  title: "ソフトパーティクル(深度フェード)",
  aka: ["Soft Particles", "Depth Fade", "ソフトパーティクル"],
  summary:
    "煙や湯気の板が地面や岩に交わる所で、硬い直線の切れ目が出ないよう、交差の深さで透明度を落とす。本来は深度テクスチャとの差で測る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "soft", "calm"],
  compare: { off: "岩と水面に硬く切れる", on: "交わる所でふわりと消える" },
  values: [
    "loop 6s",
    "フェード距離 0.45m",
    "湯気 70 枚",
    "不透明度 0.22",
  ],
  related: ["flipbook-particle", "smoke-rise", "particle-bubbles", "analytic-exponential-height-fog"],
};
export default meta;
