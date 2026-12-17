/* PCHIP(単調性を守る3次補間) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pchip-monotone-cubic",
  cat: "interpolation",
  kind: "motion",
  order: 2060,
  title: "PCHIP(単調性を守る3次補間)",
  aka: ["Monotone Cubic Interpolation (PCHIP)"],
  summary: "増え続けるデータが補間中に減らないよう接線を抑え、行き過ぎを防ぐ。デモでは段差を越えても逆向きに戻らない曲線として見せる。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "行き過ぎて逆行する曲線", on: "単調さを保つ曲線" },
  values: ["loop 4s", "count 51 · freq 5", "cycles 2 / loop · amp 0.43", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
