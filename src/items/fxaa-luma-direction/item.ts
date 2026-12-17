/* FXAAの輝度エッジ方向ブレンド — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fxaa-luma-direction",
  cat: "sampling",
  kind: "shader",
  order: 2060,
  title: "FXAAの輝度エッジ方向ブレンド",
  aka: ["Fast Approximate Anti-Aliasing"],
  summary: "完成した画像だけを見て、輝度が急に変わる場所ではエッジの向きに沿って色をなじませる。デモでは縞模様の板として、境目に沿って混ぜる考え方をなぞらえる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "階段状の輪郭が残る", on: "エッジ方向に混ざって滑らか" },
  values: ["loop 4s", "count 81 · freq 15", "cycles 2 / loop · amp 0.53", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
