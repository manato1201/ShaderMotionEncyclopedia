/* スクリーンスペース環境遮蔽(SSAO) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ssao-screen-space-occlusion",
  cat: "screen",
  kind: "shader",
  order: 2160,
  title: "スクリーンスペース環境遮蔽(SSAO)",
  aka: ["Screen Space Ambient Occlusion"],
  summary: "周囲に面が迫っている場所ほど環境光が届かないので、深度の近傍を調べて暗くする。デモでは球の表面の模様として、窪みに陰が集まる考え方をなぞらえる。",
  loop: 4,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "窪みも平らな面も同じ明るさ", on: "窪みと接触部に陰が付く" },
  values: ["loop 4s", "count 51 · freq 13", "cycles 4 / loop · amp 0.43", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
