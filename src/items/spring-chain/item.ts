/* ばねの連鎖 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spring-chain",
  cat: "motion-physics",
  kind: "motion",
  order: 360,
  title: "ばねの連鎖(揺れが隣へ伝わる)",
  aka: ["Spring Chain", "連なったばね", "揺れの伝播"],
  summary:
    "ばねで吊るしたおもりを横に並べ、隣へ行くほど揺れの開始を遅らせ、振幅も少しずつ小さくする。左端の揺れが波として右へ伝わり、連なった物の柔らかさが見える。",
  loop: 6,
  uses: ["diagram", "game", "ui"],
  impressions: ["explanatory", "soft"],
  compare: { off: "1つだけ揺れる", on: "連なったばねに波が伝わる" },
  values: [
    "おもり 7個 · 間隔 0.55",
    "周期 2s · 振幅 0.42",
    "遅れ 0.22s/個(合計 1.32s)",
    "減衰 0.88^i",
    "変位 0.42·0.88^i·sin(2π(t/2 - i·0.22/2))",
  ],
  related: ["spring-settle", "pendulum-wave", "follow-through"]
};
export default meta;
