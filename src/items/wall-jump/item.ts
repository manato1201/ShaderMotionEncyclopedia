/* 壁ジャンプ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wall-jump",
  cat: "motion-character",
  kind: "motion",
  order: 350,
  title: "壁ジャンプ",
  aka: ["Wall Jump", "三角跳び", "壁蹴り"],
  summary:
    "左右の壁を交互に蹴って、狭い路地をジグザグに登っていく。壁に触れた瞬間に体の向きと脚の蹴りが切り替わり、放物線の跳躍が連続することで高さを稼ぐ動きになる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "その場で真上に跳ぶ", on: "左右の壁を蹴って登る" },
  values: [
    "loop 6s",
    "壁の間隔 2.2",
    "接触 1 秒ごと・左右交互",
    "体の上昇 最大約1.85m",
    "跳躍の弧 高さ0.35",
  ],
};
export default meta;
