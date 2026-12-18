/* 手続き的歩行の足配置 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "procedural-gait-foot-placement",
  cat: "motion-character",
  kind: "motion",
  order: 240,
  title: "手続き的歩行の足配置",
  aka: ["Procedural Gait Foot Placement"],
  summary: "決まった歩行アニメーションがなくても、足の置き場所を地形の高さに合わせて決めれば、段差や斜面を歩ける。足配置とIKを組み合わせるのが手続き的歩行の核。",
  loop: 8,
  uses: ["game"],
  impressions: ["calm", "soft"],
  compare: { off: "平地の高さで足が浮く・めり込む", on: "足が石の高さに合って置かれる" },
  values: ["loop 8s", "石段 9 段", "4 歩/ループ"],
};
export default meta;
