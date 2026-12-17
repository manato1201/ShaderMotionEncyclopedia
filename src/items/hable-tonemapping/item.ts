/* Hableトーンマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hable-tonemapping",
  cat: "colorscience",
  kind: "shader",
  order: 2130,
  title: "Hableトーンマッピング",
  aka: ["Hable / Uncharted 2 Tone Mapping"],
  summary: "暗部の締まりと明部の粘りは係数で調整できる。デモでは曲線に並ぶ粒として、係数の違いによる曲線の形をなぞらえる。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "一つの曲線で両端が決まる", on: "つま先と肩の形を係数で寄せられる" },
  values: ["loop 6s", "count 96 · freq 11", "cycles 1 / loop · amp 0.315", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;
