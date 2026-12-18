/* 着地の衝撃吸収(沈み込む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "landing-impact-absorption",
  cat: "motion-character",
  kind: "motion",
  order: 190,
  title: "着地の衝撃吸収(沈み込む)",
  aka: ["Landing Impact Absorption"],
  summary: "高い所から着地するとき、膝と腰を深く曲げて沈み込みながら受け止めると衝撃が吸収されて見える。脚を伸ばしたままでは硬く跳ね返ってしまう。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "soft"],
  compare: { off: "脚を伸ばして硬く着地する", on: "膝と腰で沈み込んで吸収する" },
  values: ["loop 6s", "台の高さ 1.56", "膝の曲げ 最大118°"],
};
export default meta;
