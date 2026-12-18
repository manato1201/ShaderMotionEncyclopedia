/* 高さで伸びて現れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "height-grow",
  cat: "shader-sf",
  kind: "shader",
  order: 140,
  title: "高さで伸びて現れる",
  aka: ["Height Reveal", "Grow From Floor", "床から生える", "せり上がり"],
  summary: "ワールドの高さがしきい値より上の画素を捨て、しきい値を下から上へ動かす。切り口のすぐ下の帯を光らせ、切り口から見える内側も同じ色で塗ると、光る断面を持った物が床から伸びてくるように見える。",
  loop: 6,
  uses: ["ui", "game", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "透明度で一様に出す", on: "下から伸びる+切り口の光" },
  values: ["cut = progress × (高さ + 帯)", "band 0.12 m · glow 4", "1 つ 1.4s · 0.35s ずつ遅らせる", "ease inOutCubic"],
  related: ["dissolve", "plane-wipe", "hologram-scan"]
};
export default meta;
