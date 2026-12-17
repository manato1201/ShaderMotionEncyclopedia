/* 水平線による鏡面遮蔽 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "horizon-specular-occlusion",
  cat: "lighting",
  kind: "shader",
  order: 2200,
  title: "水平線による鏡面遮蔽",
  aka: ["Horizon Specular Occlusion"],
  summary: "摂動法線で決まる反射方向が幾何法線の接平面より下へ入ると、その分だけ環境反射を減衰させる。デモでは板の反射が水平線下へ沈む部分で落ちる様子として見せる。",
  loop: 10,
  uses: ["diagram", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "窪みでも明るい反射", on: "窪みで沈む反射" },
  values: ["loop 10s", "count 16 · freq 10", "cycles 2 / loop · amp 0.2", "#ff8a80 → #ffd1dc → #334155"],
};
export default meta;
