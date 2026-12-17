/* 重要度標本と確率密度 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "importance-sampling-pdf",
  cat: "sampling",
  kind: "shader",
  order: 2160,
  title: "重要度標本と確率密度",
  aka: ["Importance Sampling"],
  summary: "光が強く返る方向を重点的に調べ、選ばれやすさの分だけ重みを下げると効率よく平均が得られる。デモでは点群の集まりとして、寄与の大きい所へ標本を寄せる考え方をなぞらえる。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "一様に選ぶと大事な方向を外す", on: "寄与の大きい所へ点が集まる" },
  values: ["loop 4s", "count 51 · freq 13", "cycles 4 / loop · amp 0.43", "#073b4c → #118ab2 → #ffd166"],
};
export default meta;
