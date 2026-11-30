/* 葉序のらせん(黄金角) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phyllotaxis-growth",
  cat: "array",
  kind: "motion",
  order: 20,
  title: "葉序のらせん(黄金角)",
  aka: ["Phyllotaxis", "黄金角の配置", "ひまわりの種の並び"],
  summary: "粒を 1 つ置くごとに 137.5° ずつ回し、半径を個数の平方根で決める。どの数で止めても粒がむらなく詰まり、左右に巻くらせんが浮かぶ。中心から生まれて外へ押し出される育ち方にすると、植物が育つように見える。",
  loop: 8,
  uses: ["ui", "film", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "45° ずつ回す(筋に偏る)", on: "黄金角 137.5° ずつ回す" },
  values: ["φ = 180°·(3 − √5) ≈ 137.508°", "r = 0.05·√m", "220 個 · 5.6s で育つ", "7〜8s で縮んで消える"],
  related: ["pendulum-wave", "lissajous-swarm", "radial-ripple"],
};
export default meta;
