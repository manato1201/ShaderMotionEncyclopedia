/* SSAO(半球カーネル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ssao-hemisphere-kernel",
  cat: "lighting",
  kind: "shader",
  order: 2490,
  title: "SSAO(半球カーネル)",
  aka: ["Screen-Space Ambient Occlusion"],
  summary: "表面の法線側の半球へサンプルを散らし、サンプル点より手前に面がある割合を環境光の減衰とする。デモでは隅や窪みほど暗くなる板として見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "隅まで一様に明るい", on: "窪みと隅が暗い" },
  values: ["loop 10s", "count 69 · freq 14", "cycles 4 / loop · amp 0.31", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;
