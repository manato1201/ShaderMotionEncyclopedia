/* アトラクターとリペラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "attractor-repeller",
  cat: "motion-physics",
  kind: "motion",
  order: 10,
  title: "アトラクターとリペラー",
  aka: ["Attractor and Repeller", "引力と斥力", "フォースフィールド"],
  summary:
    "粒子を引き寄せる点と押しのける点で、群れの動きを作る仕組み。渦を巻く粒子を中心へ吸い寄せ、一気に外へ弾き飛ばすと、爆発や魔法の渦のような力の場が見える。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "格子で静止する粒子", on: "吸い寄せて弾き飛ばす粒子" },
  values: [
    "loop 6s · 回転 2 周",
    "粒子 300 個",
    "半径倍率 0.32↔1.65",
    "引き寄せ 2s · 反発 1.5s",
  ],
  related: ["vortex-particles", "curl-particles", "swarm-orbit-particles"],
};
export default meta;
