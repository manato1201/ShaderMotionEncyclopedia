/* セミラグランジュ移流 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "semi-lagrangian-backtrace-advection",
  cat: "flow",
  kind: "shader",
  order: 2080,
  title: "セミラグランジュ移流",
  aka: ["Semi-Lagrangian Advection"],
  summary: "セミラグランジュ法は到着点から流れを逆にたどり、出発点の速度や密度を補間して写すため、移流自体は大きな時間刻みでも安定しやすい。デモでは染料の塊が渦に巻かれて運ばれる様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "前進差分で不安定に発散する", on: "逆追跡で安定に運ばれる" },
  values: ["loop 6s", "count 65 · freq 10", "cycles 4 / loop · amp 0.495", "#5f0f40 → #fb8b24 → #ffe8d6"],
};
export default meta;
