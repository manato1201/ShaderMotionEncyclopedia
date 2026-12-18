/* 窪みに陰が集まる(SSAO) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ssao-hemisphere-kernel",
  cat: "shader-light",
  kind: "shader",
  order: 600,
  title: "窪みに陰が集まる(SSAO)",
  aka: ["Screen-Space Ambient Occlusion"],
  summary: "表面の法線側の半球へサンプルを散らし、手前に面がある割合を環境光の減衰とする。静物の窪み・接地面・本の隙間に陰が集まる様子と、窪みまで一様に明るい状態を比べる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "窪みまで一様に明るい", on: "窪みと接地面に陰が集まる" },
  values: ["loop 10s", "デモは陰ブロブ近似", "GLSL/Three版は32サンプル", "Three版 半径 0.5m"],
};
export default meta;
