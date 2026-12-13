/* 透過と厚み(厚い所ほど色が濃い) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "transmission-thickness",
  cat: "surface",
  kind: "shader",
  order: 1140,
  title: "透過と厚み(厚い所ほど色が濃い)",
  aka: ["Transmission Thickness", "Beer-Lambert", "吸収"],
  summary: "光が素材の中を通る距離に応じて色を吸収させ、厚い所ほど色が濃く暗くなる。球の中心は濃い琥珀色、薄い縁は明るく透けて見える。",
  loop: 8,
  uses: ["product", "film", "game"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "厚みを一定にする(反射と屈折は残る)", on: "厚みで吸収を変える" },
  values: ["吸収係数 sigma 2.2", "厚み = 2×半径0.62×N·V", "吸収の色 (0.25, 0.75, 1.40) · 背景の屈折 IOR 1.45"],
  related: ["refraction-glass", "dielectric-f0", "clearcoat-layer"],
};
export default meta;
