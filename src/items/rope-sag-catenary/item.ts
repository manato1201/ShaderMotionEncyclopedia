/* ロープのたるみ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rope-sag-catenary",
  cat: "motion-physics",
  kind: "motion",
  order: 280,
  title: "ロープのたるみ",
  aka: ["Rope Sag", "懸垂線", "カテナリー"],
  summary: "両端を留めたロープを、懸垂線に近い曲線で中央ほど垂らす変形。たるみ量を時間で変えると、張りと緩みが入れ替わり、重さで引かれている感じが伝わる。",
  loop: 6,
  uses: ["film", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "ほぼまっすぐ張ったロープ", on: "中央が垂れるたるみ" },
  values: ["垂れ = (0.12 + 0.5a) · f(x/1.5)", "f は中央 1・両端 0 の近似曲線", "ロープ 長さ 3.0 · 半径 0.07", "a は 6s で 0→1→0"],
  related: ["bend-deform", "cloth-wave-sheet", "lattice-ffd"]
};
export default meta;
