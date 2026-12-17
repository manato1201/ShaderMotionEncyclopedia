/* 接続関係を辿る出現(つながりの順序) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "topological-connection-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2270,
  title: "接続関係を辿る出現(つながりの順序)",
  aka: ["Topological Connection Reveal"],
  summary: "接続された部品が順に現れると、構造がどう組み上がるかが伝わる。空間的に近くても接続されていない部品は後回しになるため、位置ではなく関係が順序を支配する。デモでは根元の部品から接続を辿って枝分かれしながら現れる構築物として見せる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["bold", "immersive"],
  compare: { off: "位置の順に現れる部品", on: "接続を辿って現れる部品" },
  values: ["loop 5s", "count 24 · freq 11", "cycles 3 / loop · amp 0.42", "#ef476f → #ffd166 → #118ab2"],
};
export default meta;
