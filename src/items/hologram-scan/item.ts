/* ホログラム(走査線とフレネル) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hologram-scan",
  cat: "shader-sf",
  kind: "shader",
  order: 150,
  title: "ホログラム(走査線とフレネル)",
  aka: ["Hologram", "Scanline", "投影の像", "ホロ表示"],
  summary: "高さで決まる細い縞・輪郭ほど強いフレネル・下から上へ通る明るい帯を足して光の量にし、加算で重ねる。時刻だけで決まる乱数で明るさと形を小さく乱すと、投影された像らしい不安定さが出る。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["dreamy", "tense"],
  compare: { off: "不透明", on: "走査線+縁の光+ちらつき" },
  values: ["縞 48 本 / 単位", "fresnel (1 − |N·V|)^2.2", "走査の帯 3s / 回 · 幅 0.05", "ちらつき 0.35 · 1/12s ごと"],
  related: ["fresnel-rim", "plane-wipe", "dissolve"]
};
export default meta;
