/* ワープ歪曲 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "warp-distortion",
  cat: "shader-sf",
  kind: "shader",
  order: 340,
  title: "ワープ歪曲",
  aka: ["Warp Distortion", "空間歪曲", "ワープゲート"],
  summary:
    "星空の像を中心へ吸い込むように回転させながら歪めると、空間そのものがねじれているように見える。中心ほど回転を強くし、星を弧状に引き伸ばすのが要点。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["dreamy", "bold"],
  compare: { off: "歪んでいない星空", on: "渦を巻くワープ空間" },
  values: [
    "loop 5s",
    "回転 中心 2.6 rad → 外周 0",
    "吸い込み scale 0.72",
    "星 3 層",
    "リング半径 1.5",
  ],
  related: ["portal-push", "dissolve"]
};
export default meta;
