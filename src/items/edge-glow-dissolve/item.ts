/* 二重の縁が光るディゾルブ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "edge-glow-dissolve",
  cat: "reveal",
  kind: "shader",
  order: 1050,
  title: "二重の縁が光るディゾルブ",
  aka: ["Edge Glow Dissolve", "燃える縁", "発光ディゾルブ"],
  summary: "ノイズで溶ける境目に、広い色の帯と細い白い芯の二重の縁を付ける。縁の幅を広く取るほど、消える側との境界が熱を持った線として長く残る。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["tense", "dreamy"],
  compare: { off: "縁なしで溶ける", on: "二重の縁を光らせて溶ける" },
  values: ["溶ける 2.5s · 戻る 1.6s / 6s", "ノイズ scale 3.2", "edge 0.16 · glow 4", "芯は edge の 4 乗で白く"],
  related: ["dissolve", "mosaic-assemble", "particle-assemble"],
};
export default meta;
