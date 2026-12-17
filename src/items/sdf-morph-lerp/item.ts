/* 距離場の補間モーフ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-morph-lerp",
  cat: "sdf",
  kind: "shader",
  order: 2240,
  title: "距離場の補間モーフ",
  aka: ["SDF Morph by Interpolation"],
  summary: "中間ではどちらの形でもない膨らみやくびれが現れることがある。デモでは波打つ面の要素として、中間の形へ移る考え方をなぞらえる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "頂点同士を対応させて変形する", on: "距離を補間して形を移す" },
  values: ["loop 10s", "count 84 · freq 5", "cycles 1 / loop · amp 0.45", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;
