/* 一人称視点(POV) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pov-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 240,
  title: "一人称視点(POV)",
  aka: ["POV Shot", "主観ショット"],
  summary: "カメラを人物の目の位置に置き、歩く向きの少し先を見る。自分の手だけが画面の下端に入り、空間の中を進む感覚が直接伝わる。ゲームの一人称視点と同じ考え方。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["immersive", "tense"],
  compare: { off: "三人称(後ろから見る)", on: "一人称(目の位置)" },
  values: ["目の高さ 1.62", "円の半径 3.4 · 1 周 10s", "見る点は 0.55 rad 先", "FOV 48°"],
  related: ["over-shoulder-shot", "steadicam-glide", "handheld-shake", "gimbal-orbit-tilt"]
};
export default meta;
