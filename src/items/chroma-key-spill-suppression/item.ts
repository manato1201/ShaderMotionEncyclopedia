/* クロマキー合成と緑の色被り除去 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "chroma-key-spill-suppression",
  cat: "shader-post",
  kind: "shader",
  order: 70,
  title: "クロマキー合成と緑の色被り除去",
  aka: ["Chroma Key", "Spill Suppression"],
  summary: "グリーンバックで撮った人物を別の背景に合成するとき、縁に残る緑の被り(スピル)を差し引くと自然になる。天気予報のスタジオで、onでは人物の輪郭がきれいに抜け、offでは緑の縁取りと服への色被りが残る。",
  loop: 8,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "緑の縁取りと色被りが残る", on: "輪郭がきれいに抜けて合成される" },
  values: ["loop 8s", "スピル off 100% → on 0%", "背景 天気図パネル"],
};
export default meta;
