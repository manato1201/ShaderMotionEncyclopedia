// 枠をくぐって別の場所へ(Three.js)
// 2 つの場所(A と B)を同じ空間に重ねて置き、どちらを見せるかを画素ごとに決める。
// カメラから画素の点へ引いた線が枠の面を「枠の開口の内側で」横切るなら向こうの場所、それ以外ならカメラがいる側の場所を見せる。
// ステンシルや描画先を使わず、各素材のフラグメントシェーダーに discard を 1 か所足すだけ。舞台裏のカメラから見ても成り立つ。
import * as THREE from "three";

export type Portal = {
  /** 開口の中心の x、半幅、高さ(下端は y = 0)、枠の面の z */
  centerX: number;
  halfWidth: number;
  height: number;
  planeZ: number;
};

/** 素材どうしで共有する uniform(枠の形と、比較の on/off) */
export type PortalUniforms = {
  uPortal: THREE.IUniform<THREE.Vector4>;
  uPortalOn: THREE.IUniform<number>;
};

export function createPortalUniforms(p: Portal): PortalUniforms {
  return {
    uPortal: {
      value: new THREE.Vector4(p.centerX, p.halfWidth, p.height, p.planeZ),
    },
    uPortalOn: { value: 1 },
  };
}

/** 場所の番号: 枠の面より手前(z ≥ planeZ)が A = 0、奥が B = 1 */
export const WORLD_A = 0;
export const WORLD_B = 1;

const FRAG = /* glsl */ `
  {
    // カメラがいる側の場所(手前 = A、奥 = B)
    float viewW = cameraPosition.z >= uPortal.w ? 0.0 : 1.0;
    float vis = viewW;
    float cz = cameraPosition.z - uPortal.w, pz = vPortalW.z - uPortal.w;
    if (uPortalOn > 0.5 && cz * pz < 0.0) {
      // 線が枠の面を横切る点。開口の内側なら向こうの場所が見える
      vec3 x = cameraPosition + (vPortalW - cameraPosition) * (cz / (cz - pz));
      if (abs(x.x - uPortal.x) < uPortal.y && x.y > 0.0 && x.y < uPortal.z) vis = 1.0 - viewW;
    }
    if (abs(vis - uPortalWorld) > 0.5) discard;
  }
`;

/** 素材に「この場所の物」という印を付け、見えない画素を捨てるようにする(素材をそのまま書き換える) */
export function portalMaterial<M extends THREE.Material>(
  m: M,
  world: number,
  u: PortalUniforms,
): M {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uPortal = u.uPortal;
    shader.uniforms.uPortalOn = u.uPortalOn;
    shader.uniforms.uPortalWorld = { value: world };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPortalW;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvPortalW = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vPortalW;\nuniform vec4 uPortal;\nuniform float uPortalOn;\nuniform float uPortalWorld;",
      )
      .replace("void main() {", `void main() {${FRAG}`);
  };
  m.customProgramCacheKey = () => `portal-${world}`;
  m.needsUpdate = true;
  return m;
}

/** 物の木の中の全部の素材に印を付ける */
export function assignWorld(
  root: THREE.Object3D,
  world: number,
  u: PortalUniforms,
): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.material) return;
    const ms = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of ms) portalMaterial(m, world, u);
  });
}

/** シェーダーと同じ判定を CPU で(HUD・確かめ用)。カメラ cam から点 p を見たとき、どちらの場所が見えるか */
export function visibleWorld(
  p: Portal,
  cam: THREE.Vector3,
  point: THREE.Vector3,
  on: boolean,
): number {
  const viewW = cam.z >= p.planeZ ? WORLD_A : WORLD_B;
  const cz = cam.z - p.planeZ,
    pz = point.z - p.planeZ;
  if (!on || cz * pz >= 0) return viewW;
  const k = cz / (cz - pz);
  const x = cam.x + (point.x - cam.x) * k,
    y = cam.y + (point.y - cam.y) * k;
  const inside = Math.abs(x - p.centerX) < p.halfWidth && y > 0 && y < p.height;
  return inside ? 1 - viewW : viewW;
}
