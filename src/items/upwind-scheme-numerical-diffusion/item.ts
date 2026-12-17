/* 風上差分の数値拡散 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "upwind-scheme-numerical-diffusion",
  cat: "flow",
  kind: "shader",
  order: 2100,
  title: "風上差分の数値拡散",
  aka: ["Upwind Numerical Diffusion"],
  summary: "風上差分は上流の値だけを使うため振動しないが、切り捨て誤差が粘性のように働き鋭い勾配をなまらせる。デモでは段差のある分布が運ばれながらなまる様子として見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "中心差分で振動が出る", on: "風上差分でなまりながら運ばれる" },
  values: ["loop 10s", "count 79 · freq 16", "cycles 2 / loop · amp 0.18", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
