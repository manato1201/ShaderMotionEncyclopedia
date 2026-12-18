/* ACESトーンマッピング(明部の白飛びを滑らかに) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aces-tonemapping",
  cat: "shader-post",
  kind: "shader",
  order: 10,
  title: "ACESトーンマッピング(明部の白飛びを滑らかに)",
  aka: ["ACES Filmic Tone Mapping"],
  summary: "HDRの明るさを画面へ写すとき、明部を肩で緩やかに白へ抜けさせる曲線。画面いっぱいの夕景で、太陽の周りや鮮やかな発光球の階調が残り、映画のような締まった画になる。",
  loop: 5,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "明部が硬く白飛びする", on: "肩で滑らかに白へ抜ける" },
  values: ["loop 5s", "露出 ±0.85EV", "太陽+発光球5色"],
};
export default meta;
