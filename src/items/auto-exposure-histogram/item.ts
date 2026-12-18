/* 自動露出(明暗への追従) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "auto-exposure-histogram",
  cat: "shader-post",
  kind: "shader",
  order: 20,
  title: "自動露出(明暗への追従)",
  aka: ["Auto Exposure"],
  summary: "明るい窓辺と暗い室内を行き来すると、露出固定では白飛びと黒潰れが起きる。画面の明るさの分布に合わせて露出が少し遅れて追従すると、被写体が読める明るさに保たれる。",
  loop: 10,
  uses: ["film", "ui"],
  impressions: ["explanatory", "bold"],
  compare: { off: "露出固定で白飛び・黒潰れ", on: "露出が追従して被写体が読める" },
  values: ["loop 10s", "場面 -1.8〜+2.2EV", "補正は遅れて追従", "結果は概ね ±0.6EV"],
};
export default meta;
