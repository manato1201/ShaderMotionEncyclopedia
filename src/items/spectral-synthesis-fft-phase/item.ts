/* スペクトル合成(周波数領域で作る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spectral-synthesis-fft-phase",
  cat: "procedural",
  kind: "shader",
  order: 2110,
  title: "スペクトル合成(周波数領域で作る)",
  aka: ["Spectral Synthesis / FFT Noise"],
  summary: "周波数特性を明示的に指定できるため、方向性や帯域を正確に制御できる。デモでは帯域と方向を設計したざらつきとして見せ、特性を指定できないざらつきとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "特性を指定できないざらつき", on: "帯域と方向を設計したざらつき" },
  values: ["loop 4s", "count 86 · freq 11", "cycles 3 / loop · amp 0.17", "#606c38 → #dda15e → #283618"],
};
export default meta;
