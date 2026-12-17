/* 多重反射を戻すAO補正 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "multi-bounce-ao",
  cat: "lighting",
  kind: "shader",
  order: 2560,
  title: "多重反射を戻すAO補正",
  aka: ["Multi-Bounce Ambient Occlusion"],
  summary: "単純なAOは跳ね返り光を無視して暗くなり過ぎるため、アルベドに応じた戻しで色の付いた明るさを回復する。デモでは明るい素材ほど隅が色付いて持ち上がる様子として見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "素材によらず黒く落ちる隅", on: "素材色で持ち上がる隅" },
  values: ["loop 5s", "count 38 · freq 7", "cycles 3 / loop · amp 0.4", "#ef476f → #118ab2 → #ffd166"],
};
export default meta;
