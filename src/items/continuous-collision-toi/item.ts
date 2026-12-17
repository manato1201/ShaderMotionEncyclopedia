/* 連続衝突判定と衝突時刻 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "continuous-collision-toi",
  cat: "physics",
  kind: "motion",
  order: 2120,
  title: "連続衝突判定と衝突時刻",
  aka: ["Continuous Collision Detection"],
  summary: "薄い壁でも、経路が壁を横切る時刻を求めればすり抜けずに止められる。デモでは高速の物体が壁の手前で止まる様子として見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "終点だけ見てすり抜ける", on: "経路を調べて手前で止まる" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
