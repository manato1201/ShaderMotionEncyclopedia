/* フォン鏡面反射(反射ベクトルの山) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phong-specular",
  cat: "shader-light",
  kind: "shader",
  order: 460,
  title: "フォン鏡面反射(反射ベクトルの山)",
  aka: ["Phong", "鏡面反射", "ハイライト"],
  summary: "光の反射ベクトル R と視線 V の内積を指数で絞り、つやのある面のハイライトを作る。指数が大きいほど山は狭く鋭くなり、プラスチックや塗装面の光沢を安く表せる。",
  loop: 8,
  uses: ["game", "product", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "拡散だけ", on: "フォン鏡面(指数 48)" },
  values: ["shininess 48", "spec = (R·V)^48 × 0.8", "R = 2(N·L)N − L", "揺れ ±20° / 8s"],
  related: ["ggx-specular", "aniso-highlight", "fresnel-rim"]
};
export default meta;
