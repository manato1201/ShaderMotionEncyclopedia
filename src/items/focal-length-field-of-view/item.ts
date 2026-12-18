/* 焦点距離と画角(24〜85mm) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "focal-length-field-of-view",
  cat: "motion-camera",
  kind: "motion",
  order: 80,
  title: "焦点距離と画角(24〜85mm)",
  aka: ["Focal Length and Field of View"],
  summary: "焦点距離が長いほど画角は狭く、短いほど広い。同じ場所から街並みを撮り、24mm の広い画角から 85mm の狭い画角へズームする様子を、手前のカメラの液晶に映る反対側の焦点距離の画と比べる。off は両方 35mm 固定。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "35mm 固定の画角", on: "焦点距離で画角が変わる(同じ場所から)" },
  values: ["loop 10s", "24〜85mm", "垂直画角 53〜16°", "撮影位置は不変", "液晶は反対側の焦点距離"],
};
export default meta;
