/* 雲の白さと太陽の暈 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mie-forward-scattering",
  cat: "shader-weather",
  kind: "shader",
  order: 180,
  title: "雲の白さと太陽の暈",
  aka: ["ミー散乱", "Mie scattering"],
  summary: "雲の水滴は波長によらず光を前方へ強く散らすため、雲は白く見え、太陽の周りには明るい暈ができる。空の青さ(レイリー散乱)との対比で空の表情が決まる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "青灰色の雲・暈なし", on: "白い雲と太陽の暈" },
  values: ["loop 5s", "視線 56 歩 · 光 6 歩", "g 0.82"],
};
export default meta;
