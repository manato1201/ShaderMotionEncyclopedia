/* カスケードシャドウ（近い影は細かく、遠い影は粗く） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cascaded-shadow-maps",
  cat: "shader-light",
  kind: "shader",
  order: 130,
  title: "カスケードシャドウ（近い影は細かく、遠い影は粗く）",
  aka: ["Cascaded Shadow Maps"],
  summary: "低い太陽で道を横切る並木の長い影は、手前では細かく、遠くでは粗くてよい。距離帯ごとに影地図を分けるカスケードでは、手前の影の輪郭が崩れず、遠景まで影が届く。",
  loop: 4,
  uses: ["game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一枚の影地図で手前の影がギザギザ", on: "距離帯ごとに分けて手前が細かい" },
  values: ["loop 4s", "並木 7 対", "on 512²描画+手前を描き直し", "off 48²を拡大"],
};
export default meta;
