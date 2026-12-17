/* オクターブ回転(軸の癖を崩す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "octave-domain-rotation",
  cat: "procedural",
  kind: "shader",
  order: 2270,
  title: "オクターブ回転(軸の癖を崩す)",
  aka: ["Octave Domain Rotation"],
  summary: "軸に沿った筋が消え、等方的な細部になる。デモでは向きの癖のない細部として見せ、軸方向の筋のある細部との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "軸方向の筋のある細部", on: "向きの癖のない細部" },
  values: ["loop 5s", "count 38 · freq 7", "cycles 3 / loop · amp 0.57", "#606c38 → #dda15e → #283618"],
};
export default meta;
