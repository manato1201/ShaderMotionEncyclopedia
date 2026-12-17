/* ガボールノイズ(向きのある核の重ね合わせ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gabor-noise",
  cat: "procedural",
  kind: "shader",
  order: 2010,
  title: "ガボールノイズ(向きのある核の重ね合わせ)",
  aka: ["Gabor Noise"],
  summary: "局所的に向きのそろった縞の塊が、核の置かれた場所ごとに現れる場である。デモでは向きのある縞の塊が散るとして見せ、向きのない滑らかな濃淡との対比で原理が読めるようにする。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "向きのない滑らかな濃淡", on: "向きのある縞の塊が散る" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.15", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
