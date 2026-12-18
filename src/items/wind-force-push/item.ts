/* 風の力と抵抗(終端速度) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wind-force-push",
  cat: "motion-physics",
  kind: "motion",
  order: 420,
  title: "風の力と抵抗(終端速度)",
  aka: ["Wind Force", "終端速度", "空気抵抗"],
  summary: "風に押される帆の車は、速くなるほど抵抗が増え、やがて風の力と釣り合って一定の速さに落ち着く。抵抗があると加速は頭打ちになり、ないと際限なく速くなる。",
  loop: 5,
  uses: ["game", "film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "抵抗なし(加速し続ける)", on: "抵抗あり(終端速度へ)" },
  values: ["F 2.4 · m 2 · c 1.2", "終端速度 F/c = 2.0", "時定数 m/c ≈ 1.67s", "v = v_term·(1 − e^(−t/τ))"],
  related: ["friction-slide", "buoyancy-float", "mass-spring-cloth"]
};
export default meta;
