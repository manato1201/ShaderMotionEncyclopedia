/* ウェーブレットノイズ(帯域を限ったタイル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wavelet-noise",
  cat: "procedural",
  kind: "shader",
  order: 2030,
  title: "ウェーブレットノイズ(帯域を限ったタイル)",
  aka: ["Wavelet Noise"],
  summary: "帯域が制限されるため、縮小しても高周波の折り返しが抑えられ、ざらつきの質が保たれるノイズである。デモでは帯域のそろった滑らかなざらつきとして見せ、縮小で折り返すざらつきとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "縮小で折り返すざらつき", on: "帯域のそろった滑らかなざらつき" },
  values: ["loop 6s", "count 30 · freq 13", "cycles 3 / loop · amp 0.43", "#606c38 → #dda15e → #283618"],
};
export default meta;
