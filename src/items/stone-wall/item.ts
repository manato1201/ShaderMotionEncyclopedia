/* 石材の壁 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stone-wall",
  cat: "shader-surface",
  kind: "shader",
  order: 350,
  title: "石材の壁",
  aka: ["Stone Wall", "石壁", "石積み", "モルタル"],
  summary:
    "積み上げた石の壁。段ごとにずらした石の並び、石ごとの色と凹凸、目地のモルタル、下側に生える苔とひびで作る。光がゆっくり横切ると凹凸の陰影が動いて見える。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["calm", "immersive"],
  compare: { off: "平らなコンクリート壁", on: "石を積んだ壁" },
  values: [
    "loop 8s",
    "苔の量 mossAmt 0.55",
    "凹凸 reliefAmt 0.80",
    "石 段 6 · 1段 4個前後",
    "光の横切り 1周/loop",
  ],
  related: ["brick-pattern", "voronoi-cells"],
};
export default meta;
