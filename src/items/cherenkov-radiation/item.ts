/* チェレンコフ放射(青く光るプール) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cherenkov-radiation",
  cat: "shader-sf",
  kind: "shader",
  order: 20,
  title: "チェレンコフ放射(青く光るプール)",
  aka: ["Cherenkov Radiation"],
  summary: "水中で媒質中の光速を超えた荷電粒子は円錐面で光を放ち、青く光って見える。使用済み燃料プールが青く光るのはこの光で、粒子の後方に青い円錐が引かれる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "光らないプール", on: "青く光り粒子が円錐を引く" },
  values: ["loop 6s", "beta 0.90c", "cone 33deg"],
};
export default meta;
