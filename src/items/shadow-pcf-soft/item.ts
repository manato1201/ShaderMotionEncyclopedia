/* PCFの柔らかい影(近傍平均) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-pcf-soft",
  cat: "shader-light",
  kind: "shader",
  order: 570,
  title: "PCFの柔らかい影(近傍平均)",
  aka: ["PCF", "Percentage-Closer Filtering", "影のぼかし"],
  summary: "影の判定を 1 点ではなく近傍の複数点で平均し、影の縁の階段をぼかす。このデモは影マップではなく球の遮蔽を解析的に判定し、ぼけ幅はワールド単位の半径0.09で決まる。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["soft", "explanatory"],
  compare: { off: "1 点判定の硬い影", on: "3×3 平均の柔らかい影" },
  values: ["3×3 = 9 taps", "ぼかし半径 0.09(ワールド単位)", "影の強さ 0.85", "球 左右 ±0.7 / 8s"],
  related: ["shadow-bias-acne", "contact-shadow-cue", "sun-arc-shadow"]
};
export default meta;
