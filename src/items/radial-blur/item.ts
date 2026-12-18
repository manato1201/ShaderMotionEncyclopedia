/* 放射状のぼかし(勢い) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "radial-blur",
  cat: "shader-post",
  kind: "shader",
  order: 390,
  title: "放射状のぼかし(勢い)",
  aka: ["Radial Blur", "Zoom Blur", "ズームブラー", "集中線のぼかし"],
  summary: "画素ごとに画面の中心へ向かう向きに沿って何点か絵を読み、平均する。中心から遠い画素ほど読む幅が長くなるので、中心は鮮明なまま外側だけが放射状に流れ、前へ突っ込む速さや衝撃が伝わる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["bold", "tense", "brisk"],
  compare: { off: "ぼかしなし", on: "中心から外へ流れるぼかし" },
  values: ["strength 0.30", "samples 16", "center (0.5, 0.5)", "箱 5.0 m/s · 絵 320 × 200"],
  related: ["edge-outline", "ordered-dither", "dolly-zoom"]
};
export default meta;
