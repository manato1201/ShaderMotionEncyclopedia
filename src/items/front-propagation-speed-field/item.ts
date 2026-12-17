/* 境界伝播の速度場(進む速さの設計) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "front-propagation-speed-field",
  cat: "reveal",
  kind: "shader",
  order: 2040,
  title: "境界伝播の速度場(進む速さの設計)",
  aka: ["Front Propagation Speed Field"],
  summary: "境界が一様な速さで進むと出現は単調になるが、速度場に緩急を付けると主題の場所で滞留し、背景では駆け抜ける。伝播の速さの分布が、読みの滞留時間を設計する。デモでは速さの違う帯を境界が進み、遅い帯で滞留する様子として見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "一様な速さで進む境界", on: "場所で緩急の付く境界" },
  values: ["loop 8s", "count 30 · freq 12", "cycles 4 / loop · amp 0.285", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;
