/* シャッター角と動きのぼけ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shutter-angle-motion-blur",
  cat: "camera",
  kind: "motion",
  order: 2250,
  title: "シャッター角と動きのぼけ",
  aka: ["Shutter Angle"],
  summary: "露光が長いほど、動く物はその間に進んだ分だけ伸びて写る。デモでは道を進む主体の移動として、露光時間とぼけの長さの関係の模式を見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "露光が瞬間的で像が止まる", on: "露光の長さだけ像が伸びる" },
  values: ["loop 4s", "count 48 · freq 14", "cycles 2 / loop · amp 0.42", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
