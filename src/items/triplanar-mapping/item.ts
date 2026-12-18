/* トライプラナー(3 方向から投影) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "triplanar-mapping",
  cat: "shader-procedural",
  kind: "shader",
  order: 620,
  title: "トライプラナー(3 方向から投影)",
  aka: ["Triplanar Mapping", "ワールド座標の投影", "Box Projection"],
  summary: "UV を使わず、位置を 3 枚の平面に投影して同じ模様を 3 回引き、面の向きに応じた重みで混ぜる。大きさも向きもばらばらな物を積んでも、模様が伸びず継ぎ目なくつながる。",
  loop: 12,
  uses: ["game", "film", "product"],
  impressions: ["immersive", "calm"],
  compare: { off: "UV で貼る(継ぎ目・伸び)", on: "3 方向の投影を混ぜる" },
  values: ["重み |N|^4 / 合計", "模様 2.4 / 単位 · fBm 5 オクターブ", "箱 6 個 · 1 つの素材", "カメラ 12s で 1 周"],
  related: ["matcap-lookup", "parallax-occlusion", "voronoi-cells"]
};
export default meta;
