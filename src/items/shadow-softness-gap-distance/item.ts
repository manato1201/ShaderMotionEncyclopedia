/* 影のぼけ幅による隙間の距離の読み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-softness-gap-distance",
  cat: "depth",
  kind: "motion",
  order: 2230,
  title: "影のぼけ幅による隙間の距離の読み",
  aka: ["Shadow Softness and Gap Distance"],
  summary: "光源に広がりがあるため、遮蔽物から面が離れるほど影の縁はぼやける。ぼけ幅を読むことで、物が面からどれだけ浮いているかが分かる。デモでは浮き上がるにつれて影の縁がぼやける要素として見せる。",
  loop: 6,
  uses: ["film", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "ぼけ幅が一定の影", on: "距離でぼけ幅が変わる影" },
  values: ["loop 6s", "count 18 · freq 13", "cycles 3 / loop · amp 0.24", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
