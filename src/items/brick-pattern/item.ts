/* レンガ模様(段ごとにずらす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "brick-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 20,
  title: "レンガ模様(段ごとにずらす)",
  aka: ["Brick Pattern", "煉瓦"],
  summary: "横長のマスを段ごとに半分ずらして積み、目地の線を引くとレンガ壁になる。ずらしと目地の 2 つで、ただの格子が建材らしく見える。",
  loop: 8,
  uses: ["game", "film", "product"],
  impressions: ["calm", "explanatory"],
  compare: { off: "ずらしなしの格子", on: "段ごとに半分ずらす" },
  values: ["レンガ比 2:1", "ずらし 0.5 / 段", "目地半幅 0.06", "scale 2.4"],
  related: ["checker-pattern", "grid-lines-pattern", "maze-pattern"]
};
export default meta;
