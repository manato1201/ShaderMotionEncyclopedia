/* 箱の距離関数 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-box-distance",
  cat: "sdf",
  kind: "shader",
  order: 2020,
  title: "箱の距離関数",
  aka: ["Box SDF"],
  summary: "角の外側では距離が丸く広がり、面の外側ではまっすぐ伸びる。デモでは同心円の板として、角の外側で等距離線が丸くなる考え方をなぞらえる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "角でも四角く距離が伸びると思う", on: "角の外側で等高線が丸くなる" },
  values: ["loop 5s", "count 19 · freq 6", "cycles 2 / loop · amp 0.225", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
