/* マスク境界の柔らかさ幅の設計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mask-soft-edge-width",
  cat: "reveal",
  kind: "shader",
  order: 2020,
  title: "マスク境界の柔らかさ幅の設計",
  aka: ["Soft Mask Edge Width"],
  summary: "遷移幅が狭いほど境界は鋭く、広いほど半透明の帯が長く残る。幅は見た目の柔らかさだけでなく、半透明部分が背景と混ざる時間の長さも決める。デモでは同じ模様で遷移幅の狭い板と広い板の境目の帯として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "鋭く切れる境界", on: "滲んで混ざる境界" },
  values: ["loop 5s", "count 54 · freq 6", "cycles 2 / loop · amp 0.195", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
