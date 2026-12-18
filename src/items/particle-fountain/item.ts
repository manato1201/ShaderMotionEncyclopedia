/* 噴水の粒子(放物線で飛んで落ちる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-fountain",
  cat: "shader-weather",
  kind: "shader",
  order: 210,
  title: "噴水の粒子(放物線で飛んで落ちる)",
  aka: ["Particle Fountain", "噴水", "放物線の粒子"],
  summary: "噴き上げた粒は、横へ等速で進みながら重力で落ちるため放物線を描く。寿命の前半で上がり後半で落ちる形を閉じた式で書くと、積分なしに噴水の弧がそろう。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["brisk", "soft"],
  compare: { off: "まっすぐ上がって消える", on: "放物線で飛んで落ちる" },
  values: ["粒 1400 · 寿命 1.5s(6s で 4 周)", "高さ 1.1〜1.6m · 着水半径 0.55〜1.2m", "y = 4H·age(1−age)", "差し色 teal #3fd8c7"],
  related: ["particle-sparks", "curl-particles", "waterfall-sheet", "vortex-particles"]
};
export default meta;
