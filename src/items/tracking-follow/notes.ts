/* 並走して追う — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/tracking-follow.glsl|.hlsl・
   houdini/tracking-follow/snippet.py をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "並走のときはマネキンが画面の中央に留まったまま、奥の柱列と手前の柱が反対向きに流れる。手前の柱ほど速く大きく流れ、奥の柱はゆっくり流れるので、対象が止まって見えても移動の速さと奥行きが読める。固定に切り替えると、マネキンだけが左右へ往復する。",
  caution:
    "対象とカメラの移動が少しでもずれると、対象が画面の中で泳いで見える。同じ式・同じ時刻で両方を決めること。手前に物を置きすぎると対象を隠す時間が長くなるので、柱の間隔と太さで隠れる一瞬の長さを調整する。",
  tips: [
    "対象xとカメラxにまったく同じ式 3.2·sin(2πt/6) を使う。相対位置が一定なら対象の大きさも位置も変わらない",
    "背景(z -3)と手前(z 3)の両方に等間隔の物を置くと、流れる速さの差で奥行きがはっきりする",
    "往復の端では sin の速さが自然に落ちる。切り返しの衝撃を避けたい往復運動に向く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "subjectXAt(t)が対象のx、cameraXAt(t, on)がカメラのxを返す。onのとき両者は同じ値になり、applyTrackingFollowがカメラを高さ1.8・z 6.5・FOV 42°に置いて対象を見る。offではカメラxが0に固定される。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーの中でuTimeから対象xを求め、eyeとtargetの両方のxを同じだけ動かしてビュー行列を組む例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL版と同じ計算をHLSLで書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。射影はD3Dの深度0..1に合わせてある。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "対象のノードとCameraを作る",
        "対象のTranslate X(tx)とカメラのtxに、同じ式 3.2 * sin(360 * ($F - 1) / (6 * $FPS)) を入れる",
        "カメラのtyを1.8、tzを6.5に固定する。同じxで並走するので、対象は画面の同じ位置に留まる",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.pyは対象とカメラのtxが各フレームで一致し、振幅3.2の範囲に収まることをassertで確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
