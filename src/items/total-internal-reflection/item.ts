/* 水中から見た水面(スネルの窓) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "total-internal-reflection",
  cat: "shader-weather",
  kind: "shader",
  order: 380,
  title: "水中から見た水面(スネルの窓)",
  aka: ["Total Internal Reflection"],
  summary: "水中から水面を見上げると、臨界角の内側だけに空と太陽が見え、外側では水面が鏡になって水中の景色を映す。魚と泡がその下を横切る。",
  loop: 8,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "水面の向こうが全部見える", on: "真上だけ空、周りは鏡" },
  values: ["loop 8s", "critical 48.6deg", "IOR 1.33"],
};
export default meta;
