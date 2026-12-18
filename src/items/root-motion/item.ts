/* ルートモーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "root-motion",
  cat: "motion-blend",
  kind: "motion",
  order: 300,
  title: "ルートモーション",
  aka: ["Root Motion", "ルート移動", "歩行移動"],
  summary:
    "歩行アニメーション自体が持つ腰の移動をそのまま使うと、足が地面に張り付いたまま体が進む。移動を別に足す方式と違い、歩幅と進む速さがずれず、足滑りが出ない。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "その場歩き(足が滑る)", on: "歩幅どおりに進む" },
  values: [
    "loop 4s",
    "歩幅 0.75",
    "周期 0.8s/歩",
    "速度 0.94 /s",
    "往復 3.0",
  ],
  related: ["walk-cycle-bob", "jump-arc"]
};
export default meta;
