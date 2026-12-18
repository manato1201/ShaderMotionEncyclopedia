/* フレネルのリム光(輪郭を光らせる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fresnel-rim",
  cat: "shader-light",
  kind: "shader",
  order: 260,
  title: "フレネルのリム光(輪郭を光らせる)",
  aka: ["Rim Light", "Fresnel Rim", "縁取りの光"],
  summary: "視線に対して面が横を向く所ほど強くなる値 (1 − N·V)^p を作り、縁の色として足す。逆光を置かなくても、暗い背景から形の輪郭だけを細い光で切り出せる。",
  loop: 8,
  uses: ["game", "product", "ui"],
  impressions: ["calm", "immersive"],
  compare: { off: "リムなし", on: "フレネルのリムを足す" },
  values: ["rim = (1 − N·V)^3 × 1.6", "影の側に寄せる 0.6", "回転台 8s / 1 周", "base #3a3f47 · rim #3fd8c7"],
  related: ["dissolve", "hologram-scan", "toon-ramp", "aniso-highlight"]
};
export default meta;
