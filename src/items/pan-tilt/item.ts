/* パンとチルト(位置はそのまま、向きだけ振る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pan-tilt",
  cat: "motion-camera",
  kind: "motion",
  order: 220,
  title: "パンとチルト(位置はそのまま、向きだけ振る)",
  aka: ["Pan and Tilt", "首振り", "パン", "チルト"],
  summary:
    "カメラの位置を固定したまま、見る向きを左右に振るのがパン、上下に振るのがチルトである。首を振るように視線だけを動かすので広い舞台を順に見せられるが、視点が動かないため視差は生まれない。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["calm", "immersive"],
  compare: { off: "固定", on: "首を振るように向きだけ変える" },
  values: [
    "パン ±28°(sin・周期 6s)",
    "チルト ±12°(位相 -90°)",
    "カメラ位置 (0, 1.7, 7) 固定",
    "見る点の中心 (0, 1.2, -2)",
    "FOV 42°",
  ],
  related: ["dolly-zoom"]
};
export default meta;
