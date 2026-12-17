/* 付着影と投影影の区別 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "attached-vs-cast-shadow",
  cat: "depth",
  kind: "motion",
  order: 2220,
  title: "付着影と投影影の区別",
  aka: ["Attached vs Cast Shadow"],
  summary: "付着影は面の向きを示して形の凹凸を伝え、投影影は光源と遮蔽物と受ける面の位置関係を伝える。混同すると、凹みと浮き上がりを取り違える。デモでは面に付く陰と、離れた面へ落ちる影の対比として見せる。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "区別のない影の集まり", on: "役割の違う二種の影" },
  values: ["loop 5s", "count 30 · freq 10", "cycles 2 / loop · amp 0.195", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
