/* 焼き込みAO(隅と接地部の暗さ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "baked-vertex-ao",
  cat: "shader-light",
  kind: "shader",
  order: 80,
  title: "焼き込みAO(隅と接地部の暗さ)",
  aka: ["Baked Vertex Ambient Occlusion"],
  summary: "静止した形状の遮蔽を事前に計算して頂点色へ焼き込むと、部屋の隅や家具の接地部に安定した暗さが残り、物が地面に馴染んで見える。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "遮蔽なしで一様に明るく浮く", on: "隅と接地部に暗さが焼き付く" },
  values: ["loop 8s", "隅の明るさ ×0.28", "接地の滲み 3 か所"],
};
export default meta;
