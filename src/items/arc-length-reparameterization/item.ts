/* 曲線を等速で進む（弧長パラメータ化） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "arc-length-reparameterization",
  cat: "motion-basic",
  kind: "motion",
  order: 20,
  title: "曲線を等速で進む（弧長パラメータ化）",
  aka: ["Arc-Length Reparameterization"],
  summary: "カーブした線路をトロッコが進むとき、そのままのパラメータでは制御点の詰まった所で遅くなり、開いた所で速くなる。弧長で引き直すと形はそのままに速さだけが一定になる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "カーブで詰まって速度が波打つ", on: "弧長で引き直して等速" },
  values: ["線路の全長 約 18.7m", "1 周 6s · 等速時 約 3.12m/s", "残像は 0.5s ごとの位置"],
};
export default meta;
