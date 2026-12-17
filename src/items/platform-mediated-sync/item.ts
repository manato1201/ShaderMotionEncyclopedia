/* 台を介した間接同期 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "platform-mediated-sync",
  cat: "array",
  kind: "motion",
  order: 2180,
  title: "台を介した間接同期",
  aka: ["Platform-Mediated Synchronization"],
  summary: "台が揺れることで各要素へ同じ外乱が入り、ばらばらだった振動がやがて一定の位相関係へ落ち着いていく。デモでは台の揺れとともに要素の位相関係が定まっていく様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "台が固定で位相がばらばら", on: "台の揺れで位相関係が定まる" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;
