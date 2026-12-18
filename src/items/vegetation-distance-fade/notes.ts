/* 植生の距離フェード — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vegetation-distance-fade.glsl|.hlsl・houdini/vegetation-distance-fade/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "カメラが森の小道を進むと、奥の草株と茂みがディザの粒から少しずつ育って現れる。off では同じ距離で突然フルサイズで現れるポップインが目立つ。遠景の木は固定した板ポリで常に見えている。",
  caution:
    "アルファで薄くすると半透明の描画順問題が出るため、実務ではディザ(ハッシュでピクセルを捨てる)と縮小の組み合わせが多い。フェード帯が狭いとポップが残り、広いと中距離がスカスカになる。距離はカメラからの実距離で測り、インスタンスの根元で評価する。",
  tips: [
    "フェードは smoothstep(近, 遠, 距離) の帯で作り、中心と幅を分ける",
    "ピクセルのハッシュで discard するディザなら半透明の順序問題がない",
    "縮小も併用すると、現れ方が育つように見えて自然",
    "遠景はビルボードや地形の色で受け止め、空白を作らない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "草株と茂みは InstancedMesh。頂点シェーダーが根元とカメラの距離でフェード量を決める。カメラは update で小道を往復する。遠景の木は板ポリ(カメラを向くビルボードではない)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。縮小と、gl_FragCoord のハッシュによるディザ discard の組み合わせ。off では step で突然現れる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "フェード量の計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。ディザはピクセル座標のハッシュで捨てる。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・fade_dist・fade_band を出す",
        "fade 属性を Copy to Points の scale に使うと、距離で育つ配置になる",
      ],
      notes:
        "グリッドを地面とみなし、カメラ位置(0, 2.4, 3.5)からの距離で fade と色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
