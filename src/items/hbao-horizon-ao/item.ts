/* 隅に溜まる陰(HBAO) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hbao-horizon-ao",
  cat: "shader-light",
  kind: "shader",
  order: 300,
  title: "隅に溜まる陰(HBAO)",
  aka: ["Horizon-Based Ambient Occlusion"],
  summary: "各方向で最も高い遮蔽物の角度を地平線として測り、その角度範囲から遮蔽率を推定する手法。デモでは部屋の隅・棚の下・家具の足元に陰が溜まる見え方をグラデーションの板で近似し、隅まで一様に明るい状態と比べる。",
  loop: 4,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "隅まで一様に明るい", on: "隅・棚下・足元に陰が溜まる" },
  values: ["loop 4s", "陰の板 9 枚で近似", "隅・棚下・足元に陰"],
};
export default meta;
