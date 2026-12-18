/* GPUインスタンシング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gpu-instancing",
  cat: "shader-procedural",
  kind: "shader",
  order: 170,
  title: "GPUインスタンシング",
  aka: ["GPU Instancing", "インスタンス描画", "大量描画"],
  summary:
    "同じ木を 400 本、幹と樹冠の部分ごとに 1 回ずつ(計 2 回)の描画で森にする。配置・大きさ・風の揺れをインスタンス番号のハッシュから頂点シェーダーが決めるので、CPU 側の配置行列は単位行列のまま大量の物を置ける。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "配置なし(1 本に重なる)", on: "400 本の森(部分ごとに1回の描画)" },
  values: [
    "loop 6s · 揺れ 2 周期",
    "木 400 本(20×20)",
    "描画 2 回(幹・樹冠)",
    "wind 1.00",
  ],
  related: ["curl-particles", "particle-leaves", "swarm-orbit-particles"],
};
export default meta;
