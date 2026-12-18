/* 滑空 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gliding",
  cat: "motion-character",
  kind: "motion",
  order: 140,
  title: "滑空",
  aka: ["Gliding", "グライド", "滑空飛行"],
  summary:
    "マントや翼を広げ、落下速度を抑えながら前へ進む。体は浅い角度で傾き、左右へゆっくりバンクして、屋根や木々が下を流れていくことで滑空の浮遊感が出る。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["immersive", "calm", "brisk"],
  compare: { off: "翼を畳んで落下", on: "マントを広げて滑空" },
  values: [
    "loop 8s",
    "滑空速度 14m/s 相当",
    "バンク ±18°・2 周期/loop",
    "高度 2.15m±0.32",
    "落下との傾き差 約38°",
  ],
};
export default meta;
