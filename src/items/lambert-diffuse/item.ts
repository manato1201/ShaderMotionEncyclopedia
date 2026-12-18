/* ランバート拡散(N·L の基本) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lambert-diffuse",
  cat: "shader-light",
  kind: "shader",
  order: 340,
  title: "ランバート拡散(N·L の基本)",
  aka: ["Lambert", "拡散反射", "コサイン則"],
  summary: "光の向きと法線の内積だけで明るさを決める、最も基本の拡散反射。光に正対する面が一番明るく、横を向くにつれて余弦で落ちて、裏側は 0 になる。",
  loop: 8,
  uses: ["game", "diagram", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "法線によらない一様な明るさ", on: "max(N·L, 0) の拡散" },
  values: ["diffuse = max(N·L, 0)", "ambient 0.35", "光 方位 −35° · 仰角 48°", "回転台 8s / 1 周"],
  related: ["wrap-lighting", "oren-nayar-diffuse", "toon-ramp", "minnaert-limb-darkening"]
};
export default meta;
