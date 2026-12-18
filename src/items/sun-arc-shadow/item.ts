/* 日の弧と影の回り — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sun-arc-shadow",
  cat: "shader-light",
  kind: "shader",
  order: 620,
  title: "日の弧と影の回り",
  aka: ["Sun Path", "タイムラプスの影", "日時計", "Time of Day"],
  summary: "平行光の向きを、傾いた円の弧に沿って東から西へ動かす。影は太陽と反対へ回り、長さは高さ ÷ tan(仰角) で朝夕は長く昼は短くなる。光の色も地平の近くで暖かくして、時刻の流れを光だけで見せる。",
  loop: 12,
  uses: ["film", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "光が止まったまま", on: "弧を描いて影が回る" },
  values: [
    "d = (cos φ, sin φ·cos λ, −sin φ·sin λ)",
    "λ 30° · φ −15° → 195°(12s)",
    "影の長さ = h / tan(仰角)",
    "南中の仰角 60° · 柱 2.2 の影 1.27",
  ],
  related: ["contact-shadow-cue", "aerial-perspective", "spot-sweep", "light-reveal"]
};
export default meta;
