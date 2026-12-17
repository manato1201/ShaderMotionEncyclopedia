/* スクリーンスペース反射(SSR) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ssr-screen-space-reflections",
  cat: "screen",
  kind: "shader",
  order: 2170,
  title: "スクリーンスペース反射(SSR)",
  aka: ["Screen Space Reflections"],
  summary: "反射方向へ画面内の深度を辿り、当たった場所の色を映り込みとして使う。デモでは波打つ面の要素として、周囲の色が映る考え方をなぞらえる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "映り込みが無い", on: "画面内の物体が映り込む" },
  values: ["loop 5s", "count 64 · freq 5", "cycles 1 / loop · amp 0.5", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
