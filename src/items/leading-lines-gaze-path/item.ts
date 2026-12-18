/* 誘導線で視線を主役へ運ぶ構図 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "leading-lines-gaze-path",
  cat: "motion-camera",
  kind: "motion",
  order: 170,
  title: "誘導線で視線を主役へ運ぶ構図",
  aka: ["Leading Lines"],
  summary: "手すりや床板の継ぎ目、柱の列のような線は視線をその方向へ運ぶ。線の集まる先に主役を置くと、説明なしで見てほしい場所へ目が届く。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "線がばらばらで主役が埋もれる", on: "線が主役へ視線を運ぶ" },
  values: ["loop 5s", "桟橋と光る扉", "前進1.5m"],
};
export default meta;
