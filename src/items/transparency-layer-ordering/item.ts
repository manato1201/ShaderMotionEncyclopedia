/* 半透明の重なりと層の順序の読み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "transparency-layer-ordering",
  cat: "depth",
  kind: "motion",
  order: 2260,
  title: "半透明の重なりと層の順序の読み",
  aka: ["Transparency and Layer Ordering"],
  summary: "半透明の色は重ねる順序で結果が変わるため、重なり部分の色からどちらが手前かが分かる。輪郭の途切れ方も順序の判定を助ける。デモでは順序の違う二つの半透明面の重なりと、その混色の違いとして見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "順序が読めない重なり", on: "混色で順序が読める重なり" },
  values: ["loop 4s", "count 36 · freq 8", "cycles 2 / loop · amp 0.375", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
