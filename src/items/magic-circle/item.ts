/* 魔法陣 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "magic-circle",
  cat: "shader-sf",
  kind: "shader",
  order: 210,
  title: "魔法陣",
  aka: ["Magic Circle", "召喚陣", "ルーンサークル"],
  summary:
    "地面の円盤に、同心円・放射状のルーン刻み・内接する多角形の線を距離関数で描き、層ごとに逆向きへ回す。中央の結晶が浮上し光の粒子が立ち上ると、召喚の魔法陣として読める。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["dreamy", "bold"],
  compare: { off: "ただの石の円盤", on: "回転するルーンの魔法陣" },
  values: [
    "loop 8s",
    "同心円 3 本",
    "ルーン刻み 36 分割",
    "多角形 6 角形",
    "回転 外周 1 周/loop・内周 −2 周/loop",
  ],
};
export default meta;
