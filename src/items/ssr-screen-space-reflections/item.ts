/* スクリーンスペース反射(SSR) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ssr-screen-space-reflections",
  cat: "shader-light",
  kind: "shader",
  order: 610,
  title: "スクリーンスペース反射(SSR)",
  aka: ["SSR"],
  summary: "反射方向へ画面内の深度を辿り、当たった場所の色を映り込みとして使う手法。画面外の物は映らないのが制約。デモでは濡れた床への映り込みの見え方を、床下へ反転した複製で近似する。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "乾いた床・映り込みなし", on: "濡れた床にネオンと人物が映る" },
  values: ["loop 5s", "ネオン看板 4 枚"],
};
export default meta;
