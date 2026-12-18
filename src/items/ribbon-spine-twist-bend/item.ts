/* リボンスパイン（背骨のしなやかな曲げ） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ribbon-spine-twist-bend",
  cat: "motion-blend",
  kind: "motion",
  order: 290,
  title: "リボンスパイン（背骨のしなやかな曲げ）",
  aka: ["Ribbon Spine"],
  summary: "体をひねったり反らしたりするとき、背骨の各節が少しずつ回ると硬い折れ目ができずしなやかに見える。リボンのように連続した帯で背骨を制御するリグの技法。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "一箇所で折れる背骨", on: "節ごとに少しずつ曲がる背骨" },
  values: ["背骨の節 9 個", "反り 最大 52° · ひねり 最大 38°", "1 節あたり約 6°"],
};
export default meta;
