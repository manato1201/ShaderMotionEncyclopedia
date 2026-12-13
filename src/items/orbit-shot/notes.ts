/* 周回ショット(対象のまわりを回る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/orbit-shot.glsl|.hlsl・houdini/orbit-shot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "マネキンは画面の中心に止まったままなのに、まわりの柱が次々と手前を横切り、奥へ回り込んでいく。1.5秒で真横、3秒で真後ろからの絵になり、6秒で正面に戻る。床の輪がカメラの通り道で、半径は変わっていない。",
  caution:
    "半径が小さいと手前の物が対象を隠し続け、大きいと回っている感じが薄れる。柱のような遮蔽物は、対象を隠す時間が短くなる間隔で置く。角速度が一定でも、近くを通る物ほど速く流れるので、前景の置き方で体感速度が変わる。",
  tips: [
    "位置は x = 半径·sin(θ)、z = 半径·cos(θ) で決め、θ は時間に比例させる。半径と高さを固定すると対象の大きさが変わらない",
    "見る点は対象に固定する。カメラの向きだけを対象へ向け直せば、対象は常に画面の中心に残る",
    "周囲に等間隔の柱を置くと、回転の角度と前景・背景の入れ替わりが読み取りやすくなる",
    "正面で始めて正面で終わる360°にすると、ループの継ぎ目が見えなくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "デモは applyOrbitShot(on)と applyFrontFixed(off)を呼んでいるだけ。角度は orbitAngleDeg(t, loop) で求め、半径6・高さ2.2・FOV 40°は OrbitShot の値そのまま。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "カメラの行列を使わず、頂点シェーダーの中で uTime から角度を求め、eye を半径6・高さ2.2の円周上に置いてビュー行列と射影行列を組む例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。射影は D3D の深度 0..1 に合わせてある。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera を作り、Translate X(tx)に式 `6 * sin(360 * ($F - 1) / 144)`、Translate Z(tz)に式 `6 * cos(360 * ($F - 1) / 144)` を入れる(24fps で6秒=144フレーム、Houdini の式の sin/cos は度)",
        "Translate Y(ty)を高さ 2.2 に固定する",
        "Rotate Y(ry)に式 `360 * ($F - 1) / 144` を入れ、カメラを常に対象へ向ける。Rotate X(rx)は対象の高さへの見下ろし角に固定する",
      ],
      notes:
        "tx と tz の式で半径が常に6に保たれ、ry が同じ角度で回るので対象は中心に残る。build.py は各フレームで sqrt(tx² + tz²) が半径6であることを assert する。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
