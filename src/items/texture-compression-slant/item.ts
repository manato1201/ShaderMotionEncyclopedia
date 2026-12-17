/* きめの圧縮比による面の傾きの読み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "texture-compression-slant",
  cat: "depth",
  kind: "motion",
  order: 2160,
  title: "きめの圧縮比による面の傾きの読み",
  aka: ["Texture Compression and Slant"],
  summary: "傾いた面では模様が傾きの方向に詰まって見え、その圧縮比が傾きの大きさに対応する。模様が規則的であるほど、圧縮の読みは正確になる。デモでは傾きに応じて模様が詰まる面と、圧縮方向の変化として見せる。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "圧縮のない正面の面", on: "圧縮で傾きが読める面" },
  values: ["loop 4s", "count 48 · freq 6", "cycles 4 / loop · amp 0.375", "#06d6a0 → #118ab2 → #073b4c"],
};
export default meta;
