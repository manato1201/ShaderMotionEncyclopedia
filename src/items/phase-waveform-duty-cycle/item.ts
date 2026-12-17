/* 位相波形とデューティ比(山の幅で印象が変わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-waveform-duty-cycle",
  cat: "interpolation",
  kind: "motion",
  order: 2380,
  title: "位相波形とデューティ比(山の幅で印象が変わる)",
  aka: ["Phase Waveform Duty Cycle"],
  summary: "周期が同じでも山が細ければ鋭い拍動に、広ければ穏やかなうねりになり、位相の読み方で印象が決まる。デモでは山の幅が違う波の並びとして見せる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "山と谷が均等な波形", on: "山の幅が偏った波形" },
  values: ["loop 8s", "count 72 · freq 14", "cycles 1 / loop · amp 0.2", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
