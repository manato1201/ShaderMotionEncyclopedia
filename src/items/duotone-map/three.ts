// デュオトーン(2色の階調)(Three.js)
// 画面効果は「描いた絵」に掛ける。ここでは小さな描画先に別のカメラの絵を描き、その絵に GLSL タブのシェーダーを掛けた板を舞台に置く。
// 画面全体に掛けるなら、同じ素材を全画面の板に当て、描画先の絵を tScene に渡せばよい。
import * as THREE from "three";
import source from "../../../shaders/duotone-map.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** 絵を描く先(線形の HDR。間を読むので線形補間) */
export function createFeedTarget(width = 320, height = 200): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
}

export function createDuotoneMapMaterial(target: THREE.WebGLRenderTarget): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: target.texture },
      uAmount: { value: 1 },
      uGamma: { value: 1 },
      uShadow: { value: new THREE.Color().setStyle("#1d2a4a", THREE.NoColorSpace) },
      uHighlight: { value: new THREE.Color().setStyle("#f2d492", THREE.NoColorSpace) },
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
