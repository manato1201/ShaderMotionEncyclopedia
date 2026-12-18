// 方向ブラー(Three.js)
// GLSL は shaders/directional-blur.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 画面効果は「描いた絵」に掛ける。小さな描画先の絵にこの素材を掛けた板を舞台に置く。
import * as THREE from "three";
import source from "../../../shaders/directional-blur.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数(項目の loop と同じ) */
export const DBLUR_LOOP = 6;

export function createDirectionalBlurMaterial(target: THREE.WebGLRenderTarget): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tScene: { value: target.texture },
      uRes: { value: new THREE.Vector2(target.width, target.height) },
      uLengthPx: { value: 42 },
      uAngle: { value: 0 },
      uAmount: { value: 1 },
      uOn: { value: 1 },

    },
  });
}

/** 絵を描く先(線形の HDR。間を読むので線形補間) */
export function createFeedTarget(width = 384, height = 240): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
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
