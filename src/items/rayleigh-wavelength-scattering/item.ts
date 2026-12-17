/* レイリー散乱の波長依存 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rayleigh-wavelength-scattering",
  cat: "volumetrics",
  kind: "shader",
  order: 2060,
  title: "レイリー散乱の波長依存",
  aka: ["Rayleigh Scattering"],
  summary: "レイリー散乱の散乱係数は波長の四乗に反比例し、光路に沿って積分すると短波長ほど強く散って空は青く夕日は赤くなる。デモでは波長ごとの散乱の強さの差として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "波長によらず同じ散乱", on: "短波長ほど強く散る" },
  values: ["loop 8s", "count 72 · freq 13", "cycles 1 / loop · amp 0.54", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
