/* ガボールノイズの質感（向きのある縞の塊） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gabor-noise",
  cat: "shader-procedural",
  kind: "shader",
  order: 160,
  title: "ガボールノイズの質感（向きのある縞の塊）",
  aka: ["Gabor Noise"],
  summary: "向きのそろった縞の塊をばらまくと、木目やブラシで引いた金属、毛並みのような方向性のある質感になる。向きのない濃淡だけでは出せない手触りが得られる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "向きのない滑らかな濃淡", on: "向きのある縞の塊が散る質感" },
  values: ["縞の核 900 個", "向きは横流れに ±25°", "板 5.2×3m"],
};
export default meta;
