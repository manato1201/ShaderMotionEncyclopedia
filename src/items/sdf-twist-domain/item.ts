/* ドメインのねじり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-twist-domain",
  cat: "sdf",
  kind: "shader",
  order: 2210,
  title: "ドメインのねじり",
  aka: ["SDF Twist Domain"],
  summary: "断面の向きが高さとともに回り、稜が螺旋を描く。デモでは回転体の羽根の回転として、高さごとに座標を回す考え方をなぞらえる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "メッシュをねじって細部が歪む", on: "座標を回して形をねじる" },
  values: ["loop 5s", "count 63 · freq 10", "cycles 2 / loop · amp 0.315", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
