/* 目のシェーダー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "eye-shader",
  cat: "shader-surface",
  kind: "shader",
  order: 1150,
  title: "目のシェーダー",
  aka: ["Eye Shader", "虹彩", "Iris Shader"],
  summary:
    "眼球の表面に虹彩の繊維・瞳孔・角膜の反射を描く。視線の向きで虹彩の位置が決まり、瞳孔は明るさで開閉する。キャラクターの目の要。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "平らに塗った目", on: "繊維のある虹彩と角膜の光" },
  values: [
    "loop 6s",
    "瞳孔 dilation 1.0",
    "濡れ wetness 1.0",
    "瞬き 2 回/loop",
  ],
  related: ["fresnel-rim", "fake-subsurface", "ggx-specular", "car-paint-flake"],
};
export default meta;
