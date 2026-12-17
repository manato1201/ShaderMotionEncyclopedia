/* GTAO(余弦重みの地平線積分) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gtao-cosine-horizon",
  cat: "lighting",
  kind: "shader",
  order: 2510,
  title: "GTAO(余弦重みの地平線積分)",
  aka: ["Ground Truth Ambient Occlusion"],
  summary: "見える角度範囲を余弦重みで積分すると、拡散光がどれだけ届くかを物理寄りに推定できる。デモでは開いた角度の広さが明るさになる扇として見せる。",
  loop: 5,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "遮蔽なしの環境光", on: "開いた角度で決まる明るさ" },
  values: ["loop 5s", "count 83 · freq 10", "cycles 2 / loop · amp 0.45", "#ffb703 → #023047 → #8ecae6"],
};
export default meta;
