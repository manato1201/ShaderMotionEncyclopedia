/* 曲率キーによる出現(稜線から面へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "curvature-key-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2090,
  title: "曲率キーによる出現(稜線から面へ)",
  aka: ["Curvature Key Reveal"],
  summary: "角や稜線は形を読む手がかりが集中する場所なので、そこから現れると早い段階で形が掴める。逆に平らな面から現れると、最後に稜線が締まって見える。デモでは角の集まる部分から広がる出現と、その逆順の出現として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "全体が一様に現れる立体", on: "稜線から現れる立体" },
  values: ["loop 8s", "count 24 · freq 13", "cycles 1 / loop · amp 0.51", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
