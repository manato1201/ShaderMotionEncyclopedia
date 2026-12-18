/* 回り込む光(ラップ照明) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wrap-lighting",
  cat: "shader-light",
  kind: "shader",
  order: 710,
  title: "回り込む光(ラップ照明)",
  aka: ["Wrap Lighting", "ラップライティング", "疑似の透過"],
  summary: "拡散の式を (N·L + w) / (1 + w) に変え、光の届く境目を影の側へずらす。明るい側の強さは変えずに陰の縁だけが柔らかくなり、回り込んだ分に暖かい色を混ぜると布や肌の透け感が出る。",
  loop: 10,
  uses: ["film", "product", "game"],
  impressions: ["soft", "calm"],
  compare: { off: "ふつうの拡散", on: "影の側へ回り込む光" },
  values: ["wrap w 0.5 · 境目 N·L = −0.5", "透けた色味 0.6 · #ffb056", "横からの光 96° · 仰角 22°", "回転台 10s / 1 周"],
  related: ["toon-ramp", "fresnel-rim", "aniso-highlight"]
};
export default meta;
