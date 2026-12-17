/* 面光源の可視サンプリング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "area-light-visibility-sampling",
  cat: "lighting",
  kind: "shader",
  order: 2380,
  title: "面光源の可視サンプリング",
  aka: ["Area Light Visibility Sampling"],
  summary: "光源面の一部だけが見える半影を、サンプル点ごとの可視率の平均として求める。デモでは光源面の点のうち遮られていない割合が明るさになる様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "光源を一点とみなす影", on: "見える割合で決まる半影" },
  values: ["loop 8s", "count 72 · freq 15", "cycles 1 / loop · amp 0.34", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
