/* フリップブック粒子 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flipbook-particle",
  cat: "shader-vfx",
  kind: "shader",
  order: 1130,
  title: "フリップブック粒子",
  aka: ["Flipbook Particle", "Sprite Sheet", "テクスチャアニメーション"],
  summary:
    "煙や炎の変化を 4×4 のコマ絵(アトラス)に焼き、粒子の寿命でコマを進める。隣のコマと混ぜると、少ないコマでも滑らかに育って消える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "bold"],
  compare: { off: "同じ煙の絵の繰り返し", on: "コマ送りで育って消える煙" },
  values: [
    "loop 6s",
    "アトラス 4×4=16 コマ",
    "粒子 90 個",
    "寿命 3s ×2 周期",
  ],
  related: ["soft-particle-depth-fade", "smoke-rise", "explosion-fireball", "particle-bubbles"],
};
export default meta;
