/* 殻化(中空化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-shell-hollowing",
  cat: "sdf",
  kind: "shader",
  order: 2190,
  title: "殻化(中空化)",
  aka: ["SDF Shell / Hollowing"],
  summary: "内壁と外壁の両方に表面ができ、切り口では厚みが見える。デモでは部品が組み上がる様子として、殻の断面と厚みの考え方をなぞらえる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "中身の詰まった塊", on: "厚みのある殻になる" },
  values: ["loop 10s", "count 49 · freq 4", "cycles 4 / loop · amp 0.225", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
