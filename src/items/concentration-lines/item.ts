/* 集中線 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "concentration-lines",
  cat: "shader-post",
  kind: "shader",
  order: 1210,
  title: "集中線",
  aka: ["Concentration Lines", "効果線", "マンガの集中線"],
  summary: "中心へ向かう放射状の線を角度の区画ごとに抽選して描き、中心付近は空けて視線を集める。線の内側の端と太さは区画ごとの乱数でばらつき、時刻で内側へ吸い込まれるように流れる。",
  loop: 6,
  uses: ["film", "ui", "game"],
  impressions: ["bold", "tense", "brisk"],
  compare: { off: "夕景の絵のまま", on: "中心へ集まる集中線" },
  values: ["線の区画 180", "中心の空き r 0.15〜0.44", "流れ 6s で 3 周", "amount 1.0"],
  related: ["speed-lines", "vignette", "radial-ripple"],
};
export default meta;
