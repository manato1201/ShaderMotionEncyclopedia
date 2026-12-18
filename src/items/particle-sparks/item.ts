/* 火花の粒子(跳ねてちらつく) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "particle-sparks",
  cat: "shader-vfx",
  kind: "shader",
  order: 150,
  title: "火花の粒子(跳ねてちらつく)",
  aka: ["Particle Sparks", "火花", "スパーク"],
  summary: "火花は初速で飛び出し、重力で落ちて面に当たると跳ね返りながら急速に暗くなる。明るさを細かくちらつかせると、高温の粒が燃え尽きる感じが出る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "brisk", "tense"],
  compare: { off: "跳ねずに沈む・ちらつきなし", on: "跳ね返ってちらつく" },
  values: ["粒 700 · 寿命 1.5s(6s で 4 周)", "重力 3.6 · 跳ね返り 0.45 倍", "初速 1.2〜2.6 m/s · ちらつき 24Hz", "差し色 amber #ffb056"],
  related: ["particle-fountain", "vortex-particles", "trail-ribbon", "curl-particles"]
};
export default meta;
