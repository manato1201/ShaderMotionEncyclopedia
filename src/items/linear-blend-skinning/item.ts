/* 線形ブレンドスキニング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "linear-blend-skinning",
  cat: "constraints",
  kind: "motion",
  order: 2170,
  title: "線形ブレンドスキニング",
  aka: ["Linear Blend Skinning"],
  summary: "関節付近の頂点が二つの骨に引かれることで、皮膚が折れずに曲がる。デモでは波打つ面を皮膚の変形の模式として見せ、関節を境にした滑らかな曲がりは考え方として示す。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "骨ごとに面が割れる", on: "重みで混ぜて滑らかに曲がる" },
  values: ["loop 5s", "count 52 · freq 7", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
