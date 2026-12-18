/* スプライトアウトライン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sprite-outline",
  cat: "shader-post",
  kind: "shader",
  order: 1290,
  title: "スプライトアウトライン",
  aka: ["Sprite Outline", "輪郭線", "縁取り"],
  summary: "スプライトの透明度を周囲 8 方向・2 距離で読み、自分の所は透明なのに近所に絵がある画素を輪郭として塗る。絵そのものを描き直さずに、太さと色を変えられる縁取りが付く。",
  loop: 6,
  uses: ["game", "ui"],
  impressions: ["bold", "brisk", "explanatory"],
  compare: { off: "縁取りなしのスプライト", on: "白い縁取りが付く" },
  values: ["近所 8 方向", "太さ 5 画素相当・二重の縁", "色は白→水色に脈動", "amount 1.0"],
  related: ["edge-outline", "sobel-edge-detect", "alpha-test-cutout"],
};
export default meta;
