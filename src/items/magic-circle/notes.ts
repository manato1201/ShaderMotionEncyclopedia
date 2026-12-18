/* 魔法陣 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/magic-circle.glsl|.hlsl・houdini/magic-circle/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "外周のルーン刻みと内側の六角形が逆向きに回り、線の明るさが呼吸するように脈打つ。中央では結晶が浮いて回り、光の粒子が陣から立ち上るので、地面の模様ではなく「発動している陣」に見える。",
  caution:
    "線を細くしすぎると遠景で消え、太くすると模様が潰れる。回転速度は層ごとに整数比にするとループの継ぎ目が出ない。発光はブルーム前提の明るさにし、地面への照り返しを足すと浮いて見えない。",
  tips: [
    "円・刻み・多角形を距離関数で描くと、解像度によらず線が滑らかになる",
    "層ごとに回転方向と速度を変えると、機械仕掛けのような奥行きが出る",
    "ルーン刻みは角度の分割とハッシュで長さをばらすと文字らしく見える",
    "中央の物体と粒子を連動させると、陣の発動が物語になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL タブのソースをそのまま ShaderMaterial に渡し、uTime・uOn(比較)・uAmount をデモから駆動する。光と霧の uniform は舞台と共有する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。",
      verified: true,
    },
  },
};
export default notes;
