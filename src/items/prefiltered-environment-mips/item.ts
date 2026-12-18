/* 粗さでぼける環境反射(プリフィルタ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "prefiltered-environment-mips",
  cat: "shader-light",
  kind: "shader",
  order: 510,
  title: "粗さでぼける環境反射(プリフィルタ)",
  aka: ["Prefiltered Environment Mips"],
  summary: "粗い面は環境を広く平均するため、事前にぼかしたミップ段を粗さで選ぶと映り込みが正しくぼける。デモは粗さの違う金属球 5 個で窓の映り込みを比べる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "全て粗さ0.05で鋭い反射", on: "粗さで映り込みがぼける" },
  values: ["loop 6s", "粗さ 0.05〜0.90", "参照ミップ段 0〜7"],
};
export default meta;
