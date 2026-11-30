// 輪郭線(Three.js)
// GLSL は shaders/edge-outline.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 手順: ① 舞台を色の描画先へ描く(深度テクスチャも一緒に取る)② 同じ舞台を MeshNormalMaterial で法線の描画先へ描く
//       ③ その 3 枚を受け取る板(画面いっぱいの板や、舞台に置いた板)に輪郭線のシェーダーを貼る。
import * as THREE from "three";
import source from "../../../shaders/edge-outline.glsl?raw";
import { splitStages } from "../../kit/glsl";

export type OutlineTargets = {
  color: THREE.WebGLRenderTarget; // 色+深度テクスチャ
  normal: THREE.WebGLRenderTarget; // 視点空間の法線
  normalMaterial: THREE.MeshNormalMaterial;
  dispose(): void;
};

export function createOutlineTargets(w: number, h: number): OutlineTargets {
  const color = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
  });
  color.depthTexture = new THREE.DepthTexture(w, h);
  color.depthTexture.type = THREE.UnsignedIntType;
  const normal = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
  });
  const normalMaterial = new THREE.MeshNormalMaterial();
  return {
    color,
    normal,
    normalMaterial,
    dispose() {
      color.depthTexture?.dispose();
      color.dispose();
      normal.dispose();
      normalMaterial.dispose();
    },
  };
}

/** ①② 舞台を 2 回描く(色+深度、法線)。描き終えたら描画先を元に戻す */
export function renderOutlineInputs(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  rt: OutlineTargets,
): void {
  const prev = renderer.getRenderTarget();
  const clear = renderer.getClearColor(new THREE.Color());
  const alpha = renderer.getClearAlpha();
  renderer.setRenderTarget(rt.color);
  renderer.render(scene, camera);
  const bg = scene.background;
  scene.background = null;
  scene.overrideMaterial = rt.normalMaterial;
  renderer.setRenderTarget(rt.normal);
  renderer.setClearColor(new THREE.Color().setRGB(0.5, 0.5, 1, THREE.LinearSRGBColorSpace), 1); // 背景の法線 = (0, 0, 1)(背景がないので、この色で消してから描く)
  renderer.render(scene, camera);
  scene.overrideMaterial = null;
  scene.background = bg;
  renderer.setClearColor(clear, alpha);
  renderer.setRenderTarget(prev);
}

/** ③ 輪郭線の素材 */
export function createOutlineMaterial(
  rt: OutlineTargets,
  camera: THREE.PerspectiveCamera,
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      tColor: { value: rt.color.texture },
      tDepth: { value: rt.color.depthTexture },
      tNormal: { value: rt.normal.texture },
      uTexel: {
        value: new THREE.Vector2(1 / rt.color.width, 1 / rt.color.height),
      },
      uNear: { value: camera.near },
      uFar: { value: camera.far },
      uLineWidth: { value: 2 },
      uDepthThreshold: { value: 0.03 },
      uNormalThreshold: { value: 0.35 },
      uOutlineOn: { value: 1 },
      uInkColor: { value: new THREE.Color("#16181c") },
    },
  });
}
