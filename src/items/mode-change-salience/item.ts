/* 編集モードへの切替 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mode-change-salience",
  cat: "motion-ui",
  kind: "motion",
  order: 240,
  title: "編集モードへの切替",
  aka: ["Mode Change Salience"],
  summary: "写真アプリで編集モードに入るとき、ツールバーや選択枠、スライダーが現れて画面全体が変われば、モードが切り替わったことが一目で分かる。",
  loop: 8,
  uses: ["ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "小さな点だけ変わって気づきにくい", on: "画面全体が変わって分かる" },
  values: ["loop 8s", "変わる要素 最大16個", "切替 0.8s"],
};
export default meta;
