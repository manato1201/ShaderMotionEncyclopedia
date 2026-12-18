/* 砕ける波頭の泡 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "whitewater-potential-foam-generation",
  cat: "shader-weather",
  kind: "shader",
  order: 430,
  title: "砕ける波頭の泡",
  aka: ["Whitewater Potential"],
  summary: "波の頂上で水面が急に折れる場所だけに白い泡が湧き、斜面を流れ下りながら残る。砕け具合から泡の量を決める水面表現。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["immersive", "bold"],
  compare: { off: "泡のないつるりとした水面", on: "波頭の砕ける所に泡が湧く" },
  values: ["loop 4s", "水面 110×54 分割", "うねり 2周期/loop"],
};
export default meta;
