/* 周波数帯域を広げる出現(粗い形から細部へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frequency-band-ramp-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2230,
  title: "周波数帯域を広げる出現(粗い形から細部へ)",
  aka: ["Frequency Band Ramp Reveal"],
  summary: "粗い形は全体の配置を伝え、細部は質感や文字などの読みを担う。帯域の順序を守ると、読みの優先順位に沿って情報が増える。デモでは粗い塊から細かい模様へ解像していく板として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "全帯域が同時に見える板", on: "帯域の順に解像する板" },
  values: ["loop 6s", "count 18 · freq 13", "cycles 3 / loop · amp 0.24", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
