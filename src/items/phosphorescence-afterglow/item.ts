/* 蓄光(消灯後の残光) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phosphorescence-afterglow",
  cat: "shader-surface",
  kind: "shader",
  order: 230,
  title: "蓄光(消灯後の残光)",
  aka: ["Phosphorescence"],
  summary: "明かりで充電した蓄光素材は、消灯後も緑に光りながら指数的にゆっくり弱まっていく。星型シールや蓄光石の残光表現に使う。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["dreamy", "calm"],
  compare: { off: "消灯で即座に暗い", on: "消灯後も光ってゆっくり弱まる" },
  values: ["loop 4s", "消灯 1.25s", "残光 exp(−t/1.05)"],
};
export default meta;
