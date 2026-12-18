/* 薄い葉の透過光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "thin-translucency",
  cat: "shader-light",
  kind: "shader",
  order: 650,
  title: "薄い葉の透過光",
  aka: ["Translucency", "葉の透過", "逆光", "薄膜透過"],
  summary:
    "太陽を背にした薄い葉が、黄緑に透けて葉脈まで見える。葉の薄い所ほど光を通し、太い葉脈は影として残る。逆光の強さと葉の厚みで作る。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["calm", "dreamy"],
  compare: { off: "表から見た暗い葉", on: "透けて光る葉" },
  values: [
    "loop 8s",
    "透過の強さ transAmt 0.90",
    "葉脈 veinAmt 0.70",
    "太陽 左右に揺れる",
    "色 深緑 → 黄緑",
  ],
  related: ["backlight-rise", "particle-leaves"],
};
export default meta;
