/* 白い炉テスト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "white-furnace-energy-test",
  cat: "lighting",
  kind: "shader",
  order: 2180,
  title: "白い炉テスト",
  aka: ["White Furnace Test"],
  summary: "全方向から同じ白い光が来る環境では、アルベド1で保存則を満たす材質はちょうど白に見えるはずである。デモでは球が背景と同化するか、暗く浮くかとして見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "背景より暗く浮く球", on: "背景に同化する球" },
  values: ["loop 8s", "count 36 · freq 8", "cycles 1 / loop · amp 0.25", "#f8fafc → #e2e8f0 → #ffffff"],
};
export default meta;
