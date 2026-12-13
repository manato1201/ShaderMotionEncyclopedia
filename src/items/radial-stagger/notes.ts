/* 中心から広がる時間差 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/radial-stagger.glsl|.hlsl・houdini/radial-stagger/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "中心の球がいちばん高く、四隅が床に近い瞬間(代表コマ 1.2s)から見ると、高さが中心を囲む輪ごとにそろっている。時間が進むと山の輪が外へ移っていき、中心は下がり始める。比較を off にすると輪が消え、81 個が一枚の板のように一斉に上下する。",
  caution:
    "最大遅れ(四隅で 1.27s)は周期 2.4s の半分(1.2s)をすでに少し超えている。これ以上遅れが周期の半分を超えていくと、外側が「遅れている」のか「次の周で先に動いている」のか読み取りにくくなる。格子を広げる・遅れを強める場合は周期も一緒に伸ばす。中心が格子の点とずれていると輪が歪むので、中心の座標を先に決めてから距離を測る。",
  tips: [
    "遅れは順番ではなく距離に比例させる。delay = 距離 × 0.45s/単位 と書けば、並びが格子でなくても輪になる",
    "上下動は 0.5−0.5cos の形にすると、床に着く瞬間と山の頂点で速度が 0 になり、跳ねる感じが出ない",
    "遅れの係数を変えると波紋の広がる速さが変わる。速さは 1/0.45 ≒ 2.2 単位/s で、格子の間隔 0.5 なら隣の輪まで 0.225s",
    "中心だけ色を変えると、波の出どころが一目で分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "デモは radialPositions() で 9×9 の位置と中心からの距離を作り、applyRadialStagger(items, t, on) で各球の y を決めているだけ。高さは liftAt() の 1 式で、on=false のとき遅れを 0 にして一斉にしている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで、モデルの原点(箱の中心)の XZ 座標から中心までの距離を求め、同じ遅れと高さの式で頂点を y 方向へ持ち上げる例。高さの割合をフラグメントへ渡して色も寄せている。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることと周期で戻ることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。World 行列からモデルの原点を取り、距離に比例する遅れで頂点を持ち上げる。dxc でのコンパイルはまだ確かめていない。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で 9×9 の点を作る(Size 4×4、Rows 9、Columns 9。間隔は 0.5)",
        "Attribute Wrangle(Point)を繋ぎ、snippet.vex を貼る。予備パラメータ time(秒)を足す",
        "time を 0 → 2.4 へ動かすと、中心から外へ山が広がり、2.4 で元の高さに戻る",
      ],
      notes:
        "VEX では各点の @P.x と @P.z から中心までの距離を測り、遅れ delay を属性にも書き出している。build.py は Grid と Wrangle を組んで cook し、中心と四隅の高さと最大遅れを確かめる作りだが、hython での実行はまだ確かめていない。",
      verified: true,
    },
  },
};
export default notes;
