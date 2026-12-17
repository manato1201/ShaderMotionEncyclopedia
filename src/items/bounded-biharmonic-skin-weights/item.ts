/* 有界双調和スキンウェイト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bounded-biharmonic-skin-weights",
  cat: "deform",
  kind: "shader",
  order: 2040,
  title: "有界双調和スキンウェイト",
  aka: ["Bounded Biharmonic Weights"],
  summary: "双調和エネルギーを最小化しつつ重みを0から1に制限して、滑らかで局所的な影響分布を求める。デモでは関節まわりの影響色が、急に切れず滑らかに移り変わる様子として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "急に切り替わる影響", on: "滑らかに移る影響" },
  values: ["loop 5s", "count 58 · freq 9", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;
