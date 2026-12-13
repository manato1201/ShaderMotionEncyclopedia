// カラーグレーディング(LUT)(Three.js)
// 画面効果は「描いた絵」に掛ける。ここでは小さな描画先に別のカメラの絵を描き、その絵に GLSL タブのシェーダーを掛けた板を舞台に置く。
// 画面全体に掛けるなら、同じ素材を全画面の板に当て、描画先の絵を tScene に渡せばよい。
import * as THREE from "three";
import source from "../../../shaders/color-grading-lut.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 絵を描く先(線形の HDR。間を読むので線形補間) */
export function createFeedTarget(width = 320, height = 200): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
}

/** 16×16×16 の色の表を 256×16 の絵に並べる。影は青緑へ、明部は暖色へ、彩度は 1.18 倍 */
export function createLutTexture(): THREE.DataTexture {
  const n = 16;
  const data = new Uint8Array(n * n * n * 4);
  for (let b = 0; b < n; b++) {
    for (let g = 0; g < n; g++) {
      for (let r = 0; r < n; r++) {
        const s: [number, number, number] = [r / (n - 1), g / (n - 1), b / (n - 1)];
        const l = 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
        const shadowK = Math.pow(1 - l, 2) * 0.35;
        const graded: [number, number, number] = [
          s[0] + (0.02 - s[0]) * shadowK + 0.08 * l * l,
          s[1] + (0.1 - s[1]) * shadowK + 0.03 * l * l,
          s[2] + (0.12 - s[2]) * shadowK - 0.04 * l * l,
        ];
        const l2 = 0.2126 * graded[0] + 0.7152 * graded[1] + 0.0722 * graded[2];
        const i = (g * n * n + b * n + r) * 4;
        for (let ch = 0; ch < 3; ch++) {
          const v = l2 + (graded[ch]! - l2) * 1.18;
          data[i + ch] = Math.round(Math.min(1, Math.max(0, v)) * 255);
        }
        data[i + 3] = 255;
      }
    }
  }
  const tex = new THREE.DataTexture(data, n * n, n, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createColorGradingLutMaterial(target: THREE.WebGLRenderTarget, lut: THREE.DataTexture): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: target.texture },
      uAmount: { value: 1 },
      uExposure: { value: 1 },
      tLut: { value: lut },
      uLutSize: { value: 16 },
      uOn: { value: 1 },
    },
  });
}

/**
 * 板が描かれる直前に、別のカメラの絵を描画先へ描く(鏡の作りと同じ、描画の中の描画)。
 * hide に入れた物は、その間だけ隠す。影は外側の描画で作った物を使い回す。
 */
export function attachFeed(
  panel: THREE.Mesh,
  feed: { camera: THREE.Camera; target: THREE.WebGLRenderTarget; hide: THREE.Object3D[] },
): void {
  let busy = false;
  panel.onBeforeRender = (renderer, scene) => {
    if (busy || (scene as THREE.Scene).overrideMaterial) return;
    busy = true;
    const prev = renderer.getRenderTarget();
    const autoShadow = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    const shown = feed.hide.map((o) => o.visible);
    for (const o of feed.hide) o.visible = false;
    renderer.setRenderTarget(feed.target);
    renderer.clear();
    renderer.render(scene, feed.camera);
    feed.hide.forEach((o, i) => (o.visible = shown[i]!));
    renderer.setRenderTarget(prev);
    renderer.shadowMap.autoUpdate = autoShadow;
    busy = false;
  };
}
