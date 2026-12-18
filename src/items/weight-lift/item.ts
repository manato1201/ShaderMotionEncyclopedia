/* 重さの表現(重い物と軽い物) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "weight-lift",
  cat: "motion-character",
  kind: "motion",
  order: 360,
  title: "重さの表現(重い物と軽い物)",
  aka: ["重さの演技", "持ち上げの沈み", "加速の違い"],
  summary:
    "大きい箱と小さい箱を同じ高さまで持ち上げる。重い方は持ち上げ前に深く沈み、遅く加速してゆっくり止まり、軽い方は浅く沈んで素早く上がる。加速の大きさと沈みの深さで、見た目以上の重さが伝わる。",
  loop: 6,
  uses: ["film", "game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "同じ動き", on: "重い物は遅く、沈んで、ゆっくり止まる" },
  values: [
    "持ち上げ高さ 1.10",
    "到達 軽い 1.6s · 重い 3.0s",
    "持ち上げ前の沈み 重い 0.14 · 軽い 0.02",
    "上昇 重い 1.8s smootherstep · 軽い 0.8s easeOutCubic",
    "最高速度 軽い 4.13 · 重い 1.15",
    "off どちらも 1.6s で上昇 · 2.2s 到達",
  ],
  related: ["squash-stretch", "follow-through", "spring-settle"]
};
export default meta;
