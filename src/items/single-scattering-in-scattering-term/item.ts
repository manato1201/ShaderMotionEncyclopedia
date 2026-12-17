/* 単一散乱の入射項 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "single-scattering-in-scattering-term",
  cat: "volumetrics",
  kind: "shader",
  order: 2040,
  title: "単一散乱の入射項",
  aka: ["In-Scattering Term"],
  summary: "入射項は光源からその点までの透過率、散乱係数、位相関数の積で決まり、体積光の明るさの源になる。デモでは光の当たる側だけが光る塊として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "密度だけで明るさが決まる", on: "光の届く場所だけが光る" },
  values: ["loop 5s", "count 58 · freq 7", "cycles 3 / loop · amp 0.45", "#3a0ca3 → #4361ee → #4cc9f0"],
};
export default meta;
