/* 躍度最小の滑らかな軌道 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "minimum-jerk-trajectory",
  cat: "body",
  kind: "motion",
  order: 2220,
  title: "躍度最小の滑らかな軌道",
  aka: ["Minimum Jerk Trajectory"],
  summary: "自然な到達運動は、急に加速も急に停止もしない。デモでは棒の高さの分布を、速度が増えてから減る変化になぞらえた模式として見せる。",
  loop: 5,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "速度が急に立ち上がり急に止まる", on: "速度が釣鐘型に変化する" },
  values: ["loop 5s", "count 18 · freq 6", "cycles 2 / loop · amp 0.18", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
