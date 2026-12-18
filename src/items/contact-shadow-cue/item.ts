/* 接地の影で高さを読む — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "contact-shadow-cue",
  cat: "shader-light",
  kind: "shader",
  order: 160,
  title: "接地の影で高さを読む",
  aka: ["Contact Shadow", "ブロブシャドウ", "足元の影"],
  summary: "物の真下の床に柔らかい丸い影を置き、床から離れるほど大きく・薄くする。影がないと浮いているのか奥へ動いたのか区別がつかないが、影と物のすき間で高さがすぐに読める。",
  loop: 6,
  uses: ["game", "ui", "product"],
  impressions: ["soft", "explanatory"],
  compare: { off: "影なし", on: "高さで変わる接地の影" },
  values: ["r = 0.42 · (1 + 1.6·h/H)", "α = 0.9 · (1 − 0.7·h/H)", "H 1.2", "6s · 球と箱は半周期ずれ"],
  related: ["aerial-perspective", "parallax-layers", "sun-arc-shadow", "bounce-decay"]
};
export default meta;
