/* 動作の途中で切ってつなぐ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "match-on-action",
  cat: "camera",
  kind: "motion",
  order: 2100,
  title: "動作の途中で切ってつなぐ",
  aka: ["Match on Action"],
  summary: "立ち上がる途中で画が変わっても、動作が続いていれば継ぎ目は気づかれにくい。デモでは道を進む主体の移動が途切れず続く様子として、動作の連続性の模式を見せる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "動作が止まってから切り替わる", on: "動作の途中で画が替わり続く" },
  values: ["loop 10s", "count 60 · freq 8", "cycles 2 / loop · amp 0.3", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
