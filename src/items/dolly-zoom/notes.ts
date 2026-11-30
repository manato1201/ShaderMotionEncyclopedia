/* ドリーズーム(被写体はそのまま、背景だけが迫る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dolly-zoom.glsl|.hlsl・houdini/dolly-zoom/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "マネキンの大きさと位置は止まったままなのに、後ろの柱の間隔が詰まり、奥の輪が大きく迫ってくる。手前の柱ほど変化が小さく、遠い物ほど大きく変わる。舞台裏ではカメラが一直線に下がり、画角の錐台が細くなっていく。",
  caution: "違和感を生む演出なので、使う場面は「気づき」「めまい」「緊張」の瞬間に絞る。画角を狭める側では距離が急に伸びるので、背景が霧や遠景で途切れていないか確かめる。被写体の位置が画面の中心からずれていると、その点を基準にした大きさは保たれない。",
  tips: [
    "保つのは被写体の位置の「見える高さ」。距離は d = H / (2·tan(画角/2)) で毎フレーム計算する",
    "画角は直線ではなくイージングで変える。始まりと終わりをゆっくりにすると、カメラの重さが出る",
    "背景に等間隔の物(柱・窓・街灯)を置くと、遠近の変化がはっきり読める",
    "画角を広げる側(寄りながら広角へ)は、背景が遠ざかって空間が開く印象になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは applyDollyZoom(on)と applyZoomOnly(off)を時間の進み具合 u で呼んでいるだけ。Three.js の PerspectiveCamera.fov は縦の画角(度)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "カメラの行列を使わず、頂点シェーダーの中で画角と距離からビュー行列と射影行列を組む例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。射影は D3D の深度 0..1 に合わせてある。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera を作り、Focal Length(focal)の始まりと終わりにキーを打つ(補間は ease())",
        "Translate Z(tz)に式 `被写体のZ + ch(\"focal\") * W / ch(\"aperture\")` を入れる(W = 被写体の位置で見せたい幅)",
        "焦点距離を長くする(望遠)と tz が伸び、カメラが下がる。見える幅 W は変わらない",
      ],
      notes: "Houdini のカメラは水平の Aperture と Focal Length で画角が決まるので、ここでは「幅」を一定にしている。hython(Houdini 22.0)でキーと式を入れ、5 つのフレームで見える幅が 2.0 のままであること、focal が 18 → 85 へ ease() で増えることを確かめている(houdini/dolly-zoom/build.py)。",
      verified: true,
    },
  },
};
export default notes;
