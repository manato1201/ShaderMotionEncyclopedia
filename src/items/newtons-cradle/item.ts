/* ニュートンのゆりかご — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "newtons-cradle",
  cat: "physics",
  kind: "motion",
  order: 100,
  title: "ニュートンのゆりかご(端の球だけが動く)",
  aka: ["Newton's Cradle", "衝突球", "運動量が端から端へ渡る玩具"],
  summary:
    "並んだ球の端を持ち上げて離すと、衝突の勢いが列を通り抜けて反対側の端だけが跳ね上がる。中央の球は止まったまま、左右の端が交互に振れるのがこの玩具の見どころ。",
  loop: 6,
  uses: ["diagram", "game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "全部が一緒に動く", on: "端の球だけが動く" },
  values: [
    "球 5個 · 半径 0.16 · 間隔 0.34",
    "ひも長 1.4 · 振れ角 0.62rad(約36°)",
    "周期 2.0s(ループ内に3周期)",
    "衝突は1.0sごと · 中央3個は静止",
  ],
  related: ["bounce-energy", "pendulum-wave", "domino-chain"],
};
export default meta;
