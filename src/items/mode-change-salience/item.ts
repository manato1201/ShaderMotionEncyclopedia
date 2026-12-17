/* モード変化の明示 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mode-change-salience",
  cat: "uimotion",
  kind: "motion",
  order: 2290,
  title: "モード変化の明示",
  aka: ["Mode Change Salience"],
  summary: "編集モードに入ったことが動きと見た目で分かれば、同じタップが違う結果になる理由に納得できる。デモでは全体の配置が組み替わる様子として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["calm", "soft"],
  compare: { off: "モードが静かに切り替わる", on: "切替自体が目立つ動きで伝わる" },
  values: ["loop 8s", "count 64 · freq 7", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
