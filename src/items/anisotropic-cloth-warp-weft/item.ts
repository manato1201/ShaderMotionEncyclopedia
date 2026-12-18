/* 布の伸び方向(縦糸・横糸・バイアス) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anisotropic-cloth-warp-weft",
  cat: "motion-blend",
  kind: "motion",
  order: 50,
  title: "布の伸び方向(縦糸・横糸・バイアス)",
  aka: ["Anisotropic Cloth", "布の異方性"],
  summary: "縦糸・横糸に沿う方向は伸びにくく、斜めのバイアス方向は伸びやすい布の性質。吊した布に重りを付けると、onでは斜めに引かれて布が菱形に歪み、offの全方向に同じ伸びでは長方形のまま下がる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "全方向に同じ伸び", on: "斜めだけ伸びて菱形に歪む" },
  values: ["loop 5s", "重りの降下 0.34", "on 剪断 0.52 · 横収縮 12%"],
};
export default meta;
