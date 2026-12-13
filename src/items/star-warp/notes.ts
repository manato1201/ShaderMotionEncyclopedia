/* 星のワープ(放射状に流れる星) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/star-warp.glsl|.hlsl・houdini/star-warp/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中心の近くでは星は小さく暗く、ゆっくり動く。外へ行くほど大きく明るくなり、筋も長くなる。半径を位相の 1.6 乗で進めるので加速して見え、筋の長さはその速度に露出時間 0.18 秒を掛けたものなので、速い星ほど長く伸びる。",
  caution: "半径は fract で循環させるため、外端で消えた星は中心に現れる。位相の両端で明るさを落とさないと、現れる瞬間と消える瞬間が跳んで見える。またループの頭と尻を一致させるには、1 ループあたりの周回数(ここでは 6 秒で 2 周)を整数にする必要がある。",
  tips: [
    "星ごとに角度と位相の種をハッシュで決める。種が固定なので、時間だけから絵が決まり、ループの頭と尻が一致する",
    "筋は「頭の位置から中心方向へ、速度 × 露出時間だけ戻った点」までの線分として描く。線分との距離で明るさを決め、尾ほど薄くすると流れが読める",
    "星の大きさと明るさも半径と一緒に育てる。中心では点、外では太く明るい筋にすると、奥行きの手がかりになる",
    "板の縦横比を uniform で渡し、座標の x を伸ばしてから距離を測る。渡さないと筋の太さが方向で変わってしまう",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と比較用の uWarp を毎フレーム入れるだけ。星の配置も動きも全部フラグメントシェーダーの中で決まる。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。72 個の星を for ループで回し、線分との距離から明るさを決めている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。霧の距離にはクリップ座標の w を使っている。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Attribute Wrangle を置き、Run Over を Detail にする(入力は要らない)",
        "このコードを貼り、「スペアパラメータを作る」ボタンで time・warp・cycles・loop・exposure を出す",
        "星 1 個が折れ線 1 本(尾と頭の 2 点)になり、Cd に明るさ、phase と radius に位相と半径が入る",
        "time にキーを打てば流れ、warp を 0 にすると尾と頭が重なって止まった点になる",
      ],
      notes: "build.py は wrangle を組んで cook し、折れ線 72 本・点 144 個になること、warp 0 で筋の長さが 0 になること、time 0 と time 6 で点の位置が一致すること(ループの頭尾一致)を確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
