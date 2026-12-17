/* 事前乗算アルファ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "premultiplied-alpha-blending",
  cat: "colorscience",
  kind: "shader",
  order: 2270,
  title: "事前乗算アルファ",
  aka: ["Premultiplied Alpha"],
  summary: "非事前乗算では透明部の色が補間に混ざり、縁に不要な色が滲む。デモでは市松模様の板として、半透明の縁の色被りの有無をなぞらえる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "透明部の色が縁に滲む", on: "縁が背景へ素直に溶ける" },
  values: ["loop 5s", "count 98 · freq 11", "cycles 3 / loop · amp 0.54", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
