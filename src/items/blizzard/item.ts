/* 吹雪 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blizzard",
  cat: "shader-weather",
  kind: "shader",
  order: 50,
  title: "吹雪",
  aka: ["Blizzard", "横殴りの雪", "ホワイトアウト"],
  summary:
    "雪を上から落とすだけでなく、強い横風で斜めに流し、遠景を白い霧で消していく。手前の雪片は速い筋に、奥は白い霞にすると、視界が奪われる吹雪の圧迫感が出る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["tense", "immersive"],
  compare: { off: "穏やかに降る雪", on: "横殴りの吹雪" },
  values: [
    "loop 6s",
    "風速 横 3.2 / 縦 1.1",
    "雪片 900 個・3 層",
    "霞 fbm 4 オクターブ",
    "視界 fog 5→16",
  ],
  related: ["particle-snowfall", "snow-on-top"]
};
export default meta;
