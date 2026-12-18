/* 水しぶき — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "splash-droplets",
  cat: "shader-weather",
  kind: "shader",
  order: 370,
  title: "水しぶき",
  aka: ["Splash", "飛沫", "水冠"],
  summary:
    "石が水面に落ちた瞬間、冠状に立ち上がる水の膜と、放物線を描いて飛ぶ水滴、広がる波紋を重ねる。水滴は初速と重力だけの弾道で、着水の時刻がそろうと「跳ねた」感じが出る。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["brisk", "immersive"],
  compare: { off: "石が沈むだけの静かな水面", on: "冠状の膜と飛び散る水滴・波紋" },
  values: [
    "loop 4s",
    "着水 t=0.70s",
    "水滴 140 個 · 初速 1.2–2.6 m/s",
    "重力 9.8 m/s²",
    "波紋 3 本 · 最大半径 1.5 m",
  ],
  related: ["water-ripple-rings", "particle-bubbles"],
};
export default meta;
