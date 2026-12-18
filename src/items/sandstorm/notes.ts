/* 砂嵐 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sandstorm.glsl|.hlsl・houdini/sandstorm/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "砂の筋が左から右へ横殴りに流れ、奥の砂丘と枯れ木が砂の壁の濃淡で見え隠れする。突風が強まる瞬間は空も霧も砂色に寄って視界が落ち、人影が風に身をかがめる。",
  caution:
    "砂粒ごとに速度をばらつかせるとループの継ぎ目で位置が合わなくなる。ここでは速度は全粒共通にし、筋の長さと高さで速さの違いを見せている。半透明の壁は描画順に注意し、深度書き込みを切ること。",
  tips: [
    "砂の筋はインスタンス 1 回の描画で 2200 本。位置は番号のハッシュと時間だけで決める",
    "視界の悪さは粒だけでは出ない。fbm の砂の壁と、空・霧の色と距離を一緒に変える",
    "突風のうねり(2 周期/ループ)を濃さ・霧・人影の傾きに共通で使うと一体感が出る",
    "風速 × ループ秒数が流れる幅の倍数になるよう選ぶと、ループがぴったり合う",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "砂の筋(インスタンス)と砂の壁(板 3 枚)で同じ GLSL を uMode で使い分け、空と霧の色・距離も update で一緒に変える。比較の off では砂が消えて晴れた砂漠に戻る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。uMode 0 は gl_InstanceID から位置を決める砂の筋、1 は fbm の濃淡で描く半透明の砂の壁。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を SV_InstanceID を使う形で書いたもの。Mode で砂の筋と砂の壁を切り替える。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Line を置き、Points を 600 にする（build.py の確認用。デモの砂の筋は 2200 本）",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・wind・effect_on を出し、time にキーを打つ",
        "Copy to Points で細長い箱を置くと、横殴りの砂の筋になる",
      ],
      notes:
        "点列の各点を砂粒の位置に置き、突風のうねりを value、砂の色を Cd に書く。effect_on を 0 にすると粒は地面に沈んで value が 0 になる。",
      verified: true,
    },
  },
};
export default notes;
