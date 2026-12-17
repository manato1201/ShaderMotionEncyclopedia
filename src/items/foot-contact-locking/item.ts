/* 接地固定(フットロック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "foot-contact-locking",
  cat: "constraints",
  kind: "motion",
  order: 2200,
  title: "接地固定(フットロック)",
  aka: ["Foot Contact Locking"],
  summary: "歩行で足が地面に着いている間は動かないことで、体重が乗っている感覚が生まれる。デモでは静止した標識の横を主体が進む様子を、接地固定の模式として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "接地中も足が滑る", on: "接地中は足が固定" },
  values: ["loop 4s", "count 80 · freq 11", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
