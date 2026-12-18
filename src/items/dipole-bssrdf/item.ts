/* 皮膚の表面下散乱(SSS) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dipole-bssrdf",
  cat: "shader-light",
  kind: "shader",
  order: 210,
  title: "皮膚の表面下散乱(SSS)",
  aka: ["Dipole BSSRDF"],
  summary: "光は皮膚の中へ少し入って散乱し、入った場所からずれた場所から出てくる。明暗の境界がぼけて赤くにじみ、耳のような薄い部分は後ろの光が透けて赤く光る。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "境界のはっきりした陰影", on: "境界が赤くにじみ耳が透ける" },
  values: ["loop 5s", "scatter 2.4mm", "wrap 0.55"],
};
export default meta;
