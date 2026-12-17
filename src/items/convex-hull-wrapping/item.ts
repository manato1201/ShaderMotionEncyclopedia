/* 凸包の構築 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "convex-hull-wrapping",
  cat: "geometryproc",
  kind: "shader",
  order: 2220,
  title: "凸包の構築",
  aka: ["Convex Hull"],
  summary: "点群を包む最小の凸多面体を求め、内部の点は包の面に現れないようにする。デモでは散らばった点群の外側に面が張られ、内部の点が包の中へ消える様子として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "点群だけの状態", on: "凸包に包まれた状態" },
  values: ["loop 5s", "count 83 · freq 10", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;
