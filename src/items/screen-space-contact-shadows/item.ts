/* スクリーンスペース接触影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-space-contact-shadows",
  cat: "screen",
  kind: "shader",
  order: 2180,
  title: "スクリーンスペース接触影",
  aka: ["Screen Space Contact Shadows"],
  summary: "シャドウマップでは潰れる足元の細かい影を、画面内の深度を光源方向へ辿って補う。デモでは球の表面の勾配として、足元に細い影が付く考え方をなぞらえる。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "足元の影が浮いて見える", on: "接触部に細かい影が付く" },
  values: ["loop 6s", "count 77 · freq 10", "cycles 2 / loop · amp 0.57", "#10002b → #9d4edd → #e0aaff"],
};
export default meta;
