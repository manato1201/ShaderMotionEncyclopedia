/* 準結晶(切り取りと射影) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quasicrystal-cut-and-project",
  cat: "procedural",
  kind: "shader",
  order: 2360,
  title: "準結晶(切り取りと射影)",
  aka: ["Quasicrystal / Cut-and-Project"],
  summary: "五回対称など結晶では許されない対称性を持ちながら、模様全体に秩序がある。デモでは秩序ある非周期の点配置として見せ、周期的な点の格子との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "周期的な点の格子", on: "秩序ある非周期の点配置" },
  values: ["loop 10s", "count 67 · freq 8", "cycles 2 / loop · amp 0.4", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
