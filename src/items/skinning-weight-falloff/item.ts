/* スキニングウェイト(関節の滑らかな曲がり) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "skinning-weight-falloff",
  cat: "motion-blend",
  kind: "motion",
  order: 330,
  title: "スキニングウェイト(関節の滑らかな曲がり)",
  aka: ["Skinning Weights", "ウェイトペイント"],
  summary: "関節の影響が滑らかに移り変わることで、腕を曲げても表面に段差や折れ目が出ない。色分けした腕を曲げると、onでは赤から青への影響の移り変わりに沿って全体が滑らかに曲がり、offの急な切替では肘に段差と隙間が出る。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "影響が急に切り替わり段差が出る", on: "影響が滑らかに移り変わる" },
  values: ["loop 8s", "腕の断面 17区間", "肘の曲げ 最大 125°"],
};
export default meta;
