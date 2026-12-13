/* 独楽の歳差(軸が回る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spinning-top",
  cat: "physics",
  kind: "motion",
  order: 1080,
  title: "独楽の歳差(軸が回る)",
  aka: ["Spinning Top", "歳差運動", "プレセッション"],
  summary: "傾いた独楽は倒れず、軸そのものがゆっくり円を描く。これが歳差で、自転が速いほどゆっくりになる。小さな首振りの章動を重ねると、軸の先が波を描く。",
  loop: 6,
  uses: ["film", "diagram", "product"],
  impressions: ["calm", "explanatory"],
  compare: { off: "軸を固定して回す", on: "軸が歳差で回る" },
  values: ["傾き 18°", "自転 3 回転/s", "歳差 1 回転 / 6s", "章動 ±2° · 3 周期"],
  related: ["gyroscope-precession", "rolling-ball", "chain-swing-links"],
};
export default meta;
