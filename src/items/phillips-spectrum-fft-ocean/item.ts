/* フィリップススペクトルのFFT海洋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phillips-spectrum-fft-ocean",
  cat: "flow",
  kind: "shader",
  order: 2250,
  title: "フィリップススペクトルのFFT海洋",
  aka: ["Phillips Spectrum FFT Ocean"],
  summary: "FFT海洋は風速と風向から決まるフィリップススペクトルに乱数を掛け、逆FFTで統計的に自然な波面を作る。デモでは大小の波が重なった海面として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "単一波では規則的過ぎる", on: "スペクトル合成で不規則な海になる" },
  values: ["loop 10s", "count 95 · freq 5", "cycles 1 / loop · amp 0.45", "#1d3557 → #457b9d → #f1faee"],
};
export default meta;
