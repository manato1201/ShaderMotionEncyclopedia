/* ミンナートの縁の暗さ(月の縁) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "minnaert-limb-darkening",
  cat: "shader-light",
  kind: "shader",
  order: 390,
  title: "ミンナートの縁の暗さ(月の縁)",
  aka: ["Minnaert", "周縁減光", "Limb Darkening"],
  summary: "明るさを (N·L)^k × (N·V)^(k−1) で決め、k が 1 より大きいと輪郭の近くが暗く落ちる。月や惑星、粉っぽい球の縁の減光を、法線と視線の内積だけで再現できる。",
  loop: 8,
  uses: ["film", "diagram", "game"],
  impressions: ["calm", "dreamy"],
  compare: { off: "ランバート拡散(k = 1)", on: "ミンナート(k = 1.35)" },
  values: ["k 1.35", "term = (N·L)^k · (N·V)^(k−1)", "N·V の下限 0.05", "揺れ ±20° / 8s"],
  related: ["lambert-diffuse", "fresnel-rim", "oren-nayar-diffuse"]
};
export default meta;
